// Night Garden Radio — Greenhouse Frequency, Moth Hedgerow & Midnight Mast Book Realm
const npc = (id, name, x, y, story, lines, o = {}) => ({ id, cast: null, name, x, y, story, lines, ...o });
const GARDEN_LOOK = (c, a, h = "#283622") => ({ c, a, st: 4, sk: 2, h, e: "#232", f: "coat" });

function conservatoryArt(g, b) {
  const x = b.x * 32, y = b.y * 32, w = b.w * 32, h = b.h * 32, top = y + h * .34, dx = (b.x + Math.floor(b.w / 2) + .5) * 32;
  g.fillStyle = "rgba(0,0,0,.3)"; g.fillRect(x + 4, y + h - 4, w, 9);
  g.fillStyle = b.c || "#264e36"; g.fillRect(x, top, w, h * .66);
  g.strokeStyle = "#0e2016"; g.lineWidth = 3; g.strokeRect(x, top, w, h * .66);
  g.fillStyle = b.roof || "#143020";
  g.beginPath(); g.moveTo(x - 6, top + 3); g.lineTo(x + w / 2, y - 6); g.lineTo(x + w + 6, top + 3); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#52321e"; g.fillRect(dx - 11, y + h - 29, 22, 29); g.strokeRect(dx - 11, y + h - 29, 22, 29);
  g.fillStyle = "#b8ffd4"; g.fillRect(x + 12, top + 12, 13, 14); g.fillRect(x + w - 25, top + 12, 13, 14);
  g.font = "800 11px system-ui"; g.textAlign = "center";
  const m = g.measureText(b.name).width + 12;
  g.fillStyle = "rgba(10,24,16,.92)"; g.fillRect(x + w / 2 - m / 2, top - 8, m, 18);
  g.fillStyle = b.ink || "#d8ffe8"; g.fillText(b.name, x + w / 2, top + 5);
}

