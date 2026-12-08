// Stationery Sea — 6 walkable scenes covering orig-stationery-sea..4
const npc = (id, name, x, y, story, lines, o = {}) => ({ id, cast: null, name, x, y, story, lines, ...o });
const SS_LOOK = (c, a, h = "#1d3852") => ({ c, a, st: 4, sk: 2, h, e: "#123", f: "coat" });

function stationeryArt(g, b) {
  const x = b.x * 32, y = b.y * 32, w = b.w * 32, h = b.h * 32, top = y + h * .34, dx = (b.x + Math.floor(b.w / 2) + .5) * 32;
  g.fillStyle = "rgba(0,0,0,.28)"; g.fillRect(x + 4, y + h - 4, w, 9);
  g.fillStyle = b.c || "#264e74"; g.fillRect(x, top, w, h * .66);
  g.strokeStyle = "#0e2036"; g.lineWidth = 3; g.strokeRect(x, top, w, h * .66);
  g.fillStyle = b.roof || "#142a48";
  g.beginPath(); g.moveTo(x - 6, top + 3); g.lineTo(x + w / 2, y - 6); g.lineTo(x + w + 6, top + 3); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#ffe8b0"; g.fillRect(dx - 11, y + h - 29, 22, 29); g.strokeRect(dx - 11, y + h - 29, 22, 29);
  g.fillStyle = "#7fd8ff"; g.fillRect(x + 12, top + 12, 13, 14); g.fillRect(x + w - 25, top + 12, 13, 14);
  g.font = "800 11px system-ui"; g.textAlign = "center";
  const m = g.measureText(b.name).width + 12;
  g.fillStyle = "rgba(10,20,38,.92)"; g.fillRect(x + w / 2 - m / 2, top - 8, m, 18);
  g.fillStyle = b.ink || "#dff4ff"; g.fillText(b.name, x + w / 2, top + 5);
}

