// The Night Intake — 8 walkable scenes, 6 relics, 4 quests, 2 bosses, 2 weapons, and 3 interactive activities.
// Covers orig-night-intake-no-next-of-kin, orig-night-intake-claim-ticket, orig-night-intake-voice-box, orig-night-intake-aftercare, and orig-incarnate-echoes-of-the-seam..2.
const npc = (id, name, x, y, story, lines, o = {}) => ({ id, cast: null, name, x, y, story, lines, ...o });
const NI_LOOK = (c, a, h = "#1f1d28") => ({ c, a, st: 4, sk: 2, h, e: "#123", f: "coat" });

function intakeArt(g, b) {
  const x = b.x * 32, y = b.y * 32, w = b.w * 32, h = b.h * 32, top = y + h * .34, dx = (b.x + Math.floor(b.w / 2) + .5) * 32;
  g.fillStyle = "rgba(0,0,0,.28)"; g.fillRect(x + 4, y + h - 4, w, 9);
  g.fillStyle = b.c || "#2d2a3a"; g.fillRect(x, top, w, h * .66);
  g.strokeStyle = "#12101a"; g.lineWidth = 3; g.strokeRect(x, top, w, h * .66);
  g.fillStyle = b.roof || "#1a1824";
  g.beginPath(); g.moveTo(x - 6, top + 3); g.lineTo(x + w / 2, y - 6); g.lineTo(x + w + 6, top + 3); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#ff9a5a"; g.fillRect(dx - 11, y + h - 29, 22, 29); g.strokeRect(dx - 11, y + h - 29, 22, 29);
  g.fillStyle = "#d8e4ff"; g.fillRect(x + 12, top + 12, 13, 14); g.fillRect(x + w - 25, top + 12, 13, 14);
  g.font = "800 11px system-ui"; g.textAlign = "center";
  const m = g.measureText(b.name).width + 12;
  g.fillStyle = "rgba(14,12,20,.92)"; g.fillRect(x + w / 2 - m / 2, top - 8, m, 18);
  g.fillStyle = b.ink || "#ffcf9e"; g.fillText(b.name, x + w / 2, top + 5);
}

