// Salt Lantern Theater — Tidal Balcony, Costume Room & Sea's Encore Book Realm
const npc = (id, name, x, y, story, lines, o = {}) => ({ id, cast: null, name, x, y, story, lines, ...o });
const STAGE_LOOK = (c, a, h = "#1d2638") => ({ c, a, st: 4, sk: 2, h, e: "#232", f: "coat" });

function theaterArt(g, b) {
  const x = b.x * 32, y = b.y * 32, w = b.w * 32, h = b.h * 32, top = y + h * .34, dx = (b.x + Math.floor(b.w / 2) + .5) * 32;
  g.fillStyle = "rgba(0,0,0,.3)"; g.fillRect(x + 4, y + h - 4, w, 9);
  g.fillStyle = b.c || "#2c3654"; g.fillRect(x, top, w, h * .66);
  g.strokeStyle = "#101626"; g.lineWidth = 3; g.strokeRect(x, top, w, h * .66);
  g.fillStyle = b.roof || "#141d34";
  g.beginPath(); g.moveTo(x - 6, top + 3); g.lineTo(x + w / 2, y - 6); g.lineTo(x + w + 6, top + 3); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#5a3220"; g.fillRect(dx - 11, y + h - 29, 22, 29); g.strokeRect(dx - 11, y + h - 29, 22, 29);
  g.fillStyle = "#ffd878"; g.fillRect(x + 12, top + 12, 13, 14); g.fillRect(x + w - 25, top + 12, 13, 14);
  g.font = "800 11px system-ui"; g.textAlign = "center";
  const m = g.measureText(b.name).width + 12;
  g.fillStyle = "rgba(12,18,32,.92)"; g.fillRect(x + w / 2 - m / 2, top - 8, m, 18);
  g.fillStyle = b.ink || "#ffe8b0"; g.fillText(b.name, x + w / 2, top + 5);
}

