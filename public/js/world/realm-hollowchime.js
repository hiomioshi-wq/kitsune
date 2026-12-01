// Hollow Chime — Bronze Bells, Wind Galleries & Spire Crown Book Realm
const npc = (id, name, x, y, story, lines, o = {}) => ({ id, cast: null, name, x, y, story, lines, ...o });
const BELL_LOOK = (c, a, h = "#2a241e") => ({ c, a, st: 5, sk: 2, h, e: "#211", f: "robe" });

function bellHall(g, b) {
  const x = b.x * 32, y = b.y * 32, w = b.w * 32, h = b.h * 32, top = y + h * .34, dx = (b.x + Math.floor(b.w / 2) + .5) * 32;
  g.fillStyle = "rgba(0,0,0,.3)"; g.fillRect(x + 4, y + h - 4, w, 9);
  g.fillStyle = b.c || "#5e4a2c"; g.fillRect(x, top, w, h * .66);
  g.strokeStyle = "#1c150a"; g.lineWidth = 3; g.strokeRect(x, top, w, h * .66);
  g.fillStyle = b.roof || "#362814";
  g.beginPath(); g.moveTo(x - 6, top + 3); g.lineTo(x + w / 2, y - 10); g.lineTo(x + w + 6, top + 3); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#3f2c1b"; g.fillRect(dx - 11, y + h - 29, 22, 29); g.strokeRect(dx - 11, y + h - 29, 22, 29);
  g.fillStyle = "#ffe59c"; g.fillRect(x + 12, top + 12, 13, 14); g.fillRect(x + w - 25, top + 12, 13, 14);
  g.font = "800 11px system-ui"; g.textAlign = "center";
  const m = g.measureText(b.name).width + 12;
  g.fillStyle = "rgba(22,16,8,.92)"; g.fillRect(x + w / 2 - m / 2, top - 8, m, 18);
  g.fillStyle = b.ink || "#ffefc4"; g.fillText(b.name, x + w / 2, top + 5);
}

