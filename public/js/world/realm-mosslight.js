// Mosslight Station · The Unlisted Stop: six fern-lit platforms and signal boxes hidden between Hollow Pine and the Night Market.
const npc = (id, cast, name, x, y, story, lines, o = {}) => ({ id, cast, name, x, y, story, lines, ...o });

export const MOSSLIGHT = {
  title: "Mosslight Station · The Unlisted Stop",
  series: "mosslight-station",
  rpgKind: "delve",
  start: ["ml_platform", 9, 10],
  respawn: ["ml_platform", 9, 10],
  deathWord: "Trains missed",
  endStory: "orig-mosslight-station-6",
  doneGoal: "The station clock strikes the quarter-hour clearly and the unlisted train rolls cleanly toward Platform Zero.",
  deathBy: npc("ml_rowan_d", null, "Station-Clerk Rowan", 0, 0, null, [], { look: { c: "#2f5f48", a: "#b8ffcb", st: 4, sk: 2, h: "#4a3220", e: "#222", f: "uniform" } }),
  deathLine: (n, t) => `${t} Rowan flags down the ferns along Track 0 and pulls you back onto Mosslight Platform. That's ${n} missed trains.`,
  intro: "This platform isn't printed on any railway schedule. Glowing wall-moss lights the signal levers whenever the Night Market sleepers pass through.",
  ending: "The Unlisted Stationmaster tips his lantern cap and pulls the green departure cord. Along the siding, every fern unfurls toward dawn.",
  scenes: {
    ml_platform: {
      name: "Mosslight Platform",
      room: 1,
      w: 19,
      h: 12,
      base: "lawn",
      bg: "#07100c",
      tint: "rgba(90,220,140,.08)",
      r: [[2, 5, 15, 2, "path"]],
      props: [["lampost", 3, 2], ["lampost", 15, 2], ["bench", 5, 8], ["bench", 13, 8]],
      npcs: [
        npc("ml_rowan", null, "Station-Clerk Rowan", 9, 4, "orig-mosslight-station-5", [
          "The unlisted train stopped ticking over at Signal Box 0. Step north into The Fern Ticket Hall and grab a Moss-Lantern Staff east.",
        ], { look: { c: "#2f5f48", a: "#b8ffcb", st: 4, sk: 2, h: "#4a3220", e: "#222", f: "uniform" } }),
        npc("ml_passenger", null, "Patient Commuter", 4, 8, "orig-mosslight-station-6", [
          "I boarded for Saltwick twenty minutes ago and ended up under a conservatory full of silver ferns.",
        ], { look: { c: "#3b485a", a: "#e8dcc0", st: 5, sk: 1, h: "#2a2020", e: "#222", f: "coat" } }),
      ],
      doors: [
        { x: 9, y: 0, to: "ml_ticket", tx: 9, ty: 10, label: "Enter The Fern Ticket Hall" },
        { x: 18, y: 6, to: "ml_signal", tx: 1, ty: 5, label: "East into Signal Box 0" },
      ],
    },
    ml_ticket: {
      name: "The Fern Ticket Hall",
      room: 1,
      w: 19,
      h: 12,
      base: "wood",
      bg: "#0c1610",
      props: [["desk", 9, 3], ["plant", 3, 2], ["plant", 15, 2], ["bench", 5, 8]],
      npcs: [
        npc("ml_clover", null, "Ticket-Mender Clover", 9, 5, "orig-mosslight-station-5", [
          "Every paper stub punched here grows green clover edges by morning.",
          "Check The Overgrown Siding east, then walk north through Lantern-Moss Tunnel.",
        ], { look: { c: "#3f7a54", a: "#ffe8b0", st: 4, sk: 1, h: "#6a4528", e: "#222", f: "apron" } }),
      ],
      doors: [
        { x: 9, y: 11, to: "ml_platform", tx: 9, ty: 1, label: "South back to Mosslight Platform" },
        { x: 18, y: 6, to: "ml_siding", tx: 1, ty: 5, label: "East to The Overgrown Siding" },
        { x: 9, y: 0, to: "ml_tunnel", tx: 9, ty: 10, label: "North into Lantern-Moss Tunnel" },
      ],
    },
    ml_signal: {
      name: "Signal Box 0",
      room: 1,
      w: 19,
      h: 11,
      base: "stone",
      bg: "#091410",
      monster: "follower",
      hounds: [[6, 3], [13, 3], [10, 7]],
      houndLine: "A rusted signal lever snapped across your tail.",
      props: [["screen", 4, 2], ["screen", 14, 2], ["table", 9, 5]],
      npcs: [
        npc("ml_signalman_kipp", null, "Signalman Kipp", 4, 6, "orig-mosslight-station-6", [
          "Take this Moss-Lantern Staff—keeps the glowing tracks lit all the way back to Platform Zero.",
        ], { giveWeapon: "moss_lantern_staff", look: { c: "#385a48", a: "#7dff8a", st: 6, sk: 2, h: "#8a867c", e: "#222", f: "uniform" } }),
      ],
      doors: [{ x: 0, y: 5, to: "ml_platform", tx: 17, ty: 6, label: "West back to Mosslight Platform" }],
    },
    ml_siding: {
      name: "The Overgrown Siding",
      room: 1,
      w: 21,
      h: 11,
      base: "lawn",
      bg: "#091810",
      tint: "rgba(90,220,120,.1)",
      monster: "clump",
      hounds: [[7, 4], [14, 4], [10, 7]],
      houndLine: "An ivy-wrapped bumper post tripped you into a patch of glow-ferns.",
      props: [["tree", 3, 2], ["tree", 17, 2], ["bench", 10, 8]],
      npcs: [
        npc("ml_botanist_moss", null, "Track Botanist Fen", 10, 3, "orig-mosslight-station-5", [
          "Mosslight keeps a seedbank inside the empty baggage vans—wait until you see the Station Clock Chamber north of the tunnel.",
        ], { look: { c: "#2f6b44", a: "#d8f0d8", st: 5, sk: 2, h: "#4a3220", e: "#222", f: "apron" } }),
      ],
      doors: [{ x: 0, y: 5, to: "ml_ticket", tx: 17, ty: 6, label: "West back to Ticket Hall" }],
    },
    ml_tunnel: {
      name: "Lantern-Moss Tunnel",
      room: 1,
      w: 19,
      h: 12,
      base: "stone",
      bg: "#06100a",
      tint: "rgba(120,255,150,.11)",
      props: [["lampost", 4, 2], ["lampost", 14, 2], ["plant", 4, 8], ["plant", 14, 8]],
      npcs: [
        npc("ml_warden_bramwell", null, "Tunnel Lighter Bramwell", 9, 5, "orig-mosslight-station-6", [
          "Just past the north arch sits the Station Clock Chamber. Settle the Unlisted Stationmaster so tomorrow's first train can depart.",
        ], { look: { c: "#244834", a: "#ffd84d", st: 6, sk: 2, h: "#8a867c", e: "#222", f: "coat" } }),
      ],
      doors: [
        { x: 9, y: 11, to: "ml_ticket", tx: 9, ty: 1, label: "South back to Ticket Hall" },
        { x: 9, y: 0, to: "ml_clock", tx: 10, ty: 10, label: "Enter The Station Clock Chamber" },
      ],
    },
    ml_clock: {
      name: "The Station Clock Chamber",
      room: 1,
      w: 21,
      h: 12,
      base: "gold",
      bg: "#0a120c",
      tint: "rgba(140,255,160,.1)",
      props: [["kilnring", 10, 2], ["lampost", 4, 2], ["lampost", 16, 2]],
      npcs: [
        npc("ml_boss", null, "The Unlisted Stationmaster", 10, 5, "orig-mosslight-station-6", [], { art: "armor", verb: "Face", boss: "moss_clockman" }),
      ],
      doors: [{ x: 10, y: 11, to: "ml_tunnel", tx: 9, ty: 1, label: "Back to Lantern-Moss Tunnel" }],
    },
  },
  quest: [
    { id: "ml_rowan", title: "Stop Zero", who: "ml_rowan", goal: "Speak to Station-Clerk Rowan on Mosslight Platform.", say: "Pick up a Moss-Lantern Staff in Signal Box 0 east, then step into The Fern Ticket Hall north.", btn: "Enter Ticket Hall", story: "orig-mosslight-station-5" },
    { id: "ml_clover", title: "Fern-Edged Stubs", who: "ml_clover", goal: "Talk to Ticket-Mender Clover in The Fern Ticket Hall.", say: "Check Track Botanist Fen on The Overgrown Siding east, then head north into Lantern-Moss Tunnel.", btn: "Check Siding", story: "orig-mosslight-station-5" },
    { id: "ml_botanist_moss", title: "Green Signals", who: "ml_botanist_moss", goal: "Speak with Track Botanist Fen on The Overgrown Siding.", say: "All clear! Return west and walk north through Lantern-Moss Tunnel.", btn: "Enter Tunnel", story: "orig-mosslight-station-6" },
    { id: "ml_warden_bramwell", title: "The Unlisted Clock", who: "ml_warden_bramwell", goal: "Reach Tunnel Lighter Bramwell inside Lantern-Moss Tunnel.", say: "Step north into The Station Clock Chamber and answer the Unlisted Stationmaster.", btn: "Face Stationmaster", story: "orig-mosslight-station-6" },
  ],
  relics: [
    { id: "ml_r1", s: "ml_platform", x: 15, y: 8, name: "a Fern-Stamped Timetable", text: "Lists a train departing at 12:63 a.m.", story: "orig-mosslight-station-5" },
    { id: "ml_r2", s: "ml_ticket", x: 14, y: 8, name: "a Clover Ticket Punch", text: "Leaves tiny green sprouts instead of chad holes.", story: "orig-mosslight-station-5" },
    { id: "ml_r3", s: "ml_signal", x: 14, y: 7, name: "a Brass Signal Whistle", text: "Only audible inside subterranean moss tunnels.", story: "orig-mosslight-station-6" },
    { id: "ml_r4", s: "ml_siding", x: 16, y: 8, name: "a Jar of Bioluminescent Spores", text: "Glows emerald green without batteries.", story: "orig-mosslight-station-5" },
    { id: "ml_r5", s: "ml_tunnel", x: 14, y: 7, name: "a Tunnel Lantern Wick", text: "Trimmed to burn steadily in damp platform air.", story: "orig-mosslight-station-6" },
    { id: "ml_r6", s: "ml_clock", x: 16, y: 8, name: "the Quarter-Hour Clock Key", text: "Keeps Mosslight Station synced with Platform Zero.", story: "orig-mosslight-station-6" },
  ],
};
