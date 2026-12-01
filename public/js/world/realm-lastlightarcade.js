// Last Light Arcade · Cabinet Zero: six neon-lit phosphor rooms powered by a single remaining quarter.
const npc = (id, cast, name, x, y, story, lines, o = {}) => ({ id, cast, name, x, y, story, lines, ...o });

export const LASTLIGHTARCADE = {
  title: "Last Light Arcade · Cabinet Zero",
  series: "Last Light Arcade",
  rpgKind: "delve",
  start: ["lla_carpet_entry", 9, 10],
  respawn: ["lla_carpet_entry", 9, 10],
  deathWord: "Credits spent",
  endStory: "orig-last-light-arcade-1",
  doneGoal: "Clear Cabinet Zero on one last token and keep the arcade neon glowing past closing.",
  deathBy: npc("lla_clerk_d", null, "Operator Zero", 0, 0, null, [], { look: { c: "#3a205a", a: "#7cf0ff", st: 4, sk: 1, h: "#e8e8e8", e: "#222", f: "coat" } }),
  deathLine: (n, t) => `${t} The change machine spits one warm extra-life token into your palm. (${n} credits spent.)`,
  intro: "Past Midnight Market, one neon strip still buzzes inside an arcade whose cabinets hold lost afternoons. Beat Cabinet Zero with One Credit Left.",
  ending: "HIGH SCORE LOCKED: 999,999. The phosphor tubes hum warmly across all six bays as Extra Life chimes cleanly.",
  scenes: {
    lla_carpet_entry: {
      name: "Last Light Arcade · Star-Carpet Foyer",
      room: 1,
      w: 19,
      h: 12,
      base: "carpet",
      bg: "#090614",
      tint: "rgba(150,90,255,.11)",
      props: [["screen", 3, 2], ["screen", 15, 2], ["vend", 5, 8], ["vend", 13, 8]],
      npcs: [
        npc("lla_clerk", null, "Token Booth Keeper Milo", 9, 5, "orig-last-light-arcade-1", [
          "Only one credit left on the whole power grid—meaning if Cabinet Zero resets before dawn, everybody's saved high scores wipe clean.",
          "Head north through Phosphor Row or east into the Prize Counter.",
        ], { look: { c: "#3a205a", a: "#7cf0ff", st: 4, sk: 1, h: "#e8e8e8", e: "#222", f: "coat" } }),
      ],
      doors: [
        { x: 9, y: 0, to: "lla_phosphor_row", tx: 9, ty: 10, label: "North down Phosphor Cabinet Row" },
        { x: 18, y: 6, to: "lla_prize_counter", tx: 1, ty: 5, label: "East to Glass Prize Counter" },
      ],
    },
    lla_phosphor_row: {
      name: "Neon Phosphor Cabinet Row",
      room: 1,
      w: 19,
      h: 12,
      base: "kiln",
      bg: "#080614",
      tint: "rgba(90,230,255,.1)",
      hounds: [[5, 5], [14, 5]],
      houndLine: "A rogue sprite clipped straight out of a cracked CRT monitor.",
      props: [["screen", 4, 2], ["screen", 7, 2], ["screen", 11, 2], ["screen", 14, 2]],
      npcs: [
        npc("lla_speedrunner", null, "No-Hit Speedrunner Pip", 9, 6, "orig-last-light-arcade-2", [
          "Take this Turbo Joystick Scepter! Check the Pinball Mezzanine east, then march north to the Circuit Loft.",
        ], { giveWeapon: "joystick_scepter", look: { c: "#5a2254", a: "#ffd84d", st: 3, sk: 2, h: "#2a2028", e: "#222", f: "casual" } }),
      ],
      doors: [
        { x: 9, y: 11, to: "lla_carpet_entry", tx: 9, ty: 1, label: "South back to Star-Carpet Foyer" },
        { x: 18, y: 6, to: "lla_pinball_bay", tx: 1, ty: 5, label: "East into Pinball Mezzanine" },
        { x: 9, y: 0, to: "lla_circuit_loft", tx: 9, ty: 10, label: "North to PCB Repair Loft" },
      ],
    },
    lla_prize_counter: {
      name: "Behind Glass · The Prize Counter",
      room: 1,
      w: 18,
      h: 11,
      base: "wood",
      bg: "#0c0814",
      tint: "rgba(255,140,210,.09)",
      hounds: [[12, 5]],
      houndLine: "A claw-machine gantry snapped politely at your cuff.",
      props: [["rack", 4, 2], ["rack", 13, 2], ["desk", 9, 5]],
      npcs: [
        npc("lla_prize_attendant", null, "Ticket Counter Ghost", 9, 6, "orig-last-light-arcade-1", [
          "Ten thousand paper tickets buy a plastic vampire fang or one clean Extra Life.",
        ], { look: { c: "#4a2448", a: "#ffd2ff", st: 6, sk: 1, h: "#d8d8e0", e: "#222", f: "smart" } }),
      ],
      doors: [{ x: 0, y: 5, to: "lla_carpet_entry", tx: 17, ty: 6, label: "West back to Foyer" }],
    },
    lla_pinball_bay: {
      name: "Silver-Ball & CRT Mezzanine",
      room: 1,
      w: 18,
      h: 11,
      base: "stone",
      bg: "#0a0818",
      tint: "rgba(255,210,90,.09)",
      hounds: [[12, 6]],
      houndLine: "A tilted bumper bounced you halfway across the floor.",
      props: [["screen", 4, 2], ["screen", 13, 2], ["bench", 9, 7]],
      npcs: [
        npc("lla_pinball_wizard", null, "Tilt Sensor Technician", 9, 5, "orig-last-light-arcade-2", [
          "Never tilt the machine on the final ball. Head back west and climb north to the PCB Loft.",
        ], { look: { c: "#28345a", a: "#9fe0ff", st: 6, sk: 2, h: "#888", e: "#222", f: "uniform" } }),
      ],
      doors: [{ x: 0, y: 5, to: "lla_phosphor_row", tx: 17, ty: 6, label: "West back to Phosphor Row" }],
    },
    lla_circuit_loft: {
      name: "Soldering Workbench · Level 99",
      room: 1,
      w: 19,
      h: 12,
      base: "office",
      bg: "#080c16",
      tint: "rgba(120,240,255,.09)",
      props: [["desk", 4, 3], ["desk", 14, 3], ["screen", 9, 2]],
      npcs: [
        npc("lla_tech", null, "Chief Repair Tech Juno", 9, 6, "orig-last-light-arcade-2", [
          "Cabinet Zero sits behind the north door running on borrowed lightning. Drop that final quarter.",
        ], { look: { c: "#2e4a70", a: "#ffd84d", st: 5, sk: 1, h: "#d8d8e8", e: "#222", f: "apron" } }),
      ],
      doors: [
        { x: 9, y: 11, to: "lla_phosphor_row", tx: 9, ty: 1, label: "South down to Phosphor Row" },
        { x: 9, y: 0, to: "lla_cabinet_zero", tx: 10, ty: 10, label: "Enter Cabinet Zero" },
      ],
    },
    lla_cabinet_zero: {
      name: "Cabinet Zero · Final Continue Screen",
      room: 1,
      w: 21,
      h: 12,
      base: "void",
      bg: "#04020a",
      tint: "rgba(255,80,180,.13)",
      props: [["kilnring", 10, 4], ["screen", 4, 2], ["screen", 16, 2]],
      npcs: [
        npc("lla_boss", null, "Cabinet Zero Sovereign", 10, 5, "orig-last-light-arcade-2", [], { art: "screen", verb: "Insert Quarter", boss: "arcade_cabinet_boss" }),
      ],
      doors: [{ x: 10, y: 11, to: "lla_circuit_loft", tx: 9, ty: 1, label: "Down to Repair Loft" }],
    },
  },
  quest: [
    { id: "lla_clerk", title: "One Credit Left", who: "lla_clerk", goal: "Speak to Milo at the Star-Carpet Foyer.", say: "Walk north down Phosphor Cabinet Row to grab the Joystick Scepter from Speedrunner Pip.", btn: "Play on", story: "orig-last-light-arcade-1" },
    { id: "lla_speedrunner", title: "Joystick Scepter", who: "lla_speedrunner", goal: "Find Pip in Phosphor Cabinet Row.", say: "Check the Pinball Mezzanine east, then climb to the Soldering Workbench north.", btn: "Take Scepter", story: "orig-last-light-arcade-2" },
    { id: "lla_pinball_wizard", title: "No Tilt Run", who: "lla_pinball_wizard", goal: "Speak to the Tilt Sensor Technician east of Phosphor Row.", say: "Climb back west and head north to Chief Repair Tech Juno.", btn: "Check PCB", story: "orig-last-light-arcade-2" },
    { id: "lla_tech", title: "Insert Final Quarter", who: "lla_tech", goal: "Meet Juno at the Soldering Workbench.", say: "Step north into Cabinet Zero and lock the high score before dawn.", btn: "Start Final Stage", story: "orig-last-light-arcade-2" },
  ],
  relics: [
    { id: "lla_r1", s: "lla_carpet_entry", x: 15, y: 8, name: "Glow-Thread Arcade Carpet", text: "Covered in fading purple stars from 1998.", story: "orig-last-light-arcade-1" },
    { id: "lla_r2", s: "lla_phosphor_row", x: 15, y: 8, name: "One Last Warm Quarter", text: "Struck in 1986, polished thin by anxious thumbs.", story: "orig-last-light-arcade-1" },
    { id: "lla_r3", s: "lla_prize_counter", x: 14, y: 7, name: "Strip of 500 Foil Tickets", text: "Redeemable for Extra Life (limit one per player).", story: "orig-last-light-arcade-2" },
    { id: "lla_r4", s: "lla_pinball_bay", x: 14, y: 7, name: "Silver Pinball #07", text: "Still hums faintly when you tilt your head left.", story: "orig-last-light-arcade-2" },
    { id: "lla_r5", s: "lla_circuit_loft", x: 15, y: 8, name: "ROM Chip · CONTINUE?", text: "Jumped cleanly with silver solder.", story: "orig-last-light-arcade-2" },
    { id: "lla_r6", s: "lla_cabinet_zero", x: 16, y: 8, name: "Cabinet Zero High-Score Marquee", text: "Initials etched at #1: KTS — 999,999.", story: "orig-last-light-arcade-2" },
  ],
};
