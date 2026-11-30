// The Bureau of Small Delays: one room above the clockmaker's shop in Brask.
const npc = (id, cast, name, x, y, story, lines, o = {}) => ({ id, cast, name, x, y, story, lines, ...o });

export const BUREAU = {
  title: "The Bureau of Small Delays",
  series: "bureau",
  rpgKind: "delve",
  start: ["bu_stair", 9, 10],
  respawn: ["bu_stair", 9, 10],
  deathWord: "Seconds misplaced",
  endStory: "bureau-6",
  doneGoal: "The founder's last Thursday from 1840 is finally filed, and Brask's missing seconds rest easy.",
  deathBy: npc("bu_merritd", "Merrit", "Merrit Loop", 0, 0),
  deathLine: (n, t) => `${t} Merrit uncorks a spare minute and sets you back on the landing. That's ${n} misplaced seconds.`,
  intro: "Time can be borrowed. It cannot be stolen. The difference is the paperwork—kept one floor above Brask's Great Clock.",
  ending: "Chesney whistles three seconds late, the filing drawer closes on 1840, and the Bureau opens its window to Friday.",
  scenes: {
    bu_stair: {
      name: "Above the Clockmaker's", room: 1, w: 19, h: 12, base: "wood", bg: "#1c1610", tint: "rgba(255,216,120,.07)",
      props: [["clock", 4, 2], ["shelf", 14, 2], ["bench", 9, 8]],
      npcs: [npc("bu_bettel", "Mrs. Bettel", "Mrs. Bettel", 9, 5, "bureau-2", [
        "Tuesday happened twice in Hollow Pine and the pigeons are furious.",
        "I only came to ask if I could keep the surplus afternoon.",
      ])],
      doors: [{ x: 9, y: 0, to: "bu_office", tx: 9, ty: 10, label: "Up to The Bureau Office" }],
    },
    bu_office: {
      name: "The Bureau Office", room: 1, w: 19, h: 12, base: "wood", bg: "#221a12", tint: "rgba(255,210,122,.09)",
      props: [["table", 9, 3], ["shelf", 3, 1], ["shelf", 15, 1], ["clock", 14, 8]],
      npcs: [
        npc("bu_merrit", "Merrit", "Merrit Loop", 7, 5, "bureau-1", [
          "Clerk, First Class, and only class. Mind the jars—that's Brask's missing noon minute on the left.",
          "A surplus day is not a repetition. It is a second draft.",
        ]),
        npc("bu_chesney", "Chesney", "Chesney (The Kettle)", 12, 5, "bureau-4", [
          "*Whistles yesterday's steam.* Boiled eleven years ago, still fresh from the wrong day.",
        ]),
        npc("bu_stationmaster", null, "Brask Halt Stationmaster", 4, 6, "bureau-13", [
          "My brass pocket watch lost fifteen minutes three Tuesdays in a row—always between Platform 2 and the water tower.",
        ], { look: { c: "#2b303a", a: "#ffd84d", st: 6, sk: 2, h: "#8a867c", e: "#222", f: "uniform" } }),
        npc("bu_postcard79", null, "1979 Seaside Postcard", 15, 6, "bureau-15", [
          "No stamp, no postmark, just a striped lighthouse and three lines in neat blue ink found on the Bureau's doormat.",
        ], { art: "table", verb: "Read" }),
      ],
      doors: [
        { x: 9, y: 11, to: "bu_stair", tx: 9, ty: 1, label: "Down to the Clockmaker's Stair" },
        { x: 0, y: 6, to: "bu_parlor", tx: 17, ty: 5, label: "West to Marla's Reading Room" },
        { x: 18, y: 6, to: "bu_tuesday", tx: 1, ty: 5, label: "East to The Repeated Tuesday" },
        { x: 9, y: 0, to: "bu_cellar", tx: 10, ty: 10, label: "Descend to The Three-Second Cellar" },
      ],
    },
    bu_parlor: {
      name: "Marla's Reading Room", room: 1, w: 19, h: 11, base: "carpet", bg: "#181420", tint: "rgba(191,224,255,.07)",
      props: [["sofa", 4, 2], ["table", 9, 4], ["lampost", 14, 2]],
      npcs: [npc("bu_marla", "Marla Quen", "Marla Quen", 9, 6, "bureau-3", [
        "Forty-one years in the writing, and I only needed one more hour.",
        "The Bureau's interest rate is one minute per hour, repayment due whenever the Bureau chooses kindly.",
      ])],
      doors: [{ x: 18, y: 5, to: "bu_office", tx: 1, ty: 6, label: "Back to The Bureau Office" }],
    },
    bu_tuesday: {
      name: "The Repeated Tuesday", room: 1, w: 19, h: 11, base: "stone", bg: "#141a16", tint: "rgba(127,232,208,.08)",
      monster: "mini", hounds: [[5, 5], [13, 5]], houndLine: "An unfiled Tuesday bumped your pocketwatch backward.",
      props: [["shelf", 4, 2], ["shelf", 14, 2], ["bench", 9, 8]],
      npcs: [npc("bu_gantt", "Miss Gantt", "Miss Gantt (Inspector)", 9, 5, "bureau-4", [
        "Filed under When, Rear. Unauthorized temporal kettles are strictly against regulation—and remarkably comforting.",
        "Take this Brass Minute-Hand if you're heading down to the Three-Second Cellar.",
      ], { giveWeapon: "minutehand" })],
      doors: [{ x: 0, y: 5, to: "bu_office", tx: 17, ty: 6, label: "Back to The Bureau Office" }],
    },
    bu_cellar: {
      name: "The Three-Second Cellar", room: 1, w: 21, h: 12, base: "stone", bg: "#120e08", tint: "rgba(255,216,77,.11)",
      props: [["clock", 4, 2], ["clock", 16, 2], ["kilnring", 10, 3]],
      npcs: [npc("bu_boss", null, "The Unfiled Thursday", 10, 5, "bureau-6", [], { art: "clock", verb: "File", boss: "unfiled_thursday" })],
      doors: [
        { x: 10, y: 11, to: "bu_office", tx: 9, ty: 1, label: "Back to The Bureau Office" },
        { x: 20, y: 6, to: "bu_almost", tx: 1, ty: 5, label: "East to The Department of Almost" },
      ],
    },
    bu_almost: {
      name: "The Department of Almost", room: 1, w: 19, h: 11, base: "wood", bg: "#18141c", tint: "rgba(159,224,255,.08)",
      props: [["shelf", 3, 1], ["shelf", 15, 1], ["table", 9, 4], ["bench", 5, 8]],
      npcs: [
        npc("bu_leapdrawer", null, "The Leap-Year Drawer", 6, 5, "bureau-9", ["Forty-five minutes of February 29, 1996 rattle behind this padlock—pale-indigo twilight waiting to be spent."], { art: "clock", verb: "Listen" }),
        npc("bu_canal_baker", null, "Canal Street Baker", 13, 5, "bureau-11", ["I accidentally kneaded a spare Sunday morning into forty-eight loaves of sourdough. The whole street took a nap at ten a.m."], { look: { c: "#e8dcc0", a: "#ffd27a", st: 4, sk: 2, h: "#8a5a32", e: "#222", f: "apron" } }),
        npc("bu_pony_snow", null, "Fenwick's Pony-Cart", 9, 8, "bureau-12", ["Three waxed sacks of borrowed January snow, returned seventy-four years later with interest."], { art: "bench", verb: "Inspect" }),
      ],
      doors: [{ x: 0, y: 5, to: "bu_cellar", tx: 19, ty: 6, label: "Back to The Three-Second Cellar" }],
    },
  },
  quest: [
    { id: "bu_merrit", title: "The Missing Minute", who: "bu_merrit", goal: "Speak to Merrit Loop in The Bureau Office.", say: "Check on the Repeated Tuesday east and speak with Miss Gantt before entering the cellar.", btn: "Check Tuesday", story: "bureau-1" },
    { id: "bu_gantt", title: "When, Rear", who: "bu_gantt", goal: "Speak to Miss Gantt in The Repeated Tuesday.", say: "Take this Brass Minute-Hand and descend into the Three-Second Cellar north of the office.", btn: "Take Minute-Hand", story: "bureau-4" },
  ],
  relics: [
    { id: "bu_jar", s: "bu_office", x: 14, y: 7, name: "a jar of Brask's missing minute", text: "Smells faintly of noon sunlight and brass oil." },
    { id: "bu_tab", s: "bu_stair", x: 5, y: 8, name: "a 'When, Rear' file tab", text: "Used to index spare Tuesdays." },
    { id: "bu_stamp", s: "bu_parlor", x: 14, y: 7, name: "a forty-one-year postage stamp", text: "Cancelled once, forgiven twice." },
    { id: "bu_leaf", s: "bu_tuesday", x: 5, y: 8, name: "Chesney's backwards tea-leaf", text: "Steeped yesterday, warm tomorrow." },
    { id: "bu_noon", s: "bu_cellar", x: 15, y: 8, name: "an 1840 noon-colored jar", text: "Three seconds of 1840 sunlight, still ticking." },
    { id: "bu_ticket42", s: "bu_almost", x: 14, y: 7, name: "a 42-year unpunched Moonwake ticket", text: "Arrived from the Department of Almost before it was ever bought." },
    { id: "bu_snow", s: "bu_almost", x: 5, y: 7, name: "a waxed sack of borrowed snow", text: "Lent to Fenwick seventy-four winters ago." },
  ],
};
