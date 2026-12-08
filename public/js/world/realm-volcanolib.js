// Tiny Volcano Library — 6 walkable scenes covering orig-tiny-volcano-library..2, orig-whale-song-bookshop..2, orig-bone-key-inn..2
const npc = (id, name, x, y, story, lines, o = {}) => ({ id, cast: null, name, x, y, story, lines, ...o });
const VL_LOOK = (c, a, h = "#3a1814") => ({ c, a, st: 4, sk: 2, h, e: "#123", f: "coat" });

function volcanoArt(g, b) {
  const x = b.x * 32, y = b.y * 32, w = b.w * 32, h = b.h * 32, top = y + h * .34, dx = (b.x + Math.floor(b.w / 2) + .5) * 32;
  g.fillStyle = "rgba(0,0,0,.28)"; g.fillRect(x + 4, y + h - 4, w, 9);
  g.fillStyle = b.c || "#7a2c24"; g.fillRect(x, top, w, h * .66);
  g.strokeStyle = "#2b0c0c"; g.lineWidth = 3; g.strokeRect(x, top, w, h * .66);
  g.fillStyle = b.roof || "#3d1212";
  g.beginPath(); g.moveTo(x - 6, top + 3); g.lineTo(x + w / 2, y - 6); g.lineTo(x + w + 6, top + 3); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#ffe8b0"; g.fillRect(dx - 11, y + h - 29, 22, 29); g.strokeRect(dx - 11, y + h - 29, 22, 29);
  g.fillStyle = "#ff9a3a"; g.fillRect(x + 12, top + 12, 13, 14); g.fillRect(x + w - 25, top + 12, 13, 14);
  g.font = "800 11px system-ui"; g.textAlign = "center";
  const m = g.measureText(b.name).width + 12;
  g.fillStyle = "rgba(28,10,8,.92)"; g.fillRect(x + w / 2 - m / 2, top - 8, m, 18);
  g.fillStyle = b.ink || "#ffdfc0"; g.fillText(b.name, x + w / 2, top + 5);
}

