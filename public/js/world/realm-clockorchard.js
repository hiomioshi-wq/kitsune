// Clockwork Orchard — 8 walkable scenes, 6 relics, 4 quests, 1 boss, 1 weapon, and 3 interactive activities.
// Covers orig-clockwork-orchard..3, orig-petal-clockmakers-2, and orig-the-memory-greenhouse..2.
const npc = (id, name, x, y, story, lines, o = {}) => ({ id, cast: null, name, x, y, story, lines, ...o });
const CO_LOOK = (c, a, h = "#4a2c14") => ({ c, a, st: 4, sk: 2, h, e: "#123", f: "coat" });

function orchardArt(g, b) {
  const x = b.x * 32, y = b.y * 32, w = b.w * 32, h = b.h * 32, top = y + h * .34, dx = (b.x + Math.floor(b.w / 2) + .5) * 32;
  g.fillStyle = "rgba(0,0,0,.28)"; g.fillRect(x + 4, y + h - 4, w, 9);
  g.fillStyle = b.c || "#664828"; g.fillRect(x, top, w, h * .66);
  g.strokeStyle = "#2b1c0e"; g.lineWidth = 3; g.strokeRect(x, top, w, h * .66);
  g.fillStyle = b.roof || "#3a2814";
  g.beginPath(); g.moveTo(x - 6, top + 3); g.lineTo(x + w / 2, y - 6); g.lineTo(x + w + 6, top + 3); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#ffe8b0"; g.fillRect(dx - 11, y + h - 29, 22, 29); g.strokeRect(dx - 11, y + h - 29, 22, 29);
  g.fillStyle = "#ffd86b"; g.fillRect(x + 12, top + 12, 13, 14); g.fillRect(x + w - 25, top + 12, 13, 14);
  g.font = "800 11px system-ui"; g.textAlign = "center";
  const m = g.measureText(b.name).width + 12;
  g.fillStyle = "rgba(28,18,8,.92)"; g.fillRect(x + w / 2 - m / 2, top - 8, m, 18);
  g.fillStyle = b.ink || "#ffefc4"; g.fillText(b.name, x + w / 2, top + 5);
}

