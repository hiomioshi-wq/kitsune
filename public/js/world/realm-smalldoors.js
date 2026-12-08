// Garden of Small Doors — Peony Doors, Acorn Keys & Root Cellars Book Realm
const npc = (id, name, x, y, story, lines, o = {}) => ({ id, cast: null, name, x, y, story, lines, ...o });
const GARDEN_LOOK = (c, a, h = "#2a4024") => ({ c, a, st: 4, sk: 2, h, e: "#131", f: "apron" });

function conservatoryArt(g, b) {
  const x = b.x * 32, y = b.y * 32, w = b.w * 32, h = b.h * 32, top = y + h * .34, dx = (b.x + Math.floor(b.w / 2) + .5) * 32;
  g.fillStyle = "rgba(0,0,0,.28)"; g.fillRect(x + 4, y + h - 4, w, 9);
  g.fillStyle = b.c || "#2f5a3e"; g.fillRect(x, top, w, h * .66);
  g.strokeStyle = "#162e1e"; g.lineWidth = 3; g.strokeRect(x, top, w, h * .66);
  g.fillStyle = b.roof || "#1f3e2a";
  g.beginPath(); g.moveTo(x - 6, top + 3); g.lineTo(x + w / 2, y - 6); g.lineTo(x + w + 6, top + 3); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#b88a4a"; g.fillRect(dx - 11, y + h - 29, 22, 29); g.strokeRect(dx - 11, y + h - 29, 22, 29);
  g.fillStyle = "#d8ffe8"; g.fillRect(x + 12, top + 12, 13, 14); g.fillRect(x + w - 25, top + 12, 13, 14);
  g.font = "800 11px system-ui"; g.textAlign = "center";
  const m = g.measureText(b.name).width + 12;
  g.fillStyle = "rgba(16,32,20,.92)"; g.fillRect(x + w / 2 - m / 2, top - 8, m, 18);
  g.fillStyle = b.ink || "#f0ffe8"; g.fillText(b.name, x + w / 2, top + 5);
}

