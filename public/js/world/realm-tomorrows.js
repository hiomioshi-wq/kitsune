// Museum of Tomorrows — 8 walkable scenes, 6 relics, 4 quests, 1 boss, and 1 weapon.
// Covers orig-museum-of-tomorrows..3, orig-the-museum-of-never-was, orig-the-museum-of-unfinished-goodbyes.
const npc = (id, name, x, y, story, lines, o = {}) => ({ id, cast: null, name, x, y, story, lines, ...o });
const MT_LOOK = (c, a, h = "#1d2638") => ({ c, a, st: 4, sk: 2, h, e: "#123", f: "smart" });

function museumArt(g, b) {
  const x = b.x * 32, y = b.y * 32, w = b.w * 32, h = b.h * 32, top = y + h * .34, dx = (b.x + Math.floor(b.w / 2) + .5) * 32;
  g.fillStyle = "rgba(0,0,0,.28)"; g.fillRect(x + 4, y + h - 4, w, 9);
  g.fillStyle = b.c || "#2b4e68"; g.fillRect(x, top, w, h * .66);
  g.strokeStyle = "#12202c"; g.lineWidth = 3; g.strokeRect(x, top, w, h * .66);
  g.fillStyle = b.roof || "#182c3e";
  g.beginPath(); g.moveTo(x - 6, top + 3); g.lineTo(x + w / 2, y - 6); g.lineTo(x + w + 6, top + 3); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#ffe8b0"; g.fillRect(dx - 11, y + h - 29, 22, 29); g.strokeRect(dx - 11, y + h - 29, 22, 29);
  g.fillStyle = "#9fe8ff"; g.fillRect(x + 12, top + 12, 13, 14); g.fillRect(x + w - 25, top + 12, 13, 14);
  g.font = "800 11px system-ui"; g.textAlign = "center";
  const m = g.measureText(b.name).width + 12;
  g.fillStyle = "rgba(10,18,28,.92)"; g.fillRect(x + w / 2 - m / 2, top - 8, m, 18);
  g.fillStyle = b.ink || "#dff4ff"; g.fillText(b.name, x + w / 2, top + 5);
}

