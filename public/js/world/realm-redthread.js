// Red Thread Detectives — 8 walkable scenes, 6 relics, 4 quests, 1 boss, and 1 weapon.
// Covers orig-red-thread-detectives..3 and orig-honey-telephone..2.
const npc = (id, name, x, y, story, lines, o = {}) => ({ id, cast: null, name, x, y, story, lines, ...o });
const RT_LOOK = (c, a, h = "#2a141c") => ({ c, a, st: 4, sk: 2, h, e: "#123", f: "coat" });

function bureauArt(g, b) {
  const x = b.x * 32, y = b.y * 32, w = b.w * 32, h = b.h * 32, top = y + h * .34, dx = (b.x + Math.floor(b.w / 2) + .5) * 32;
  g.fillStyle = "rgba(0,0,0,.28)"; g.fillRect(x + 4, y + h - 4, w, 9);
  g.fillStyle = b.c || "#6a222c"; g.fillRect(x, top, w, h * .66);
  g.strokeStyle = "#240a10"; g.lineWidth = 3; g.strokeRect(x, top, w, h * .66);
  g.fillStyle = b.roof || "#341016";
  g.beginPath(); g.moveTo(x - 6, top + 3); g.lineTo(x + w / 2, y - 6); g.lineTo(x + w + 6, top + 3); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#ffe8b0"; g.fillRect(dx - 11, y + h - 29, 22, 29); g.strokeRect(dx - 11, y + h - 29, 22, 29);
  g.fillStyle = "#ff687a"; g.fillRect(x + 12, top + 12, 13, 14); g.fillRect(x + w - 25, top + 12, 13, 14);
  g.font = "800 11px system-ui"; g.textAlign = "center";
  const m = g.measureText(b.name).width + 12;
  g.fillStyle = "rgba(24,8,12,.92)"; g.fillRect(x + w / 2 - m / 2, top - 8, m, 18);
  g.fillStyle = b.ink || "#ffd8e0"; g.fillText(b.name, x + w / 2, top + 5);
}

