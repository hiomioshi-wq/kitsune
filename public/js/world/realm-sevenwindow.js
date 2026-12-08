// Seven Window Hotel — 8 walkable scenes, 6 relics, 4 quests, 1 boss, 1 weapon, and 3 interactive activities.
// Covers orig-seven-window-hotel..3 and orig-marble-moon-hotel..2.
const npc = (id, name, x, y, story, lines, o = {}) => ({ id, cast: null, name, x, y, story, lines, ...o });
const SW_LOOK = (c, a, h = "#1f2a3e") => ({ c, a, st: 4, sk: 2, h, e: "#123", f: "coat" });

function hotelArt(g, b) {
  const x = b.x * 32, y = b.y * 32, w = b.w * 32, h = b.h * 32, top = y + h * .34, dx = (b.x + Math.floor(b.w / 2) + .5) * 32;
  g.fillStyle = "rgba(0,0,0,.28)"; g.fillRect(x + 4, y + h - 4, w, 9);
  g.fillStyle = b.c || "#344468"; g.fillRect(x, top, w, h * .66);
  g.strokeStyle = "#141a2c"; g.lineWidth = 3; g.strokeRect(x, top, w, h * .66);
  g.fillStyle = b.roof || "#1b243c";
  g.beginPath(); g.moveTo(x - 6, top + 3); g.lineTo(x + w / 2, y - 6); g.lineTo(x + w + 6, top + 3); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#ffe8b0"; g.fillRect(dx - 11, y + h - 29, 22, 29); g.strokeRect(dx - 11, y + h - 29, 22, 29);
  g.fillStyle = "#9fe8ff"; g.fillRect(x + 12, top + 12, 13, 14); g.fillRect(x + w - 25, top + 12, 13, 14);
  g.font = "800 11px system-ui"; g.textAlign = "center";
  const m = g.measureText(b.name).width + 12;
  g.fillStyle = "rgba(12,18,32,.92)"; g.fillRect(x + w / 2 - m / 2, top - 8, m, 18);
  g.fillStyle = b.ink || "#ffe8b0"; g.fillText(b.name, x + w / 2, top + 5);
}