export const TOMORROWS = {
  title: "Museum of Tomorrows",
  series: "museum-of-tomorrows",
  start: ["mt_rotunda", 19, 22],
  respawn: ["mt_stopped_street", 9, 8],
  building: museumArt,
  deathWord: "Curated behind glass one day early",
  endStory: "orig-the-museum-of-unfinished-goodbyes",
  doneGoal: "Settle The Empty Vitrine and clear the forty-year goodbye waiting on Platform Four.",
  deathBy: npc("mt_death", "Future Velvet Guard", 0, 0, "orig-museum-of-tomorrows-2", [], { look: MT_LOOK("#2b4e68", "#9fe8ff") }),
  deathLine: (n, t) => `${t} Ticket #${n + 1}. Do not lean against vitrines labeled NEXT WEEK UNTIL TUESDAY.`,
  intro: "Glass cases dated tomorrow morning, unchosen train platforms, and rooms full of impossible artifacts.",
  ending: "Rin steps smoothly out past the Exit Exhibit while Nia's forty-year goodbye boards its final evening coach peacefully.",
  scenes: {
    mt_rotunda: {
      name: "Museum of Tomorrows · Promenade Rotunda",
      w: 38, h: 26, base: "marble", bg: "#0e1824", tint: "rgba(159,232,255,.08)",
      monster: "follower", hounds: [[11, 13], [27, 13], [14, 19], [24, 19]],
      houndLine: "A velvet-wrapped stanchion post slid across the rotunda floor.",
      r: [
        [2, 13, 34, 3, "stone"],
        [7, 9, 2, 5, "path"], [18, 9, 3, 15, "path"], [28, 9, 2, 5, "path"],
        [6, 15, 2, 5, "path"], [13, 15, 2, 5, "path"], [25, 15, 2, 5, "path"], [32, 15, 2, 5, "path"],
      ],
      b: [
        { x: 4, y: 4, w: 7, h: 5, name: "Day Not Taken Wing", to: "mt_stopped_street", c: "#2b4e68" },
        { x: 15, y: 4, w: 8, h: 5, name: "Exhibit That Wasn't", to: "mt_empty_case", c: "#4a3864" },
        { x: 26, y: 4, w: 8, h: 5, name: "The Exit Exhibit", to: "mt_exit_hall", c: "#2f5a4a" },
        { x: 3, y: 18, w: 7, h: 5, name: "Museum of Never Was", to: "mt_never_was", c: "#54324c" },
        { x: 11, y: 18, w: 7, h: 5, name: "Unfinished Goodbye Platform", to: "mt_goodbye_platform", c: "#344468" },
        { x: 22, y: 18, w: 7, h: 5, name: "Stopped-Clock Annex", to: "mt_clock_annex", c: "#5a4628" },
        { x: 30, y: 18, w: 7, h: 5, name: "The Empty Vitrine Core", to: "mt_vitrine_core", c: "#1e2e4a" },
      ],
      props: [["lampost", 4, 12], ["lampost", 16, 12], ["lampost", 22, 12], ["lampost", 34, 12], ["bench", 19, 16]],
      npcs: [
        npc("mt_rin", "Visitor Rin (Pass #01)", 17, 14, "orig-museum-of-tomorrows", [
          "The admission ticket is dated tomorrow at 9:00 a.m.—begin inside the Day Not Taken Wing north.",
        ], { look: MT_LOOK("#2b4e68", "#9fe8ff") }),
      ],
      doors: [],
    },
    mt_stopped_street: {
      name: "Day Not Taken · Stopped-Clock Street",
      room: 1, w: 18, h: 10, base: "road", bg: "#121a24",
      props: [["lampost", 3, 2], ["desk", 8, 2], ["bench", 14, 6]],
      npcs: [
        npc("mt_docent_vera", "Curator Vera-Tomorrow", 7, 5, "orig-museum-of-tomorrows", [
          "Take the Tomorrowglass Baton before stepping past any velvet case stamped WITHDRAWN.",
        ], { giveWeapon: "mt_tomorrow_baton", look: MT_LOOK("#4a3864", "#f2d8ff") }),
      ],
      doors: [],
    },
    mt_empty_case: {
      name: "The Exhibit That Wasn't · Mirror Pedestal",
      room: 1, w: 17, h: 10, base: "glass", bg: "#0e1624",
      props: [["cabinet", 3, 2], ["cabinet", 13, 2], ["bench", 8, 7]],
      npcs: [
        npc("mt_mirror_rin", "Reflection Curator", 8, 5, "orig-museum-of-tomorrows-2", [
          "Look closer into Case Twelve: it isn't empty—it's waiting for you to choose an unwalked avenue first.",
        ], { look: MT_LOOK("#4a3864", "#9fe8ff") }),
      ],
      doors: [],
    },
    mt_exit_hall: {
      name: "The Exit Exhibit · Unlived Crossroads",
      room: 1, w: 17, h: 10, base: "white", bg: "#141e1c",
      props: [["bench", 4, 3], ["bench", 12, 3], ["lampost", 8, 2]],
      npcs: [
        npc("mt_exit_guide", "Crossroads Archivist", 8, 5, "orig-museum-of-tomorrows-3", [
          "Seeing the road you didn't take lets you appreciate the weight in your coat pocket today.",
        ], { look: MT_LOOK("#2f5a4a", "#d8ffe8") }),
      ],
      doors: [],
    },
    mt_never_was: {
      name: "Museum of Never Was · Guard Desk",
      room: 1, w: 17, h: 10, base: "stone", bg: "#1a101c",
      props: [["cabinet", 3, 2], ["desk", 8, 3], ["bench", 13, 6]],
      npcs: [
        npc("mt_oren", "Night Guard Oren-NM", 8, 5, "orig-the-museum-of-never-was", [
          "Every key in this tray opens a pleasant Tuesday morning that simply never got scheduled.",
        ], { look: MT_LOOK("#54324c", "#ffe8b0") }),
      ],
      doors: [],
    },
    mt_goodbye_platform: {
      name: "Unfinished Goodbye Platform · Coach Four",
      room: 1, w: 17, h: 10, base: "hubfloor", bg: "#101624",
      props: [["lampost", 3, 2], ["lampost", 13, 2], ["bench", 8, 7]],
      npcs: [
        npc("mt_nia", "Nia on the Platform", 8, 5, "orig-the-museum-of-unfinished-goodbyes", [
          "Forty winters I left this wave halfway across the railing—stay long enough to watch the green signal light.",
        ], { look: MT_LOOK("#344468", "#ffe8b0") }),
      ],
      doors: [],
    },
    mt_clock_annex: {
      name: "Stopped-Clock Annex · Case Calibration",
      room: 1, w: 17, h: 10, base: "wood", bg: "#1a1610",
      props: [["cabinet", 3, 2], ["cabinet", 13, 2], ["table", 8, 3]],
      npcs: [
        npc("mt_calibrator", "Tomorrow Timekeeper", 8, 5, "orig-museum-of-tomorrows-2", [
          "Everything dates forward cleanly once the Empty Vitrine settles in the southeast wing.",
        ], { look: MT_LOOK("#5a4628", "#ffd878") }),
      ],
      doors: [],
    },
    mt_vitrine_core: {
      name: "The Empty Vitrine Core · Hall of Next Week",
      room: 1, w: 19, h: 11, base: "glass", bg: "#08101c",
      props: [["lampost", 3, 2], ["lampost", 15, 2], ["monument", 9, 2], ["bench", 4, 7]],
      npcs: [
        npc("mt_boss_npc", "The Empty Vitrine", 9, 4, "orig-museum-of-tomorrows-2", [
          "A towering faceted glass display case cycling unchosen futures and stopped streetlamps.",
        ], { art: "monument", verb: "Inspect", boss: "mt_empty_vitrine" }),
        npc("mt_rin_end", "Rin at the East Door", 14, 6, "orig-museum-of-tomorrows-3", [
          "Every case inside the Museum finally matches real tomorrow—step freely back out to the promenade.",
        ], { look: MT_LOOK("#1e2e4a", "#9fe8ff") }),
      ],
      doors: [],
    },
  },
  quest: [
    { id: "mt_q1", title: "Day Not Taken", who: "mt_rin", goal: "Meet Rin in Promenade Rotunda.", say: "Step inside Day Not Taken Wing for Curator Vera's Tomorrowglass Baton.", btn: "Take dated stub", story: "orig-museum-of-tomorrows" },
    { id: "mt_q2", title: "The Never-Was Case", who: "mt_oren", goal: "Speak with Guard Oren inside Museum of Never Was.", say: "Next check Nia's Unfinished Goodbye Platform beside Oren's tray.", btn: "Inspect key", story: "orig-the-museum-of-never-was" },
    { id: "mt_q3", title: "The Empty Platform", who: "mt_nia", goal: "Visit Nia on Unfinished Goodbye Platform.", say: "Carry Nia's completed farewell east toward the Empty Vitrine Core.", btn: "Wait for green", story: "orig-the-museum-of-unfinished-goodbyes" },
    { id: "mt_q4", title: "The Exit Exhibit", who: "mt_boss_npc", goal: "Settle The Empty Vitrine in The Empty Vitrine Core.", say: "Break the frozen glass reflection so tomorrow begins right on schedule.", btn: "Crack glass lock", story: "orig-museum-of-tomorrows-3" },
  ],
  relics: [
    { id: "r_mt_stub", s: "mt_rotunda", x: 19, y: 12, name: "Tomorrow-Dated Ticket", text: "Stamped ADMITS ONE PAST MIDNIGHT.", story: "orig-museum-of-tomorrows" },
    { id: "r_mt_stoppeddial", s: "mt_stopped_street", x: 12, y: 6, name: "Stopped Corner-Clock", text: "Always reads two minutes before the rain started.", story: "orig-museum-of-tomorrows" },
    { id: "r_mt_mirrorcard", s: "mt_empty_case", x: 12, y: 6, name: "Blank Velvet Plaque", text: "Reads RESERVED FOR YOUR REFLECTION.", story: "orig-museum-of-tomorrows-2" },
    { id: "r_mt_exitpass", s: "mt_exit_hall", x: 12, y: 6, name: "Green-Light Exit Card", text: "Points steadily toward real mornings.", story: "orig-museum-of-tomorrows-3" },
    { id: "r_mt_neverkey", s: "mt_never_was", x: 12, y: 6, name: "Unscheduled Tuesday Key", text: "Smooth warm brass from a museum of quiet maybes.", story: "orig-the-museum-of-never-was" },
    { id: "r_mt_goodbyeticket", s: "mt_goodbye_platform", x: 12, y: 6, name: "Forty-Year Platform Ticket", text: "Finally punched cleanly on departure.", story: "orig-the-museum-of-unfinished-goodbyes" },
  ],
};
