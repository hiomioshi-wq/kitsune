// Kitsu Delivers — 6 walkable scenes covering orig-kitsu-1..5 and orig-kitsu-4-house-that-walked
const npc = (id, name, x, y, story, lines, o = {}) => ({ id, cast: null, name, x, y, story, lines, ...o });
const KD_LOOK = (c, a, h = "#4a241c") => ({ c, a, st: 4, sk: 2, h, e: "#123", f: "coat" });

function kitsuArt(g, b) {
  const x = b.x * 32, y = b.y * 32, w = b.w * 32, h = b.h * 32, top = y + h * .34, dx = (b.x + Math.floor(b.w / 2) + .5) * 32;
  g.fillStyle = "rgba(0,0,0,.28)"; g.fillRect(x + 4, y + h - 4, w, 9);
  g.fillStyle = b.c || "#7a2c24"; g.fillRect(x, top, w, h * .66);
  g.strokeStyle = "#2b1210"; g.lineWidth = 3; g.strokeRect(x, top, w, h * .66);
  g.fillStyle = b.roof || "#3d1816";
  g.beginPath(); g.moveTo(x - 6, top + 3); g.lineTo(x + w / 2, y - 6); g.lineTo(x + w + 6, top + 3); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#ffe8b0"; g.fillRect(dx - 11, y + h - 29, 22, 29); g.strokeRect(dx - 11, y + h - 29, 22, 29);
  g.fillStyle = "#ffae5c"; g.fillRect(x + 12, top + 12, 13, 14); g.fillRect(x + w - 25, top + 12, 13, 14);
  g.font = "800 11px system-ui"; g.textAlign = "center";
  const m = g.measureText(b.name).width + 12;
  g.fillStyle = "rgba(28,12,10,.92)"; g.fillRect(x + w / 2 - m / 2, top - 8, m, 18);
  g.fillStyle = b.ink || "#ffe8d0"; g.fillText(b.name, x + w / 2, top + 5);
}

