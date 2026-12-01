// Foxglove Ferry — Fog Crossing, Lantern Pier & Far Boathouse Book Realm
const npc = (id, name, x, y, story, lines, o = {}) => ({ id, cast: null, name, x, y, story, lines, ...o });
const FERRY_LOOK = (c, a, h = "#262030") => ({ c, a, st: 4, sk: 2, h, e: "#234", f: "coat" });

function riverBuilding(g, b) {
  const x = b.x * 32, y = b.y * 32, w = b.w * 32, h = b.h * 32, top = y + h * .34, dx = (b.x + Math.floor(b.w / 2) + .5) * 32;
  g.fillStyle = "rgba(0,0,0,.3)"; g.fillRect(x + 4, y + h - 4, w, 9);
  g.fillStyle = b.c || "#463254"; g.fillRect(x, top, w, h * .66);
  g.strokeStyle = "#140d1c"; g.lineWidth = 3; g.strokeRect(x, top, w, h * .66);
  g.fillStyle = b.roof || "#251832";
  g.beginPath(); g.moveTo(x - 6, top + 3); g.lineTo(x + w / 2, y - 6); g.lineTo(x + w + 6, top + 3); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#52321e"; g.fillRect(dx - 11, y + h - 29, 22, 29); g.strokeRect(dx - 11, y + h - 29, 22, 29);
  g.fillStyle = "#f4b8ff"; g.fillRect(x + 12, top + 12, 13, 14); g.fillRect(x + w - 25, top + 12, 13, 14);
  g.font = "800 11px system-ui"; g.textAlign = "center";
  const m = g.measureText(b.name).width + 12;
  g.fillStyle = "rgba(18,10,26,.92)"; g.fillRect(x + w / 2 - m / 2, top - 8, m, 18);
  g.fillStyle = b.ink || "#f8dcf8"; g.fillText(b.name, x + w / 2, top + 5);
}