export const REDTHREAD = {
  title: "Red Thread Detectives",
  series: "red-thread-detectives",
  start: ["rt_agency", 19, 22],
  respawn: ["rt_portrait_hall", 9, 8],
  building: bureauArt,
  deathWord: "Misled by a red herring",
  endStory: "orig-red-thread-detectives-3",
  doneGoal: "Unmask The Portrait That Lied inside the Case Vault and return Jun's humming honey bees home.",
  deathBy: npc("rt_death", "False Alibi Shadow", 0, 0, "orig-red-thread-detectives-2", [], { look: RT_LOOK("#6a222c", "#ff687a") }),
  deathLine: (n, t) => `${t} Case Note #${n + 1}. Check both sides of the flower shop lock before signing the warrant.`,
  intro: "Scarlet corkboard yarn, shifting oil portraits, locked flower-shop doors, and humming beehives ringing like rotary phones.",
  ending: "Yara cuts the false thread cleanly across the gallery frame while Jun's honey telephone carries the old orchard's answer home.",
  scenes: {
    rt_agency: {
      name: "Red Thread Agency · Scarlet Yarn Square",
      w: 38, h: 26, base: "stone", bg: "#1c0e14", tint: "rgba(255,104,122,.08)",
      monster: "follower", hounds: [[11, 13], [27, 13], [14, 19], [24, 19]],
      houndLine: "A loose spool of scarlet case string snapped across the flagstones.",
      r: [
        [2, 13, 34, 3, "road"],
        [7, 9, 2, 5, "path"], [18, 9, 3, 15, "path"], [28, 9, 2, 5, "path"],
        [6, 15, 2, 5, "path"], [13, 15, 2, 5, "path"], [25, 15, 2, 5, "path"], [32, 15, 2, 5, "path"],
      ],
      b: [
        { x: 4, y: 4, w: 7, h: 5, name: "Borrowed Face Hall", to: "rt_portrait_hall", c: "#6a222c" },
        { x: 15, y: 4, w: 8, h: 5, name: "Locked Flower Shop", to: "rt_flower_shop", c: "#4a5c3a" },
        { x: 26, y: 4, w: 8, h: 5, name: "Gallery of Alibis", to: "rt_lying_gallery", c: "#542a48" },
        { x: 3, y: 18, w: 7, h: 5, name: "Ringing Beehive Booth", to: "rt_hive_booth", c: "#8a5a1c" },
        { x: 11, y: 18, w: 7, h: 5, name: "Honey Jar Exchange", to: "rt_honey_jar", c: "#9a6b24" },
        { x: 22, y: 18, w: 7, h: 5, name: "Scarlet Evidence Room", to: "rt_evidence_room", c: "#3a3248" },
        { x: 30, y: 18, w: 7, h: 5, name: "The Case Vault", to: "rt_case_vault", c: "#4a1824" },
      ],
      props: [["lampost", 4, 12], ["lampost", 16, 12], ["lampost", 22, 12], ["lampost", 34, 12], ["board", 19, 16]],
      npcs: [
        npc("rt_yara", "Detective Yara", 17, 14, "orig-red-thread-detectives", [
          "Somebody painted a missing clerk straight onto the hall canvas overnight—start inside Borrowed Face Hall north.",
        ], { look: RT_LOOK("#6a222c", "#ffd8e0") }),
      ],
      doors: [],
    },
    rt_portrait_hall: {
      name: "Borrowed Face Hall · Changing Oil Canvas",
      room: 1, w: 18, h: 10, base: "wood", bg: "#1c1016",
      props: [["desk", 8, 2], ["cabinet", 3, 2], ["bench", 4, 7]],
      npcs: [
        npc("rt_inspector_miles", "Inspector Miles-RT", 7, 5, "orig-red-thread-detectives", [
          "Take Yara's Scarlet Evidence Loupe—spot overpainted brushstrokes before tracking the thread to the Flower Shop.",
        ], { giveWeapon: "rt_scarlet_loupe", look: RT_LOOK("#3a4258", "#e8eef8") }),
      ],
      doors: [],
    },
    rt_flower_shop: {
      name: "Locked Flower Shop · Inside Latch",
      room: 1, w: 17, h: 10, base: "meadow", bg: "#121a12",
      props: [["tree", 3, 2], ["tree", 13, 2], ["table", 8, 3]],
      npcs: [
        npc("rt_florist", "Florist Wren-RT", 8, 5, "orig-red-thread-detectives-2", [
          "Three white lilies fell inside the deadbolt—no burglar came through the door, only a spool of crimson thread.",
        ], { look: RT_LOOK("#4a5c3a", "#ffe8b0") }),
      ],
      doors: [],
    },
    rt_lying_gallery: {
      name: "Gallery of Alibis · Talking Frames",
      room: 1, w: 17, h: 10, base: "carpet", bg: "#1a101c",
      props: [["cabinet", 3, 2], ["cabinet", 13, 2], ["bench", 8, 7]],
      npcs: [
        npc("rt_curator", "Frame Keeper Faye-R", 8, 5, "orig-red-thread-detectives-3", [
          "Compare every alibi beside the Case Vault south—only one canvas in this wing keeps blinking at the wrong witness!",
        ], { look: RT_LOOK("#542a48", "#ffd8e8") }),
      ],
      doors: [],
    },
    rt_hive_booth: {
      name: "Ringing Beehive Booth · Apiary Switchboard",
      room: 1, w: 17, h: 10, base: "wood", bg: "#20180c",
      props: [["cabinet", 3, 2], ["table", 8, 3], ["bench", 13, 6]],
      npcs: [
        npc("rt_jun", "Beekeeper Jun", 8, 5, "orig-honey-telephone", [
          "Hive Four started ringing like a rotary desk phone at noon—follow the bees' dial tone into Honey Jar Exchange!",
        ], { look: RT_LOOK("#8a5a1c", "#ffe8b0") }),
      ],
      doors: [],
    },
    rt_honey_jar: {
      name: "Honey Jar Exchange · Orchard Line",
      room: 1, w: 17, h: 10, base: "gold", bg: "#1c1608",
      props: [["shelf", 3, 2], ["shelf", 13, 2], ["desk", 8, 3]],
      npcs: [
        npc("rt_jar_listener", "Apiary Operator Pip", 8, 5, "orig-honey-telephone-2", [
          "Lift the cracked comb jar slowly—it still carries three full bars of apple-blossom song from the old orchard.",
        ], { look: RT_LOOK("#9a6b24", "#fff4c8") }),
      ],
      doors: [],
    },
    rt_evidence_room: {
      name: "Scarlet Evidence Room · Yarn Locker",
      room: 1, w: 17, h: 10, base: "office", bg: "#16141c",
      props: [["board", 8, 2], ["cabinet", 3, 2], ["bench", 13, 6]],
      npcs: [
        npc("rt_archivist", "Docket Keeper Nora", 8, 5, "orig-red-thread-detectives-2", [
          "Every scarlet string knotted onto the board leads straight through the Case Vault threshold east.",
        ], { look: RT_LOOK("#3a3248", "#ff687a") }),
      ],
      doors: [],
    },
    rt_case_vault: {
      name: "The Case Vault · Frame Three",
      room: 1, w: 19, h: 11, base: "carpet", bg: "#14080e",
      props: [["lampost", 3, 2], ["lampost", 15, 2], ["monument", 9, 2], ["board", 14, 7]],
      npcs: [
        npc("rt_boss_npc", "The Portrait That Lied", 9, 4, "orig-red-thread-detectives-3", [
          "A towering gilt canvas swapping alibis and painting false witness faces over missing clerks.",
        ], { art: "monument", verb: "Expose", boss: "rt_lying_portrait" }),
        npc("rt_yara_end", "Yara at Case Closed", 14, 6, "orig-red-thread-detectives-3", [
          "True names back in frame, flower-shop deadbolt unlocked cleanly, and Jun's bees settled on line one.",
        ], { look: RT_LOOK("#4a1824", "#ffd8e0") }),
      ],
      doors: [],
    },
  },
  quest: [
    { id: "rt_q1", title: "Case of the Borrowed Face", who: "rt_yara", goal: "Meet Detective Yara in Scarlet Yarn Square.", say: "Step into Borrowed Face Hall to inspect the altered oil portrait with Miles.", btn: "Take case file", story: "orig-red-thread-detectives" },
    { id: "rt_q2", title: "Flower Shop Alibi", who: "rt_florist", goal: "Check the inside lock at the Locked Flower Shop.", say: "Trace the red thread east into the Gallery of Alibis.", btn: "Bag lilies", story: "orig-red-thread-detectives-2" },
    { id: "rt_q3", title: "Call From the Hive", who: "rt_jun", goal: "Answer the ringing hive inside the Beehive Booth.", say: "Listen closely at the Honey Jar Exchange, then proceed into the Case Vault.", btn: "Lift receiver", story: "orig-honey-telephone" },
    { id: "rt_q4", title: "The Portrait That Lied", who: "rt_boss_npc", goal: "Confront The Portrait That Lied inside The Case Vault.", say: "Cut every false alibi string cleanly and close Yara's red-thread dossier.", btn: "Cut false thread", story: "orig-red-thread-detectives-3" },
  ],
  relics: [
    { id: "r_rt_spool", s: "rt_agency", x: 19, y: 12, name: "Scarlet Case Spool", text: "Always catches lightly on false witness names.", story: "orig-red-thread-detectives" },
    { id: "r_rt_brush", s: "rt_portrait_hall", x: 12, y: 6, name: "Sable Overpaint Brush", text: "Damp with fresh varnish from yesterday midnight.", story: "orig-red-thread-detectives" },
    { id: "r_rt_lilylatch", s: "rt_flower_shop", x: 12, y: 6, name: "Inside Flower-Shop Bolt", text: "Stamped LOCKED FROM INSIDE AT FOUR.", story: "orig-red-thread-detectives-2" },
    { id: "r_rt_beereceiver", s: "rt_hive_booth", x: 12, y: 6, name: "Beeswax Rotary Ear-Piece", text: "Rings softly in warm summer orchard chords.", story: "orig-honey-telephone" },
    { id: "r_rt_combjar", s: "rt_honey_jar", x: 12, y: 6, name: "Clover-Comb Call Jar", text: "Holds three uninterrupted seconds of bee song.", story: "orig-honey-telephone-2" },
    { id: "r_rt_giltshard", s: "rt_case_vault", x: 13, y: 4, name: "Unmasked Frame Corner", text: "Proved the painting altered its own signature twice.", story: "orig-red-thread-detectives-3" },
  ],
};