export const SEVENWINDOW = {
  title: "Seven Window Hotel",
  series: "seven-window-hotel",
  start: ["sw_lobby", 19, 22],
  respawn: ["sw_room7", 9, 8],
  building: hotelArt,
  deathWord: "Misplaced during midnight turndown",
  endStory: "orig-marble-moon-hotel-2",
  doneGoal: "Help the second moon check out smoothly from Room Seven and clear the fountain lobby at dawn.",
  deathBy: npc("sw_death", "Room-Key Concierge", 0, 0, "orig-seven-window-hotel-2", [], { look: SW_LOOK("#344468", "#ffe8b0") }),
  deathLine: (n, t) => `${t} Check-in #${n + 1}. Knock softly before carrying hot linen past Fountain Suite Four.`,
  intro: "Seven shuttered windows facing yesterday's bay, a wandering corner room, and a silver moon waiting to check out.",
  ending: "Remy and the bellhop latch Shutter Seven cleanly at dawn while the marble fountain settles down to quiet tiles.",
  scenes: {
    sw_lobby: {
      name: "Seven Window Hotel · Grand Brass Courtyard",
      w: 38, h: 26, base: "stone", bg: "#0f1526", tint: "rgba(159,232,255,.08)",
      monster: "follower", hounds: [[11, 13], [27, 13], [14, 19], [24, 19]],
      houndLine: "A brass luggage cart rolled out of the cloakroom by itself.",
      r: [
        [2, 13, 34, 3, "marble"],
        [7, 9, 2, 5, "path"], [18, 9, 3, 15, "path"], [28, 9, 2, 5, "path"],
        [6, 15, 2, 5, "path"], [13, 15, 2, 5, "path"], [25, 15, 2, 5, "path"], [32, 15, 2, 5, "path"],
      ],
      b: [
        { x: 4, y: 4, w: 7, h: 5, name: "Suite 7 · Moon Checkout", to: "sw_room7", c: "#344468" },
        { x: 15, y: 4, w: 8, h: 5, name: "The Wandering Room", to: "sw_moving_room", c: "#4a3864" },
        { x: 26, y: 4, w: 8, h: 5, name: "Unfinished Window Hall", to: "sw_waiting_window", c: "#2c4c68" },
        { x: 3, y: 18, w: 7, h: 5, name: "Marble Fountain Wing", to: "sw_fountain_wing", c: "#3a5c68" },
        { x: 11, y: 18, w: 7, h: 5, name: "Sleeping Fountain Suite", to: "sw_sleeping_suite", c: "#2b4260" },
        { x: 22, y: 18, w: 7, h: 5, name: "Roof Shutter Gallery", to: "sw_roof_shutter", c: "#5a3248" },
        { x: 30, y: 18, w: 7, h: 5, name: "The Seventh Vault", to: "sw_seventh_vault", c: "#243058" },
      ],
      props: [["lampost", 4, 12], ["lampost", 16, 12], ["lampost", 22, 12], ["lampost", 34, 12], ["bench", 19, 16]],
      npcs: [
        npc("sw_bellhop", "Bellhop Leo (Front Desk)", 17, 14, "orig-seven-window-hotel", [
          "Suite 7 checked in a genuine second moon last night—and Remy tiptoes down inside the Marble Fountain south.",
        ], { look: SW_LOOK("#344468", "#ffe8b0") }),
        npc("sw_bell_act", "Lobby Brass Ring Bell", 21, 14, "orig-seven-window-hotel", [
          "Tap the seven-note brass desk bell to wake only guests checking out by sunrise.",
        ], { art: "monument", verb: "Ring", look: SW_LOOK("#ffd878", "#fff0c0") }),
      ],
      doors: [],
    },
    sw_room7: {
      name: "Suite 7 · Room for the Moon",
      room: 1, w: 18, h: 10, base: "marble", bg: "#10182e",
      props: [["bed", 3, 2], ["desk", 8, 2], ["lampost", 14, 2]],
      npcs: [
        npc("sw_moon_clerk", "Night Steward Julian", 7, 5, "orig-seven-window-hotel", [
          "Here is the Seventh Master Bell-Key—handle Suite 7's silver glow gently down every hall.",
        ], { giveWeapon: "sw_master_bellkey", look: SW_LOOK("#344468", "#9fe8ff") }),
      ],
      doors: [],
    },
    sw_moving_room: {
      name: "The Wandering Corner Room",
      room: 1, w: 17, h: 10, base: "wood", bg: "#161228",
      props: [["table", 8, 3], ["cabinet", 3, 2], ["cabinet", 13, 2]],
      npcs: [
        npc("sw_mover_claire", "Guest Claire-7", 8, 5, "orig-seven-window-hotel-2", [
          "Every night at three this room quietly packs its rugs and walks toward whichever cove it remembers missing.",
        ], { look: SW_LOOK("#4a3864", "#ffd8e8") }),
      ],
      doors: [],
    },
    sw_waiting_window: {
      name: "Unfinished Window Hall · Spare Chair",
      room: 1, w: 17, h: 10, base: "carpet", bg: "#121a2a",
      props: [["bench", 4, 3], ["bench", 12, 3], ["lampost", 8, 2]],
      npcs: [
        npc("sw_window_waiter", "Night Porter Soren-W", 8, 5, "orig-seven-window-hotel-3", [
          "One painted pine frame sits unfinished waiting for the traveler who stepped onto Platform Zero years ago.",
        ], { look: SW_LOOK("#2c4c68", "#ffe8b0") }),
      ],
      doors: [],
    },
    sw_fountain_wing: {
      name: "Marble Moon Hotel · Fountain Entrance",
      room: 1, w: 17, h: 10, base: "pool", bg: "#0d1a26",
      props: [["lampost", 3, 2], ["lampost", 13, 2], ["bench", 8, 7]],
      npcs: [
        npc("sw_remy_fountain", "Remy of Marble Moon", 8, 5, "orig-marble-moon-hotel", [
          "Walk tiptoe past the drained stone basin—an entire four-story marble hotel hums neatly inside the spray.",
        ], { look: SW_LOOK("#3a5c68", "#bfe8ff") }),
      ],
      doors: [],
    },
    sw_sleeping_suite: {
      name: "Marble Moon · Dawn Checkout Landing",
      room: 1, w: 17, h: 10, base: "white", bg: "#101824",
      props: [["desk", 8, 2], ["cabinet", 3, 2], ["bench", 13, 6]],
      npcs: [
        npc("sw_dawn_checkout", "Dawn Linen Trolley", 8, 5, "orig-marble-moon-hotel-2", [
          "Help Remy carry the folded moonbeam blankets upstairs before fountain pressure returns at six.",
        ], { art: "cabinet", verb: "Checkout", look: SW_LOOK("#2b4260", "#dff4ff") }),
      ],
      doors: [],
    },
    sw_roof_shutter: {
      name: "Roof Shutter Gallery · Seventh Latch",
      room: 1, w: 17, h: 10, base: "stone", bg: "#181020",
      props: [["lampost", 3, 2], ["lampost", 13, 2], ["table", 8, 3]],
      npcs: [
        npc("sw_shutter_act", "Window Six Counter-Weight", 8, 5, "orig-seven-window-hotel-2", [
          "Set all seven brass shutter latches toward the eastern bay before dawn checkout begins.",
        ], { art: "monument", verb: "Unlatch", look: SW_LOOK("#5a3248", "#ffe8b0") }),
      ],
      doors: [],
    },
    sw_seventh_vault: {
      name: "The Seventh Vault · Moon & Fountain Hearth",
      room: 1, w: 19, h: 11, base: "marble", bg: "#080e1c",
      props: [["lampost", 3, 2], ["lampost", 15, 2], ["monument", 9, 2], ["bench", 4, 7]],
      npcs: [
        npc("sw_boss_npc", "The Seventh-Moon Concierge", 9, 4, "orig-seven-window-hotel", [
          "A towering silver-keyed concierge spinning seven brass shutters simultaneously around Suite Seven.",
        ], { art: "monument", verb: "Checkout", boss: "sw_moon_concierge" }),
        npc("sw_jonas_end", "Concierge Jonas-East", 14, 6, "orig-marble-moon-hotel-2", [
          "Room Seven sits clear, Remy's sleeping guest woke up rested, and every shutter faces dawn cleanly.",
        ], { look: SW_LOOK("#243058", "#ffe8b0") }),
      ],
      doors: [],
    },
  },
  quest: [
    { id: "sw_q1", title: "Room for the Moon", who: "sw_bellhop", goal: "Meet Bellhop Leo in the Grand Brass Courtyard.", say: "Check Suite 7 north to claim the Seventh Master Bell-Key and test the Wandering Corner Room.", btn: "Sign register", story: "orig-seven-window-hotel" },
    { id: "sw_q2", title: "Window That Waited", who: "sw_window_waiter", goal: "Visit Unfinished Window Hall.", say: "Now step south into the Marble Fountain Wing where Remy checks guests in underwater.", btn: "Set out chair", story: "orig-seven-window-hotel-3" },
    { id: "sw_q3", title: "Checkout at Dawn", who: "sw_remy_fountain", goal: "Assist Remy inside Marble Fountain Wing.", say: "Complete the Dawn Checkout Trolley in the Sleeping Suite and unlatch Roof Shutter Seven.", btn: "Hold lantern", story: "orig-marble-moon-hotel" },
    { id: "sw_q4", title: "The Seventh-Moon Checkout", who: "sw_boss_npc", goal: "Settle The Seventh-Moon Concierge in The Seventh Vault.", say: "Ring the final checkout bell clearly so the second moon rises smoothly into morning.", btn: "Turn Key Seven", story: "orig-marble-moon-hotel-2" },
  ],
  relics: [
    { id: "r_sw_key7", s: "sw_lobby", x: 19, y: 12, name: "Brass Key Fob #007", text: "Glows cool silver whenever another moon borrows a blanket.", story: "orig-seven-window-hotel" },
    { id: "r_sw_moonpillow", s: "sw_room7", x: 12, y: 6, name: "Tide-Stitched Pillowslip", text: "Light as cloud-down, slightly damp with starlight dew.", story: "orig-seven-window-hotel" },
    { id: "r_sw_wanderingkey", s: "sw_moving_room", x: 12, y: 6, name: "Compass Doorstop", text: "Always slides toward the quietest western harbor view.", story: "orig-seven-window-hotel-2" },
    { id: "r_sw_pineframe", s: "sw_waiting_window", x: 12, y: 6, name: "Unpainted Pine Corner", text: "Saved for someone returning twenty mornings late.", story: "orig-seven-window-hotel-3" },
    { id: "r_sw_fountaincoin", s: "sw_fountain_wing", x: 12, y: 6, name: "Marble Basin Ledger", text: "Stamped WATERPROOF CHECK-IN BEFORE DAWN.", story: "orig-marble-moon-hotel" },
    { id: "r_sw_dawnreceipt", s: "sw_seventh_vault", x: 13, y: 4, name: "Settled Dawn Folio", text: "Signed by both the Second Moon and Remy in warm ink.", story: "orig-marble-moon-hotel-2" },
  ],
};