export const NIGHTGARDENRADIO = {
  title: "Night Garden Radio",
  series: "night-garden-radio",
  start: ["ngr_lawn", 18, 22],
  respawn: ["ngr_greenhouse_booth", 9, 8],
  building: conservatoryArt,
  deathWord: "Frequencies drifted",
  endStory: "orig-night-garden-radio-7",
  doneGoal: "Night-blooming moonflowers broadcast calm rain music on 89.3 FM.",
  deathBy: npc("ngr_death", "Host Iris-Night", 0, 0, "", [], { look: GARDEN_LOOK("#28583c", "#d8ffe8") }),
  deathLine: (n, t) => `${t} Retuned #${n + 1}. Keep one clover leaf inside your radio battery bay—static clears by two a.m.`,
  intro: "Glass greenhouses pulse warm green under starlight while silver moths carry late-night song requests between cedar hedgerows.",
  ending: "You ground the Midnight Mast beside the Conservatory trellis. Late-night rain broadcasts gently to every porch radio in Hollow Pine.",
  scenes: {
    ngr_lawn: {
      name: "Night Garden Conservatory Lawn · Broadcast Row",
      w: 36,
      h: 26,
      base: "lawn",
      bg: "#0c1810",
      tint: "rgba(125,245,165,.08)",
      monster: "follower",
      hounds: [[11, 13], [25, 13], [14, 19], [22, 19]],
      houndLine: "A Static Moth Swarm flutters across the garden lamp and scrambles your receiver dial.",
      r: [
        [2, 13, 32, 3, "road"],
        [8, 9, 2, 6, "path"],
        [17, 9, 3, 15, "path"],
        [26, 9, 2, 6, "path"],
        [8, 15, 2, 5, "path"],
        [26, 15, 2, 5, "path"],
      ],
      b: [
        { x: 5, y: 4, w: 8, h: 5, name: "Greenhouse Booth", to: "ngr_greenhouse_booth", c: "#2a563b", roof: "#143020" },
        { x: 15, y: 4, w: 8, h: 5, name: "Antenna Potting Shed", to: "ngr_antenna_shed", c: "#435238", roof: "#1d2618" },
        { x: 24, y: 4, w: 8, h: 5, name: "Moth Hedgerow Arbor", to: "ngr_moth_hedgerow", c: "#2e4e4a", roof: "#142624" },
        { x: 5, y: 18, w: 8, h: 5, name: "Vinyl Conservatory", to: "ngr_vinyl_conservatory", c: "#483a56", roof: "#221a2a" },
        { x: 23, y: 18, w: 9, h: 5, name: "Midnight Mast Pavilion", to: "ngr_midnight_mast", c: "#344e5e", roof: "#17242c" },
      ],
      props: [["lampost", 4, 12], ["lampost", 15, 12], ["lampost", 22, 12], ["lampost", 32, 12], ["tree", 3, 21], ["plant", 18, 16]],
      npcs: [
        npc("ngr_iris", "Host Iris-Night", 17, 14, "orig-night-garden-radio", [
          "Midnight request line opens once the Greenhouse Booth finishes warming its vacuum tubes.",
        ], { look: GARDEN_LOOK("#28583c", "#d8ffe8") }),
      ],
      doors: [],
    },
    ngr_greenhouse_booth: {
      name: "Greenhouse Booth · 89.3 FM",
      room: 1,
      w: 18,
      h: 10,
      base: "glass",
      bg: "#0e1a12",
      props: [["screen", 4, 2], ["desk", 8, 2], ["plant", 14, 2], ["plant", 3, 7]],
      npcs: [
        npc("ngr_producer_leo", "Producer Micah-Garden", 7, 4, "orig-night-garden-radio-2", [
          "Clip this braided copper tuning rod to your belt—discharges runaway static surges cleanly.",
        ], { giveWeapon: "nightgarden_antenna_rod", look: GARDEN_LOOK("#365e46", "#d8ffe8") }),
      ],
      doors: [],
    },
    ngr_antenna_shed: {
      name: "Antenna Potting Shed",
      room: 1,
      w: 17,
      h: 10,
      base: "wood",
      bg: "#131710",
      props: [["tower", 8, 2], ["plant", 3, 2], ["plant", 13, 2], ["table", 8, 6]],
      npcs: [
        npc("ngr_shed_keeper", "Rigger Sola", 8, 4, "orig-night-garden-radio-3", [
          "Moonflowers grow tallest right along the copper coax lines running north to south.",
        ], { look: GARDEN_LOOK("#485838", "#f0ffd8") }),
      ],
      doors: [],
    },
    ngr_moth_hedgerow: {
      name: "Moth Hedgerow Arbor · Silver Wings",
      room: 1,
      w: 17,
      h: 10,
      base: "lawn",
      bg: "#0e1917",
      props: [["plant", 3, 2], ["plant", 13, 2], ["bench", 4, 6], ["bench", 12, 6]],
      npcs: [
        npc("ngr_moth_keeper", "Botanist Fenn", 8, 4, "orig-night-garden-radio-4", [
          "Each sphinx moth carries a handwritten listener request under its wings before sunrise.",
        ], { look: GARDEN_LOOK("#2f5450", "#d8fff8") }),
      ],
      doors: [],
    },
    ngr_vinyl_conservatory: {
      name: "Vinyl Conservatory · Night Crates",
      room: 1,
      w: 17,
      h: 10,
      base: "carpet",
      bg: "#15101a",
      props: [["shelf", 3, 2], ["shelf", 13, 2], ["desk", 8, 2], ["lampost", 4, 7]],
      npcs: [
        npc("ngr_dj_pip", "Selector Wren-Garden", 8, 4, "orig-night-garden-radio-5", [
          "Spin Side B of 'Rain Over Clover Lawn' when mist gets too loud around the south fence.",
        ], { look: GARDEN_LOOK("#4f3e66", "#f2dcff") }),
      ],
      doors: [],
    },
    ngr_midnight_mast: {
      name: "Midnight Mast Pavilion · Broadcast Crown",
      room: 1,
      w: 19,
      h: 11,
      base: "stone",
      bg: "#0b141a",
      tint: "rgba(120,255,175,.1)",
      props: [["tower", 9, 2], ["screen", 3, 2], ["screen", 15, 2], ["plant", 4, 7]],
      npcs: [
        npc("ngr_boss_npc", "The Static Broadcaster", 9, 4, "orig-night-garden-radio-6", [
          "Silver moth wings drumming around an overdriven tube transmitter above the trellis.",
        ], { art: "tower", verb: "Face", boss: "nightgarden_broadcaster_boss" }),
        npc("ngr_mast_host", "Host Iris (Mast)", 14, 6, "orig-night-garden-radio-7", [
          "Once the tubes cool cleanly, broadcast the final midnight dedications across the lawns.",
        ], { look: GARDEN_LOOK("#28583c", "#d8ffe8") }),
      ],
      doors: [],
    },
  },
  quest: [
    { id: "ngr_q1", title: "Evening Sign-On", who: "ngr_iris", goal: "Greet Host Iris-Night on the Night Garden Conservatory Lawn.", say: "Step inside Greenhouse Booth first so Producer Micah-Garden can hand you a grounded copper rod.", btn: "Warm the tubes", story: "orig-night-garden-radio" },
    { id: "ngr_q2", title: "Copper Antenna Rod", who: "ngr_producer_leo", goal: "Meet Producer Micah-Garden in Greenhouse Booth.", say: "Visit the Moth Hedgerow Arbor and Vinyl Conservatory to gather the midnight requests before approaching the Mast.", btn: "Take antenna rod", story: "orig-night-garden-radio-2" },
    { id: "ngr_q3", title: "Side B Dedication", who: "ngr_dj_pip", goal: "Choose Side B with Selector Wren-Garden in the Vinyl Conservatory.", say: "Now cross east to the Midnight Mast Pavilion and clear the tube feedback cleanly.", btn: "Queue Side B", story: "orig-night-garden-radio-5" },
    { id: "ngr_q4", title: "Clear the Midnight Band", who: "ngr_boss_npc", goal: "Face the Static Broadcaster at Midnight Mast Pavilion.", say: "Ground the feedback tower and return peaceful 89.3 FM rain songs to Hollow Pine.", btn: "Ground the mast", story: "orig-night-garden-radio-7" },
  ],
  relics: [
    { id: "r_ngr_moonseed", s: "ngr_lawn", x: 18, y: 12, name: "Broadcast Moonflower Seed", text: "Opens strictly between midnight sign-on and four a.m.", story: "orig-night-garden-radio" },
    { id: "r_ngr_vacuum_tube", s: "ngr_greenhouse_booth", x: 12, y: 6, name: "Warm Emerald Valve Tube", text: "Glows sea-green beside sleeping ferns on the console.", story: "orig-night-garden-radio-2" },
    { id: "r_ngr_copper_coil", s: "ngr_antenna_shed", x: 12, y: 6, name: "Coiled Garden Coax", text: "Braided cleanly with dried mint stems to prevent hum.", story: "orig-night-garden-radio-3" },
    { id: "r_ngr_moth_note", s: "ngr_moth_hedgerow", x: 12, y: 6, name: "Silver-Wing Song Slip", text: "Reads PLEASE PLAY SOMETHING GENTLE FOR THE PORCH.", story: "orig-night-garden-radio-4" },
    { id: "r_ngr_clear_vinyl", s: "ngr_vinyl_conservatory", x: 9, y: 6, name: "Translucent Clover 45", text: "Plays forty seconds of soft thunder and wind chimes.", story: "orig-night-garden-radio-5" },
    { id: "r_ngr_signoff_bell", s: "ngr_midnight_mast", x: 13, y: 4, name: "Glass Broadcast Bell", text: "Strikes three quiet tones when every conservatory lantern dims.", story: "orig-night-garden-radio-7" },
  ],
};
