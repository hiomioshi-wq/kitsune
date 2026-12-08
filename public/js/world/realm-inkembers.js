// Ink & Embers — 8 walkable scenes, 6 relics, 4 quests, 2 bosses, 2 weapons, and 3 interactive activities.
// Covers orig-ink-and-embers..2, orig-pell-1, orig-choir-of-machines..2, and orig-the-glass-that-kept-the-light.
const npc = (id, name, x, y, story, lines, o = {}) => ({ id, cast: null, name, x, y, story, lines, ...o });
const IE_LOOK = (c, a, h = "#281a14") => ({ c, a, st: 4, sk: 2, h, e: "#123", f: "coat" });

function pressArt(g, b) {
  const x = b.x * 32, y = b.y * 32, w = b.w * 32, h = b.h * 32, top = y + h * .34, dx = (b.x + Math.floor(b.w / 2) + .5) * 32;
  g.fillStyle = "rgba(0,0,0,.28)"; g.fillRect(x + 4, y + h - 4, w, 9);
  g.fillStyle = b.c || "#4a241e"; g.fillRect(x, top, w, h * .66);
  g.strokeStyle = "#1a0e0a"; g.lineWidth = 3; g.strokeRect(x, top, w, h * .66);
  g.fillStyle = b.roof || "#2b1612";
  g.beginPath(); g.moveTo(x - 6, top + 3); g.lineTo(x + w / 2, y - 6); g.lineTo(x + w + 6, top + 3); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#ffcf70"; g.fillRect(dx - 11, y + h - 29, 22, 29); g.strokeRect(dx - 11, y + h - 29, 22, 29);
  g.fillStyle = "#ffd8a8"; g.fillRect(x + 12, top + 12, 13, 14); g.fillRect(x + w - 25, top + 12, 13, 14);
  g.font = "800 11px system-ui"; g.textAlign = "center";
  const m = g.measureText(b.name).width + 12;
  g.fillStyle = "rgba(24,10,8,.92)"; g.fillRect(x + w / 2 - m / 2, top - 8, m, 18);
  g.fillStyle = b.ink || "#ffcf70"; g.fillText(b.name, x + w / 2, top + 5);
}