export const SMALLDOORS = {
  title: "Garden of Small Doors",
  series: "garden-of-small-doors",
  start: ["gsd_peonylawn", 18, 22],
  respawn: ["gsd_acorn_shed", 9, 8],
  building: conservatoryArt,
  deathWord: "Small door clicked locked",
  endStory: "orig-garden-of-small-doors-8",
  doneGoal: "Every acorn lock fits smoothly and the Rain Barrel Room opens onto summer moss.",
  deathBy: npc("gsd_death", "Head Gardener Rowan-S", 0, 0, "", [], { look: GARDEN_LOOK("#2f5a3e", "#ffd8a8") }),
  deathLine: (n, t) => `${t} Latch attempt #${n + 1}. Knock softly below the peony stem—never force an acorn keyhole.`,
  intro: "Three-inch brass hinges gleam inside tree hollows, fountain steps, and silver-leafed peonies.",
  ending: "You turn the final acorn key inside the Root Cellar fountain gate. Warm mossy rain barrels chime together while every hidden door in the garden stands politely ajar.",
  scenes: {
    gsd_peonylawn: {
      name: "Garden of Small Doors · Peony Lawn",
      w: 36,
      h: 26,
      base: "lawn",
      bg: "#0e1a12",
      tint: "rgba(130,220,145,.09)",
      monster: "hound",
      hounds: [[11, 13], [25, 13], [14, 19], [22, 19]],
      houndLine: "A Briar-Thorn Sentinel snaps past the boxwood border.",
      r: [
        [2, 13, 32, 3, "path"],
        [8, 9, 2, 6, "path"],
        [17, 9, 3, 15, "path"],
        [26, 9, 2, 6, "path"],
        [8, 15, 2, 5, "path"],
        [26, 15, 2, 5, "path"],
      ],
      b: [
        { x: 5, y: 4, w: 8, h: 5, name: "Acorn Key Shed", to: "gsd_acorn_shed", c: "#3f6a48", roof: "#1f3e2a" },
        { x: 15, y: 4, w: 8, h: 5, name: "Teaspoon Bridge", to: "gsd_teaspoon_bridge", c: "#4e5a38", roof: "#28321c" },
        { x: 24, y: 4, w: 8, h: 5, name: "Seed Library Hall", to: "gsd_seed_library", c: "#34544c", roof: "#162e2a" },
        { x: 5, y: 18, w: 8, h: 5, name: "Moonseed Cellar", to: "gsd_root_cellar", c: "#544032", roof: "#281c14" },
        { x: 23, y: 18, w: 9, h: 5, name: "Rain Barrel Fountain", to: "gsd_fountain_vault", c: "#2b4f58", roof: "#12262c" },
      ],
      props: [["tree", 4, 12], ["lampost", 15, 12], ["lampost", 22, 12], ["tree", 32, 12], ["bench", 18, 16]],
      npcs: [
        npc("gsd_keeper_moss", "Door-Keeper Fern", 17, 14, "orig-garden-of-small-doors", [
          "The brass door tucked inside the pink peony only opens after you collect the Acorn Dirk from the Key Shed.",
        ], { look: GARDEN_LOOK("#3f6a48", "#d8ffe8") }),
      ],
      doors: [],
    },
    gsd_acorn_shed: {
      name: "The Acorn Key Shed · Potting Bench",
      room: 1,
      w: 18,
      h: 10,
      base: "wood",
      bg: "#121c14",
      props: [["desk", 8, 2], ["cabinet", 3, 2], ["cabinet", 14, 2], ["bench", 4, 7]],
      npcs: [
        npc("gsd_smith_pip", "Lock-Carver Pip-G", 7, 4, "orig-garden-of-small-doors-2", [
          "Take this sharpened Acorn-Hilt Dirk—splits briar vines without nicking a single brass hinge.",
        ], { giveWeapon: "smalldoors_acorn_dirk", look: GARDEN_LOOK("#544032", "#ffe8b0") }),
      ],
      doors: [],
    },
    gsd_teaspoon_bridge: {
      name: "Teaspoon Bridge · Dewdrop Brook",
      room: 1,
      w: 17,
      h: 10,
      base: "stone",
      bg: "#0e1a18",
      props: [["lampost", 3, 2], ["lampost", 13, 2], ["bench", 8, 7]],
      npcs: [
        npc("gsd_bridge_mei", "Tinker Mei-Brook", 8, 5, "orig-garden-of-small-doors-3", [
          "Two silver teaspoons soldered end to end make the cleanest footbridge across our puddle brook.",
        ], { look: GARDEN_LOOK("#4e5a38", "#f0ffe8") }),
      ],
      doors: [],
    },
    gsd_seed_library: {
      name: "Seed Library · Drawer of Small Locks",
      room: 1,
      w: 17,
      h: 10,
      base: "wood",
      bg: "#101e1a",
      props: [["shelf", 3, 2], ["shelf", 13, 2], ["table", 8, 3]],
      npcs: [
        npc("gsd_librarian_sage", "Seed Archivist Sage", 8, 5, "orig-garden-of-small-doors-6", [
          "Packets marked NEXT MAY wait beside Moonseed brass keys behind Drawer Seven.",
        ], { look: GARDEN_LOOK("#34544c", "#d8ffe8") }),
      ],
      doors: [],
    },
    gsd_root_cellar: {
      name: "The Moonseed Root Cellar",
      room: 1,
      w: 17,
      h: 10,
      base: "dirt",
      bg: "#16100c",
      props: [["shelf", 3, 2], ["cabinet", 13, 2], ["bench", 5, 7]],
      npcs: [
        npc("gsd_cellar_bram", "Cellarer Rowan-B", 8, 5, "orig-garden-of-small-doors-5", [
          "Three earthen crocks hum whenever the Moonseed Door swings inward at midnight.",
        ], { look: GARDEN_LOOK("#544032", "#ffd8a8") }),
      ],
      doors: [],
    },
    gsd_fountain_vault: {
      name: "Under-Fountain Rain Barrel Room",
      room: 1,
      w: 19,
      h: 11,
      base: "stone",
      bg: "#0a161a",
      tint: "rgba(130,230,200,.1)",
      props: [["lampost", 3, 2], ["lampost", 15, 2], ["monument", 9, 2], ["bench", 4, 7]],
      npcs: [
        npc("gsd_boss_npc", "The Tangled Root Guardian", 9, 4, "orig-garden-of-small-doors-7", [
          "Knotted ancient peony roots coiling tight around the sunken bronze rain barrel lock.",
        ], { art: "monument", verb: "Prune", boss: "smalldoors_root_boss" }),
        npc("gsd_finale_fern", "Head Gardener Rowan-S (Gate)", 14, 6, "orig-garden-of-small-doors-8", [
          "Unlatch the Rain Barrel sluice once the tangled root relaxes its grip.",
        ], { look: GARDEN_LOOK("#2f5a3e", "#ffd8a8") }),
      ],
      doors: [],
    },
  },
  quest: [
    { id: "gsd_q1", title: "Door in the Peony", who: "gsd_keeper_moss", goal: "Meet Door-Keeper Fern on Peony Lawn.", say: "Step into the Acorn Key Shed so Lock-Carver Pip-G can hand you the Acorn-Hilt Dirk.", btn: "Inspect bloom", story: "orig-garden-of-small-doors" },
    { id: "gsd_q2", title: "Teaspoon Bridge", who: "gsd_bridge_mei", goal: "Cross Teaspoon Bridge with Tinker Mei-Brook.", say: "Browse the Seed Library hall before checking the Moonseed Root Cellar.", btn: "Step carefully", story: "orig-garden-of-small-doors-3" },
    { id: "gsd_q3", title: "Root Cellar", who: "gsd_cellar_bram", goal: "Inspect the Moonseed Root Cellar.", say: "Now descend into the Rain Barrel Fountain vault south and face the Root Guardian.", btn: "Oil hinges", story: "orig-garden-of-small-doors-5" },
    { id: "gsd_q4", title: "Rain Barrel Room", who: "gsd_boss_npc", goal: "Clear the Tangled Root Guardian beneath the Fountain.", say: "Unlock the Rain Barrel sluice and open every tiny door across the garden.", btn: "Turn key", story: "orig-garden-of-small-doors-8" },
  ],
  relics: [
    { id: "r_gsd_peonyhinge", s: "gsd_peonylawn", x: 18, y: 12, name: "Inch-Tall Brass Hinge", text: "Screwed softly behind a pink peony petal.", story: "orig-garden-of-small-doors" },
    { id: "r_gsd_acornkey", s: "gsd_acorn_shed", x: 12, y: 6, name: "Polished Acorn Key", text: "Cap carved to fit three different moss locks.", story: "orig-garden-of-small-doors-2" },
    { id: "r_gsd_spoon", s: "gsd_teaspoon_bridge", x: 12, y: 6, name: "Commuter Silver Teaspoon", text: "Bears tiny wet muddy pawprints down the handle.", story: "orig-garden-of-small-doors-3" },
    { id: "r_gsd_moonseed", s: "gsd_seed_library", x: 12, y: 6, name: "Glass Moonseed Vial", text: "Glows faint seafoam when shaded by a garden hat.", story: "orig-garden-of-small-doors-4" },
    { id: "r_gsd_crocktag", s: "gsd_root_cellar", x: 12, y: 6, name: "Root Cellar Crock Tag", text: "Reads DO NOT WATER AFTER MIDNIGHT.", story: "orig-garden-of-small-doors-6" },
    { id: "r_gsd_rainbarrel", s: "gsd_fountain_vault", x: 13, y: 4, name: "Cedar Barrel Bung", text: "Smells like summer petrichor and old mint leaves.", story: "orig-garden-of-small-doors-8" },
  ],
};