export const CLOCKORCHARD = {
  title: "Clockwork Orchard",
  series: "clockwork-orchard",
  start: ["co_grove", 19, 22],
  respawn: ["co_ticking_tree", 9, 8],
  building: orchardArt,
  deathWord: "Wound twelve chimes behind harvest",
  endStory: "orig-clockwork-orchard-3",
  doneGoal: "Silence the runaway Orchard Alarm after planting Niko's brass seed beside the Memory Greenhouse.",
  deathBy: npc("co_death", "Overwound Apple Spring", 0, 0, "orig-clockwork-orchard-3", [], { look: CO_LOOK("#664828", "#ffd86b") }),
  deathLine: (n, t) => `${t} Wind #${n + 1}. Never pluck a ticking apple before its brass flower opens fully.`,
  intro: "Bronze apple trees humming on pocket-watch springs, late tulips timed by petal-clockmakers, and green glasshouses holding yesterday's warmth.",
  ending: "Every apple branch chimes softly in unison as Niko's planted brass seed sends warm golden blossoms across the entire grove.",
  scenes: {
    co_grove: {
      name: "Clockwork Orchard · Brass Espalier Terrace",
      w: 38, h: 26, base: "meadow", bg: "#18140c", tint: "rgba(255,216,107,.08)",
      monster: "follower", hounds: [[11, 13], [27, 13], [14, 19], [24, 19]],
      houndLine: "A brass pruning spring snapped loose down the gravel row.",
      r: [
        [2, 13, 34, 3, "path"],
        [7, 9, 2, 5, "path"], [18, 9, 3, 15, "path"], [28, 9, 2, 5, "path"],
        [6, 15, 2, 5, "path"], [13, 15, 2, 5, "path"], [25, 15, 2, 5, "path"], [32, 15, 2, 5, "path"],
      ],
      b: [
        { x: 4, y: 4, w: 7, h: 5, name: "Ticking Apple Shed", to: "co_ticking_tree", c: "#664828" },
        { x: 15, y: 4, w: 8, h: 5, name: "Oldest Living Root", to: "co_brass_root", c: "#4e5c30" },
        { x: 26, y: 4, w: 8, h: 5, name: "Mika's Tulip Clock", to: "co_tulip_clock", c: "#7a3b52" },
        { x: 3, y: 18, w: 7, h: 5, name: "Memory Greenhouse", to: "co_mem_greenhouse", c: "#2f6244" },
        { x: 11, y: 18, w: 7, h: 5, name: "Winter Glass Pane", to: "co_winter_pane", c: "#3a5c68" },
        { x: 22, y: 18, w: 7, h: 5, name: "Mainspring Chime Shed", to: "co_chime_shed", c: "#5a4828" },
        { x: 30, y: 18, w: 7, h: 5, name: "Orchard Alarm Belfry", to: "co_alarm_spire", c: "#6a3a1c" },
      ],
      props: [["tree", 4, 12], ["lampost", 16, 12], ["lampost", 22, 12], ["tree", 34, 12], ["bench", 19, 16]],
      npcs: [
        npc("co_niko", "Niko (Listening to Apples)", 17, 14, "orig-clockwork-orchard", [
          "The red pippin in the north shed is ticking like a pocket watch—check there first before opening the greenhouse.",
        ], { look: CO_LOOK("#664828", "#ffe8b0") }),
        npc("co_seed_act", "Oldest Grafting Planter", 21, 14, "orig-clockwork-orchard-2", [
          "Set fresh brass compost cleanly around the orchard roots.",
        ], { art: "monument", verb: "Plant", look: CO_LOOK("#ffd86b", "#e8ffe0") }),
      ],
      doors: [],
    },
    co_ticking_tree: {
      name: "Ticking Apple Shed · First Brass Pippin",
      room: 1, w: 18, h: 10, base: "wood", bg: "#18140c",
      props: [["tree", 3, 2], ["desk", 8, 2], ["bench", 4, 7]],
      npcs: [
        npc("co_pruner_bram", "Orchardist Bram-Clock", 7, 5, "orig-clockwork-orchard", [
          "Carry these Clockwork Brass Shears cleanly so runaway mainspring blossoms don't lock the boughs.",
        ], { giveWeapon: "co_brass_pruner", look: CO_LOOK("#664828", "#ffd86b") }),
      ],
      doors: [],
    },
    co_brass_root: {
      name: "Oldest Living Tree · Brass Seed Bed",
      room: 1, w: 17, h: 10, base: "meadow", bg: "#121a10",
      props: [["tree", 3, 2], ["tree", 13, 2], ["bench", 8, 7]],
      npcs: [
        npc("co_root_keeper", "Niko at the Elder Tree", 8, 5, "orig-clockwork-orchard-2", [
          "Once the brass seed touches deep soil, the oldest oak leaves start chiming on the half-hour!",
        ], { look: CO_LOOK("#4e5c30", "#ffe8b0") }),
      ],
      doors: [],
    },
    co_tulip_clock: {
      name: "Mika's Petal Clockworks · Shy Tulip Room",
      room: 1, w: 17, h: 10, base: "meadow", bg: "#1a1018",
      props: [["desk", 8, 2], ["tree", 3, 2], ["tree", 13, 2]],
      npcs: [
        npc("co_mika", "Mika the Petal Clockmaker", 8, 5, "orig-petal-clockmakers-2", [
          "Keep this pendular spring gentle—if we slow the escapement, the shy late blossom finally opens!",
        ], { look: CO_LOOK("#7a3b52", "#ffd8e8") }),
        npc("co_petal_act", "Tulip Escapement Weight", 13, 5, "orig-petal-clockmakers-2", [
          "Nudge the porcelain tulip clock five beats slower.",
        ], { art: "cabinet", verb: "Slow", look: SW_LOOK_SAFE("#ff8fb8") }),
      ],
      doors: [],
    },
    co_mem_greenhouse: {
      name: "The Memory Greenhouse · Seed of Yesterday",
      room: 1, w: 17, h: 10, base: "glass", bg: "#0e1d14",
      props: [["tree", 3, 2], ["tree", 13, 2], ["bench", 8, 7]],
      npcs: [
        npc("co_ari", "Ari of the Memory Greenhouse", 8, 5, "orig-the-memory-greenhouse", [
          "A seed holding one warm summer afternoon doesn't ask to freeze time—it asks what to carry forward.",
        ], { look: CO_LOOK("#2f6244", "#d8ffe8") }),
      ],
      doors: [],
    },
    co_winter_pane: {
      name: "Winter Glass Pane · Warm Memory Bed",
      room: 1, w: 17, h: 10, base: "frost", bg: "#101a24",
      props: [["lampost", 3, 2], ["lampost", 13, 2], ["bench", 8, 7]],
      npcs: [
        npc("co_winter_keeper", "Ari's Winter Bench", 8, 5, "orig-the-memory-greenhouse-2", [
          "Keep the hearth warmth from that snowy day safely tucked while letting the hard goodbye pass.",
        ], { look: CO_LOOK("#3a5c68", "#bfe8ff") }),
      ],
      doors: [],
    },
    co_chime_shed: {
      name: "Mainspring Chime Shed · Hourly Gears",
      room: 1, w: 17, h: 10, base: "stone", bg: "#181410",
      props: [["cabinet", 3, 2], ["cabinet", 13, 2], ["table", 8, 3]],
      npcs: [
        npc("co_wind_act", "Master Orchard Pendulum", 8, 5, "orig-clockwork-orchard-3", [
          "Oil and synchronize the twelve orchard bough pendulums before sunset alarm sounds.",
        ], { art: "monument", verb: "Synchronize", look: CO_LOOK("#5a4828", "#ffd86b") }),
      ],
      doors: [],
    },
    co_alarm_spire: {
      name: "Orchard Alarm Belfry · Noon Chiming Spire",
      room: 1, w: 19, h: 11, base: "wood", bg: "#1a100c",
      props: [["lampost", 3, 2], ["lampost", 15, 2], ["monument", 9, 2], ["bench", 4, 7]],
      npcs: [
        npc("co_boss_npc", "The Orchard Alarm", 9, 4, "orig-clockwork-orchard-3", [
          "Thirty synchronized bronze apples ringing wild alarms across every terraced branch.",
        ], { art: "monument", verb: "Quiet", boss: "co_orchard_alarm" }),
        npc("co_tamsin_end", "Orchardist Tamsin-Clock", 14, 6, "orig-clockwork-orchard-3", [
          "Listen—every apple rings on the hour gently now, right beside the late-opening tulip blossoms.",
        ], { look: CO_LOOK("#6a3a1c", "#ffe8b0") }),
      ],
      doors: [],
    },
  },
  quest: [
    { id: "co_q1", title: "The Apple That Ticked", who: "co_niko", goal: "Meet Niko in the Brass Espalier Terrace.", say: "Fetch the Clockwork Brass Shears from Bram-Clock in the Ticking Apple Shed.", btn: "Inspect bark", story: "orig-clockwork-orchard" },
    { id: "co_q2", title: "The Late Blossom", who: "co_mika", goal: "Visit Mika inside Petal Clockworks.", say: "Slow the porcelain tulip pendulum, then check Ari's Memory Greenhouse south.", btn: "Ease spring", story: "orig-petal-clockmakers-2" },
    { id: "co_q3", title: "Seed of Yesterday", who: "co_ari", goal: "Speak with Ari in the Memory Greenhouse.", say: "Visit the Winter Glass Pane and synchronize the Mainspring Chime Shed east.", btn: "Carry warmth", story: "orig-the-memory-greenhouse" },
    { id: "co_q4", title: "The Orchard Alarm", who: "co_boss_npc", goal: "Quiet The Orchard Alarm inside the Belfry.", say: "Tune down the runaway chiming apples so Niko's planted brass seed settles in peace.", btn: "Mute alarm", story: "orig-clockwork-orchard-3" },
  ],
  relics: [
    { id: "r_co_tickingapple", s: "co_grove", x: 19, y: 12, name: "Wound Bronze Pippin", text: "Ticks softly sixty beats per minute inside your satchel.", story: "orig-clockwork-orchard" },
    { id: "r_co_brassseed", s: "co_brass_root", x: 12, y: 6, name: "Sprouting Brass Acorn-Seed", text: "Sent golden clockwork tendrils under the elder oak.", story: "orig-clockwork-orchard-2" },
    { id: "r_co_tulipgear", s: "co_tulip_clock", x: 12, y: 6, name: "Mika's Slow Escapement", text: "Lets late buds open smoothly without rushing.", story: "orig-petal-clockmakers-2" },
    { id: "r_co_yesterdayseed", s: "co_mem_greenhouse", x: 12, y: 6, name: "Warm Afternoon Seedpod", text: "Smells faintly of June clover and porch rain.", story: "orig-the-memory-greenhouse" },
    { id: "r_co_winterhearth", s: "co_winter_pane", x: 12, y: 6, name: "Frosted Hearth Memory Pane", text: "Holds winter warmth safely behind garden glass.", story: "orig-the-memory-greenhouse-2" },
    { id: "r_co_chimebell", s: "co_alarm_spire", x: 13, y: 4, name: "Orchard Unison Clapper", text: "Silenced thirty runaway alarms on one clean chime.", story: "orig-clockwork-orchard-3" },
  ],
};