export const INKEMBERS = {
  title: "Ink & Embers Press",
  series: "ink-embers",
  start: ["ie_press", 19, 22],
  respawn: ["ie_matchbook_room", 9, 8],
  building: pressArt,
  deathWord: "Misstruck on hot lead type",
  endStory: "orig-choir-of-machines-2",
  doneGoal: "Strike the matchbook map, tune the choir of machines, and calm the Typewriter Bird inside the Ember Vault.",
  deathBy: npc("ie_death", "Press Foreman Pike", 0, 0, "orig-ink-and-embers", [], { look: IE_LOOK("#4a241e", "#ffcf70") }),
  deathLine: (n, t) => `${t} Proof #${n + 1}. Keep your ink dry and step clear of whistling brass keys.`,
  intro: "An ember-warmed printshop where matchbook maps ignite small lanterns and clockwork typewriters sing two-part brass fugues.",
  ending: "The Typewriter Bird lands softly on the final warm page; Pell's uncut signature exhales once and stays bright.",
  scenes: {
    ie_press: {
      name: "Ink & Embers · Typefoundry Yard",
      w: 38, h: 26, base: "stone", bg: "#180d0b", tint: "rgba(255,160,90,.08)",
      monster: "follower", hounds: [[11, 13], [27, 13], [14, 19], [24, 19]],
      houndLine: "A loose brass slug rolled across the cobbles.",
      r: [
        [2, 13, 34, 3, "path"],
        [7, 9, 2, 5, "path"], [18, 9, 3, 15, "path"], [28, 9, 2, 5, "path"],
        [6, 15, 2, 5, "path"], [13, 15, 2, 5, "path"], [25, 15, 2, 5, "path"], [32, 15, 2, 5, "path"],
      ],
      b: [
        { x: 4, y: 4, w: 7, h: 5, name: "Matchbook Map Room", to: "ie_matchbook_room", c: "#64281e" },
        { x: 15, y: 4, w: 8, h: 5, name: "Typewriter Bird Loft", to: "ie_typewriter_loft", c: "#4e2a38" },
        { x: 26, y: 4, w: 8, h: 5, name: "Pell's Bindery Cellar", to: "ie_bindery_cellar", c: "#3b2c44" },
        { x: 3, y: 18, w: 7, h: 5, name: "Choir of Machines Hall", to: "ie_choir_foundry", c: "#5e401e" },
        { x: 11, y: 18, w: 7, h: 5, name: "Missing Measure Wing", to: "ie_missing_measure", c: "#3c3248" },
        { x: 22, y: 18, w: 7, h: 5, name: "Light-Keeping Glass", to: "ie_light_glass_hall", c: "#2b4658" },
        { x: 30, y: 18, w: 7, h: 5, name: "The Ember Vault", to: "ie_ember_vault", c: "#441818" },
      ],
      props: [["lampost", 4, 12], ["lampost", 16, 12], ["lampost", 22, 12], ["lampost", 34, 12], ["bench", 19, 16]],
      npcs: [
        npc("ie_founder", "Proof-Runner Mara-IE", 19, 14, "orig-ink-and-embers", [
          "Every matchbook printed upstairs maps a warm alley—visit the Matchbook Map Room north first for our blade.",
        ], { look: IE_LOOK("#64281e", "#ffcf70") }),
      ],
      doors: [],
    },
    ie_matchbook_room: {
      name: "Matchbook Map Room",
      room: 1, w: 18, h: 10, base: "wood", bg: "#1c100c",
      props: [["desk", 8, 2], ["cabinet", 3, 2], ["lampost", 14, 2]],
      npcs: [
        npc("ie_printer", "Printer Lin-Ash", 7, 5, "orig-ink-and-embers", [
          "Take the Matchbook Spark-Edge—it parts dried pitch and stubborn ink seals in one flick.",
        ], { giveWeapon: "ie_matchbook_blade", look: IE_LOOK("#64281e", "#ffd27a") }),
      ],
      doors: [],
    },
    ie_typewriter_loft: {
      name: "Typewriter Bird Loft",
      room: 1, w: 17, h: 10, base: "carpet", bg: "#1a1016",
      props: [["desk", 4, 3], ["table", 11, 3], ["lampost", 8, 2]],
      npcs: [
        npc("ie_typewriter_act", "Clockwork Carriage Press", 8, 5, "orig-ink-and-embers-2", [
          "Touch key #44 gently so the mechanical wren finishes typing tomorrow's weather.",
        ], { art: "monument", verb: "Type", look: IE_LOOK("#4e2a38", "#ffd8a8") }),
      ],
      doors: [],
    },
    ie_bindery_cellar: {
      name: "Pell's Bindery Cellar · Breathing Folio",
      room: 1, w: 17, h: 10, base: "stone", bg: "#161220",
      props: [["table", 8, 3], ["cabinet", 3, 2], ["cabinet", 13, 2]],
      npcs: [
        npc("ie_matchbook_act", "Matchbook Proof Tray", 8, 5, "orig-pell-1", [
          "Press warm wax gently against the book that held its breath until every signature unfolds cleanly.",
        ], { art: "cabinet", verb: "Press", look: IE_LOOK("#3b2c44", "#ffe8b0") }),
      ],
      doors: [],
    },
    ie_choir_foundry: {
      name: "Choir of Machines · Bronze Foundry",
      room: 1, w: 18, h: 10, base: "marble", bg: "#1a140c",
      props: [["lampost", 3, 2], ["lampost", 14, 2], ["monument", 9, 2]],
      npcs: [
        npc("ie_choir_tune", "Foundry Tuning Console", 6, 5, "orig-choir-of-machines", [
          "Align the sixteen brass reeds before the fourth engine tries to improvise alone.",
        ], { art: "monument", verb: "Tune", look: IE_LOOK("#5e401e", "#ffd878") }),
        npc("ie_choirmaster", "Engineer Toby-Choir", 12, 5, "orig-choir-of-machines", [
          "Carry our Choir Tuning Baton—no automaton stays out of key once it strikes a bar.",
        ], { giveWeapon: "ie_choir_tuning_baton", look: IE_LOOK("#5e401e", "#ffcf70") }),
      ],
      doors: [],
    },
    ie_missing_measure: {
      name: "The Missing Measure Annex",
      room: 1, w: 18, h: 10, base: "stone", bg: "#141020",
      props: [["lampost", 3, 2], ["lampost", 14, 2], ["bench", 8, 7]],
      npcs: [
        npc("ie_automaton_npc", "The Brass Measure Keeper", 9, 4, "orig-choir-of-machines-2", [
          "An eight-armed escapement organ guarding the unprinted rest note between choir verses.",
        ], { art: "monument", verb: "Strike Bar", boss: "ie_choir_automaton" }),
      ],
      doors: [],
    },
    ie_light_glass_hall: {
      name: "Glass That Kept the Light · Prism Room",
      room: 1, w: 17, h: 10, base: "white", bg: "#101822",
      props: [["lampost", 3, 2], ["lampost", 13, 2], ["table", 8, 3]],
      npcs: [
        npc("ie_glazier", "Glazier Nora-Prism", 8, 5, "orig-the-glass-that-kept-the-light", [
          "This windowpane saved a whole afternoon of November sun and plays it back for tired printers.",
        ], { look: IE_LOOK("#2b4658", "#dff4ff") }),
      ],
      doors: [],
    },
    ie_ember_vault: {
      name: "The Ember Vault · Final Galley",
      room: 1, w: 19, h: 11, base: "marble", bg: "#12080a",
      props: [["lampost", 3, 2], ["lampost", 15, 2], ["monument", 9, 2], ["bench", 4, 7]],
      npcs: [
        npc("ie_boss_npc", "The Typewriter Bird", 9, 4, "orig-ink-and-embers-2", [
          "A clattering wingspan of brass hammer-bars tapping hot ember commas through air.",
        ], { art: "monument", verb: "Print Proof", boss: "ie_typewriter_bird" }),
        npc("ie_end_clerk", "Foreman Pike-Vault", 14, 6, "orig-choir-of-machines-2", [
          "Final galley approved cleanly. Both matchbook alleys and brass choirs rest in tune.",
        ], { look: IE_LOOK("#441818", "#ffcf70") }),
      ],
      doors: [],
    },
  },
  quest: [
    { id: "ie_q1", title: "Strike the Matchbook", who: "ie_founder", goal: "Speak with Proof-Runner Mara in Typefoundry Yard.", say: "Visit the Matchbook Map Room for our Spark-Edge and type on the Typewriter Bird Loft press.", btn: "Take folio", story: "orig-ink-and-embers" },
    { id: "ie_q2", title: "Exhale the Bindery", who: "ie_matchbook_act", goal: "Press the tray in Pell's Bindery Cellar.", say: "Step south to Choir of Machines Hall to tune the foundry reeds and arm yourself.", btn: "Bind folio", story: "orig-pell-1" },
    { id: "ie_q3", title: "Find the Missing Measure", who: "ie_automaton_npc", goal: "Clear The Missing Measure Annex.", say: "Visit the Light-Keeping Glass room, then enter The Ember Vault east.", btn: "Mark tempo", story: "orig-choir-of-machines-2" },
    { id: "ie_q4", title: "Settle the Typewriter Bird", who: "ie_boss_npc", goal: "Calm The Typewriter Bird in The Ember Vault.", say: "Strike the clean final proof across warm embers so the loft settles down.", btn: "Strike Return", story: "orig-ink-and-embers-2" },
  ],
  relics: [
    { id: "r_ie_match", s: "ie_press", x: 19, y: 12, name: "Phosphor Map Strip", text: "Glows orange beside unlit lamp-posts.", story: "orig-ink-and-embers" },
    { id: "r_ie_ribbon", s: "ie_typewriter_loft", x: 12, y: 6, name: "Two-Tone Ink Ribbon", text: "Never smudges fingers with red proof ink.", story: "orig-ink-and-embers-2" },
    { id: "r_ie_thread", s: "ie_bindery_cellar", x: 12, y: 6, name: "Pell's Breathing Bookmark", text: "Flutters once every four heartbeats.", story: "orig-pell-1" },
    { id: "r_ie_reed", s: "ie_choir_foundry", x: 12, y: 6, name: "Sixteenth Choir Reed", text: "Rings in perfect E-flat above anvil clatter.", story: "orig-choir-of-machines" },
    { id: "r_ie_pane", s: "ie_light_glass_hall", x: 12, y: 6, name: "Saved Afternoon Shard", text: "Keeps hands warm as late October tea.", story: "orig-the-glass-that-kept-the-light" },
    { id: "r_ie_galley", s: "ie_ember_vault", x: 13, y: 4, name: "Approved Galley Plate", text: "Stamped FIRST EDITION · ASH-FREE.", story: "orig-choir-of-machines-2" },
  ],
};