export const SALTLANTERN = {
  title: "Salt Lantern Theater",
  series: "salt-lantern-theater",
  start: ["slt_pier", 18, 22],
  respawn: ["slt_boxoffice", 9, 8],
  building: theaterArt,
  deathWord: "Curtain fell early",
  endStory: "orig-salt-lantern-theater-7",
  doneGoal: "Salt lanterns light the flooded orchestra pit while the understudy finishes the final bow.",
  deathBy: npc("slt_death", "Stage Manager Marlowe", 0, 0, "", [], { look: STAGE_LOOK("#2f3c5c", "#ffe082") }),
  deathLine: (n, t) => `${t} Reset call #${n + 1}. Hold onto your salt-glass ticket—high tide recedes between acts.`,
  intro: "Waves lap quietly beneath velvety crimson stalls while salt-encrusted footlights wake up one balcony at a time.",
  ending: "You hang the seventh salt lantern above the high-water stage. The empty balcony applauds once, gently, and the sea returns for its encore.",
  scenes: {
    slt_pier: {
      name: "Salt Lantern Promenade · Harbor Foyer",
      w: 36,
      h: 26,
      base: "stone",
      bg: "#0e1624",
      tint: "rgba(125,200,255,.08)",
      monster: "follower",
      hounds: [[11, 13], [25, 13], [14, 19], [22, 19]],
      houndLine: "A Tide-Ghost Usher sweeps across the wet marble stairs and snuffs your programme candle.",
      r: [
        [2, 13, 32, 3, "road"],
        [8, 9, 2, 6, "path"],
        [17, 9, 3, 15, "path"],
        [26, 9, 2, 6, "path"],
        [8, 15, 2, 5, "path"],
        [26, 15, 2, 5, "path"],
      ],
      b: [
        { x: 5, y: 4, w: 8, h: 5, name: "Harbor Box Office", to: "slt_boxoffice", c: "#344668", roof: "#17223a" },
        { x: 15, y: 4, w: 8, h: 5, name: "The Empty Balcony", to: "slt_balcony", c: "#5a2838", roof: "#261018" },
        { x: 24, y: 4, w: 8, h: 5, name: "Costume Room Tide", to: "slt_costume", c: "#2e545c", roof: "#12262a" },
        { x: 5, y: 18, w: 8, h: 5, name: "Fly-Loft Catwalk", to: "slt_catwalk", c: "#433a5c", roof: "#1d182b" },
        { x: 23, y: 18, w: 9, h: 5, name: "Submerged Main Stage", to: "slt_stage", c: "#283a54", roof: "#101824" },
      ],
      props: [["lampost", 4, 12], ["lampost", 15, 12], ["lampost", 22, 12], ["lampost", 32, 12], ["bench", 18, 16]],
      npcs: [
        npc("slt_usher_mae", "Head Usher Mae", 17, 14, "orig-salt-lantern-theater", [
          "Doors open after high tide washes down the orchestra aisle. Check the Harbor Box Office for your brass footlight cue-rod.",
        ], { look: STAGE_LOOK("#364666", "#ffe8b0") }),
      ],
      doors: [],
    },
    slt_boxoffice: {
      name: "Harbor Box Office · Call Window",
      room: 1,
      w: 18,
      h: 10,
      base: "wood",
      bg: "#121826",
      props: [["desk", 8, 2], ["cabinet", 3, 2], ["cabinet", 14, 2], ["bench", 4, 7]],
      npcs: [
        npc("slt_clerk_tomas", "Ticket Clerk Tomas", 7, 4, "orig-salt-lantern-theater-2", [
          "Carry this weighted salt-stage limelight staff—parts the curtain mist before understudies lose their mark.",
        ], { giveWeapon: "saltlantern_spotlight_staff", look: STAGE_LOOK("#4a3a2c", "#ffd878") }),
      ],
      doors: [],
    },
    slt_balcony: {
      name: "The Empty Balcony · Tier Three",
      room: 1,
      w: 17,
      h: 10,
      base: "carpet",
      bg: "#1c0e14",
      props: [["bench", 4, 3], ["bench", 12, 3], ["lampost", 3, 6], ["lampost", 13, 6]],
      npcs: [
        npc("slt_patron_ghost", "Understudy Nadia", 8, 4, "orig-salt-lantern-theater-3", [
          "Whenever nobody buys Seat 4D, the applause comes down from the dome anyway—clean and dry like falling salt.",
        ], { look: STAGE_LOOK("#642438", "#ffd8e4") }),
      ],
      doors: [],
    },
    slt_costume: {
      name: "Costume Room Tide · Brine Wardrobes",
      room: 1,
      w: 17,
      h: 10,
      base: "lino",
      bg: "#0e1d22",
      props: [["shelf", 3, 2], ["shelf", 13, 2], ["table", 8, 3], ["mirror", 8, 7]],
      npcs: [
        npc("slt_tailor_june", "Wardrobe Mistress June", 8, 5, "orig-salt-lantern-theater-4", [
          "Pearls sewn into wool hemlines keep velvet capes weighted straight even when sea foam reaches the footlights.",
        ], { look: STAGE_LOOK("#2f585e", "#d8f5f0") }),
      ],
      doors: [],
    },
    slt_catwalk: {
      name: "Fly-Loft Catwalk · Rope Gallery",
      room: 1,
      w: 17,
      h: 10,
      base: "stone",
      bg: "#131020",
      props: [["lampost", 3, 2], ["lampost", 13, 2], ["desk", 8, 3], ["bench", 5, 7]],
      npcs: [
        npc("slt_rigger_eli", "Fly-Man Eli", 8, 5, "orig-salt-lantern-theater-5", [
          "Seventh counterweight sandbag swings the brass sun-reflector down onto Center Stage.",
        ], { look: STAGE_LOOK("#443a62", "#e8d8ff") }),
      ],
      doors: [],
    },
    slt_stage: {
      name: "Submerged Main Stage · Final Curtain",
      room: 1,
      w: 19,
      h: 11,
      base: "wood",
      bg: "#0c121e",
      tint: "rgba(255,216,120,.09)",
      props: [["lampost", 3, 2], ["lampost", 15, 2], ["statue", 9, 2], ["bench", 4, 7]],
      npcs: [
        npc("slt_boss_npc", "The Tidelight Phantom", 9, 4, "orig-salt-lantern-theater-6", [
          "A towering salt-encrusted conductor cloak whistling the overture to an empty auditorium.",
        ], { art: "statue", verb: "Face", boss: "saltlantern_phantom_boss" }),
        npc("slt_finale_usher", "Stage Manager Marlowe (Wings)", 14, 6, "orig-salt-lantern-theater-7", [
          "Strike the final bow cue once the Phantom steps back behind the velvet wing.",
        ], { look: STAGE_LOOK("#2f3c5c", "#ffe082") }),
      ],
      doors: [],
    },
  },
  quest: [
    { id: "slt_q1", title: "House Half-Hour", who: "slt_usher_mae", goal: "Meet Head Usher Mae on the Salt Lantern Promenade.", say: "Step into the Harbor Box Office first so Ticket Clerk Tomas can issue your footlight staff.", btn: "Take program", story: "orig-salt-lantern-theater" },
    { id: "slt_q2", title: "The Empty Seat", who: "slt_patron_ghost", goal: "Visit Understudy Nadia in the Empty Balcony.", say: "Visit Wardrobe Mistress June in the Costume Room before climbing the Fly-Loft Catwalk.", btn: "Check balcony", story: "orig-salt-lantern-theater-3" },
    { id: "slt_q3", title: "Seventh Sandbag", who: "slt_rigger_eli", goal: "Release the rigging counterweight with Fly-Man Eli.", say: "Now cross south to the Submerged Main Stage and settle the Tidelight Phantom.", btn: "Cue house lights", story: "orig-salt-lantern-theater-5" },
    { id: "slt_q4", title: "The Sea's Encore", who: "slt_boss_npc", goal: "Confront the Tidelight Phantom on the Submerged Main Stage.", say: "Light the final salt lantern and give the harbor its quiet encore.", btn: "Take final bow", story: "orig-salt-lantern-theater-7" },
  ],
  relics: [
    { id: "r_slt_program", s: "slt_pier", x: 18, y: 12, name: "Salt-Rim Playbill", text: "Seat 4D stamped COMPLIMENTARY FOR HIGH TIDE.", story: "orig-salt-lantern-theater" },
    { id: "r_slt_brassstub", s: "slt_boxoffice", x: 12, y: 6, name: "Unpunched Orchestra Pass", text: "Backed with silver foil that stays bright under shallow water.", story: "orig-salt-lantern-theater-2" },
    { id: "r_slt_velvetglove", s: "slt_balcony", x: 12, y: 6, name: "Applause Opera Glove", text: "Smells faintly of sea fog and crushed gardenia petals.", story: "orig-salt-lantern-theater-3" },
    { id: "r_slt_pearlpin", s: "slt_costume", x: 12, y: 6, name: "Tide-Hem Pearl Pin", text: "Keeps storm silks dry down to the knee.", story: "orig-salt-lantern-theater-4" },
    { id: "r_slt_hempknot", s: "slt_catwalk", x: 12, y: 6, name: "Counterweight Rope Tag", text: "Stamped CUE 7 — SUNRISE REFLECTOR.", story: "orig-salt-lantern-theater-5" },
    { id: "r_slt_footlight", s: "slt_stage", x: 13, y: 4, name: "Crystal Footlight Shade", text: "Glows warm amber each time applause fades in the rafters.", story: "orig-salt-lantern-theater-7" },
  ],
};