export const STATIONERYSEA = {
  title: "Stationery Sea",
  series: "stationery-sea",
  start: ["ss_harbor", 18, 22],
  respawn: ["ss_envelope", 9, 8],
  building: stationeryArt,
  deathWord: "Stamped RETURN TO YESTERDAY",
  endStory: "orig-stationery-sea-4",
  doneGoal: "Settle Tomorrow's Postmark inside the Envelope Lighthouse.",
  deathBy: npc("ss_death", "Blue Ink Swell", 0, 0, "orig-stationery-sea", [], { look: SS_LOOK("#264e74", "#7fd8ff") }),
  deathLine: (n, t) => `${t} Postmark #${n + 1}. Keep your wax seal dry when diving below tomorrow's date stamp.`,
  intro: "Blue envelopes unfolding into gentle sea rollers, diving pearls, and a listening harbor whale.",
  ending: "The folded lighthouse beam dries Pip's last postcard cleanly while the harbor whale hums three notes back.",
  scenes: {
    ss_harbor: {
      name: "Stationery Sea · Blue-Envelope Harbor",
      w: 36, h: 26, base: "sand", bg: "#0c182a", tint: "rgba(127,216,255,.08)",
      monster: "follower", hounds: [[11, 13], [25, 13], [14, 19], [22, 19]],
      houndLine: "A folded paper gull swooped at your brass fountain nib.",
      r: [[2, 13, 32, 3, "path"], [8, 9, 2, 6, "path"], [17, 9, 3, 15, "path"], [26, 9, 2, 6, "path"], [8, 15, 2, 5, "path"], [26, 15, 2, 5, "path"]],
      b: [
        { x: 5, y: 4, w: 8, h: 5, name: "Blue Envelope Wharf", to: "ss_envelope", c: "#264e74" },
        { x: 15, y: 4, w: 8, h: 5, name: "Tomorrow's Postmark Reef", to: "ss_postmark", c: "#1d3d5e" },
        { x: 24, y: 4, w: 8, h: 5, name: "The Postcard Whale", to: "ss_whale", c: "#304868" },
        { x: 5, y: 18, w: 8, h: 5, name: "Vellum Wave Breakwater", to: "ss_waves", c: "#2a566a" },
        { x: 23, y: 18, w: 9, h: 5, name: "The Envelope Lighthouse", to: "ss_lighthouse", c: "#34446e" },
      ],
      props: [["lampost", 4, 12], ["lampost", 15, 12], ["lampost", 22, 12], ["canoe", 32, 12], ["bench", 18, 16]],
      npcs: [
        npc("ss_pip", "Pip (With Blue Envelope)", 17, 14, "orig-stationery-sea", [
          "Every drop of writing ink on tomorrow's envelope turned into tidewater—check the Wharf north first.",
        ], { look: SS_LOOK("#264e74", "#ffe8b0") }),
      ],
      doors: [],
    },
    ss_envelope: {
      name: "Blue Envelope Wharf · Tomorrow's Ink",
      room: 1, w: 18, h: 10, base: "paper", bg: "#101c2c",
      props: [["desk", 8, 2], ["cabinet", 3, 2], ["bench", 4, 7]],
      npcs: [
        npc("ss_clerk", "Post-Clerk Soren", 7, 5, "orig-stationery-sea", [
          "Equip this Wax-Seal Envelope Blade before diving under tomorrow's postmark line.",
        ], { giveWeapon: "ss_wax_seal_blade", look: SS_LOOK("#264e74", "#ffd878") }),
      ],
      doors: [],
    },
    ss_postmark: {
      name: "Tomorrow's Postmark Reef · Pearl Drop",
      room: 1, w: 17, h: 10, base: "pool", bg: "#0a1628",
      props: [["monument", 8, 2], ["bench", 4, 7], ["bench", 12, 7]],
      npcs: [
        npc("ss_diver", "Postmark Pearl Diver", 8, 5, "orig-stationery-sea-2", [
          "Yesterday's sunken postmark held a clean white pearl reply tucked inside the adhesive flap.",
        ], { look: SS_LOOK("#1d3d5e", "#bfe8ff") }),
      ],
      doors: [],
    },
    ss_whale: {
      name: "The Postcard Whale · Harbor Sound",
      room: 1, w: 17, h: 10, base: "pool", bg: "#0d1a2c",
      props: [["canoe", 3, 2], ["lampost", 13, 2], ["bench", 8, 7]],
      npcs: [
        npc("ss_whale_reader", "Postcard Reader Yara", 8, 5, "orig-stationery-sea-3", [
          "Read forty postcards aloud slowly—the quiet blue whale remembers every port without leaving home.",
        ], { look: SS_LOOK("#304868", "#ffe8b0") }),
      ],
      doors: [],
    },
    ss_waves: {
      name: "Vellum Wave Breakwater · Folded Jetty",
      room: 1, w: 17, h: 10, base: "sand", bg: "#10202c",
      props: [["lampost", 3, 2], ["lampost", 13, 2], ["bench", 8, 7]],
      npcs: [
        npc("ss_creaser", "Breakwater Folder", 8, 5, "orig-stationery-sea", [
          "Folios dry fastest right beside the Envelope Lighthouse south of the jetty.",
        ], { look: SS_LOOK("#2a566a", "#dff4ff") }),
      ],
      doors: [],
    },
    ss_lighthouse: {
      name: "The Envelope Lighthouse · Tomorrow Lantern",
      room: 1, w: 19, h: 11, base: "stone", bg: "#0c1224",
      props: [["lampost", 3, 2], ["lampost", 15, 2], ["monument", 9, 2], ["desk", 14, 7]],
      npcs: [
        npc("ss_boss_npc", "The Tomorrow Stamp", 9, 4, "orig-stationery-sea-2", [
          "A spinning brass harbor cancel-stamp throwing cobalt waves across folded letter roofs.",
        ], { art: "monument", verb: "Cancel", boss: "ss_tomorrow_stamp" }),
        npc("ss_keeper", "Lighthouse Keeper Pip-East", 14, 6, "orig-stationery-sea-4", [
          "Every folded letter reaches dry docks before twilight once Tomorrow's Stamp rests.",
        ], { look: SS_LOOK("#34446e", "#ffd878") }),
      ],
      doors: [],
    },
  },
  quest: [
    { id: "ss_q1", title: "The Blue Envelope", who: "ss_pip", goal: "Meet Pip at Blue-Envelope Harbor.", say: "Step into Blue Envelope Wharf for the Wax-Seal Blade.", btn: "Open flap", story: "orig-stationery-sea" },
    { id: "ss_q2", title: "Postmark From the Deep", who: "ss_diver", goal: "Dive down to Tomorrow's Postmark Reef.", say: "Read postcards aloud inside the Postcard Whale's cove next.", btn: "Gather pearl", story: "orig-stationery-sea-2" },
    { id: "ss_q3", title: "The Postcard Whale", who: "ss_whale_reader", goal: "Visit Postcard Reader Yara.", say: "Follow the Vellum Breakwater to the Envelope Lighthouse east.", btn: "Read cards", story: "orig-stationery-sea-3" },
    { id: "ss_q4", title: "Envelope Lighthouse", who: "ss_boss_npc", goal: "Settle The Tomorrow Stamp atop the Envelope Lighthouse.", say: "Stamp clean passage across all harbor tides alongside the Keeper.", btn: "Deliver message", story: "orig-stationery-sea-4" },
  ],
  relics: [
    { id: "r_ss_blueenv", s: "ss_harbor", x: 18, y: 12, name: "Tomorrow-Addressed Envelope", text: "Smells of fountain ink and gentle ocean spray.", story: "orig-stationery-sea" },
    { id: "r_ss_waxseal", s: "ss_envelope", x: 12, y: 6, name: "Cobalt Wax Seal", text: "Stamped with a tiny crescent anchor.", story: "orig-stationery-sea" },
    { id: "r_ss_pearl", s: "ss_postmark", x: 12, y: 6, name: "Reply-In-Oyster Pearl", text: "Hums three notes of tomorrow's morning forecast.", story: "orig-stationery-sea-2" },
    { id: "r_ss_postcard", s: "ss_whale", x: 12, y: 6, name: "Postcard of Moonwake Pier", text: "Read aloud gently to a smiling harbor whale.", story: "orig-stationery-sea-3" },
    { id: "r_ss_stampink", s: "ss_waves", x: 12, y: 6, name: "Waterproof Ink Pad", text: "Keeps postage clear even three fathoms under.", story: "orig-stationery-sea" },
    { id: "r_ss_lanternfold", s: "ss_lighthouse", x: 13, y: 4, name: "Folded Paper Lighthouse", text: "Burns warmly inside any shirt pocket.", story: "orig-stationery-sea-4" },
  ],
};
