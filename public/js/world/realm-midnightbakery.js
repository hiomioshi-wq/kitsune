// Midnight Bakery · The 2:00 A.M. Oven District: six flour-dusted night kitchens where missing recipes bake themselves.
const npc = (id, cast, name, x, y, story, lines, o = {}) => ({ id, cast, name, x, y, story, lines, ...o });

export const MIDNIGHTBAKERY = {
  title: "Midnight Bakery · The 2:00 A.M. Oven District",
  series: "Midnight Bakery",
  rpgKind: "delve",
  start: ["mb_front_window", 9, 10],
  respawn: ["mb_front_window", 9, 10],
  deathWord: "Loaves dropped",
  endStory: "orig-midnight-bakery",
  doneGoal: "Every 2:00 a.m. oven cools gently and the missing recipe card returns to the front window.",
  deathBy: npc("mb_baker_d", null, "Master Baker Toma", 0, 0, null, [], { look: { c: "#5a3224", a: "#fff0d0", st: 4, sk: 1, h: "#e8e8e8", e: "#222", f: "apron" } }),
  deathLine: (n, t) => `${t} Baker Toma dusts powdered sugar off your coat and sets a warm roll by your elbow. (${n} loaves dropped.)`,
  intro: "Between 1:58 and 2:04 a.m., the Midnight Bakery opens behind Hollow Pine's shuttered storefronts. Recover the Missing Recipe from the Deep Proofing Vault.",
  ending: "Warm rye steam clears across all six ovens, and every lost customer finds their morning loaf waiting inside the window display.",
  scenes: {
    mb_front_window: {
      name: "Midnight Bakery · Window Loaf Display",
      room: 1,
      w: 19,
      h: 12,
      base: "wood",
      bg: "#120c08",
      tint: "rgba(255,195,120,.08)",
      props: [["stove", 3, 2], ["table", 9, 4], ["rack", 15, 2], ["lampost", 4, 8]],
      npcs: [
        npc("mb_toma", null, "Baker Toma", 9, 6, "orig-midnight-bakery", [
          "The Missing Recipe walked right off the cooling rack when the 2:00 a.m. chime rang twice.",
          "Check the Proofing Corridor north, or pick up starter yeast in the Flour Mill east.",
        ], { look: { c: "#5a3224", a: "#fff0d0", st: 4, sk: 1, h: "#e8e8e8", e: "#222", f: "apron" } }),
      ],
      doors: [
        { x: 9, y: 0, to: "mb_proofing_hall", tx: 9, ty: 10, label: "North into Warm Proofing Corridor" },
        { x: 18, y: 6, to: "mb_flour_mill", tx: 1, ty: 5, label: "East into the Moonlight Flour Mill" },
      ],
    },
    mb_proofing_hall: {
      name: "Warm Proofing Corridor",
      room: 1,
      w: 19,
      h: 12,
      base: "stone",
      bg: "#140e0a",
      tint: "rgba(255,180,100,.09)",
      hounds: [[6, 5], [13, 5]],
      houndLine: "A sourdough shadow nipped at your sleeve in the steam.",
      props: [["rack", 4, 2], ["rack", 14, 2], ["bench", 4, 8], ["bench", 14, 8]],
      npcs: [
        npc("mb_proof_apprentice", null, "Apprentice Mira", 9, 5, "orig-midnight-bakery-2", [
          "Every loaf in aisle three remembers somebody's grandmother's kitchen. Carry the Baker's Ash Peel up to the Upper Brick Hearth!",
        ], { giveWeapon: "baker_peel", look: { c: "#7a442a", a: "#ffe8b0", st: 3, sk: 2, h: "#3a2418", e: "#222", f: "apron" } }),
      ],
      doors: [
        { x: 9, y: 11, to: "mb_front_window", tx: 9, ty: 1, label: "South back to Window Display" },
        { x: 18, y: 6, to: "mb_brick_hearth", tx: 1, ty: 5, label: "East to Upper Brick Hearth" },
        { x: 9, y: 0, to: "mb_sugar_clock", tx: 9, ty: 10, label: "North to Sugar Clock Loft" },
      ],
    },
    mb_flour_mill: {
      name: "Moonlight Stone Flour Mill",
      room: 1,
      w: 18,
      h: 11,
      base: "white",
      bg: "#101218",
      tint: "rgba(210,225,255,.08)",
      hounds: [[12, 5]],
      houndLine: "You tripped into a drifting sack of midnight malt.",
      props: [["washer", 4, 2], ["cabinet", 14, 2], ["table", 9, 5]],
      npcs: [
        npc("mb_miller", null, "Miller Bram", 9, 6, "orig-midnight-bakery-3", [
          "Stone wheels turn backwards after 1:59 a.m. to sift starlight out of winter rye.",
        ], { look: { c: "#4a443c", a: "#fff4d8", st: 6, sk: 2, h: "#c8c8c0", e: "#222", f: "apron" } }),
      ],
      doors: [{ x: 0, y: 5, to: "mb_front_window", tx: 17, ty: 6, label: "West back to Window Display" }],
    },
    mb_brick_hearth: {
      name: "The Deep Brick Hearth",
      room: 1,
      w: 18,
      h: 11,
      base: "kiln",
      bg: "#180c08",
      tint: "rgba(255,130,60,.11)",
      hounds: [[11, 5], [14, 7]],
      houndLine: "A cinder spark popped off the brick peel.",
      props: [["fire", 5, 2], ["fire", 13, 2], ["stove", 9, 4]],
      npcs: [
        npc("mb_hearth_keeper", null, "Hearth Keeper Soot", 9, 6, "orig-midnight-bakery-4", [
          "All the lost buns wait above the Sugar Clock Loft—head west and climb north when the dough settles.",
        ], { look: { c: "#8a2f1c", a: "#ffe0b0", st: 5, sk: 3, h: "#2a1814", e: "#222", f: "apron" } }),
      ],
      doors: [{ x: 0, y: 5, to: "mb_proofing_hall", tx: 17, ty: 6, label: "West back to Proofing Corridor" }],
    },
    mb_sugar_clock: {
      name: "Sugar Clock Loft · 2:00 A.M.",
      room: 1,
      w: 19,
      h: 12,
      base: "stone",
      bg: "#0e0c14",
      tint: "rgba(255,215,150,.09)",
      props: [["screen", 4, 2], ["screen", 14, 2], ["bench", 5, 8], ["bench", 13, 8]],
      npcs: [
        npc("mb_clock_baker", null, "Night Chronometer", 9, 5, "orig-midnight-bakery-5", [
          "Past this arch waits the Night-Flour Sovereign holding the original 2:00 a.m. ledger.",
        ], { look: { c: "#3a2e46", a: "#ffd27a", st: 6, sk: 1, h: "#d8d8e0", e: "#222", f: "coat" } }),
      ],
      doors: [
        { x: 9, y: 11, to: "mb_proofing_hall", tx: 9, ty: 1, label: "South down to Proofing Corridor" },
        { x: 9, y: 0, to: "mb_recipe_vault", tx: 10, ty: 10, label: "Into The Deep Oven Vault" },
      ],
    },
    mb_recipe_vault: {
      name: "The Deep Oven & Recipe Vault",
      room: 1,
      w: 21,
      h: 12,
      base: "gold",
      bg: "#120908",
      tint: "rgba(255,160,80,.13)",
      props: [["kilnring", 10, 4], ["fire", 4, 3], ["fire", 16, 3]],
      npcs: [
        npc("mb_boss", null, "The Night-Flour Sovereign", 10, 5, "orig-midnight-bakery-6", [], { art: "kilnring", verb: "Challenge", boss: "midnight_baker_boss" }),
      ],
      doors: [{ x: 10, y: 11, to: "mb_sugar_clock", tx: 9, ty: 1, label: "South down to Sugar Clock Loft" }],
    },
  },
  quest: [
    { id: "mb_toma", title: "Midnight Loaf", who: "mb_toma", goal: "Speak to Baker Toma at the Window Display.", say: "Step north into the Warm Proofing Corridor to find Apprentice Mira and inspect the Flour Mill.", btn: "Start baking", story: "orig-midnight-bakery" },
    { id: "mb_proof_apprentice", title: "The Ash Peel", who: "mb_proof_apprentice", goal: "Talk to Apprentice Mira in the Warm Proofing Corridor.", say: "Take the Baker's Ash Peel, visit the Deep Brick Hearth east, then climb north.", btn: "Take Peel", story: "orig-midnight-bakery-2" },
    { id: "mb_hearth_keeper", title: "Brick Hearth Embers", who: "mb_hearth_keeper", goal: "Visit Hearth Keeper Soot in the Deep Brick Hearth.", say: "Head back west to the Proofing Corridor and climb north into the Sugar Clock Loft.", btn: "Check Loft", story: "orig-midnight-bakery-4" },
    { id: "mb_clock_baker", title: "2:00 A.M. Sovereign", who: "mb_clock_baker", goal: "Reach the Night Chronometer in the Sugar Clock Loft.", say: "Step north into the Deep Oven Vault and reclaim the Missing Recipe.", btn: "Enter Vault", story: "orig-midnight-bakery-6" },
  ],
  relics: [
    { id: "mb_r1", s: "mb_front_window", x: 15, y: 8, name: "Warm Crescent Loaf", text: "Baked exactly at 2:01 a.m. with an unlisted starter culture.", story: "orig-midnight-bakery" },
    { id: "mb_r2", s: "mb_proofing_hall", x: 15, y: 8, name: "Starlight Yeast Jar", text: "Bubbles softly whenever the bakery bell chimes.", story: "orig-midnight-bakery-2" },
    { id: "mb_r3", s: "mb_flour_mill", x: 14, y: 7, name: "Reverse-Milled Rye Pouch", text: "Finely stone-ground while the mill wheel turned backwards.", story: "orig-midnight-bakery-3" },
    { id: "mb_r4", s: "mb_brick_hearth", x: 14, y: 7, name: "Glowing Hearth Brick", text: "Stamped 02:00 / DO NOT COOL BEFORE DAWN.", story: "orig-midnight-bakery-4" },
    { id: "mb_r5", s: "mb_sugar_clock", x: 15, y: 8, name: "Spun-Sugar Pendulum", text: "Keeps six minutes of midnight paused in amber caramel.", story: "orig-midnight-bakery-5" },
    { id: "mb_r6", s: "mb_recipe_vault", x: 16, y: 8, name: "The Missing Recipe Card", text: "Handwritten in honey and vanilla on Cedar Street stationery.", story: "orig-midnight-bakery-6" },
  ],
};