function SW_LOOK_SAFE(a) { return { c: "#7a3b52", a, st: 4, sk: 2, h: "#2a1820", e: "#123", f: "smart" }; }

export function createClockworkOrchard(st, ctx) {
  const co = (st.clockOrchard ||= { planted: false, petalSlowed: false, synced: false });

  function interact(e) {
    if (e.id === "co_seed_act" && !co.planted) {
      ctx.say(e, "Press fresh gold leaf mulch around Niko's planted brass seed?", [
        ["Tend Brass Seed (+55 mon)", () => {
          co.planted = true; ctx.reward(55); ctx.save(); ctx.ping("done");
          ctx.say(e, "Tiny copper blossoms unfurl cleanly up the elder trunk! (+55 mon)");
        }, 1],
      ]);
      return true;
    }
    if (e.id === "co_petal_act" && !co.petalSlowed) {
      ctx.say(e, "Adjust Mika's tulip clock five beats slower so shy buds open?", [
        ["Slow Escapement (+55 mon)", () => {
          co.petalSlowed = true; ctx.reward(55); ctx.save(); ctx.ping("done");
          ctx.say(e, "Pink tulip petals part cleanly as the pendulum relaxes! (+55 mon)");
        }, 1],
      ]);
      return true;
    }
    if (e.id === "co_wind_act" && !co.synced) {
      ctx.say(e, "Lubricate and synchronize all twelve orchard pendulums in Mainspring Shed?", [
        ["Sync Twelve Pendulums (+65 mon)", () => {
          co.synced = true; ctx.reward(65); ctx.save(); ctx.ping("done");
          ctx.say(e, "All twelve gear-trains settle into gentle unhurried rhythm! (+65 mon)");
        }, 1],
      ]);
      return true;
    }
    return false;
  }

  return { interact, journal: () => co };
}
