// Bluebell Clinic & Last Stop — 8 walkable scenes, 6 relics, 4 quests, 2 bosses, and 1 weapon.
// Covers orig-bluebell-apartment..2, orig-the-blue-hour-clinic..2, and orig-lanterns-of-the-last-stop..2.
const npc = (id, name, x, y, story, lines, o = {}) => ({ id, cast: null, name, x, y, story, lines, ...o });
const BB_LOOK = (c, a, h = "#1d2238") => ({ c, a, st: 4, sk: 2, h, e: "#123", f: "coat" });

function bluebellArt(g, b) {
  const x = b.x * 32, y = b.y * 32, w = b.w * 32, h = b.h * 32, top = y + h * .34, dx = (b.x + Math.floor(b.w / 2) + .5) * 32;
  g.fillStyle = "rgba(0,0,0,.28)"; g.fillRect(x + 4, y + h - 4, w, 9);
  g.fillStyle = b.c || "#2e3c68"; g.fillRect(x, top, w, h * .66);
  g.strokeStyle = "#12162a"; g.lineWidth = 3; g.strokeRect(x, top, w, h * .66);
  g.fillStyle = b.roof || "#1b2442";
  g.beginPath(); g.moveTo(x - 6, top + 3); g.lineTo(x + w / 2, y - 6); g.lineTo(x + w + 6, top + 3); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#ffe8b0"; g.fillRect(dx - 11, y + h - 29, 22, 29); g.strokeRect(dx - 11, y + h - 29, 22, 29);
  g.fillStyle = "#a8c8ff"; g.fillRect(x + 12, top + 12, 13, 14); g.fillRect(x + w - 25, top + 12, 13, 14);
  g.font = "800 11px system-ui"; g.textAlign = "center";
  const m = g.measureText(b.name).width + 12;
  g.fillStyle = "rgba(12,16,32,.92)"; g.fillRect(x + w / 2 - m / 2, top - 8, m, 18);
  g.fillStyle = b.ink || "#c8e6ff"; g.fillText(b.name, x + w / 2, top + 5);
}