export function createSevenWindow(st, ctx) {
  const sw = (st.sevenWindow ||= { bellRung: false, shutterOpen: false, dawnDone: false });

  function interact(e) {
    if (e.id === "sw_bell_act" && !sw.bellRung) {
      ctx.say(e, "Ring the seven-note lobby brass desk bell for morning turn-out?", [
        ["Strike Bell Seven (+55 mon)", () => {
          sw.bellRung = true; ctx.reward(55); ctx.save(); ctx.ping("done");
          ctx.say(e, "Seven silver chimes wake Suite 7 cleanly without disturbing sleeping guests! (+55 mon)");
        }, 1],
      ]);
      return true;
    }
    if (e.id === "sw_shutter_act" && !sw.shutterOpen) {
      ctx.say(e, "Unlatch Window Seven toward the eastern morning tide?", [
        ["Unlatch Seventh Shutter (+55 mon)", () => {
          sw.shutterOpen = true; ctx.reward(55); ctx.save(); ctx.ping("done");
          ctx.say(e, "Fresh harbor light spills over all seven hotel sills! (+55 mon)");
        }, 1],
      ]);
      return true;
    }
    if (e.id === "sw_dawn_checkout" && !sw.dawnDone) {
      ctx.say(e, "Escort Remy's sleeping fountain guest up the marble stairs before dawn pumps start?", [
        ["Complete Dawn Checkout (+65 mon)", () => {
          sw.dawnDone = true; ctx.reward(65); ctx.save(); ctx.ping("done");
          ctx.say(e, "The guest steps safely onto dry marble just as sun touches the basin! (+65 mon)");
        }, 1],
      ]);
      return true;
    }
    return false;
  }

  return { interact, journal: () => sw };
}
