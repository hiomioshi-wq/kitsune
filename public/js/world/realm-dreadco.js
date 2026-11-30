// DreadCo · City of Gloam: corporate fear-management tower and the Forty-First Floor.
const npc = (id, cast, name, x, y, story, lines, o = {}) => ({ id, cast, name, x, y, story, lines, ...o });

export const DREADCO = {
  title: "DreadCo · City of Gloam",
  series: "dreadco",
  rpgKind: "delve",
  start: ["dc_lobby", 9, 10],
  respawn: ["dc_lobby", 9, 10],
  deathWord: "Forms filed",
  endStory: "dreadco-6",
  doneGoal: "The Fear of Fear has been offered a job, and Colly Vetch keeps the doorway open.",
  deathBy: npc("dc_collyd", "Colly", "Colly Vetch", 0, 0),
  deathLine: (n, t) => `${t} Colly props the doorway open and pulls you back into the lobby. That's ${n} filed forms.`,
  intro: "In the city of Gloam, fears are a crop—and DreadCo gave them a company car, an org chart, and a mandatory retreat on the forty-first floor.",
  ending: "The white tower dims back to ordinary fluorescent light. A boy in a good coat stands in an open doorway, and the fear of fear clocks in for its first shift.",
  scenes: {
    dc_lobby: {
      name: "Gloam Lobby & Intake", room: 1, w: 19, h: 12, base: "stone", bg: "#101218", tint: "rgba(180,200,220,.07)",
      props: [["table", 9, 3], ["bench", 4, 8], ["bench", 14, 8], ["lampost", 4, 2]],
      npcs: [
        npc("dc_colly", "Colly", "Colly Vetch", 7, 5, "dreadco-1", [
          "I put my hand on the intake jar, and Draft decided he'd rather have a payroll number than stay in storage.",
          "Payroll calls us one employee. Honestly, he's better company than middle management.",
        ]),
        npc("dc_draft", "Draft", "Draft (Open Doors)", 12, 5, "dreadco-1", [
          "Six years in a jar, and all I'm supposed to be is the fear of open doors at night. Frankly, I'm bored.",
        ]),
        npc("dc_arthur_bell", null, "Arthur Bell (Night Watchman)", 4, 6, "dreadco-11", [
          "Sixty-four, retired streetcar conductor, wool cap and thermos soup. First night watchman DreadCo's hired in a hundred and fifty-one years.",
        ], { look: { c: "#3a404a", a: "#ffd27a", st: 6, sk: 2, h: "#b9b6b0", e: "#222", f: "coat" } }),
        npc("dc_suggestion_box", null, "Wooden Suggestion Box", 15, 6, "dreadco-12", [
          "Nailed beside the elevator on Monday—forty-seven folded slips inside by Friday, plus the ninth-floor ferns grew three inches.",
        ], { art: "bench", verb: "Open" }),
      ],
      doors: [
        { x: 9, y: 0, to: "dc_floor41", tx: 9, ty: 10, label: "Ride lift to The Forty-First Floor" },
        { x: 18, y: 6, to: "dc_openhouse", tx: 1, ty: 5, label: "East to The Open House Wing" },
      ],
    },
    dc_openhouse: {
      name: "The Open House & Probation Wing", room: 1, w: 19, h: 11, base: "wood", bg: "#1c1a22", tint: "rgba(255,216,120,.09)",
      props: [["table", 9, 4], ["sofa", 4, 2], ["sofa", 14, 2], ["bench", 5, 8]],
      npcs: [
        npc("dc_retiree", null, "The 1903 Fear (Retiring)", 6, 5, "dreadco-8", ["Conducting my exit interview after a hundred and twenty-three years. Apparently the Junior Consultant reassigned me to a sunlit porch."], { look: { c: "#3a3844", a: "#e8dcc0", st: 6, sk: 1, h: "#d8d0c0", e: "#222", f: "coat" } }),
        npc("dc_donuts", null, "Open House Donut Table", 13, 5, "dreadco-9", ["Four dozen glazed donuts and zero screams. Colly propped the bronze lobby doors open for the whole city of Gloam."], { art: "table", verb: "Sample" }),
        npc("dc_probation", null, "HR Probation Desk", 9, 8, "dreadco-7", ["Ninety-day probationary period for the Open Door Division. Badge color: blank white."], { art: "bench", verb: "Read" }),
      ],
      doors: [{ x: 0, y: 5, to: "dc_lobby", tx: 17, ty: 6, label: "Back to Gloam Lobby" }],
    },
    dc_floor41: {
      name: "The Forty-First Floor", room: 1, w: 19, h: 12, base: "carpet", bg: "#181822", tint: "rgba(210,210,255,.08)",
      props: [["sofa", 3, 2], ["sofa", 15, 2], ["table", 9, 3]],
      npcs: [npc("dc_quill", "Quill", "Undermanager Quill", 9, 5, "dreadco-2", [
        "Nobody can remember entering the forty-first floor. That's why it's the only safe venue for a retreat full of fears.",
        "If a fear can't remember the room, it can't be afraid of it. Standard Catch Division protocol.",
      ])],
      doors: [
        { x: 9, y: 11, to: "dc_lobby", tx: 9, ty: 1, label: "Down to Gloam Lobby" },
        { x: 0, y: 6, to: "dc_review", tx: 17, ty: 5, label: "West to Performance Review Hall" },
        { x: 18, y: 6, to: "dc_census", tx: 1, ty: 5, label: "East to The Basement Census" },
        { x: 9, y: 0, to: "dc_corner", tx: 10, ty: 10, label: "Ascend to The Corner Office" },
      ],
    },
    dc_review: {
      name: "Performance Review Hall", room: 1, w: 19, h: 11, base: "wood", bg: "#16141a", tint: "rgba(255,216,120,.08)",
      props: [["table", 9, 4], ["rack", 4, 2], ["rack", 14, 2]],
      npcs: [npc("dc_gran", "Grandmother", "Colly's Grandmother", 9, 6, "dreadco-5", [
        "Take Your Human to Work Day. Someone has to remind these fears how to stand in a doorway without shutting it.",
        "Take this Brass Doorstop—zero screams per annum is nothing to be ashamed of.",
      ], { giveWeapon: "doorstop" })],
      doors: [{ x: 18, y: 5, to: "dc_floor41", tx: 1, ty: 6, label: "Back to The Forty-First Floor" }],
    },
    dc_census: {
      name: "The Basement Census", room: 1, w: 19, h: 11, base: "stone", bg: "#0e1014", tint: "rgba(127,168,255,.08)",
      monster: "mini", hounds: [[5, 5], [13, 5]], houndLine: "An unfiled memo snapped its binder clip at you.",
      props: [["shelf", 3, 1], ["shelf", 15, 1], ["bench", 9, 8]],
      npcs: [npc("dc_first_um", "Quill", "The 1871 Undermanager", 9, 4, "dreadco-4", [
        "Every box that vanishes from the bottom of the org chart lands down here. We keep the brave ones.",
      ])],
      doors: [{ x: 0, y: 5, to: "dc_floor41", tx: 17, ty: 6, label: "Back to The Forty-First Floor" }],
    },
    dc_corner: {
      name: "The Corner Office", room: 1, w: 21, h: 12, base: "glass", bg: "#16161c", tint: "rgba(255,255,255,.1)",
      props: [["table", 10, 3], ["statue", 4, 2], ["statue", 16, 2]],
      npcs: [
        npc("dc_chairman", "Chairman", "The Chairman", 5, 6, "dreadco-3", [
          "Anything measurable can be billed, and anything billed can be forgiven—until the Fear of Fear acquires the firm.",
        ]),
        npc("dc_boss", null, "The Fear of Fear", 10, 5, "dreadco-6", [], { art: "kilnring", verb: "Interview", boss: "fear_of_fear" }),
      ],
      doors: [{ x: 10, y: 11, to: "dc_floor41", tx: 9, ty: 1, label: "Back to The Forty-First Floor" }],
    },
  },
  quest: [
    { id: "dc_colly", title: "One Payroll Number", who: "dc_colly", goal: "Speak to Colly Vetch in Gloam Lobby.", say: "Ride the lift up to the Forty-First Floor and talk to Undermanager Quill.", btn: "Take the lift", story: "dreadco-1" },
    { id: "dc_quill", title: "Mandatory Retreat", who: "dc_quill", goal: "Speak to Undermanager Quill on The Forty-First Floor.", say: "Visit Colly's Grandmother in the Performance Review Hall west before entering the Corner Office.", btn: "Go west", story: "dreadco-2" },
    { id: "dc_gran", title: "Zero Screams", who: "dc_gran", goal: "Speak to Colly's Grandmother in Performance Review Hall.", say: "Take this Brass Doorstop and step into the Corner Office north of the Forty-First Floor.", btn: "Take Doorstop", story: "dreadco-5" },
  ],
  relics: [
    { id: "dc_jar", s: "dc_lobby", x: 14, y: 7, name: "an empty intake jar", text: "Labelled: OPEN DOORS AT NIGHT — 6 YRS." },
    { id: "dc_badge", s: "dc_floor41", x: 5, y: 8, name: "a forty-first-floor lanyard", text: "You don't remember putting it on." },
    { id: "dc_zero", s: "dc_review", x: 14, y: 7, name: "a '0 Screams' commendation", text: "Signed in Colly Vetch's neatest handwriting." },
    { id: "dc_census_card", s: "dc_census", x: 5, y: 8, name: "an 1871 census card", text: "Transferred to an unlisted supply closet." },
    { id: "dc_key", s: "dc_corner", x: 15, y: 8, name: "a doorway brass key", text: "Proves an open door doesn't need to be feared." },
    { id: "dc_donut", s: "dc_openhouse", x: 14, y: 7, name: "a glazed Open House donut", text: "From DreadCo's first public Open House—zero screams recorded." },
    { id: "dc_badge_white", s: "dc_openhouse", x: 5, y: 7, name: "a blank white Open Door badge", text: "Issued for the Fear of Fear's ninety-day probationary period." },
  ],
};