export function createInkEmbers(st, ctx) {
  const ie = (st.inkEmbers ||= { typed: false, pressed: false, tuned: false });

  function interact(e) {
    if (e.id === "ie_typewriter_act" && !ie.typed) {
      ctx.say(e, "Type the closing brass line on key #44 before the ribbon cools?", [
        ["Strike Return Key (+60 mon)", () => {
          ie.typed = true; ctx.reward(60); ctx.save(); ctx.ping("done");
          ctx.say(e, "Ding! A neat brass wren folds cleanly out of the carriage roller! (+60 mon)");
        }, 1],
      ]);
      return true;
    }
    if (e.id === "ie_matchbook_act" && !ie.pressed) {
      ctx.say(e, "Release the silk-stitched spine inside Pell's breathing proof tray?", [
        ["Unfold Signature (+55 mon)", () => {
          ie.pressed = true; ctx.reward(55); ctx.save(); ctx.ping("done");
          ctx.say(e, "The folio exhales warm cedar air and lies cleanly flat at last! (+55 mon)");
        }, 1],
      ]);
      return true;
    }
    if (e.id === "ie_choir_tune" && !ie.tuned) {
      ctx.say(e, "Bring all sixteen foundry brass reeds onto the shared downbeat?", [
        ["Align Machine Choir (+65 mon)", () => {
          ie.tuned = true; ctx.reward(65); ctx.save(); ctx.ping("done");
          ctx.say(e, "Sixteen pistons hum one clear major fifth across the yard! (+65 mon)");
        }, 1],
      ]);
      return true;
    }
    return false;
  }

  return { interact, journal: () => ie };
}
