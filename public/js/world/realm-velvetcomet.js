// Velvet Comet · The Orbital Track: six star-velvet rail decks chasing a comet above The High Post.
const npc = (id, cast, name, x, y, story, lines, o = {}) => ({ id, cast, name, x, y, story, lines, ...o });

export const VELVETCOMET = {
  title: "Velvet Comet · The Orbital Track",
  series: "velvet-comet",
  rpgKind: "delve",
  start: ["vc_launch", 9, 10],
  respawn: ["vc_launch", 9, 10],
  deathWord: "Orbits missed",
  endStory: "orig-velvet-comet",
  doneGoal: "The Velvet Comet glides smoothly down the High Post sky with every lantern on.",
  deathBy: npc("vc_lyra_d", null, "Signal-Master Vespera", 0, 0, null, [], { look: { c: "#3b235a", a: "#ffb8e0", st: 5, sk: 1, h: "#e8e8f2", e: "#222", f: "coat" } }),
  deathLine: (n, t) => `${t} Vespera reels you back aboard the Velvet Launch Platform by a velvet coupling line. That's ${n} missed orbits.`,
  intro: "Six velvet-draped orbital coaches trail behind a cold red comet above The High Post, hauling lost stars to Perigee.",
  ending: "The Perigee Conductor releases the braking star-chains. Across The High Post sky, the Velvet Comet passes quietly overhead in a wake of silver sparks.",
  scenes: {
    vc_launch: {
      name: "Velvet Launch Platform",
      room: 1,
      w: 19,
      h: 12,
      base: "stone",
      bg: "#0b0714",
      tint: "rgba(210,120,255,.09)",
      r: [[2, 5, 15, 2, "line"]],
      props: [["lampost", 3, 2], ["lampost", 15, 2], ["bench", 5, 8], ["bench", 13, 8]],
      npcs: [
        npc("vc_vespera", null, "Signal-Master Vespera", 9, 4, "orig-velvet-comet", [
          "Our tail-coupling snapped somewhere over the Starfall Glacier. Check the Comet-Tail Promenade north and grab a Comet Ribbon from the Loom.",
        ], { look: { c: "#3b235a", a: "#ffb8e0", st: 5, sk: 1, h: "#e8e8f2", e: "#222", f: "coat" } }),
        npc("vc_porter_cass", null, "Comet Porter Cass", 14, 8, "orig-velvet-comet-2", [
          "First-class passengers get velvet earmuffs for meteor showers. Crew gets a brass wrench and strong tea.",
        ], { look: { c: "#5a2848", a: "#ffe8b0", st: 4, sk: 2, h: "#2a2020", e: "#222", f: "uniform" } }),
      ],
      doors: [
        { x: 9, y: 0, to: "vc_promenade", tx: 9, ty: 10, label: "Board Comet-Tail Promenade" },
        { x: 18, y: 6, to: "vc_loom", tx: 1, ty: 5, label: "East to Star-Velvet Loom" },
      ],
    },
    vc_promenade: {
      name: "Comet-Tail Promenade",
      room: 1,
      w: 19,
      h: 12,
      base: "carpet",
      bg: "#12081c",
      tint: "rgba(255,140,210,.09)",
      props: [["sofa", 4, 3], ["sofa", 14, 3], ["table", 9, 6], ["lampost", 3, 9]],
      npcs: [
        npc("vc_stoker_nyx", null, "Comet Stoker Nyx", 9, 4, "orig-velvet-comet-3", [
          "We feed fallen wishing-paper straight into the cold firebox. Climb into the Gondola north or clear the Switching Yard east.",
        ], { look: { c: "#4a1c38", a: "#ffd84d", st: 5, sk: 3, h: "#1a1418", e: "#222", f: "apron" } }),
      ],
      doors: [
        { x: 9, y: 11, to: "vc_launch", tx: 9, ty: 1, label: "South back to Launch Platform" },
        { x: 18, y: 6, to: "vc_yard", tx: 1, ty: 5, label: "East into Perigee Switching Yard" },
        { x: 9, y: 0, to: "vc_gondola", tx: 9, ty: 10, label: "Up to Observation Gondola" },
      ],
    },
    vc_loom: {
      name: "The Star-Velvet Loom",
      room: 1,
      w: 19,
      h: 11,
      base: "wood",
      bg: "#140a1e",
      monster: "follower",
      hounds: [[6, 3], [13, 3], [10, 7]],
      houndLine: "A loose orbital shuttle spun velvet across your boots.",
      props: [["rack", 4, 2], ["rack", 14, 2], ["table", 9, 5]],
      npcs: [
        npc("vc_weaver_celia", null, "Weaver Celia", 4, 6, "orig-velvet-comet-4", [
          "Take this braided Star-Velvet Ribbon—cuts cleanly through comet-frost and static.",
        ], { giveWeapon: "comet_ribbon", look: { c: "#6a325c", a: "#ffe8b0", st: 5, sk: 1, h: "#d8c8b0", e: "#222", f: "apron" } }),
      ],
      doors: [{ x: 0, y: 5, to: "vc_launch", tx: 17, ty: 6, label: "West back to Launch Platform" }],
    },
    vc_yard: {
      name: "Perigee Switching Yard",
      room: 1,
      w: 21,
      h: 11,
      base: "glass",
      bg: "#090818",
      tint: "rgba(180,120,255,.11)",
      monster: "clump",
      hounds: [[7, 4], [14, 4], [10, 7]],
      houndLine: "A runaway meteor bumper pinned your coat to the switch rail.",
      props: [["screen", 4, 2], ["screen", 16, 2], ["bench", 10, 8]],
      npcs: [
        npc("vc_switch_elias", null, "Switchman Elias", 10, 3, "orig-velvet-comet-5", [
          "Every third orbit crosses right above Blackwood's Bell Tower. Signal up to the Observation Gondola when the track is clear.",
        ], { look: { c: "#2e3458", a: "#ffb8e0", st: 6, sk: 2, h: "#8a867c", e: "#222", f: "uniform" } }),
      ],
      doors: [{ x: 0, y: 5, to: "vc_promenade", tx: 17, ty: 6, label: "West back to Promenade" }],
    },
    vc_gondola: {
      name: "Observation Gondola",
      room: 1,
      w: 19,
      h: 12,
      base: "glass",
      bg: "#050610",
      tint: "rgba(255,160,220,.1)",
      props: [["bench", 4, 3], ["bench", 14, 3], ["lampost", 4, 8], ["lampost", 14, 8]],
      npcs: [
        npc("vc_astronomer_sable", null, "Chart-Reader Sable", 9, 5, "orig-velvet-comet-6", [
          "The Perigee Conductor has locked the brakes inside The Comet's Core north. Step in when you're steady.",
        ], { look: { c: "#3a2858", a: "#e8d0ff", st: 4, sk: 1, h: "#2a2020", e: "#222", f: "coat" } }),
      ],
      doors: [
        { x: 9, y: 11, to: "vc_promenade", tx: 9, ty: 1, label: "Down to Promenade" },
        { x: 9, y: 0, to: "vc_core", tx: 10, ty: 10, label: "Step into The Comet's Core" },
      ],
    },
    vc_core: {
      name: "The Comet's Core",
      room: 1,
      w: 21,
      h: 12,
      base: "gold",
      bg: "#100614",
      tint: "rgba(255,100,190,.12)",
      props: [["kilnring", 10, 4], ["lampost", 4, 2], ["lampost", 16, 2]],
      npcs: [
        npc("vc_boss", null, "The Perigee Conductor", 10, 5, "orig-velvet-comet-7", [], { art: "armor", verb: "Face", boss: "velvet_comet_boss" }),
      ],
      doors: [{ x: 10, y: 11, to: "vc_gondola", tx: 9, ty: 1, label: "Back to Observation Gondola" }],
    },
  },
  quest: [
    { id: "vc_vespera", title: "Orbit Check", who: "vc_vespera", goal: "Speak to Signal-Master Vespera on Velvet Launch Platform.", say: "Visit Weaver Celia east in The Star-Velvet Loom, then walk north to Comet-Tail Promenade.", btn: "Walk north", story: "orig-velvet-comet" },
    { id: "vc_stoker_nyx", title: "The Switching Rail", who: "vc_stoker_nyx", goal: "Talk to Comet Stoker Nyx in Comet-Tail Promenade.", say: "Check Switchman Elias in Perigee Switching Yard east before climbing to the Gondola.", btn: "Check Yard", story: "orig-velvet-comet-3" },
    { id: "vc_switch_elias", title: "Clear the Tracks", who: "vc_switch_elias", goal: "Reach Switchman Elias in Perigee Switching Yard.", say: "Signals green! Head west and climb to Observation Gondola.", btn: "Head up", story: "orig-velvet-comet-5" },
    { id: "vc_astronomer_sable", title: "Perigee Arrival", who: "vc_astronomer_sable", goal: "Meet Chart-Reader Sable in Observation Gondola.", say: "Step north into The Comet's Core and release the Perigee Conductor's brake.", btn: "Face Conductor", story: "orig-velvet-comet-7" },
  ],
  relics: [
    { id: "vc_r1", s: "vc_launch", x: 15, y: 8, name: "a Half-Orbit Coupling Bolt", text: "Stamped VELVET EXPRESS · HIGH POST.", story: "orig-velvet-comet" },
    { id: "vc_r2", s: "vc_promenade", x: 15, y: 8, name: "a Velvet Meteor Scarf", text: "Brushed with stardust from three constellations.", story: "orig-velvet-comet-3" },
    { id: "vc_r3", s: "vc_loom", x: 15, y: 7, name: "a Star-Thread Shuttle", text: "Still warm from Weaver Celia's loom.", story: "orig-velvet-comet-4" },
    { id: "vc_r4", s: "vc_yard", x: 17, y: 8, name: "a Perigee Switch Key", text: "Unlocks Track 9 above Starfall Glacier.", story: "orig-velvet-comet-5" },
    { id: "vc_r5", s: "vc_gondola", x: 15, y: 8, name: "a Sky-Track Brass Ticket", text: "Destination: THE SEVENTH ORBIT.", story: "orig-velvet-comet-6" },
    { id: "vc_r6", s: "vc_core", x: 16, y: 8, name: "an Ember-Velvet Comet Lantern", text: "Never dims, even in upper-atmosphere wind.", story: "orig-velvet-comet-7" },
  ],
};
