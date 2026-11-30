// Cinderbell Academy: behind the rusted mop sink at Oakhaven Public High.
const npc = (id, cast, name, x, y, story, lines, o = {}) => ({ id, cast, name, x, y, story, lines, ...o });

export const CINDERBELL = {
  title: "Cinderbell Academy",
  series: "cinderbell",
  rpgKind: "delve",
  start: ["cb_boiler", 9, 10],
  respawn: ["cb_boiler", 9, 10],
  deathWord: "Pacts severed",
  endStory: "cb-book-6",
  doneGoal: "The Seventh Bell rings clear across the caldera. Sera and Vesper stand under an open sky.",
  deathBy: npc("cb_serad", "Sera", "Sera Vale", 0, 0),
  deathLine: (n, t) => `${t} Sera pulls you back through the boiler-room salt line. That's ${n} severed pacts.`,
  intro: "Behind the rusted mop sink at Oakhaven Public High lies Cinderbell Academy—six books of ash, moonlight ink, and Unwritten Pacts.",
  ending: "Dawn breaks over Cinderbell. The brass ledger closes on a clean page, and the Seventh Bell rings once across the open caldera.",
  scenes: {
    cb_boiler: {
      name: "Oakhaven Boiler Room", room: 1, w: 19, h: 12, base: "stone", bg: "#141014", tint: "rgba(255,180,90,.07)",
      props: [["rack", 3, 2], ["rack", 15, 2], ["table", 9, 3], ["bench", 4, 8]],
      npcs: [npc("cb_sera_start", "Sera", "Sera Vale", 9, 5, "cb-book-1", [
        "Careful by the mop sink—the janitor keeps a bucket of salt beside the bleach for a reason.",
        "I only came in for an Archive Clerk job and accidentally signed Line Seven in gold ink.",
      ])],
      doors: [{ x: 9, y: 0, to: "cb_archive", tx: 9, ty: 10, label: "Step through the Boiler-Room Gate" }],
    },
    cb_archive: {
      name: "The Archive Wing", room: 1, w: 19, h: 12, base: "wood", bg: "#1a1116", tint: "rgba(255,210,122,.08)",
      props: [["shelf", 3, 1], ["shelf", 4, 1], ["shelf", 14, 1], ["shelf", 15, 1], ["lampost", 9, 3]],
      npcs: [npc("cb_vesper", "Vesper", "Vesper Thorne", 9, 5, "cb-book-2", [
        "Moonlight ink doesn't fade when you spill salt on it. It only remembers harder.",
        "The Ash Council thinks an Unwritten Pact can't be rewritten. Sera disagrees.",
      ])],
      doors: [
        { x: 9, y: 11, to: "cb_boiler", tx: 9, ty: 1, label: "Back to Oakhaven Boiler Room" },
        { x: 0, y: 6, to: "cb_vault", tx: 17, ty: 5, label: "West to The Flooded Vault" },
        { x: 18, y: 6, to: "cb_apothecary", tx: 1, ty: 5, label: "East to Mina's Apothecary" },
        { x: 9, y: 0, to: "cb_spire", tx: 10, ty: 10, label: "Ascend to The Seventh Spire" },
      ],
    },
    cb_apothecary: {
      name: "Mina's Apothecary", room: 1, w: 19, h: 11, base: "wood", bg: "#121a1c", tint: "rgba(127,232,208,.08)",
      props: [["shelf", 3, 1], ["table", 9, 3], ["plant", 15, 2], ["bench", 4, 8]],
      npcs: [
        npc("cb_mina", "Mina Park", "Mina", 7, 5, "cb-book-4", [
          "Twelve jars of storm-moths and a shelf full of stabilizer tonic. Take a breath before you go back in.",
          "If the Seventh Bell rings, every pact in the caldera is going to feel it.",
        ], { giveWeapon: "cinderquill" }),
        npc("cb_caleb", "Caleb", "Caleb", 13, 6, "cb-book-3", [
          "Pact debt compounds faster than library fines. Don't sign anything in gold ink.",
        ]),
      ],
      doors: [{ x: 0, y: 5, to: "cb_archive", tx: 17, ty: 6, label: "Back to The Archive Wing" }],
    },
    cb_vault: {
      name: "The Flooded Vault", room: 1, w: 19, h: 11, base: "stone", bg: "#0c141c", tint: "rgba(127,168,255,.09)",
      monster: "mini", hounds: [[5, 5], [13, 5]], houndLine: "An Ash Council Auditor snapped a salt-glass seal at your heels.",
      props: [["statue", 4, 2], ["statue", 14, 2], ["bench", 9, 8]],
      npcs: [npc("cb_lyra", "Lyra", "Lyra Thorne", 9, 4, "cb-book-4", [
        "The Ash Council's Auditors don't negotiate. Either the bond is severed or the ledger closes on you.",
      ])],
      doors: [{ x: 18, y: 5, to: "cb_archive", tx: 1, ty: 6, label: "Back to The Archive Wing" }],
    },
    cb_spire: {
      name: "The Seventh Spire", room: 1, w: 21, h: 12, base: "stone", bg: "#1c0c10", tint: "rgba(255,154,58,.11)",
      props: [["kilnring", 10, 3], ["statue", 4, 2], ["statue", 16, 2]],
      npcs: [npc("cb_boss", null, "The Ash Council Auditor", 10, 5, "cb-book-5", [], { art: "kilnring", verb: "Confront", boss: "ash_auditor" })],
      doors: [
        { x: 10, y: 11, to: "cb_archive", tx: 9, ty: 1, label: "Back to The Archive Wing" },
        { x: 10, y: 0, to: "cb_caldera", tx: 9, ty: 8, label: "Step out to Graduation Caldera" },
      ],
    },
    cb_caldera: {
      name: "Graduation Caldera", room: 1, w: 18, h: 10, base: "lawn", bg: "#141828", tint: "rgba(255,216,77,.1)",
      props: [["lampost", 4, 2], ["lampost", 13, 2], ["bench", 9, 7]],
      npcs: [npc("cb_sera_end", "Sera", "Sera & Vesper", 9, 4, "cb-book-6", [
        "Graduation Eve under an open sky. The Seventh Bell finally rang clear.",
      ])],
      doors: [
        { x: 9, y: 9, to: "cb_spire", tx: 10, ty: 1, label: "Back into The Seventh Spire" },
        { x: 17, y: 5, to: "cb_conservatory", tx: 1, ty: 5, label: "East to The Salt-Glass Conservatory" },
      ],
    },
    cb_conservatory: {
      name: "The Salt-Glass Conservatory", room: 1, w: 19, h: 11, base: "wood", bg: "#101a20", tint: "rgba(159,224,255,.09)",
      props: [["plant", 3, 2], ["plant", 15, 2], ["table", 9, 4], ["bench", 5, 8]],
      npcs: [
        npc("cb_sera_desk", "Sera", "Sera Vale (Exchange Desk)", 6, 5, "cb-book-7", [
          "SURFACE & CAVERN EXCHANGE — OPEN TUESDAYS & THURSDAYS, MIND THE STEP.",
          "No padlock on the boiler-room gate anymore—just a quiet amber hum whenever someone walks down from the gym.",
        ]),
        npc("cb_caleb_winter", "Caleb", "Caleb Cross", 13, 5, "cb-book-8", [
          "Don't shake those crates! Three-hundred-year-old Ash Council moonlight ink—if it spills on the tiles, the ferns will start reciting Latin.",
        ]),
      ],
      doors: [{ x: 0, y: 5, to: "cb_caldera", tx: 16, ty: 5, label: "Back to Graduation Caldera" }],
    },
  },
  quest: [
    { id: "cb_sera_start", title: "Line Seven", who: "cb_sera_start", goal: "Speak to Sera Vale in the Oakhaven Boiler Room.", say: "Step north through the Boiler-Room Gate and find Vesper in the Archive Wing.", btn: "Enter the gate", story: "cb-book-1" },
    { id: "cb_vesper", title: "Moonlight Ink", who: "cb_vesper", goal: "Speak to Vesper Thorne in The Archive Wing.", say: "Visit Mina's Apothecary east for a Gold-Ink Quill before challenging the Seventh Spire.", btn: "Visit Mina", story: "cb-book-2" },
    { id: "cb_mina", title: "Stabilizer Tonic", who: "cb_mina", goal: "Speak to Mina in Mina's Apothecary.", say: "Take this Gold-Ink Quill and ascend to the Seventh Spire north of the Archive.", btn: "Take Gold-Ink Quill", story: "cb-book-4" },
  ],
  relics: [
    { id: "cb_salt", s: "cb_boiler", x: 14, y: 8, name: "a janitor's salt scoop", text: "Kept beside the bleach at Oakhaven Public High." },
    { id: "cb_ink", s: "cb_archive", x: 5, y: 8, name: "a vial of moonlight ink", text: "Glows pale gold whenever a pact is spoken aloud." },
    { id: "cb_moth", s: "cb_apothecary", x: 14, y: 8, name: "a bottled storm-moth", text: "Hums softly against the glass." },
    { id: "cb_seal", s: "cb_vault", x: 5, y: 8, name: "a salt-glass duel token", text: "Cracked cleanly down the middle." },
    { id: "cb_ledger", s: "cb_spire", x: 15, y: 8, name: "a ninety-year-old brass key", text: "Fits the Seventh Spire's ledger of broken pacts." },
    { id: "cb_bell", s: "cb_caldera", x: 13, y: 6, name: "a sliver of the Seventh Bell", text: "Still warm from ringing across the caldera." },
    { id: "cb_exchange_sign", s: "cb_conservatory", x: 14, y: 7, name: "a brass Surface & Cavern Exchange plaque", text: "Open Tuesdays & Thursdays; mind the step." },
    { id: "cb_winter_ink", s: "cb_conservatory", x: 5, y: 7, name: "a silver-tipped frost-lily", text: "Bloomed in midwinter from three-hundred-year-old moonlight ink." },
  ],
};