export const FOXGLOVEFERRY = {
  title: "Foxglove Ferry",
  series: "foxglove-ferry",
  start: ["ff_landing", 18, 22],
  respawn: ["ff_ticket_house", 9, 8],
  building: riverBuilding,
  deathWord: "Crossings drifted",
  endStory: "orig-foxglove-ferry-8",
  doneGoal: "Both riverbanks share one purple lantern line. Row gently across quiet tidewater.",
  deathBy: npc("ff_death", "Ferryman Soren-Fox", 0, 0, "", [], { look: FERRY_LOOK("#4a2d5e", "#f6d8ff") }),
  deathLine: (n, t) => `${t} Toll #${n + 1}. Keep one dry foxglove bloom in your coat pocket—only the polite ripples reach the far dock.`,
  intro: "Purple foxglove bells nod along wooden moorings under low evening mist. Every flat-bottom ferry carries two lanterns—one for names remembered, one for names gently left ashore.",
  ending: "You hang the paired river lantern in the Far Boathouse. Midnight mist clears off every jetty cleanly from bank to bank.",
  scenes: {
    ff_landing: {
      name: "Foxglove Ferry Landing · Riverbank",
      w: 36,
      h: 26,
      base: "stone",
      bg: "#110d1a",
      tint: "rgba(210,130,245,.08)",
      monster: "follower",
      hounds: [[11, 13], [25, 13], [14, 19], [22, 19]],
      houndLine: "A Fog-Drift Tollhound nudges your lantern coin away into tall river grass.",
      r: [
        [2, 13, 32, 3, "road"],
        [8, 9, 2, 6, "path"],
        [17, 9, 3, 15, "path"],
        [26, 9, 2, 6, "path"],
        [8, 15, 2, 5, "path"],
        [26, 15, 2, 5, "path"],
      ],
      b: [
        { x: 5, y: 4, w: 8, h: 5, name: "River Ticket House", to: "ff_ticket_house", c: "#4b305c", roof: "#261630" },
        { x: 15, y: 4, w: 8, h: 5, name: "Foxglove Lantern Pier", to: "ff_lantern_pier", c: "#344e5e", roof: "#172730" },
        { x: 24, y: 4, w: 8, h: 5, name: "Fog Reed-Bed Shed", to: "ff_fog_reedbed", c: "#2f5444", roof: "#14261f" },
        { x: 5, y: 18, w: 8, h: 5, name: "Anchored Bell Barge", to: "ff_bell_barge", c: "#543c2c", roof: "#2a1c14" },
        { x: 23, y: 18, w: 9, h: 5, name: "Far Boathouse Sanctum", to: "ff_far_boathouse", c: "#542246", roof: "#290e22" },
      ],
      props: [["lampost", 4, 12], ["lampost", 15, 12], ["lampost", 22, 12], ["lampost", 32, 12], ["canoe", 3, 21], ["plant", 18, 16]],
      npcs: [
        npc("ff_soren", "Ferryman Soren-Fox", 17, 14, "orig-foxglove-ferry", [
          "Every crossing requires one honest story inside the River Ticket House before the Far Boathouse unbolts its mooring chain.",
        ], { look: FERRY_LOOK("#4a2d5e", "#f6d8ff") }),
      ],
      doors: [],
    },
    ff_ticket_house: {
      name: "River Ticket House · Toll Window",
      room: 1,
      w: 18,
      h: 10,
      base: "wood",
      bg: "#17111e",
      props: [["desk", 4, 2], ["cabinet", 12, 2], ["bench", 4, 6], ["bench", 13, 6], ["lampost", 2, 2]],
      npcs: [
        npc("ff_ticket_clerk", "Purser Maren-Fox", 7, 4, "orig-foxglove-ferry-2", [
          "Keep this weighted oaken oar-pike—keeps midnight river reeds from tangling your boots.",
        ], { giveWeapon: "foxglove_oar_pike", look: FERRY_LOOK("#5c3670", "#ffdefa") }),
      ],
      doors: [],
    },
    ff_lantern_pier: {
      name: "Foxglove Lantern Pier · Jetty Two",
      room: 1,
      w: 17,
      h: 10,
      base: "wood",
      bg: "#0e161d",
      props: [["canoe", 3, 2], ["canoe", 13, 2], ["lampost", 8, 2], ["plant", 4, 7]],
      npcs: [
        npc("ff_pier_keeper", "Watchman Theo", 9, 5, "orig-foxglove-ferry-3", [
          "Wild foxgloves glow pale magenta whenever a returning passenger steps off onto dry timber.",
        ], { look: FERRY_LOOK("#365066", "#d8ecff") }),
      ],
      doors: [],
    },
    ff_fog_reedbed: {
      name: "Fog Reed-Bed Shed · Dry Oars",
      room: 1,
      w: 17,
      h: 10,
      base: "linoG",
      bg: "#0e1915",
      props: [["rack", 3, 2], ["rack", 13, 2], ["plant", 8, 2], ["table", 8, 6]],
      npcs: [
        npc("ff_reed_weaver", "Oarwright Calla", 8, 4, "orig-foxglove-ferry-4", [
          "Peel river reeds slowly and weave two knots: one holds the lantern dry, one guides the bell barge home.",
        ], { look: FERRY_LOOK("#2f5848", "#d8f8e8") }),
      ],
      doors: [],
    },
    ff_bell_barge: {
      name: "Anchored Bell Barge · Channel buoy",
      room: 1,
      w: 17,
      h: 10,
      base: "stone",
      bg: "#18130e",
      props: [["kilnring", 8, 2], ["bench", 4, 6], ["bench", 12, 6], ["book", 12, 2]],
      npcs: [
        npc("ff_bell_ringer", "Pilot Hal", 8, 4, "orig-foxglove-ferry-5", [
          "Strike the bronze ferry bell twice for clear stars, once when mist hides the opposite willow bank.",
        ], { look: FERRY_LOOK("#5c4430", "#fff0d2") }),
      ],
      doors: [],
    },
    ff_far_boathouse: {
      name: "Far Boathouse Sanctum · Horizon Berth",
      room: 1,
      w: 19,
      h: 11,
      base: "carpet",
      bg: "#160c18",
      tint: "rgba(240,145,255,.1)",
      props: [["monument", 3, 2], ["monument", 15, 2], ["canoe", 4, 7], ["lampost", 15, 7]],
      npcs: [
        npc("ff_boss_npc", "The Mist-Oar Ferryman", 9, 4, "orig-foxglove-ferry-7", [
          "Twelve spectral oars turning slowly under a crown of blooming purple foxglove.",
        ], { art: "armor", verb: "Face", boss: "foxglove_ferryman_boss" }),
        npc("ff_far_keeper", "Ferryman Soren (Far Pier)", 14, 6, "orig-foxglove-ferry-8", [
          "Hang the final lantern cleanly once the oars fall still.",
        ], { look: FERRY_LOOK("#4a2d5e", "#f6d8ff") }),
      ],
      doors: [],
    },
  },
  quest: [
    { id: "ff_q1", title: "Toll for the Fog", who: "ff_soren", goal: "Greet Ferryman Soren-Fox on Foxglove Ferry Landing.", say: "Step into the River Ticket House first—Purser Maren-Fox keeps heavy oak pike-oars ready for new deckhands.", btn: "Visit ticket house", story: "orig-foxglove-ferry" },
    { id: "ff_q2", title: "Weighted Oar-Pike", who: "ff_ticket_clerk", goal: "Speak with Purser Maren-Fox inside River Ticket House.", say: "Check the Fog Reed-Bed Shed and Anchored Bell Barge before boarding the Far Boathouse crossing.", btn: "Claim the oar-pike", story: "orig-foxglove-ferry-2" },
    { id: "ff_q3", title: "Channel Buoy Chime", who: "ff_bell_ringer", goal: "Ring the channel signal with Pilot Hal on Anchored Bell Barge.", say: "Clean tone across the channel! Head east to the Far Boathouse Sanctum whenever you're ready.", btn: "Sound the bell", story: "orig-foxglove-ferry-5" },
    { id: "ff_q4", title: "Unchain the Far Berth", who: "ff_boss_npc", goal: "Face the Mist-Oar Ferryman inside the Far Boathouse Sanctum.", say: "Settle the phantom oars and light the far shore for returning skiffs.", btn: "Calm the crossing", story: "orig-foxglove-ferry-8" },
  ],
  relics: [
    { id: "r_ff_flower_press", s: "ff_landing", x: 18, y: 12, name: "Pressed Purple Foxglove", text: "Dried inside a ferry timetable from nineteen-thirty-two.", story: "orig-foxglove-ferry" },
    { id: "r_ff_brass_token", s: "ff_ticket_house", x: 12, y: 6, name: "Two-Way Ferry Penny", text: "Stamped PAYS BOTH SHORES along the rim.", story: "orig-foxglove-ferry-2" },
    { id: "r_ff_lantern_hook", s: "ff_lantern_pier", x: 8, y: 6, name: "Wrought Pier Hook", text: "Keeps storm-candles dry above high autumn swells.", story: "orig-foxglove-ferry-3" },
    { id: "r_ff_reed_knot", s: "ff_fog_reedbed", x: 12, y: 6, name: "Braided River Reed", text: "Glows warm lavender in deep channel fog.", story: "orig-foxglove-ferry-4" },
    { id: "r_ff_buoy_clapper", s: "ff_bell_barge", x: 12, y: 6, name: "Channel Bronze Clapper", text: "Rings an octave lower at slack tide.", story: "orig-foxglove-ferry-5" },
    { id: "r_ff_paired_lamp", s: "ff_far_boathouse", x: 13, y: 4, name: "Paired Shore Lantern", text: "Shines cleanly across mist regardless of wind direction.", story: "orig-foxglove-ferry-8" },
  ],
};
