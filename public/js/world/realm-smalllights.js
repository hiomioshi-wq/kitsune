// River of Small Lights — 6 walkable scenes covering orig-river-of-small-lights-2..6 and orig-the-tide-garden
const npc = (id, name, x, y, story, lines, o = {}) => ({ id, cast: null, name, x, y, story, lines, ...o });
const SL_LOOK = (c, a, h = "#1f3830") => ({ c, a, st: 4, sk: 2, h, e: "#123", f: "coat" });

function riverArt(g, b) {
  const x = b.x * 32, y = b.y * 32, w = b.w * 32, h = b.h * 32, top = y + h * .34, dx = (b.x + Math.floor(b.w / 2) + .5) * 32;
  g.fillStyle = "rgba(0,0,0,.28)"; g.fillRect(x + 4, y + h - 4, w, 9);
  g.fillStyle = b.c || "#2a5248"; g.fillRect(x, top, w, h * .66);
  g.strokeStyle = "#122420"; g.lineWidth = 3; g.strokeRect(x, top, w, h * .66);
  g.fillStyle = b.roof || "#16302a";
  g.beginPath(); g.moveTo(x - 6, top + 3); g.lineTo(x + w / 2, y - 6); g.lineTo(x + w + 6, top + 3); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#ffe8b0"; g.fillRect(dx - 11, y + h - 29, 22, 29); g.strokeRect(dx - 11, y + h - 29, 22, 29);
  g.fillStyle = "#ffcf70"; g.fillRect(x + 12, top + 12, 13, 14); g.fillRect(x + w - 25, top + 12, 13, 14);
  g.font = "800 11px system-ui"; g.textAlign = "center";
  const m = g.measureText(b.name).width + 12;
  g.fillStyle = "rgba(12,26,22,.92)"; g.fillRect(x + w / 2 - m / 2, top - 8, m, 18);
  g.fillStyle = b.ink || "#ffecc8"; g.fillText(b.name, x + w / 2, top + 5);
}

