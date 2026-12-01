// Paper Dragon Post · Origami Airway: six high-altitude sorting lofts where folded paper cranes carry unsent letters.
const npc = (id, cast, name, x, y, story, lines, o = {}) => ({ id, cast, name, x, y, story, lines, ...o });

export const PAPERDRAGON = {
  title: "Paper Dragon Post · Origami Airway",
  series: "Paper Dragon Post",
  rpgKind: "delve",
  start: ["pd_sorting_loft", 9, 10],
  respawn: ["pd_sorting_loft", 9, 10],
  deathWord: "Planes folded wrong",
  endStory: "orig-paper-dragon-post",
  doneGoal: "Every unfolded dragon catches a steady thermal and delivers the Address Unknown sack.",
  deathBy: npc("pd_master_d", null, "Postmaster Ren", 0, 0, null, [], { look: { c: "#3f6f94", a: "#fff0d0", st: 4, sk: 1, h: "#e8e8e8", e: "#222", f: "uniform" } }),
  deathLine: (n, t) => `${t} Postmaster Ren refolds a damp paper glider beside your boots. (${n} wrong folds.)`,
  intro: "Up in the Origami Airway, messages that lost their street addresses turn into paper dragons circling the thermal rafters.",
  ending: "Seven dozen paper dragons fold neatly into delivery pouches, gliding down toward Hollow Pine with every unsent letter intact.",
  scenes: {
    pd_sorting_loft: {
      name: "Origami Sorting Loft · Ground Bay",
      room: 1,
      w: 19,
      h: 12,
      base: "wood",
      bg: "#0e121c",
      tint: "rgba(255,215,160,.08)",
      props: [["cabinet", 3, 2], ["cabinet", 15, 2], ["desk", 9, 4], ["rack", 4, 8]],
      npcs: [
        npc("pd_ren", null, "Postmaster Ren", 9, 6, "orig-paper-dragon-post", [
          "The Address Unknown sack burst open at midnight, and now our paper dragons won't land without a proper seal.",
          "Inspect the Folding Tables north or check the Rain Letter chute east.",
        ], { look: { c: "#3f6f94", a: "#fff0d0", st: 4, sk: 1, h: "#e8e8e8", e: "#222", f: "uniform" } }),
      ],
      doors: [
        { x: 9, y: 0, to: "pd_folding_tables", tx: 9, ty: 10, label: "North to Folding Tables" },
        { x: 18, y: 6, to: "pd_rain_chute", tx: 1, ty: 5, label: "East to Rain Letter Chute" },
      ],
    },
    pd_folding_tables: {
      name: "Crease & Seal Folding Gallery",
      room: 1,
      w: 19,
      h: 12,
      base: "office",
      bg: "#101420",
      tint: "rgba(180,220,255,.08)",
      hounds: [[5, 5], [14, 5]],
      houndLine: "A crisp vellum dragon swooped past your ear.",
      props: [["table", 5, 3], ["table", 13, 3], ["bench", 4, 8], ["bench", 14, 8]],
      npcs: [
        npc("pd_folder", null, "Origami Seamstress Rin", 9, 5, "orig-paper-dragon-post-2", [
          "Take this Brass Origami Edge! Head east for Wax Press Room or north into the Wind Tunnel.",
        ], { giveWeapon: "origami_edge", look: { c: "#7a2e4a", a: "#ffe8b0", st: 3, sk: 2, h: "#2a2024", e: "#222", f: "smart" } }),
      ],
      doors: [
        { x: 9, y: 11, to: "pd_sorting_loft", tx: 9, ty: 1, label: "South back to Sorting Loft" },
        { x: 18, y: 6, to: "pd_wax_press", tx: 1, ty: 5, label: "East to the Crimson Wax Press" },
        { x: 9, y: 0, to: "pd_wind_tunnel", tx: 9, ty: 10, label: "North into the Thermal Wind Tunnel" },
      ],
    },
    pd_rain_chute: {
      name: "The Rain Letter Gallery",
      room: 1,
      w: 18,
      h: 11,
      base: "stone",
      bg: "#0c141c",
      tint: "rgba(110,180,255,.1)",
      hounds: [[12, 5]],
      houndLine: "A wet parcel slipped down the tin slide and splashed you.",
      props: [["cabinet", 4, 2], ["cabinet", 14, 2], ["bench", 9, 7]],
      npcs: [
        npc("pd_rain_carrier", null, "Courier Kaze", 9, 5, "orig-paper-dragon-post-3", [
          "Letters written in rain dry faster once a dragon lifts them above the storm line.",
        ], { look: { c: "#2b4a5e", a: "#d8f0ff", st: 5, sk: 1, h: "#202028", e: "#222", f: "coat" } }),
      ],
      doors: [{ x: 0, y: 5, to: "pd_sorting_loft", tx: 17, ty: 6, label: "West back to Sorting Loft" }],
    },
    pd_wax_press: {
      name: "Crimson Stamp & Wax Press",
      room: 1,
      w: 18,
      h: 11,
      base: "carpet",
      bg: "#160e14",
      tint: "rgba(255,140,120,.09)",
      hounds: [[12, 6]],
      houndLine: "A flying red wax puck bounced off the sealing press.",
      props: [["stove", 4, 2], ["desk", 9, 4], ["rack", 14, 2]],
      npcs: [
        npc("pd_waxer", null, "Sealing Clerk Hori", 9, 6, "orig-paper-dragon-post-4", [
          "Once every dragon wears a clean fox-wax crest, head back west and climb north through the Thermal Wind Tunnel.",
        ], { look: { c: "#7a1c28", a: "#ffd27a", st: 6, sk: 2, h: "#c8c8c0", e: "#222", f: "apron" } }),
      ],
      doors: [{ x: 0, y: 5, to: "pd_folding_tables", tx: 17, ty: 6, label: "West back to Folding Gallery" }],
    },
    pd_wind_tunnel: {
      name: "High Thermal Wind Tunnel",
      room: 1,
      w: 19,
      h: 12,
      base: "frost",
      bg: "#09101a",
      tint: "rgba(170,220,255,.1)",
      props: [["lampost", 4, 2], ["lampost", 14, 2], ["bench", 4, 8], ["bench", 14, 8]],
      npcs: [
        npc("pd_wind_pilot", null, "Thermal Pilot Sora", 9, 5, "orig-paper-dragon-post-5", [
          "Up above lies the Unfolding Roost where the Folding Postmaster guards the final sack of sky letters.",
        ], { look: { c: "#28345a", a: "#9fe0ff", st: 5, sk: 2, h: "#e8dcc0", e: "#222", f: "coat" } }),
      ],
      doors: [
        { x: 9, y: 11, to: "pd_folding_tables", tx: 9, ty: 1, label: "South down to Folding Gallery" },
        { x: 9, y: 0, to: "pd_dragon_roost", tx: 10, ty: 10, label: "Ascend to The Unfolding Roost" },
      ],
    },
    pd_dragon_roost: {
      name: "The Unfolding Sky Roost",
      room: 1,
      w: 21,
      h: 12,
      base: "gold",
      bg: "#080b14",
      tint: "rgba(255,210,130,.12)",
      props: [["kilnring", 10, 4], ["rack", 4, 2], ["rack", 16, 2]],
      npcs: [
        npc("pd_boss", null, "The Folding Postmaster", 10, 5, "orig-paper-dragon-post-6", [], { art: "statue", verb: "Face", boss: "dragon_post_boss" }),
      ],
      doors: [{ x: 10, y: 11, to: "pd_wind_tunnel", tx: 9, ty: 1, label: "Down to Thermal Wind Tunnel" }],
    },
  },
  quest: [
    { id: "pd_ren", title: "The Unfolding", who: "pd_ren", goal: "Speak to Postmaster Ren in the Origami Sorting Loft.", say: "Step north to the Folding Tables to pick up the Origami Edge from Seamstress Rin.", btn: "Head north", story: "orig-paper-dragon-post" },
    { id: "pd_folder", title: "Origami Edge", who: "pd_folder", goal: "Talk to Seamstress Rin in the Folding Gallery.", say: "Visit the Crimson Wax Press east, then ride the Thermal Wind Tunnel north.", btn: "Take Edge", story: "orig-paper-dragon-post-2" },
    { id: "pd_waxer", title: "Fox-Wax Seals", who: "pd_waxer", goal: "Inspect the Crimson Stamp & Wax Press east of the Folding Gallery.", say: "Climb back west and head north up the Thermal Wind Tunnel.", btn: "Catch the draft", story: "orig-paper-dragon-post-4" },
    { id: "pd_wind_pilot", title: "Address Unknown", who: "pd_wind_pilot", goal: "Reach Thermal Pilot Sora in the Thermal Wind Tunnel.", say: "Ascend to The Unfolding Roost and settle the Folding Postmaster.", btn: "Ascend", story: "orig-paper-dragon-post-6" },
  ],
  relics: [
    { id: "pd_r1", s: "pd_sorting_loft", x: 15, y: 8, name: "Folded Wing Manifesto", text: "Fold cleanly on the mountain crease before takeoff.", story: "orig-paper-dragon-post" },
    { id: "pd_r2", s: "pd_folding_tables", x: 15, y: 8, name: "Gilded Crease Bone", text: "Polished horn tool used on stubborn airmail wings.", story: "orig-paper-dragon-post-2" },
    { id: "pd_r3", s: "pd_rain_chute", x: 14, y: 7, name: "Waterproof Rain Letter", text: "Written with indigo ink that shines brighter when soaked.", story: "orig-paper-dragon-post-3" },
    { id: "pd_r4", s: "pd_wax_press", x: 14, y: 7, name: "Fox-Crest Brass Signet", text: "Stamps crimson wax across four cloud altitude zones.", story: "orig-paper-dragon-post-4" },
    { id: "pd_r5", s: "pd_wind_tunnel", x: 15, y: 8, name: "Barometric Flight Ribbon", text: "Marks the highest thermal above Hollow Pine.", story: "orig-paper-dragon-post-5" },
    { id: "pd_r6", s: "pd_dragon_roost", x: 16, y: 8, name: "The Unfolded Sovereign Letter", text: "Addressed simply: TO WHOEVER KEPT LOOKING UP.", story: "orig-paper-dragon-post-6" },
  ],
};