export const KITSUDELIVERS = {
  title: "Kitsu Delivers",
  series: "kitsu-delivers",
  start: ["kd_post", 18, 22],
  respawn: ["kd_ferry", 9, 8],
  building: kitsuArt,
  deathWord: "Parcel swept out with the tide",
  endStory: "orig-kitsu-5",
  doneGoal: "Ring the Flooded Bell Tower at High Tide and deliver the nameless glowing parcel.",
  deathBy: npc("kd_death", "Harbor Squall", 0, 0, "orig-kitsu-2", [], { look: KD_LOOK("#5c241c", "#ffd878") }),
  deathLine: (n, t) => `${t} Delivery #${n + 1}. Clutch the wax-sealed parcel tighter when climbing Moonwake Bridge.`,
  intro: "Glowing nameless letters, mountain night markets, clockwork spines, and a flooded bell tower by the coast.",
  ending: "Milo strikes the fog bell as Kitsu's folded paper boat opens into a chart of every lighthouse along the coast.",
  scenes: {
    kd_post: {
      name: "Kitsu Delivers · Lantern Courier Square",
      w: 36, h: 26, base: "stone", bg: "#1c1214", tint: "rgba(255,174,92,.09)",
      monster: "follower", hounds: [[11, 13], [25, 13], [14, 19], [22, 19]],
      houndLine: "A lost parcel ribbon whipped past the bridge lamp.",
      r: [[2, 13, 32, 3, "road"], [8, 9, 2, 6, "path"], [17, 9, 3, 15, "path"], [26, 9, 2, 6, "path"], [8, 15, 2, 5, "path"], [26, 15, 2, 5, "path"]],
      b: [
        { x: 5, y: 4, w: 8, h: 5, name: "Storm Ferry Landing", to: "kd_ferry", c: "#34546c" },
        { x: 15, y: 4, w: 8, h: 5, name: "Nine-Lantern Night Market", to: "kd_nightmarket", c: "#7a2c24" },
        { x: 24, y: 4, w: 8, h: 5, name: "Clockmaker Oren's Street", to: "kd_clockstreet", c: "#664d24" },
        { x: 5, y: 18, w: 8, h: 5, name: "Walking Kitchen House", to: "kd_walkhouse", c: "#4e5c3a" },
        { x: 23, y: 18, w: 9, h: 5, name: "Moonwake Flooded Belltower", to: "kd_belltower", c: "#2b3c60" },
      ],
      props: [["lampost", 4, 12], ["lampost", 15, 12], ["lampost", 22, 12], ["lampost", 32, 12], ["bench", 18, 16]],
      npcs: [
        npc("kd_kitsu", "Kitsu the Fox Courier", 17, 14, "orig-kitsu-1", [
          "This warm letter has no address on it yet—carry it toward the Storm Ferry and the Nine-Lantern Market.",
        ], { look: KD_LOOK("#a84628", "#ffe8b0") }),
      ],
      doors: [],
    },
    kd_ferry: {
      name: "Storm Ferry Landing · Undeliverable Shelf",
      room: 1, w: 18, h: 10, base: "wood", bg: "#101a24",
      props: [["cabinet", 3, 2], ["cabinet", 14, 2], ["canoe", 8, 2]],
      npcs: [
        npc("kd_ferryman", "Sleeping Ferryman", 7, 5, "orig-kitsu-2", [
          "The shelf of undeliverable replies finally whispered back during the squall. Keep my Kitsu Courier Satchel dry.",
        ], { giveWeapon: "kd_courier_satchel", look: KD_LOOK("#28465a", "#ffe8b0") }),
      ],
      doors: [],
    },
    kd_nightmarket: {
      name: "Nine-Lantern Night Market · Bookbinder Stall",
      room: 1, w: 17, h: 10, base: "lattice", bg: "#1a1018",
      props: [["shelf", 3, 2], ["shelf", 13, 2], ["table", 8, 4]],
      npcs: [
        npc("kd_pell_market", "Market Bookbinder", 8, 5, "orig-kitsu-3", [
          "Nine lanterns burn once a year above the mountain bend whenever a book stops holding its breath.",
        ], { look: KD_LOOK("#7a2c24", "#ffd878") }),
      ],
      doors: [],
    },
    kd_clockstreet: {
      name: "Oren's Shop · Forty Clocks Three Seconds Slow",
      room: 1, w: 17, h: 10, base: "wood", bg: "#181410",
      props: [["desk", 8, 2], ["cabinet", 3, 2], ["cabinet", 13, 2]],
      npcs: [
        npc("kd_oren", "Oren the Clockmaker", 8, 5, "orig-kitsu-4", [
          "Gold thread along red cloth finally lets the blank book write its first clean line on Lantern Street.",
        ], { look: KD_LOOK("#664d24", "#ffe8b0") }),
      ],
      doors: [],
    },
    kd_walkhouse: {
      name: "The House That Walked · Kitchen Door",
      room: 1, w: 17, h: 10, base: "home", bg: "#161c14",
      props: [["stove", 3, 2], ["table", 8, 3], ["bench", 13, 6]],
      npcs: [
        npc("kd_cook", "Coastal House Cook", 8, 5, "orig-kitsu-4-house-that-walked", [
          "Sign here on the pantry sill—this kitchen walked sixteen hills straight toward the salt breeze.",
        ], { look: KD_LOOK("#4e5c3a", "#e8ffe0") }),
      ],
      doors: [],
    },
    kd_belltower: {
      name: "Moonwake Flooded Bell Tower · High Tide",
      room: 1, w: 19, h: 11, base: "pool", bg: "#081224",
      props: [["lampost", 3, 2], ["lampost", 15, 2], ["monument", 9, 2], ["canoe", 4, 7]],
      npcs: [
        npc("kd_boss_npc", "The High-Tide Flood Bell", 9, 4, "orig-kitsu-5", [
          "An iron sea-bell swinging wildly through high-tide foam inside the stone tower.",
        ], { art: "monument", verb: "Ring", boss: "kd_flood_bell" }),
        npc("kd_milo", "Milo the Sea Otter", 14, 6, "orig-kitsu-5", [
          "Unfold the last paper boat—every lighthouse along the bay is charted cleanly now.",
        ], { look: KD_LOOK("#2b3c60", "#ffe8b0") }),
      ],
      doors: [],
    },
  },
  quest: [
    { id: "kd_q1", title: "Letter With No Name", who: "kd_kitsu", goal: "Speak with Kitsu at Lantern Courier Square.", say: "Visit the Sleeping Ferryman inside Storm Ferry Landing to claim the Courier Satchel.", btn: "Take route pouch", story: "orig-kitsu-1" },
    { id: "kd_q2", title: "Nine Lanterns Above", who: "kd_pell_market", goal: "Step into the Nine-Lantern Night Market.", say: "Follow the red-cloth address down to Clockmaker Oren's workshop.", btn: "Trim wick", story: "orig-kitsu-3" },
    { id: "kd_q3", title: "Address on the Spine", who: "kd_oren", goal: "Set Oren's clocks on Lantern Street and inspect the Walking House.", say: "Bring Oren's brass key south to the Moonwake Flooded Belltower.", btn: "Take brass key", story: "orig-kitsu-4" },
    { id: "kd_q4", title: "Bell Tower at High Tide", who: "kd_boss_npc", goal: "Strike the High-Tide Flood Bell beside Milo.", say: "Steady the swinging clapper and unfold Kitsu's lighthouse chart.", btn: "Ring by hand", story: "orig-kitsu-5" },
  ],
  relics: [
    { id: "r_kd_letter", s: "kd_post", x: 18, y: 12, name: "Nameless Glowing Envelope", text: "Points steadily toward saltwater whenever held in twilight.", story: "orig-kitsu-1" },
    { id: "r_kd_ferryoar", s: "kd_ferry", x: 12, y: 6, name: "Reply Shelf Postmark", text: "Stamped RETURNED UP THE MOUNTAIN.", story: "orig-kitsu-2" },
    { id: "r_kd_goldthread", s: "kd_nightmarket", x: 12, y: 6, name: "Night-Market Paper Lantern", text: "Burns warm amber without oil once a year.", story: "orig-kitsu-3" },
    { id: "r_kd_brasskey", s: "kd_clockstreet", x: 12, y: 6, name: "Oren's 3-Second Key", text: "Chimes softly three beats behind midnight.", story: "orig-kitsu-4" },
    { id: "r_kd_pancake", s: "kd_walkhouse", x: 12, y: 6, name: "Walking Kitchen Postcard", text: "Stamped NEXT HILL CLOSER TO THE COAST.", story: "orig-kitsu-4-house-that-walked" },
    { id: "r_kd_boatmap", s: "kd_belltower", x: 13, y: 4, name: "Unfolded Paper Boat Chart", text: "Maps every coastal lighthouse in silver ink.", story: "orig-kitsu-5" },
  ],
};