export const HOLLOWCHIME = {
  title: "Hollow Chime",
  series: "hollow-chime",
  start: ["hc_ridge", 18, 22],
  respawn: ["hc_bell_foundry", 9, 8],
  building: bellHall,
  deathWord: "Chimes cracked",
  endStory: "orig-hollow-chime-7",
  doneGoal: "Every wind-bell along the ridge rings in open unison. Walk the bronze galleries.",
  deathBy: npc("hc_death", "Bellmaster Orin-Chime", 0, 0, "", [], { look: BELL_LOOK("#6b4e22", "#ffe6a6") }),
  deathLine: (n, t) => `${t} Recast #${n + 1}. Wrap wool around your hammer—sharp strikes crack cold valley bronze.`,
  intro: "Bronze chimes hang from cedar eaves across a windy ridge above Hollow Pine. Each foundry hall tunes a different echo back to peace.",
  ending: "You strike the Great Ridge Chime once with a felt-wrapped mallet. Clear copper resonance carries across seven misty hills.",
  scenes: {
    hc_ridge: {
      name: "Hollow Chime Ridge · Wind Avenue",
      w: 36,
      h: 26,
      base: "stone",
      bg: "#17140e",
      tint: "rgba(255,215,125,.08)",
      monster: "clump",
      hounds: [[11, 13], [25, 13], [14, 19], [22, 19]],
      houndLine: "A Discordant Slag-Golem rattles brass shards loose before rebounding down the scree.",
      r: [
        [2, 13, 32, 3, "road"],
        [8, 9, 2, 6, "path"],
        [17, 9, 3, 15, "path"],
        [26, 9, 2, 6, "path"],
        [8, 15, 2, 5, "path"],
        [26, 15, 2, 5, "path"],
      ],
      b: [
        { x: 5, y: 4, w: 8, h: 5, name: "Bronze Bell Foundry", to: "hc_bell_foundry", c: "#664d24", roof: "#382911" },
        { x: 15, y: 4, w: 8, h: 5, name: "The Echo Nave", to: "hc_echo_nave", c: "#4e463a", roof: "#29241c" },
        { x: 24, y: 4, w: 8, h: 5, name: "Clappersmith Shop", to: "hc_clapper_shop", c: "#5a3d28", roof: "#2c1d12" },
        { x: 5, y: 18, w: 8, h: 5, name: "Wind Gallery Loft", to: "hc_wind_galleries", c: "#3c4a58", roof: "#1b242c" },
        { x: 23, y: 18, w: 9, h: 5, name: "Great Chime Spire", to: "hc_spire_crown", c: "#66322c", roof: "#361814" },
      ],
      props: [["lampost", 4, 12], ["lampost", 15, 12], ["lampost", 22, 12], ["lampost", 32, 12], ["monument", 18, 16], ["bench", 14, 12]],
      npcs: [
        npc("hc_orin", "Bellmaster Orin-Chime", 17, 14, "orig-hollow-chime", [
          "The seventh bronze chime cracked three winters ago. Visit the Foundry to borrow a tuning mallet before climbing the Spire.",
        ], { look: BELL_LOOK("#6b4e22", "#ffe6a6") }),
      ],
      doors: [],
    },
    hc_bell_foundry: {
      name: "Bronze Bell Foundry · Mold Floor",
      room: 1,
      w: 18,
      h: 10,
      base: "kiln",
      bg: "#1c130c",
      props: [["fire", 3, 2], ["fire", 14, 2], ["kilnring", 8, 2], ["table", 11, 6]],
      npcs: [
        npc("hc_founder_bren", "Founder Bren", 7, 4, "orig-hollow-chime-2", [
          "Keep this heavy rawhide tuning mallet—calms runaway copper vibration on a single blow.",
        ], { giveWeapon: "hollow_chime_mallet", look: BELL_LOOK("#704220", "#ffe0b2") }),
      ],
      doors: [],
    },
    hc_echo_nave: {
      name: "The Echo Nave · Cedar Vault",
      room: 1,
      w: 17,
      h: 10,
      base: "wood",
      bg: "#15120d",
      props: [["bench", 4, 3], ["bench", 12, 3], ["kilnring", 8, 2], ["book", 4, 7]],
      npcs: [
        npc("hc_nave_cantor", "Cantor Mirei", 8, 4, "orig-hollow-chime-3", [
          "Every whisper inside this nave returns ten seconds later free of fear.",
        ], { look: BELL_LOOK("#5c4a38", "#f8eedc") }),
      ],
      doors: [],
    },
    hc_clapper_shop: {
      name: "Clappersmith Shop · Cast Iron & Silk",
      room: 1,
      w: 17,
      h: 10,
      base: "stone",
      bg: "#14110e",
      props: [["desk", 4, 2], ["cabinet", 12, 2], ["table", 8, 5], ["lampost", 3, 7]],
      npcs: [
        npc("hc_clapper_smith", "Artisan Jory", 8, 4, "orig-hollow-chime-4", [
          "Felt wraps, brass pins, oak pegs—small things nobody sees from below that decide whether a bell comforts or startles.",
        ], { look: BELL_LOOK("#66482c", "#fff0d0") }),
      ],
      doors: [],
    },
    hc_wind_galleries: {
      name: "Wind Gallery Loft · Copper Carillon",
      room: 1,
      w: 17,
      h: 10,
      base: "gold",
      bg: "#10161c",
      props: [["kilnring", 4, 2], ["kilnring", 12, 2], ["lampost", 3, 7], ["lampost", 13, 7]],
      npcs: [
        npc("hc_wind_keeper", "Tuner Nessa-Chime", 8, 4, "orig-hollow-chime-5", [
          "Hang four small wind-tongues facing north—you'll hear morning coming half an hour early.",
        ], { look: BELL_LOOK("#3a5268", "#d8f0ff") }),
      ],
      doors: [],
    },
    hc_spire_crown: {
      name: "Great Chime Spire · Seventh Bell",
      room: 1,
      w: 19,
      h: 11,
      base: "gold",
      bg: "#19100c",
      tint: "rgba(255,205,95,.1)",
      props: [["monument", 3, 2], ["monument", 15, 2], ["kilnring", 9, 2], ["fire", 4, 7]],
      npcs: [
        npc("hc_boss_npc", "The Uncast Carillon", 9, 4, "orig-hollow-chime-6", [
          "Seven spinning bronze rims screeching out of key until struck into peaceful pitch.",
        ], { art: "kilnring", verb: "Face", boss: "hollow_chime_boss" }),
        npc("hc_spire_elder", "Bellmaster Orin (Spire)", 14, 6, "orig-hollow-chime-7", [
          "Strike gently on three and let the ridge rest.",
        ], { look: BELL_LOOK("#6b4e22", "#ffe6a6") }),
      ],
      doors: [],
    },
  },
  quest: [
    { id: "hc_q1", title: "Foundry Tuning", who: "hc_orin", goal: "Meet Bellmaster Orin-Chime on Hollow Chime Ridge.", say: "Step into Bronze Bell Foundry so Founder Bren can fit you with a rawhide tuning mallet.", btn: "Enter foundry", story: "orig-hollow-chime" },
    { id: "hc_q2", title: "Rawhide Mallet", who: "hc_founder_bren", goal: "Claim the tuning mallet from Founder Bren.", say: "Check the Clappersmith Shop and Wind Gallery Loft before facing the Uncast Carillon in the Spire.", btn: "Take mallet", story: "orig-hollow-chime-2" },
    { id: "hc_q3", title: "Carillon Wind-Tongues", who: "hc_wind_keeper", goal: "Tune the copper carillon with Nessa-Chime in Wind Gallery Loft.", say: "The Great Chime Spire is ringing wildly now—strike cleanly to bring the seventh bronze rim back to pitch.", btn: "Listen close", story: "orig-hollow-chime-5" },
    { id: "hc_q4", title: "Calm the Carillon", who: "hc_boss_npc", goal: "Tune the Uncast Carillon inside Great Chime Spire.", say: "Settle all seven spinning chimes into clear mountain morning peace.", btn: "Strike true", story: "orig-hollow-chime-7" },
  ],
  relics: [
    { id: "r_hc_tuning_fork", s: "hc_ridge", x: 18, y: 12, name: "Cedar Pitch-Fork", text: "Rings an unhurried A-flat whenever wind blows from Hollow Pine.", story: "orig-hollow-chime" },
    { id: "r_hc_bronze_ingot", s: "hc_bell_foundry", x: 13, y: 6, name: "Warm Bell-Bronze Slug", text: "Smells of beeswax molds and dry pine charcoal.", story: "orig-hollow-chime-2" },
    { id: "r_hc_nave_psalter", s: "hc_echo_nave", x: 12, y: 6, name: "Unruled Scorebook", text: "Every page holds two breaths and one clean rest.", story: "orig-hollow-chime-3" },
    { id: "r_hc_felt_collar", s: "hc_clapper_shop", x: 12, y: 6, name: "Muffled Felt Pin", text: "Softens midnight chimes so sleeping birds stay roosted.", story: "orig-hollow-chime-4" },
    { id: "r_hc_wind_tongue", s: "hc_wind_galleries", x: 9, y: 6, name: "Hammered Copper Vane", text: "Spins gently even on windless summer nights.", story: "orig-hollow-chime-5" },
    { id: "r_hc_seventh_clapper", s: "hc_spire_crown", x: 13, y: 4, name: "Seventh Sanctuary Clapper", text: "Cools cleanly at sunset after ringing true.", story: "orig-hollow-chime-7" },
  ],
};