export const NIGHTINTAKE = {
  title: "The Night Intake & Seam Echoes",
  series: "night-intake",
  start: ["ni_lobby", 19, 22],
  respawn: ["ni_nok_desk", 9, 8],
  building: intakeArt,
  deathWord: "Misplaced in After-Hours Intake",
  endStory: "orig-incarnate-echoes-of-the-seam-2",
  doneGoal: "Sign out every unclaimed coat, quiet the Voice Box counter, and answer the Bell Beneath the Seam.",
  deathBy: npc("ni_death", "Intake Clerk Pike-NI", 0, 0, "orig-night-intake-no-next-of-kin", [], { look: NI_LOOK("#2d2a3a", "#ff9a5a") }),
  deathLine: (n, t) => `${t} Ticket #${n + 1}. Hold your claim stub in both paws before opening Voice Box Locker Four.`,
  intro: "A late-shift receiving desk where unclaimed coats, brass voice boxes, and echoes from beneath the Seam wait politely for morning.",
  ending: "Every claim ticket clears cleanly at dawn; the bell beneath the Seam rings once softly and settles into stillness.",
  scenes: {
    ni_lobby: {
      name: "Night Intake · Reception Courtyard",
      w: 38, h: 26, base: "stone", bg: "#0e0c16", tint: "rgba(255,154,90,.07)",
      monster: "follower", hounds: [[11, 13], [27, 13], [14, 19], [24, 19]],
      houndLine: "A rolling intake gurney clattered across the terrazzo.",
      r: [
        [2, 13, 34, 3, "path"],
        [7, 9, 2, 5, "path"], [18, 9, 3, 15, "path"], [28, 9, 2, 5, "path"],
        [6, 15, 2, 5, "path"], [13, 15, 2, 5, "path"], [25, 15, 2, 5, "path"], [32, 15, 2, 5, "path"],
      ],
      b: [
        { x: 4, y: 4, w: 7, h: 5, name: "No Next of Kin Desk", to: "ni_nok_desk", c: "#2d2a3a" },
        { x: 15, y: 4, w: 8, h: 5, name: "Claim Ticket Locker", to: "ni_claim_ticket", c: "#3c2e48" },
        { x: 26, y: 4, w: 8, h: 5, name: "Voice Box Archive", to: "ni_voice_box", c: "#4a2a38" },
        { x: 3, y: 18, w: 7, h: 5, name: "Aftercare Tea Lounge", to: "ni_aftercare", c: "#284644" },
        { x: 11, y: 18, w: 7, h: 5, name: "Echoes of the Seam", to: "ni_seam_echo", c: "#481c28" },
        { x: 22, y: 18, w: 7, h: 5, name: "Lost Coat Vault", to: "ni_coat_vault", c: "#343c54" },
        { x: 30, y: 18, w: 7, h: 5, name: "The Bell Beneath", to: "ni_bell_beneath", c: "#241226" },
      ],
      props: [["lampost", 4, 12], ["lampost", 16, 12], ["lampost", 22, 12], ["lampost", 34, 12], ["bench", 19, 16]],
      npcs: [
        npc("ni_supervisor", "Night Nurse Vera-NI", 19, 14, "orig-night-intake-no-next-of-kin", [
          "The 2 a.m. shift receives travelers without forwarding addresses—step north to No Next of Kin Desk first.",
        ], { look: NI_LOOK("#2d2a3a", "#ffcf9e") }),
      ],
      doors: [],
    },
    ni_nok_desk: {
      name: "No Next of Kin · Receiving Counter",
      room: 1, w: 18, h: 10, base: "wood", bg: "#12101c",
      props: [["desk", 8, 2], ["cabinet", 3, 2], ["lampost", 14, 2]],
      npcs: [
        npc("ni_clerk", "Clerk Bram-NI", 6, 5, "orig-night-intake-no-next-of-kin", [
          "Keep this Night Intake Ledger-Blade—clips stuck emergency folders cleanly in one motion.",
        ], { giveWeapon: "ni_intake_blade", look: NI_LOOK("#2d2a3a", "#d8e4ff") }),
        npc("ni_desk_act", "Unclaimed Ledger Stamp", 12, 5, "orig-night-intake-no-next-of-kin", [
          "Stamp NEXT OF KIN: HOLLOW PINE across three lonely admission cards.",
        ], { art: "cabinet", verb: "Stamp Cards", look: NI_LOOK("#ff9a5a", "#fff") }),
      ],
      doors: [],
    },
    ni_claim_ticket: {
      name: "Claim Ticket Locker Room",
      room: 1, w: 17, h: 10, base: "stone", bg: "#141020",
      props: [["cabinet", 3, 2], ["cabinet", 13, 2], ["bench", 8, 6]],
      npcs: [
        npc("ni_ticket_act", "Brass Claim Ticket Rack", 8, 5, "orig-night-intake-claim-ticket", [
          "Match brass tag #19 to the winter overcoat left on the midnight bus.",
        ], { art: "monument", verb: "Claim Coat", look: NI_LOOK("#3c2e48", "#ffe8b0") }),
      ],
      doors: [],
    },
    ni_voice_box: {
      name: "Voice Box Cassette Vault",
      room: 1, w: 17, h: 10, base: "carpet", bg: "#180e16",
      props: [["table", 8, 3], ["lampost", 3, 2], ["lampost", 13, 2]],
      npcs: [
        npc("ni_voice_act", "Reel-to-Reel Voice Box", 8, 5, "orig-night-intake-voice-box", [
          "Rewind the spare morning message left inside Cassette Drawer Four.",
        ], { art: "monument", verb: "Play Reel", look: NI_LOOK("#4a2a38", "#ffd8e8") }),
      ],
      doors: [],
    },
    ni_aftercare: {
      name: "Aftercare Tea & Blanket Lounge",
      room: 1, w: 18, h: 10, base: "wood", bg: "#0e1a18",
      props: [["table", 8, 3], ["bench", 4, 6], ["bench", 13, 6]],
      npcs: [
        npc("ni_counselor", "Steward Hana-Care", 8, 5, "orig-night-intake-aftercare", [
          "Take our Seam-Bell Clapper Rod—quiets trembling hallway chimes into gentle tea-kettle hums.",
        ], { giveWeapon: "ni_seam_bell_rod", look: NI_LOOK("#284644", "#b8ffcb") }),
      ],
      doors: [],
    },
    ni_seam_echo: {
      name: "Echoes of the Seam · Annex",
      room: 1, w: 18, h: 10, base: "stone", bg: "#1a0a10",
      props: [["lampost", 3, 2], ["lampost", 14, 2], ["monument", 9, 2]],
      npcs: [
        npc("ni_seam_boss", "The Unclaimed Intake Echo", 9, 4, "orig-incarnate-echoes-of-the-seam", [
          "A tall static silhouette reciting unclaimed luggage tags from the eastern highway.",
        ], { art: "monument", verb: "Answer Echo", boss: "ni_seam_echo_boss" }),
      ],
      doors: [],
    },
    ni_coat_vault: {
      name: "Lost Coat & Scarf Archive",
      room: 1, w: 17, h: 10, base: "carpet", bg: "#101422",
      props: [["cabinet", 3, 2], ["cabinet", 13, 2], ["lampost", 8, 2]],
      npcs: [
        npc("ni_coat_keeper", "Keeper Sol-Coats", 8, 5, "orig-night-intake-claim-ticket", [
          "Every wool coat hanging here remembers whose shoulders warmed it through February sleet.",
        ], { look: NI_LOOK("#343c54", "#bfe8ff") }),
      ],
      doors: [],
    },
    ni_bell_beneath: {
      name: "The Bell Beneath · Sub-Level Hearth",
      room: 1, w: 19, h: 11, base: "marble", bg: "#120814",
      props: [["lampost", 3, 2], ["lampost", 15, 2], ["monument", 9, 2], ["bench", 4, 7]],
      npcs: [
        npc("ni_boss_npc", "The Bell Beneath Warden", 9, 4, "orig-incarnate-echoes-of-the-seam-2", [
          "An iron-clappered guardian ringing submerged seam-bells beneath Intake Floor Zero.",
        ], { art: "monument", verb: "Mute Bell", boss: "ni_bell_beneath" }),
        npc("ni_end_vera", "Vera-Morning", 14, 6, "orig-night-intake-aftercare", [
          "Sunlight touches the intake counter cleanly; every guest has a warm ride back home.",
        ], { look: NI_LOOK("#241226", "#ffcf9e") }),
      ],
      doors: [],
    },
  },
  quest: [
    { id: "ni_q1", title: "No Next of Kin", who: "ni_supervisor", goal: "Meet Night Nurse Vera in Reception Courtyard.", say: "Stamp the cards in No Next of Kin Desk and match Tag #19 in Claim Ticket Locker.", btn: "Take clipboard", story: "orig-night-intake-no-next-of-kin" },
    { id: "ni_q2", title: "Voice in Drawer Four", who: "ni_voice_act", goal: "Rewind the Voice Box Archive.", say: "Step south to Aftercare Tea Lounge for the Seam-Bell Clapper Rod.", btn: "Cue tape", story: "orig-night-intake-voice-box" },
    { id: "ni_q3", title: "Echoes of the Seam", who: "ni_seam_boss", goal: "Calm The Unclaimed Intake Echo.", say: "Proceed east into The Bell Beneath Vault.", btn: "Clear tag", story: "orig-incarnate-echoes-of-the-seam" },
    { id: "ni_q4", title: "The Bell Beneath", who: "ni_boss_npc", goal: "Settle The Bell Beneath Warden.", say: "Quiet the sub-level chime so morning intake opens peacefully.", btn: "Silence clapper", story: "orig-incarnate-echoes-of-the-seam-2" },
  ],
  relics: [
    { id: "r_ni_stub", s: "ni_lobby", x: 19, y: 12, name: "Copper Claim Stub #19", text: "Stamped REDEEMED AT DAWN.", story: "orig-night-intake-claim-ticket" },
    { id: "r_ni_card", s: "ni_nok_desk", x: 12, y: 6, name: "Signed Kin Card", text: "Lists all of Hollow Pine as emergency contact.", story: "orig-night-intake-no-next-of-kin" },
    { id: "r_ni_tape", s: "ni_voice_box", x: 12, y: 6, name: "Micro-Cassette #04", text: "Holds a gentle reminder to eat breakfast.", story: "orig-night-intake-voice-box" },
    { id: "r_ni_mug", s: "ni_aftercare", x: 12, y: 6, name: "Aftercare Chamomile Mug", text: "Never cools below porch-tea warmth.", story: "orig-night-intake-aftercare" },
    { id: "r_ni_tag", s: "ni_coat_vault", x: 12, y: 6, name: "Wool Coat Button", text: "Smells faintly of cedar and dry woodsmoke.", story: "orig-incarnate-echoes-of-the-seam" },
    { id: "r_ni_clapper", s: "ni_bell_beneath", x: 13, y: 4, name: "Velvet-Wrapped Clapper", text: "Keeps sub-level Seam echoes politely quiet.", story: "orig-incarnate-echoes-of-the-seam-2" },
  ],
};