export const VOLCANOLIB = {
  title: "Tiny Volcano Library",
  series: "tiny-volcano-library",
  start: ["vl_crater", 18, 22],
  respawn: ["vl_ash_stacks", 9, 8],
  building: volcanoArt,
  deathWord: "Scorched past due date",
  endStory: "orig-tiny-volcano-library-2",
  doneGoal: "Cool The Warm Ash Tome cleanly back onto Shelf Four and return Sana's forgotten Bone Key room home.",
  deathBy: npc("vl_death", "Volcano Ember Spark", 0, 0, "orig-tiny-volcano-library", [], { look: VL_LOOK("#7a2c24", "#ff9a3a") }),
  deathLine: (n, t) => `${t} Return #${n + 1}. Hold asbestos bookmarks between glowing parchment leaves.`,
  intro: "Geothermal cinder bookshelves, whale-sung paperbacks below the pier, and an inn where Bone Key rooms remember you.",
  ending: "Tavi slides the cooled cinder folio smoothly onto Shelf Four as the harbor whale returns a newly bound sea chapter.",
  scenes: {
    vl_crater: {
      name: "Tiny Volcano Library · Warm Ash Crater",
      w: 36, h: 26, base: "ash", bg: "#1c0c0e", tint: "rgba(255,154,58,.09)",
      monster: "follower", hounds: [[11, 13], [25, 13], [14, 19], [22, 19]],
      houndLine: "A curling ember spark hopped out of an open basalt index drawer.",
      r: [[2, 13, 32, 3, "road"], [8, 9, 2, 6, "path"], [17, 9, 3, 15, "path"], [26, 9, 2, 6, "path"], [8, 15, 2, 5, "path"], [26, 15, 2, 5, "path"]],
      b: [
        { x: 5, y: 4, w: 8, h: 5, name: "Warm Ash Stacks", to: "vl_ash_stacks", c: "#7a2c24" },
        { x: 15, y: 4, w: 8, h: 5, name: "Whale Song Pier Shop", to: "vl_whale_pier", c: "#264e68" },
        { x: 24, y: 4, w: 8, h: 5, name: "Swam-Back Folio Shelf", to: "vl_swim_shelf", c: "#2f5858" },
        { x: 5, y: 18, w: 8, h: 5, name: "Sana's Bone Key Inn", to: "vl_bone_inn", c: "#5a463a" },
        { x: 23, y: 18, w: 9, h: 5, name: "Hearth Return Vault", to: "vl_hearth_vault", c: "#8a3228" },
      ],
      props: [["lampost", 4, 12], ["lampost", 15, 12], ["lampost", 22, 12], ["fire", 32, 12], ["bench", 18, 16]],
      npcs: [
        npc("vl_tavi", "Archivist Tavi", 17, 14, "orig-tiny-volcano-library", [
          "That warm ash paperback won't stop glowing until we cool its spine gently—start inside Warm Ash Stacks north!",
        ], { look: VL_LOOK("#7a2c24", "#ffe8b0") }),
      ],
      doors: [],
    },
    vl_ash_stacks: {
      name: "Warm Ash Stacks · Pumice Shelves",
      room: 1, w: 18, h: 10, base: "kiln", bg: "#1c0e0c",
      props: [["shelf", 3, 2], ["shelf", 14, 2], ["desk", 8, 2]],
      npcs: [
        npc("vl_smith_kael", "Volcano Librarian Kael", 7, 5, "orig-tiny-volcano-library", [
          "Take the Pumice Hearth-Poker—it lifts smoking ink chapters cleanly off glowing cedar trays.",
        ], { giveWeapon: "vl_ash_poker", look: VL_LOOK("#8a3228", "#ff9a3a") }),
      ],
      doors: [],
    },
    vl_whale_pier: {
      name: "Whale Song Bookshop · Below the Pier",
      room: 1, w: 17, h: 10, base: "pool", bg: "#0a1824",
      props: [["shelf", 3, 2], ["shelf", 13, 2], ["canoe", 8, 2]],
      npcs: [
        npc("vl_miko", "Bookseller Miko", 8, 5, "orig-whale-song-bookshop", [
          "Leave an open paperback beside the lower sea piling tonight and hear the blue whale sing chapter three aloud!",
        ], { look: VL_LOOK("#264e68", "#9fe8ff") }),
      ],
      doors: [],
    },
    vl_swim_shelf: {
      name: "Swam-Back Shelf · Waterproof Binding",
      room: 1, w: 17, h: 10, base: "wood", bg: "#0e1c20",
      props: [["table", 8, 3], ["shelf", 3, 2], ["bench", 13, 6]],
      npcs: [
        npc("vl_binder_sue", "Wet-Ink Binder", 8, 5, "orig-whale-song-bookshop-2", [
          "Our whale carried that missing novel forty miles cleanly back—with a whole new epilogue written on salt paper!",
        ], { look: VL_LOOK("#2f5858", "#dff4ff") }),
      ],
      doors: [],
    },
    vl_bone_inn: {
      name: "Bone Key Inn · Ledger of Remembered Rooms",
      room: 1, w: 17, h: 10, base: "home", bg: "#1a1410",
      props: [["desk", 8, 2], ["cabinet", 3, 2], ["bench", 13, 6]],
      npcs: [
        npc("vl_sana", "Innkeeper Sana", 8, 5, "orig-bone-key-inn", [
          "The house key doesn't care that the town clerk forgot your room number—the floorboards remember your boots cleanly.",
        ], { look: VL_LOOK("#5a463a", "#ffe8b0") }),
      ],
      doors: [],
    },
    vl_hearth_vault: {
      name: "Hearth Return Vault · Shelved Ember Dome",
      room: 1, w: 19, h: 11, base: "kiln", bg: "#160a08",
      props: [["lampost", 3, 2], ["lampost", 15, 2], ["monument", 9, 2], ["fire", 14, 7]],
      npcs: [
        npc("vl_boss_npc", "The Uncooled Ash Tome", 9, 4, "orig-tiny-volcano-library-2", [
          "A blazing leather volcano compendium flinging white-hot bookmark sparks across the reading dome.",
        ], { art: "monument", verb: "Cool", boss: "vl_warm_ash_tome" }),
        npc("vl_tavi_end", "Tavi at Return Tray", 14, 6, "orig-tiny-volcano-library-2", [
          "Warm as bathwater now, ready for tomorrow morning's first borrower!",
        ], { look: VL_LOOK("#8a3228", "#ffdfc0") }),
      ],
      doors: [],
    },
  },
  quest: [
    { id: "vl_q1", title: "Book of Warm Ash", who: "vl_tavi", goal: "Meet Tavi in Warm Ash Crater.", say: "Step into Warm Ash Stacks to receive Kael's Pumice Hearth-Poker.", btn: "Take ash glove", story: "orig-tiny-volcano-library" },
    { id: "vl_q2", title: "Shelf Below the Pier", who: "vl_miko", goal: "Visit Miko at Whale Song Pier Shop.", say: "Inspect the returned Swam-Back chapter, then check Sana's Bone Key Inn south.", btn: "Read sea verse", story: "orig-whale-song-bookshop" },
    { id: "vl_q3", title: "Room for Unremembered", who: "vl_sana", goal: "Check the ledger inside Sana's Bone Key Inn.", say: "Follow the warm stair east to cool The Uncooled Ash Tome in the Hearth Return Vault.", btn: "Claim room key", story: "orig-bone-key-inn" },
    { id: "vl_q4", title: "The Cooled Chapter", who: "vl_boss_npc", goal: "Cool The Uncooled Ash Tome inside the Vault.", say: "Return the smoking folio gently back to Shelf Four alongside Tavi.", btn: "Shelve folio", story: "orig-tiny-volcano-library-2" },
  ],
  relics: [
    { id: "r_vl_embercard", s: "vl_crater", x: 18, y: 12, name: "Pumice Overdue Card", text: "Warm gently inside an asbestos pocket.", story: "orig-tiny-volcano-library" },
    { id: "r_vl_ashbookmark", s: "vl_ash_stacks", x: 12, y: 6, name: "Glowing Ash Bookmark", text: "Throws crisp firelight onto dim footnotes.", story: "orig-tiny-volcano-library" },
    { id: "r_vl_whaleverse", s: "vl_whale_pier", x: 12, y: 6, name: "Pier-Step Songbook", text: "Bound in kelp leather that never warps.", story: "orig-whale-song-bookshop" },
    { id: "r_vl_wetcover", s: "vl_swim_shelf", x: 12, y: 6, name: "Salted Swam-Back Jacket", text: "Bears a subtle whale tooth mark beside Chapter Three.", story: "orig-whale-song-bookshop-2" },
    { id: "r_vl_bonekey", s: "vl_bone_inn", x: 12, y: 6, name: "Unlisted Bone House Key", text: "Always opens toward the warm stairs home.", story: "orig-bone-key-inn-2" },
    { id: "r_vl_cooledseal", s: "vl_hearth_vault", x: 13, y: 4, name: "Stamped RETURNED COOL Seal", text: "Pressed onto cooled cedar library paste.", story: "orig-tiny-volcano-library-2" },
  ],
};