export const SMALLLIGHTS = {
  title: "River of Small Lights",
  series: "small-lights",
  start: ["sl_bank", 18, 22],
  respawn: ["sl_spring", 9, 8],
  building: riverArt,
  deathWord: "Carried downstream into fog",
  endStory: "orig-river-of-small-lights-6",
  doneGoal: "Cross the Quiet Bank beside Bo and guide the lantern procession safely home.",
  deathBy: npc("sl_death", "Upstream Fog Drift", 0, 0, "orig-river-of-small-lights-3", [], { look: SL_LOOK("#2a5248", "#ffcf70") }),
  deathLine: (n, t) => `${t} Crossing #${n + 1}. Hold one warm word gently over the river reed line.`,
  intro: "Glowing water lanterns, folded paper crossings, salt-pea vines under the pier, and a quiet ferry bank.",
  ending: "Every waiting lantern drifts out across the Quiet Bank together, lighting the whole bend gold.",
  scenes: {
    sl_bank: {
      name: "River of Small Lights · Lantern Keeper Bend",
      w: 36, h: 26, base: "meadow", bg: "#0e1c18", tint: "rgba(255,207,112,.09)",
      monster: "follower", hounds: [[11, 13], [25, 13], [14, 19], [22, 19]],
      houndLine: "A dark reed shadow drifted across the floating candlewick.",
      r: [[2, 13, 32, 3, "path"], [8, 9, 2, 6, "path"], [17, 9, 3, 15, "path"], [26, 9, 2, 6, "path"], [8, 15, 2, 5, "path"], [26, 15, 2, 5, "path"]],
      b: [
        { x: 5, y: 4, w: 8, h: 5, name: "Mountain Spring Head", to: "sl_spring", c: "#2a5248" },
        { x: 15, y: 4, w: 8, h: 5, name: "The Paper Bridge", to: "sl_paperbridge", c: "#4e4430" },
        { x: 24, y: 4, w: 8, h: 5, name: "Lantern Ferryman's Dock", to: "sl_ferry", c: "#344c58" },
        { x: 5, y: 18, w: 8, h: 5, name: "Jun's Under-Pier Tide Garden", to: "sl_tidegarden", c: "#2e5c3e" },
        { x: 23, y: 18, w: 9, h: 5, name: "The Quiet Bank Crossing", to: "sl_quietbank", c: "#263a48" },
      ],
      props: [["lampost", 4, 12], ["lampost", 15, 12], ["lampost", 22, 12], ["tree", 32, 12], ["bench", 18, 16]],
      npcs: [
        npc("sl_bo", "Bo the Lantern Keeper", 17, 14, "orig-river-of-small-lights-2", [
          "One glowing word spoken aloud brings lost stream lanterns back together—climb north to the Mountain Spring first.",
        ], { look: SL_LOOK("#2a5248", "#ffe8b0") }),
      ],
      doors: [],
    },
    sl_spring: {
      name: "Mountain Spring Head · First Candle",
      room: 1, w: 18, h: 10, base: "pool", bg: "#0d1f1c",
      props: [["tree", 3, 2], ["tree", 14, 2], ["bench", 4, 7]],
      npcs: [
        npc("sl_spring_guide", "Upstream Spring Watcher", 7, 5, "orig-river-of-small-lights-3", [
          "Take this Brass Lantern Ferry-Oar—it parts dark eddies softly without tipping a single paper flame.",
        ], { giveWeapon: "sl_lantern_oar", look: SL_LOOK("#2a5248", "#ffcf70") }),
      ],
      doors: [],
    },
    sl_paperbridge: {
      name: "The Paper Bridge · Glowing Crossing",
      room: 1, w: 17, h: 10, base: "paper", bg: "#1a1812",
      props: [["lampost", 3, 2], ["lampost", 13, 2], ["bench", 8, 7]],
      npcs: [
        npc("sl_bridge_folder", "Bridge-Folder Ren", 8, 5, "orig-river-of-small-lights-4", [
          "Crease the river chart right along the shallows and the whole arch lights evenly from below.",
        ], { look: SL_LOOK("#4e4430", "#ffe8b0") }),
      ],
      doors: [],
    },
    sl_ferry: {
      name: "Lantern Ferryman's Dock · Story Toll",
      room: 1, w: 17, h: 10, base: "wood", bg: "#101a22",
      props: [["canoe", 3, 2], ["lampost", 13, 2], ["bench", 8, 7]],
      npcs: [
        npc("sl_ferryman", "The Lantern Ferryman", 8, 5, "orig-river-of-small-lights-5", [
          "No brass coins on this punt—tell me one true story from upstream and the far bank opens.",
        ], { look: SL_LOOK("#344c58", "#ffcf70") }),
      ],
      doors: [],
    },
    sl_tidegarden: {
      name: "Jun's Tide Garden · Salt Pea Vines",
      room: 1, w: 17, h: 10, base: "meadow", bg: "#0e1d14",
      props: [["tree", 3, 2], ["tree", 13, 2], ["bench", 8, 7]],
      npcs: [
        npc("sl_jun", "Jun the Salt-Pea Gardener", 8, 5, "orig-the-tide-garden", [
          "Even beneath the mossy pilings, one stubborn salt-pea vine kept blooming after high tide!",
        ], { look: SL_LOOK("#2e5c3e", "#d8ffe8") }),
      ],
      doors: [],
    },
    sl_quietbank: {
      name: "The Quiet Bank · Shared Crossing",
      room: 1, w: 19, h: 11, base: "sand", bg: "#0c161e",
      props: [["lampost", 3, 2], ["lampost", 15, 2], ["monument", 9, 2], ["canoe", 14, 7]],
      npcs: [
        npc("sl_boss_npc", "The Unlit River Shadow", 9, 4, "orig-river-of-small-lights-3", [
          "A rolling eddy of wet darkness threatening to snuff the waiting river lanterns before crossing.",
        ], { art: "monument", verb: "Relight", boss: "sl_river_shadow" }),
        npc("sl_bo_end", "Bo at the Quiet Bank", 14, 6, "orig-river-of-small-lights-6", [
          "Ready whenever the last small light joins the line—look how warm the whole bank glows!",
        ], { look: SL_LOOK("#263a48", "#ffcf70") }),
      ],
      doors: [],
    },
  },
  quest: [
    { id: "sl_q1", title: "One Glowing Word", who: "sl_bo", goal: "Meet Bo at Lantern Keeper Bend.", say: "Walk north to the Mountain Spring Head to collect the Lantern Ferry-Oar.", btn: "Take floating candle", story: "orig-river-of-small-lights-2" },
    { id: "sl_q2", title: "The Paper Bridge", who: "sl_bridge_folder", goal: "Fold and light The Paper Bridge.", say: "Trade one honest story with the Lantern Ferryman next door.", btn: "Crease span", story: "orig-river-of-small-lights-4" },
    { id: "sl_q3", title: "Tide Garden Under Pier", who: "sl_jun", goal: "Visit Jun's Tide Garden beneath the pilings.", say: "Bring a sprig of salt peas south to The Quiet Bank Crossing.", btn: "Tend vines", story: "orig-the-tide-garden" },
    { id: "sl_q4", title: "Cross Together", who: "sl_boss_npc", goal: "Dispel the Unlit River Shadow at The Quiet Bank.", say: "Light the crossing beside Bo so all waiting lanterns glide home as one.", btn: "Cross together", story: "orig-river-of-small-lights-6" },
  ],
  relics: [
    { id: "r_sl_word", s: "sl_bank", x: 18, y: 12, name: "River Keeper Word-Slip", text: "Glows warmly whenever floated upstream.", story: "orig-river-of-small-lights-2" },
    { id: "r_sl_springwick", s: "sl_spring", x: 12, y: 6, name: "Spring-Source Lantern", text: "Marks the high trickle where every lamp begins.", story: "orig-river-of-small-lights-3" },
    { id: "r_sl_paperarch", s: "sl_paperbridge", x: 12, y: 6, name: "Folded River Map", text: "Turns gently into a footbridge at dusk.", story: "orig-river-of-small-lights-4" },
    { id: "r_sl_ferrytoken", s: "sl_ferry", x: 12, y: 6, name: "Story-Toll Obol", text: "Carved with an open book instead of a crown.", story: "orig-river-of-small-lights-5" },
    { id: "r_sl_saltpea", s: "sl_tidegarden", x: 12, y: 6, name: "Surviving Salt-Pea Pod", text: "Green as sea glass beneath low-tide boards.", story: "orig-the-tide-garden" },
    { id: "r_sl_quietwick", s: "sl_quietbank", x: 13, y: 4, name: "Quiet Bank Dawn Taper", text: "Never flickers once the lanterns cross together.", story: "orig-river-of-small-lights-6" },
  ],
};