export const BLUEBELL = {
  title: "Bluebell Clinic & Last Stop",
  series: "bluebell-clinic",
  start: ["bb_stoop", 19, 22],
  respawn: ["bb_apt4b", 9, 8],
  building: bluebellArt,
  deathWord: "Detained in the midnight waiting room",
  endStory: "orig-lanterns-of-the-last-stop-2",
  doneGoal: "Unlatch Mailbox 4B, return lost waiting-room names, and board the Unscheduled Train safely.",
  deathBy: npc("bb_death", "Conductor Hale-4B", 0, 0, "orig-bluebell-apartment", [], { look: BB_LOOK("#2e3c68", "#c8e6ff") }),
  deathLine: (n, t) => `${t} Slip #${n + 1}. Hold onto your brass apartment key whenever the hallway snows.`,
  intro: "An indigo townhouse where Mailbox 4B links straight to a twilight clinic waiting room and an unscheduled lantern train.",
  ending: "Every remembered name rings softly past Bluebell Stoop; the last-stop lantern turns warm gold above clear slate roofs.",
  scenes: {
    bb_stoop: {
      name: "Bluebell Row · Midnight Slate Stoop",
      w: 38, h: 26, base: "stone", bg: "#0c1022", tint: "rgba(168,200,255,.08)",
      monster: "follower", hounds: [[11, 13], [27, 13], [14, 19], [24, 19]],
      houndLine: "A brass mailbox flap snapped shut in the freezing draft.",
      r: [
        [2, 13, 34, 3, "path"],
        [7, 9, 2, 5, "path"], [18, 9, 3, 15, "path"], [28, 9, 2, 5, "path"],
        [6, 15, 2, 5, "path"], [13, 15, 2, 5, "path"], [25, 15, 2, 5, "path"], [32, 15, 2, 5, "path"],
      ],
      b: [
        { x: 4, y: 4, w: 7, h: 5, name: "Bluebell Apartment 4B", to: "bb_apt4b", c: "#2e3c68" },
        { x: 15, y: 4, w: 8, h: 5, name: "Mailbox in the Wall", to: "bb_wall_mailbox", c: "#3e3264" },
        { x: 26, y: 4, w: 8, h: 5, name: "Blue Hour Clinic Lobby", to: "bb_clinic_lobby", c: "#24445e" },
        { x: 3, y: 18, w: 7, h: 5, name: "Name Waiting Room", to: "bb_waiting_names", c: "#3a3052" },
        { x: 11, y: 18, w: 7, h: 5, name: "Last Stop Station Platform", to: "bb_last_platform", c: "#4e3828" },
        { x: 22, y: 18, w: 7, h: 5, name: "The Unscheduled Carriage", to: "bb_unscheduled_car", c: "#2c4654" },
        { x: 30, y: 18, w: 7, h: 5, name: "Bluebell Signal Roof", to: "bb_bluebell_roof", c: "#1d284c" },
      ],
      props: [["lampost", 4, 12], ["lampost", 16, 12], ["lampost", 22, 12], ["lampost", 34, 12], ["bench", 19, 16]],
      npcs: [
        npc("bb_neighbor", "Neighbor Mina-4B", 19, 14, "orig-bluebell-apartment", [
          "The neighbor in 4B leaves brass mailbox keys for polite travelers—step north into Apartment 4B first.",
        ], { look: BB_LOOK("#2e3c68", "#c8e6ff") }),
      ],
      doors: [],
    },
    bb_apt4b: {
      name: "Bluebell Apartment · Room 4B",
      room: 1, w: 18, h: 10, base: "wood", bg: "#101428",
      props: [["bed", 3, 2], ["desk", 8, 2], ["lampost", 14, 2]],
      npcs: [
        npc("bb_tenant", "Tenant Leo-4B", 7, 5, "orig-bluebell-apartment", [
          "Keep my Wall Mailbox Masterkey—it unlocks quiet clinic doors and stubborn midnight shutters.",
        ], { giveWeapon: "bb_mailbox_key", look: BB_LOOK("#2e3c68", "#ffe8b0") }),
      ],
      doors: [],
    },
    bb_wall_mailbox: {
      name: "The Mailbox in the Wall",
      room: 1, w: 17, h: 10, base: "stone", bg: "#121024",
      props: [["cabinet", 3, 2], ["cabinet", 13, 2], ["table", 8, 3]],
      npcs: [
        npc("bb_postman", "Clerk Sora-Post4B", 8, 5, "orig-bluebell-apartment-2", [
          "Letters slipped behind the brickwork smell faintly of ozone, pine, and last year's snow.",
        ], { look: BB_LOOK("#3e3264", "#d8c8ff") }),
      ],
      doors: [],
    },
    bb_clinic_lobby: {
      name: "Blue Hour Clinic · Triage Hall",
      room: 1, w: 17, h: 10, base: "marble", bg: "#0e1a28",
      props: [["bench", 4, 3], ["bench", 12, 3], ["lampost", 8, 2]],
      npcs: [
        npc("bb_nurse", "Nurse Faye-Blue", 8, 5, "orig-the-blue-hour-clinic", [
          "Here we mend torn coat shadows and tired lantern wicks before the final blue hour ends.",
        ], { look: BB_LOOK("#24445e", "#bfe8ff") }),
      ],
      doors: [],
    },
    bb_waiting_names: {
      name: "Waiting Room for Names",
      room: 1, w: 18, h: 10, base: "carpet", bg: "#120e22",
      props: [["lampost", 3, 2], ["lampost", 14, 2], ["monument", 9, 2]],
      npcs: [
        npc("bb_echo_boss", "The Unclaimed Calling Slip", 9, 4, "orig-the-blue-hour-clinic-2", [
          "A towering stack of brass number-tags reading names aloud until someone remembers them.",
        ], { art: "monument", verb: "Answer Name", boss: "bb_clinic_echo" }),
      ],
      doors: [],
    },
    bb_last_platform: {
      name: "Lanterns of the Last Stop · Pier",
      room: 1, w: 17, h: 10, base: "stone", bg: "#141016",
      props: [["bench", 8, 6], ["lampost", 3, 2], ["lampost", 13, 2]],
      npcs: [
        npc("bb_station_keeper", "Keeper Toma-Stop", 8, 5, "orig-lanterns-of-the-last-stop", [
          "Keep two warm oil tapers lit beside the bench—our unscheduled midnight coach stops strictly for kindness.",
        ], { look: BB_LOOK("#4e3828", "#ffcf70") }),
      ],
      doors: [],
    },
    bb_unscheduled_car: {
      name: "The Unscheduled Sleeper Car",
      room: 1, w: 17, h: 10, base: "wood", bg: "#101622",
      props: [["table", 8, 3], ["lampost", 3, 2], ["lampost", 13, 2]],
      npcs: [
        npc("bb_conductor", "Driver Bram-Stop", 8, 5, "orig-lanterns-of-the-last-stop-2", [
          "No timetable lists this rail spur, yet everybody trying to get home before dawn finds it open.",
        ], { look: BB_LOOK("#2c4654", "#bfe8ff") }),
      ],
      doors: [],
    },
    bb_bluebell_roof: {
      name: "Bluebell Signal Roof · Final Lantern",
      room: 1, w: 19, h: 11, base: "marble", bg: "#080e1c",
      props: [["lampost", 3, 2], ["lampost", 15, 2], ["monument", 9, 2], ["bench", 4, 7]],
      npcs: [
        npc("bb_boss_npc", "The Unscheduled Station Warden", 9, 4, "orig-lanterns-of-the-last-stop-2", [
          "An iron semaphore guardian guarding the unscheduled roof lantern until every waiting name is answered.",
        ], { art: "monument", verb: "Drop Signal", boss: "bb_unscheduled_guard" }),
        npc("bb_end_mina", "Mina-Roof", 14, 6, "orig-bluebell-apartment-2", [
          "The signal lamp shines warm amber all the way back to Hollow Pine's Station Platform.",
        ], { look: BB_LOOK("#1d284c", "#ffe8b0") }),
      ],
      doors: [],
    },
  },
  quest: [
    { id: "bb_q1", title: "Keys of 4B", who: "bb_neighbor", goal: "Greet Neighbor Mina on Bluebell Row.", say: "Step into Apartment 4B for our Mailbox Key and check the Mailbox in the Wall.", btn: "Climb stoop", story: "orig-bluebell-apartment" },
    { id: "bb_q2", title: "Waiting Room Roster", who: "bb_echo_boss", goal: "Calm The Unclaimed Calling Slip south.", say: "Speak with Nurse Faye inside Blue Hour Clinic Lobby and check the Last Stop Station Platform.", btn: "Claim number", story: "orig-the-blue-hour-clinic-2" },
    { id: "bb_q3", title: "The Unscheduled Coach", who: "bb_station_keeper", goal: "Meet Keeper Toma at Last Stop Station Platform.", say: "Board The Unscheduled Carriage before climbing to Bluebell Signal Roof.", btn: "Trim lantern", story: "orig-lanterns-of-the-last-stop" },
    { id: "bb_q4", title: "Answer the Semaphore", who: "bb_boss_npc", goal: "Overcome The Unscheduled Station Warden on Bluebell Signal Roof.", say: "Lower the semaphore cleanly so every delayed train pulls safely home.", btn: "Signal clear", story: "orig-lanterns-of-the-last-stop-2" },
  ],
  relics: [
    { id: "r_bb_tag", s: "bb_stoop", x: 19, y: 12, name: "Bluebell Tag #4B", text: "Always drops cleanly upright onto winter slate.", story: "orig-bluebell-apartment" },
    { id: "r_bb_envelope", s: "bb_wall_mailbox", x: 12, y: 6, name: "Brickwork Letter", text: "Stamped ANSWERED AT BLUE HOUR.", story: "orig-bluebell-apartment-2" },
    { id: "r_bb_chart", s: "bb_clinic_lobby", x: 12, y: 6, name: "Twilight Pulse Card", text: "Measures warmth in foxfire beats per minute.", story: "orig-the-blue-hour-clinic" },
    { id: "r_bb_ticket", s: "bb_last_platform", x: 12, y: 6, name: "Blank Copper Ticket", text: "Punches whichever midnight station you name aloud.", story: "orig-lanterns-of-the-last-stop" },
    { id: "r_bb_lantern", s: "bb_unscheduled_car", x: 12, y: 6, name: "Coach Side-Lamp", text: "Never flickers even through snow squalls.", story: "orig-lanterns-of-the-last-stop-2" },
    { id: "r_bb_bell", s: "bb_bluebell_roof", x: 13, y: 4, name: "Bluebell Brass Whistle", text: "Clear as dawn across unscheduled tracks.", story: "orig-the-blue-hour-clinic-2" },
  ],
};