export function createNightIntake(st, ctx) {
  const ni = (st.nightIntake ||= { stamped: false, claimed: false, played: false });

  function interact(e) {
    if (e.id === "ni_desk_act" && !ni.stamped) {
      ctx.say(e, "Write 'Hollow Pine' across three unclaimed admission cards?", [
        ["Stamp Cards (+55 mon)", () => {
          ni.stamped = true; ctx.reward(55); ctx.save(); ctx.ping("done");
          ctx.say(e, "Three warm stamps seal cleanly; nobody waits in intake without a town! (+55 mon)");
        }, 1],
      ]);
      return true;
    }
    if (e.id === "ni_ticket_act" && !ni.claimed) {
      ctx.say(e, "Hang brass claim tag #19 neatly beside the returned winter coat?", [
        ["Match Coat #19 (+55 mon)", () => {
          ni.claimed = true; ctx.reward(55); ctx.save(); ctx.ping("done");
          ctx.say(e, "The wool coat warms immediately—ready for its owner's trip home! (+55 mon)");
        }, 1],
      ]);
      return true;
    }
    if (e.id === "ni_voice_act" && !ni.played) {
      ctx.say(e, "Play the spare morning tape from Drawer Four?", [
        ["Play Voice Tape (+65 mon)", () => {
          ni.played = true; ctx.reward(65); ctx.save(); ctx.ping("done");
          ctx.say(e, "A calm voice says 'Kettle's on at the end of the line.' (+65 mon)");
        }, 1],
      ]);
      return true;
    }
    return false;
  }

  return { interact, journal: () => ni };
}
