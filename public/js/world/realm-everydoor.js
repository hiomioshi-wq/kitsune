// Every Door at Once · Grand Rehearsal Stage: six theatrical backstage corridors where every exit opens together.
const npc = (id, cast, name, x, y, story, lines, o = {}) => ({ id, cast, name, x, y, story, lines, ...o });

export const EVERYDOOR = {
  title: "Every Door at Once · Grand Rehearsal Stage",
  series: "every-door-at-once",
  rpgKind: "delve",
  start: ["ed_lobby", 9, 10],
  respawn: ["ed_lobby", 9, 10],
  deathWord: "Missed cues",
  endStory: "every-door-at-once-ep06",
  doneGoal: "Hold all six rehearsal cues in harmony and earn the Stage Key Rapier from Opening Night.",
  deathBy: npc("ed_prompter_d", null, "Prompter Mae", 0, 0, null, [], { look: { c: "#5a1c28", a: "#ffe8b0", st: 4, sk: 1, h: "#2a1820", e: "#222", f: "smart" } }),
  deathLine: (n, t) => `${t} Prompter Mae whispers your cue gently from the wing curtain. (${n} missed cues.)`,
  intro: "During Rehearsal for a Flood, every stage door inside the Grand Theatre started opening onto a different play's third act.",
  ending: "Curtain call! All six doors click into the right scene simultaneously, and the house lights rise cleanly.",
  scenes: {
    ed_lobby: {
      name: "Grand Theatre · Flood Rehearsal Lobby",
      room: 1,
      w: 19,
      h: 12,
      base: "carpet",
      bg: "#160a10",
      tint: "rgba(255,190,120,.08)",
      props: [["lampost", 3, 2], ["lampost", 15, 2], ["bench", 5, 8], ["bench", 13, 8]],
      npcs: [
        npc("ed_mae", null, "Prompter Mae", 9, 5, "every-door-at-once-ep01", [
          "The flood cue dropped early in Act I and half the replacement cast walked through Stage Left into someone else's script.",
          "Head north to Replacement Wing or east into the Prop Store.",
        ], { look: { c: "#5a1c28", a: "#ffe8b0", st: 4, sk: 1, h: "#2a1820", e: "#222", f: "smart" } }),
      ],
      doors: [
        { x: 9, y: 0, to: "ed_replacement_wing", tx: 9, ty: 10, label: "North into Replacement Cast Wing (Ep. 2)" },
        { x: 18, y: 6, to: "ed_prop_store", tx: 1, ty: 5, label: "East into Key & Prop Store (Ep. 3)" },
      ],
    },
    ed_replacement_wing: {
      name: "Replacement Cast Greenroom (Ep. 2)",
      room: 1,
      w: 19,
      h: 12,
      base: "wood",
      bg: "#140c14",
      tint: "rgba(255,150,190,.08)",
      hounds: [[5, 5], [14, 5]],
      houndLine: "A rogue stagehand sandbag dropped right beside your boots.",
      props: [["sofa", 4, 2], ["sofa", 14, 2], ["rack", 4, 8], ["rack", 14, 8]],
      npcs: [
        npc("ed_understudy", null, "First Understudy Wren", 9, 5, "every-door-at-once-ep02", [
          "Take the Stage Key Rapier! Inspect the Margin House east, then cross north toward the Names Loft.",
        ], { giveWeapon: "stage_key_rapier", look: { c: "#4e2a4a", a: "#ffd8e8", st: 3, sk: 2, h: "#1a1820", e: "#222", f: "coat" } }),
      ],
      doors: [
        { x: 9, y: 11, to: "ed_lobby", tx: 9, ty: 1, label: "South back to Flood Lobby" },
        { x: 18, y: 6, to: "ed_margin_house", tx: 1, ty: 5, label: "East into The House in the Margin (Ep. 4)" },
        { x: 9, y: 0, to: "ed_names_loft", tx: 9, ty: 10, label: "North to The Names We Keep Loft (Ep. 5)" },
      ],
    },
    ed_prop_store: {
      name: "An Exit in Every Key · Prop Vault (Ep. 3)",
      room: 1,
      w: 18,
      h: 11,
      base: "stone",
      bg: "#100e18",
      tint: "rgba(180,200,255,.08)",
      hounds: [[12, 5]],
      houndLine: "A painted cardboard flat toppled into your path.",
      props: [["cabinet", 4, 2], ["cabinet", 14, 2], ["desk", 9, 5]],
      npcs: [
        npc("ed_keymaster", null, "Prop Keymaster Ivo", 9, 6, "every-door-at-once-ep03", [
          "Twelve stage keys on one brass ring—each unlocks the exact same door onto twelve different skies.",
        ], { look: { c: "#3a3244", a: "#ffd27a", st: 6, sk: 2, h: "#c8c8c0", e: "#222", f: "apron" } }),
      ],
      doors: [{ x: 0, y: 5, to: "ed_lobby", tx: 17, ty: 6, label: "West back to Lobby" }],
    },
    ed_margin_house: {
      name: "The House Built in the Script Margin (Ep. 4)",
      room: 1,
      w: 18,
      h: 11,
      base: "wood",
      bg: "#12101a",
      tint: "rgba(255,210,160,.08)",
      hounds: [[12, 6]],
      houndLine: "Cut dialogue brushed past you in stage whispers.",
      props: [["table", 9, 4], ["shelf", 4, 2], ["shelf", 14, 2]],
      npcs: [
        npc("ed_playwright", null, "Margin Playwright", 9, 6, "every-door-at-once-ep04", [
          "Everything cut from Act II ended up furnishing this room. Climb west and go north to the Fly Loft!",
        ], { look: { c: "#2b3b5a", a: "#e8dcc0", st: 6, sk: 1, h: "#4a3220", e: "#222", f: "robe" } }),
      ],
      doors: [{ x: 0, y: 5, to: "ed_replacement_wing", tx: 17, ty: 6, label: "West back to Greenroom" }],
    },
    ed_names_loft: {
      name: "The Names We Keep · Fly Gallery (Ep. 5)",
      room: 1,
      w: 19,
      h: 12,
      base: "stone",
      bg: "#0a0c16",
      tint: "rgba(180,150,255,.1)",
      props: [["lampost", 4, 2], ["lampost", 14, 2], ["board", 9, 2]],
      npcs: [
        npc("ed_stage_caller", null, "Fly Gallery Caller", 9, 5, "every-door-at-once-ep05", [
          "Past this threshold sits Opening Night—where Stage Manager Zero pulls every door rope at once.",
        ], { look: { c: "#282838", a: "#ffd84d", st: 5, sk: 2, h: "#888", e: "#222", f: "uniform" } }),
      ],
      doors: [
        { x: 9, y: 11, to: "ed_replacement_wing", tx: 9, ty: 1, label: "South down to Greenroom" },
        { x: 9, y: 0, to: "ed_final_stage", tx: 10, ty: 10, label: "Step onto Opening Night Stage (Ep. 6)" },
      ],
    },
    ed_final_stage: {
      name: "Opening Night · Every Door Stage (Ep. 6)",
      room: 1,
      w: 21,
      h: 12,
      base: "gold",
      bg: "#08060e",
      tint: "rgba(255,140,180,.12)",
      props: [["kilnring", 10, 4], ["seat", 4, 8], ["seat", 16, 8]],
      npcs: [
        npc("ed_boss", null, "Stage Manager Zero", 10, 5, "every-door-at-once-ep06", [], { art: "statue", verb: "Cue", boss: "stage_manager_zero" }),
      ],
      doors: [{ x: 10, y: 11, to: "ed_names_loft", tx: 9, ty: 1, label: "Down to Fly Gallery" }],
    },
  },
  quest: [
    { id: "ed_mae", title: "Rehearsal for a Flood", who: "ed_mae", goal: "Speak to Prompter Mae in the Flood Rehearsal Lobby.", say: "Head north into the Replacement Cast Greenroom and take the Stage Key Rapier.", btn: "Take cue", story: "every-door-at-once-ep01" },
    { id: "ed_understudy", title: "Replacement Cast", who: "ed_understudy", goal: "Meet First Understudy Wren in the Greenroom.", say: "Take the Stage Key Rapier, inspect the Margin House east, then climb to the Fly Gallery.", btn: "Take Rapier", story: "every-door-at-once-ep02" },
    { id: "ed_playwright", title: "The House in the Margin", who: "ed_playwright", goal: "Visit the Margin Playwright east of the Greenroom.", say: "Return west and climb north up to The Names We Keep Fly Gallery.", btn: "Go up", story: "every-door-at-once-ep04" },
    { id: "ed_stage_caller", title: "Every Door at Once", who: "ed_stage_caller", goal: "Speak to the Fly Gallery Caller.", say: "Step onto the Opening Night Stage and answer Stage Manager Zero.", btn: "Open Curtain", story: "every-door-at-once-ep06" },
  ],
  relics: [
    { id: "ed_r1", s: "ed_lobby", x: 15, y: 8, name: "Water-Marked Rehearsal Script", text: "ACT III Cue: OPEN ALL SIX EXITS SIMULTANEOUSLY.", story: "every-door-at-once-ep01" },
    { id: "ed_r2", s: "ed_replacement_wing", x: 15, y: 8, name: "Understudy Satin Sash", text: "Fits whichever cast member steps on stage first.", story: "every-door-at-once-ep02" },
    { id: "ed_r3", s: "ed_prop_store", x: 14, y: 7, name: "Ring of Twelve Stage Keys", text: "Each brass tooth opens a different theater.", story: "every-door-at-once-ep03" },
    { id: "ed_r4", s: "ed_margin_house", x: 14, y: 7, name: "Blue Stagehand Pencil", text: "Draws windows directly onto flat canvas walls.", story: "every-door-at-once-ep04" },
    { id: "ed_r5", s: "ed_names_loft", x: 15, y: 8, name: "Fly-Rope Cue Tag", text: "Reads REMEMBER THE FIRST CAST.", story: "every-door-at-once-ep05" },
    { id: "ed_r6", s: "ed_final_stage", x: 16, y: 8, name: "Standing Ovation Playbill", text: "Every door locked happily into place at curtain call.", story: "every-door-at-once-ep06" },
  ],
};
