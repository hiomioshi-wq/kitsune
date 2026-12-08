// Lantern Postcats — Rooftop Bells, Midnight Routes & Parcel of Purrs Book Realm
const npc = (id, name, x, y, story, lines, o = {}) => ({ id, cast: null, name, x, y, story, lines, ...o });
const CAT_LOOK = (c, a, h = "#281c28") => ({ c, a, st: 4, sk: 2, h, e: "#231", f: "coat" });

function roofArt(g, b) {
  const x = b.x * 32, y = b.y * 32, w = b.w * 32, h = b.h * 32, top = y + h * .34, dx = (b.x + Math.floor(b.w / 2) + .5) * 32;
  g.fillStyle = "rgba(0,0,0,.3)"; g.fillRect(x + 4, y + h - 4, w, 9);
  g.fillStyle = b.c || "#4c324a"; g.fillRect(x, top, w, h * .66);
  g.strokeStyle = "#1e141e"; g.lineWidth = 3; g.strokeRect(x, top, w, h * .66);
  g.fillStyle = b.roof || "#281a28";
  g.beginPath(); g.moveTo(x - 6, top + 3); g.lineTo(x + w / 2, y - 6); g.lineTo(x + w + 6, top + 3); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#ffd27a"; g.fillRect(dx - 11, y + h - 29, 22, 29); g.strokeRect(dx - 11, y + h - 29, 22, 29);
  g.fillStyle = "#ffe8b0"; g.fillRect(x + 12, top + 12, 13, 14); g.fillRect(x + w - 25, top + 12, 13, 14);
  g.font = "800 11px system-ui"; g.textAlign = "center";
  const m = g.measureText(b.name).width + 12;
  g.fillStyle = "rgba(24,14,24,.92)"; g.fillRect(x + w / 2 - m / 2, top - 8, m, 18);
  g.fillStyle = b.ink || "#ffdfc0"; g.fillText(b.name, x + w / 2, top + 5);
}

export const POSTCATS = {
  title: "Lantern Postcats",
  series: "lantern-postcats",
  start: ["lpc_rooftops", 18, 22],
  respawn: ["lpc_dispatch", 9, 8],
  building: roofArt,
  deathWord: "Dropped a rooftop parcel",
  endStory: "orig-lantern-postcats-8",
  doneGoal: "Every rooftop bell rings on time and the cat who missed a stop finishes the dawn delivery.",
  deathBy: npc("lpc_death", "Postmaster Ginger-Cat", 0, 0, "", [], { look: CAT_LOOK("#6a3a28", "#ffd878") }),
  deathLine: (n, t) => `${t} Route slip #${n + 1}. Balance along the slate chimney ridge—never jump between tiles with an unknotted bell.`,
  intro: "Ginger and tuxedo postcats trot softly across moonlit slate roofs wearing tiny brass collar-bells and saddlebags of purrs.",
  ending: "You return the lost shadow to Chimney Bell Nine. Twenty lantern postcats chime once together as dawn mail lands cleanly on every porch.",
  scenes: {
    lpc_rooftops: {
      name: "Lantern Postcats · Midnight Slate Route",
      w: 36,
      h: 26,
      base: "stone",
      bg: "#16101c",
      tint: "rgba(255,205,130,.09)",
      monster: "mini",
      hounds: [[11, 13], [25, 13], [14, 19], [22, 19]],
      houndLine: "A Misplaced Alley Shadow bats your lantern satchel.",
      r: [
        [2, 13, 32, 3, "road"],
        [8, 9, 2, 6, "path"],
        [17, 9, 3, 15, "path"],
        [26, 9, 2, 6, "path"],
        [8, 15, 2, 5, "path"],
        [26, 15, 2, 5, "path"],
      ],
      b: [
        { x: 5, y: 4, w: 8, h: 5, name: "Roof Dispatch Loft", to: "lpc_dispatch", c: "#4c324a", roof: "#281a28" },
        { x: 15, y: 4, w: 8, h: 5, name: "Collar-Bell Belfry", to: "lpc_belfry", c: "#6a4228", roof: "#362014" },
        { x: 24, y: 4, w: 8, h: 5, name: "Rooftop Garden Shed", to: "lpc_garden", c: "#345440", roof: "#182c20" },
        { x: 5, y: 18, w: 8, h: 5, name: "Parcel of Purrs", to: "lpc_purr_room", c: "#5a323e", roof: "#2c161e" },
        { x: 23, y: 18, w: 9, h: 5, name: "Chimney Bell Nine", to: "lpc_chimney_tower", c: "#343258", roof: "#16162c" },
      ],
      props: [["lampost", 4, 12], ["lampost", 15, 12], ["lampost", 22, 12], ["lampost", 32, 12], ["bench", 18, 16]],
      npcs: [
        npc("lpc_courier_pip", "Postcat Bramble", 17, 14, "orig-lantern-postcats", [
          "The Midnight Route runs across nine slate roofs. Check the Roof Dispatch Loft first for a Bell-Cord Whip.",
        ], { look: CAT_LOOK("#6a3a28", "#ffe8b0") }),
      ],
      doors: [],
    },
    lpc_dispatch: {
      name: "Roof Dispatch Loft · Night Route Map",
      room: 1,
      w: 18,
      h: 10,
      base: "wood",
      bg: "#1c121a",
      props: [["desk", 8, 2], ["cabinet", 3, 2], ["cabinet", 14, 2], ["bench", 4, 7]],
      npcs: [
        npc("lpc_sorter_clover", "Postcat Clover", 7, 4, "orig-lantern-postcats-7", [
          "Swing this braided Bell-Cord Whip across chimney wires to clear stray gable shadows.",
        ], { giveWeapon: "postcats_bell_whip", look: CAT_LOOK("#4c324a", "#ffd878") }),
      ],
      doors: [],
    },
    lpc_belfry: {
      name: "The Rooftop Collar-Bell Belfry",
      room: 1,
      w: 17,
      h: 10,
      base: "stone",
      bg: "#1a1414",
      props: [["lampost", 3, 2], ["lampost", 13, 2], ["bench", 8, 7]],
      npcs: [
        npc("lpc_ringer_marlowe", "Bell-Postcat Miso", 8, 5, "orig-lantern-postcats-2", [
          "A single silver bell keeps sleeping townspeople dreaming gently while couriers leap over skylights.",
        ], { look: CAT_LOOK("#6a4228", "#ffe08a") }),
      ],
      doors: [],
    },
    lpc_garden: {
      name: "The Catnip & Lantern Rooftop Garden",
      room: 1,
      w: 17,
      h: 10,
      base: "lawn",
      bg: "#101c16",
      props: [["tree", 3, 2], ["tree", 13, 2], ["bench", 8, 7]],
      npcs: [
        npc("lpc_gardener_nori", "Planter-Cat Juniper", 8, 5, "orig-lantern-postcats-6", [
          "Moonflowers potted beside skylights glow warm gold whenever a postcat stops for cream.",
        ], { look: CAT_LOOK("#345440", "#d8ffe8") }),
      ],
      doors: [],
    },
    lpc_purr_room: {
      name: "Sorting Room · Parcel of Purrs",
      room: 1,
      w: 17,
      h: 10,
      base: "carpet",
      bg: "#1e1218",
      props: [["shelf", 3, 2], ["shelf", 13, 2], ["table", 8, 3]],
      npcs: [
        npc("lpc_wrapper_tibb", "Parcel Cat Nimbus", 8, 5, "orig-lantern-postcats-5", [
          "Wrap a small velvet purr tightly in brown twine before mailing it to someone who can't sleep.",
        ], { look: CAT_LOOK("#5a323e", "#ffd8e8") }),
      ],
      doors: [],
    },
    lpc_chimney_tower: {
      name: "Chimney Bell Nine · Dawn Delivery Crest",
      room: 1,
      w: 19,
      h: 11,
      base: "stone",
      bg: "#0e0c1a",
      tint: "rgba(255,195,120,.1)",
      props: [["lampost", 3, 2], ["lampost", 15, 2], ["statue", 9, 2], ["bench", 4, 7]],
      npcs: [
        npc("lpc_boss_npc", "The Unclaimed Roof Shadow", 9, 4, "orig-lantern-postcats-3", [
          "A sleek silhouettes-of-slate fox-cat phantom guarding the missed stop along Chimney Nine.",
        ], { art: "statue", verb: "Reunite", boss: "postcats_shadow_boss" }),
        npc("lpc_finale_ginger", "Postcat Pippin (Dawn Bag)", 14, 6, "orig-lantern-postcats-8", [
          "Settle the lost shadow softly and finish the last stop before milkmen wake the lane.",
        ], { look: CAT_LOOK("#6a3a28", "#ffd878") }),
      ],
      doors: [],
    },
  },
  quest: [
    { id: "lpc_q1", title: "Midnight Route", who: "lpc_courier_pip", goal: "Meet Postcat Bramble on the Midnight Slate Route.", say: "Step into the Roof Dispatch Loft first so Postcat Clover can hand you a Bell-Cord Whip.", btn: "Check satchel", story: "orig-lantern-postcats" },
    { id: "lpc_q2", title: "Rooftop Bell", who: "lpc_ringer_marlowe", goal: "Tune the Collar-Bell Belfry with Bell-Postcat Miso.", say: "Visit Planter-Cat Juniper in the Rooftop Garden and check the Parcel of Purrs.", btn: "Ring softly", story: "orig-lantern-postcats-2" },
    { id: "lpc_q3", title: "Parcel of Purrs", who: "lpc_wrapper_tibb", goal: "Sign for the Parcel of Purrs in the Sorting Room.", say: "Now leap south to Chimney Bell Nine and reunite the Unclaimed Roof Shadow.", btn: "Knot twine", story: "orig-lantern-postcats-5" },
    { id: "lpc_q4", title: "Dawn Delivery", who: "lpc_boss_npc", goal: "Calm the Unclaimed Roof Shadow on Chimney Bell Nine.", say: "Finish the final stop and drop warm cream parcels onto every doorstep.", btn: "Ring dawn", story: "orig-lantern-postcats-4" },
  ],
  relics: [
    { id: "r_lpc_rutemap", s: "lpc_rooftops", x: 18, y: 12, name: "Chalk Chimney Route Map", text: "Marks soft skylights with small smiling crescents.", story: "orig-lantern-postcats-7" },
    { id: "r_lpc_cord", s: "lpc_dispatch", x: 12, y: 6, name: "Woven Silver Bell-Cord", text: "Jingles only when you're running late for sunrise.", story: "orig-lantern-postcats" },
    { id: "r_lpc_brassbell", s: "lpc_belfry", x: 12, y: 6, name: "Thumb-Sized Collar Bell", text: "Casts bright amber notes over foggy alleys.", story: "orig-lantern-postcats-2" },
    { id: "r_lpc_catniplantern", s: "lpc_garden", x: 12, y: 6, name: "Skylight Mint Lantern", text: "Smells faintly of evening mint and warm slate.", story: "orig-lantern-postcats-6" },
    { id: "r_lpc_velvetparcel", s: "lpc_purr_room", x: 12, y: 6, name: "Velvet Parcel of Purrs", text: "Vibrates peacefully inside its brown-paper wrapping.", story: "orig-lantern-postcats-5" },
    { id: "r_lpc_shadowribbon", s: "lpc_chimney_tower", x: 13, y: 4, name: "Reclaimed Midnight Ribbon", text: "Ties neatly around the tail of whoever missed the last stop.", story: "orig-lantern-postcats-8" },
  ],
};
