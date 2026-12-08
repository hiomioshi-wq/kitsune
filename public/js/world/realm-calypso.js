// Calypso: The Tidal Song — 16 walkable scenes, 38 chapters (orig-calypso-1..38),
// 12 relics, 8 quests, 3 bosses, 2 weapons, and 4 interactive realm activities.
const npc = (id, name, x, y, story, lines, o = {}) => ({ id, cast: null, name, x, y, story, lines, ...o });
const SEA_LOOK = (c, a, h = "#1d3852") => ({ c, a, st: 4, sk: 2, h, e: "#123", f: "coat" });

function calypsoArt(g, b) {
  const x = b.x * 32, y = b.y * 32, w = b.w * 32, h = b.h * 32, top = y + h * .34, dx = (b.x + Math.floor(b.w / 2) + .5) * 32;
  g.fillStyle = "rgba(0,0,0,.28)"; g.fillRect(x + 4, y + h - 4, w, 9);
  g.fillStyle = b.c || "#1d3e58"; g.fillRect(x, top, w, h * .66);
  g.strokeStyle = "#0b1a28"; g.lineWidth = 3; g.strokeRect(x, top, w, h * .66);
  g.fillStyle = b.roof || "#10283c";
  g.beginPath(); g.moveTo(x - 6, top + 3); g.lineTo(x + w / 2, y - 6); g.lineTo(x + w + 6, top + 3); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#ffe8b0"; g.fillRect(dx - 11, y + h - 29, 22, 29); g.strokeRect(dx - 11, y + h - 29, 22, 29);
  g.fillStyle = "#5ce1e6"; g.fillRect(x + 12, top + 12, 13, 14); g.fillRect(x + w - 25, top + 12, 13, 14);
  g.font = "800 11px system-ui"; g.textAlign = "center";
  const m = g.measureText(b.name).width + 12;
  g.fillStyle = "rgba(8,20,34,.92)"; g.fillRect(x + w / 2 - m / 2, top - 8, m, 18);
  g.fillStyle = b.ink || "#c8f8ff"; g.fillText(b.name, x + w / 2, top + 5);
}

export const CALYPSO = {
  id: "calypso",
  title: "Calypso: The Tidal Song",
  sub: "38 Chapters · Mara's Singing Islands & The Drowned Choir",
  series: "calypso",
  start: ["cal_pier", 12, 16],
  respawn: ["cal_pier", 12, 12],
  accent: "#5ce1e6",
  bg: "#0a1826",
  building: calypsoArt,
  deathWord: "Swallowed by the black tide",
  endStory: "orig-calypso-38",
  doneGoal: "Mara turns the bell clapper inside the Door Beneath Calypso and seals the First Silence.",
  deathBy: npc("cal_death", "The Listening Tide", 0, 0, "orig-calypso-25", [], { look: SEA_LOOK("#122c44", "#5ce1e6") }),
  deathLine: (n, t) => `${t} Wave #${n + 1}. Keep your tuning fork close when the drowned choir calls your name.`,
  intro: "Sixteen singing shores and flooded lighthouse stairs where Mara traces a song older than any chart.",
  ending: "You turn the salt-worn clapper beside Mara inside the Door Beneath Calypso. The black tide drops peacefully back below the reef.",
  scenes: {
    cal_pier: {
      name: "Calypso · Humming Tidal Pier",
      w: 24,
      h: 18,
      base: "sand",
      bg: "#0a1826",
      tint: "rgba(92,225,230,.08)",
      monster: "hound",
      hounds: [[6, 5], [18, 5], [6, 13]],
      houndLine: "A salt-shadow surf hound snaps at your heels along the pier planks.",
      r: [
        [11, 0, 2, 18, "path"],
        [0, 8, 24, 2, "path"],
        [2, 2, 4, 3, "pool"],
        [18, 12, 4, 3, "pool"],
        [9, 6, 6, 5, "stone"],
      ],
      props: [["lampost", 9, 6], ["lampost", 14, 6], ["canoe", 4, 13], ["bench", 9, 10]],
      npcs: [
        npc("cal_mara", "Mara", 11, 8, "orig-calypso-1", [
          "The island is humming under the floorboards again. Follow the north boards to the Lighthouse, or descend west to the Reef Stair.",
        ], { look: SEA_LOOK("#1c4a6e", "#9fe8ff") }),
        npc("cal_bottle", "Bottle-Keeper Sena", 14, 9, "orig-calypso-3", [
          "Three corked bottles floated ashore before dawn carrying songs without endings for a ship that has not arrived yet.",
        ], { look: SEA_LOOK("#28465a", "#ffe8b0") }),
        npc("cal_tune", "Singing Tuning-Fork Post", 12, 6, "orig-calypso-1", [
          "Touch the brass post to match the island's first C-sharp tide note.",
        ], { art: "monument", verb: "Tune", look: SEA_LOOK("#5ce1e6", "#dff8ff") }),
      ],
      doors: [
        { x: 11, y: 0, to: "cal_lighthouse", tx: 10, ty: 14, label: "North to Hidden Lighthouse" },
        { x: 12, y: 0, to: "cal_lighthouse", tx: 10, ty: 14, label: "North to Hidden Lighthouse" },
        { x: 23, y: 8, to: "cal_orchard", tx: 1, ty: 8, label: "East to Lighthouse Orchard" },
        { x: 0, y: 8, to: "cal_reef_stair", tx: 18, ty: 8, label: "West to The Bell Below" },
        { x: 11, y: 17, to: "cal_second_sea", tx: 12, ty: 1, label: "South across the Second Sea" },
        { x: 12, y: 17, to: "cal_second_sea", tx: 12, ty: 1, label: "South across the Second Sea" },
      ],
    },
    cal_lighthouse: {
      name: "Calypso · Hidden Lighthouse",
      room: 1,
      w: 20,
      h: 16,
      base: "stone",
      bg: "#0c1e30",
      props: [["cabinet", 4, 2], ["table", 10, 4], ["lampost", 3, 12], ["lampost", 16, 12]],
      npcs: [
        npc("cal_portrait", "Old Keeper's Portrait", 7, 5, "orig-calypso-5", [
          "Its painted eyes look toward the Storm Archive north whenever the island forgets its own oldest name.",
        ], { look: SEA_LOOK("#2b3c4e", "#ffe8b0") }),
        npc("cal_keykeeper", "Keeper's Singing Key", 13, 6, "orig-calypso-8", [
          "Every tooth on this brass key rings a different harbor warning once lifted beside the lens room.",
        ], { look: SEA_LOOK("#4a3820", "#ffd878") }),
      ],
      doors: [
        { x: 10, y: 15, to: "cal_pier", tx: 11, ty: 1, label: "South to Humming Tidal Pier" },
        { x: 10, y: 0, to: "cal_storm_archive", tx: 10, ty: 14, label: "North to Storm Archive" },
        { x: 19, y: 8, to: "cal_teeth_flame", tx: 1, ty: 8, label: "East into Teeth in the Lighthouse" },
      ],
    },
    cal_storm_archive: {
      name: "Calypso · The Storm Archive",
      room: 1,
      w: 20,
      h: 16,
      base: "wood",
      bg: "#101c28",
      r: [[4, 4, 12, 8, "carpet"]],
      props: [["shelf", 3, 2], ["shelf", 16, 2], ["desk", 10, 3], ["bench", 5, 11]],
      npcs: [
        npc("cal_first_singer", "First Singer Echo", 7, 6, "orig-calypso-12", [
          "The first journal proves the lighthouse learned to hum by copying children singing across low tide.",
        ], { look: SEA_LOOK("#364e68", "#dff4ff") }),
        npc("cal_map_scribe", "Archive Map Scribe", 13, 6, "orig-calypso-15", [
          "Every returning song adds one dotted ink line toward the silent fourth island past the storm wall.",
        ], { look: SEA_LOOK("#2a3a4a", "#ffe8b0") }),
        npc("cal_archive", "Storm-Page Ledger", 10, 5, "orig-calypso-7", [
          "Open the waterlogged folio holding the verse that quiets old gale-force voices.",
        ], { art: "cabinet", verb: "Index", look: SEA_LOOK("#5ce1e6", "#ffe8b0") }),
      ],
      doors: [{ x: 10, y: 15, to: "cal_lighthouse", tx: 10, ty: 1, label: "South to Hidden Lighthouse" }],
    },
    cal_reef_stair: {
      name: "Calypso · The Bell Below",
      w: 20,
      h: 16,
      base: "stone",
      bg: "#081624",
      r: [[0, 7, 20, 2, "path"], [9, 7, 2, 9, "path"], [3, 2, 4, 3, "pool"]],
      props: [["lampost", 4, 11], ["lampost", 15, 11], ["canoe", 14, 3]],
      npcs: [
        npc("cal_diver", "Reef Diver Corin", 7, 6, "orig-calypso-2", [
          "Below low-water mark sits a wet stone spiral leading past the blue glass causeway.",
        ], { look: SEA_LOOK("#1c465e", "#9fe8ff") }),
        npc("cal_glass_guide", "Blue-Glass Guide", 13, 9, "orig-calypso-11", [
          "West lies the glass causeway revealed only between two tides; south sinks the Trench of Bells.",
        ], { look: SEA_LOOK("#2a5a74", "#c8f8ff") }),
      ],
      doors: [
        { x: 19, y: 8, to: "cal_pier", tx: 1, ty: 8, label: "East to Humming Tidal Pier" },
        { x: 0, y: 8, to: "cal_blue_glass", tx: 18, ty: 8, label: "West along Path of Blue Glass" },
        { x: 10, y: 15, to: "cal_trench_bells", tx: 10, ty: 1, label: "South down to Trench of Bells" },
      ],
    },
    cal_blue_glass: {
      name: "Calypso · Path of Blue Glass",
      w: 20,
      h: 16,
      base: "glass",
      bg: "#081c2c",
      r: [[4, 7, 16, 2, "path"], [2, 2, 16, 2, "pool"], [2, 12, 16, 2, "pool"]],
      props: [["monument", 6, 5], ["lampost", 14, 5]],
      npcs: [
        npc("cal_current", "Listening Current Keeper", 10, 8, "orig-calypso-21", [
          "Hear how the first note travels faster under blue glass than through salt air? Carry Mara's Resonant Tuning-Fork into the trench.",
        ], { giveWeapon: "cal_tuning_fork", look: SEA_LOOK("#205c7a", "#5ce1e6") }),
      ],
      doors: [{ x: 19, y: 8, to: "cal_reef_stair", tx: 1, ty: 8, label: "East to The Bell Below" }],
    },
    cal_second_sea: {
      name: "Calypso · Across the Second Sea",
      w: 24,
      h: 16,
      base: "sand",
      bg: "#091622",
      r: [[11, 0, 2, 10, "path"], [0, 7, 24, 2, "path"], [2, 2, 6, 3, "pool"], [16, 11, 6, 3, "pool"]],
      props: [["canoe", 5, 11], ["lampost", 10, 6], ["lampost", 14, 6], ["bench", 12, 11]],
      npcs: [
        npc("cal_lantern_helm", "Lantern Ship Helmsman", 9, 8, "orig-calypso-4", [
          "Star-sailed hulls cannot cross the outer reef unless someone lends them three steady harbor notes.",
        ], { look: SEA_LOOK("#263d58", "#ffe8b0") }),
        npc("cal_far_keeper", "Far-Shore Keeper Tamsin", 15, 8, "orig-calypso-9", [
          "East lies the Third Light's shared beacon; west shelters the silent houses of Quiet Island.",
        ], { look: SEA_LOOK("#1c3650", "#c8f0ff") }),
      ],
      doors: [
        { x: 11, y: 0, to: "cal_pier", tx: 11, ty: 16, label: "North to Humming Tidal Pier" },
        { x: 12, y: 0, to: "cal_pier", tx: 12, ty: 16, label: "North to Humming Tidal Pier" },
        { x: 23, y: 7, to: "cal_third_light", tx: 1, ty: 8, label: "East to The Third Light" },
        { x: 0, y: 7, to: "cal_quiet_island", tx: 18, ty: 8, label: "West to The Quiet Island" },
      ],
    },
    cal_third_light: {
      name: "Calypso · The Third Light & Shared Beacon",
      room: 1,
      w: 20,
      h: 16,
      base: "stone",
      bg: "#121a2a",
      r: [[6, 4, 8, 8, "gold"]],
      props: [["lampost", 4, 3], ["lampost", 15, 3], ["bench", 5, 12], ["monument", 15, 12]],
      npcs: [
        npc("cal_stranger", "Third Island Stranger", 7, 7, "orig-calypso-13", [
          "I rowed four nights through gale spray because every note from your shore sounded like home.",
        ], { look: SEA_LOOK("#4a3a1c", "#ffe8b0") }),
        npc("cal_three_shores", "Three-Shores Choir Leader", 13, 7, "orig-calypso-18", [
          "Three keepers holding separate notes draw one clear shipping lane past the horizon.",
        ], { look: SEA_LOOK("#2e4866", "#dff4ff") }),
        npc("cal_beacon", "Triple Beacon Brazier", 10, 5, "orig-calypso-14", [
          "Strike three sparks onto the brass mirror to align all three island beacons.",
        ], { art: "monument", verb: "Relight", look: SEA_LOOK("#ffd878", "#fff0c0") }),
      ],
      doors: [{ x: 0, y: 8, to: "cal_second_sea", tx: 22, ty: 7, label: "West to Across the Second Sea" }],
    },
    cal_quiet_island: {
      name: "Calypso · The Quiet Island",
      w: 20,
      h: 16,
      base: "sand",
      bg: "#0e1a24",
      r: [[4, 3, 12, 10, "meadow"], [8, 7, 12, 2, "path"]],
      props: [["tree", 4, 3], ["tree", 15, 3], ["bench", 7, 10]],
      npcs: [
        npc("cal_child", "Listening Child", 8, 7, "orig-calypso-17", [
          "If we start very softly behind the closed shutters, every house remembers the resting note first.",
        ], { look: SEA_LOOK("#2c5448", "#dff8e8") }),
        npc("cal_refuge", "Last Safe Shore Watch", 13, 8, "orig-calypso-34", [
          "Even refuge ground begins humming softly when the trench choir rises from underneath.",
        ], { look: SEA_LOOK("#304658", "#c8f0ff") }),
      ],
      doors: [{ x: 19, y: 8, to: "cal_second_sea", tx: 1, ty: 7, label: "East to Across the Second Sea" }],
    },
    cal_orchard: {
      name: "Calypso · Lighthouse Orchard & Bellmaker's Shore",
      w: 20,
      h: 16,
      base: "meadow",
      bg: "#0c1d1e",
      r: [[0, 7, 16, 2, "path"], [10, 4, 6, 8, "stone"]],
      props: [["tree", 5, 3], ["tree", 15, 3], ["bench", 7, 11], ["monument", 14, 11]],
      npcs: [
        npc("cal_orchardist", "Orchard Keeper Orla", 7, 7, "orig-calypso-19", [
          "Every ripe pear drops on an octave fifth and rolls downhill pointing right back to the bellmaker's anvil.",
        ], { look: SEA_LOOK("#2d5846", "#e8ffe8") }),
        npc("cal_bellmaker", "The Old Bellmaker", 13, 7, "orig-calypso-23", [
          "Listen closely: the first beacon was cast to answer lost ships safely home, never to command them.",
        ], { look: SEA_LOOK("#4a3a28", "#ffe8b0") }),
      ],
      doors: [{ x: 0, y: 8, to: "cal_pier", tx: 22, ty: 8, label: "West to Humming Tidal Pier" }],
    },
    cal_trench_bells: {
      name: "Calypso · Trench of Bells",
      w: 20,
      h: 16,
      base: "ash",
      bg: "#060e18",
      tint: "rgba(92,225,230,.12)",
      monster: "follower",
      hounds: [[5, 4], [15, 4], [15, 12]],
      houndLine: "A choir phantom chimes your name through the dark sea spray.",
      r: [[9, 0, 2, 16, "stone"], [0, 7, 11, 2, "stone"], [2, 2, 4, 3, "pool"], [14, 10, 4, 3, "pool"]],
      props: [["lampost", 8, 5], ["lampost", 12, 10]],
      npcs: [
        npc("cal_shell_ringer", "Shell-Bell Ringer", 7, 6, "orig-calypso-22", [
          "Gather the keepers before touching the shell bell west—when the tide turns black it sings in our own voices.",
        ], { look: SEA_LOOK("#263b52", "#9fe8ff") }),
        npc("cal_black_tide", "Black-Tide Witness", 13, 8, "orig-calypso-25", [
          "Every beacon across the outer shoal quenched at dusk when the deep demanded our true names.",
        ], { look: SEA_LOOK("#1a2634", "#ff9ea8") }),
      ],
      doors: [
        { x: 10, y: 0, to: "cal_reef_stair", tx: 10, ty: 14, label: "North up to The Bell Below" },
        { x: 0, y: 8, to: "cal_drowned_choir", tx: 18, ty: 8, label: "West to Drowned Choir Steps" },
        { x: 10, y: 15, to: "cal_underwater_house", tx: 10, ty: 1, label: "South into House Under the Water" },
      ],
    },
    cal_drowned_choir: {
      name: "Calypso · The Drowned Choir Steps",
      room: 1,
      w: 20,
      h: 16,
      base: "blackout",
      bg: "#040812",
      r: [[4, 3, 12, 10, "stone"]],
      props: [["monument", 4, 3], ["monument", 15, 3], ["lampost", 10, 12]],
      npcs: [
        npc("cal_cantor", "Drowned Choir Survivor", 7, 9, "orig-calypso-26", [
          "Stand firm when they climb the stairwell singing with familiar throats—do not answer to the name you hid.",
        ], { look: SEA_LOOK("#1a2c44", "#bfe8ff") }),
        npc("cal_choir_boss", "The Drowned Choir Cantor", 11, 5, "orig-calypso-35", [
          "A towering kelp-veiled cantor ringing bronze tuning staves out of dark floodwater.",
        ], { art: "monument", verb: "Silence", boss: "cal_drowned_cantor" }),
      ],
      doors: [{ x: 19, y: 8, to: "cal_trench_bells", tx: 1, ty: 8, label: "East back to Trench of Bells" }],
    },
    cal_underwater_house: {
      name: "Calypso · The House Under the Water",
      room: 1,
      w: 20,
      h: 16,
      base: "home",
      bg: "#07101c",
      props: [["table", 6, 5], ["desk", 13, 5], ["bench", 6, 11]],
      npcs: [
        npc("cal_mouth_keeper", "Keeper of the Bell's Mouth", 7, 7, "orig-calypso-28", [
          "Carved inside the lintel is the truth: the first beacon song was always a lock, never an invitation.",
        ], { look: SEA_LOOK("#28384c", "#ffe8b0") }),
        npc("cal_no_shore", "Broken Tuning-Fork Echo", 13, 7, "orig-calypso-29", [
          "When morning brings no shore at all, follow the split seabed south into the seam.",
        ], { look: SEA_LOOK("#1c324a", "#9fe8ff") }),
      ],
      doors: [
        { x: 10, y: 0, to: "cal_trench_bells", tx: 10, ty: 14, label: "North to Trench of Bells" },
        { x: 10, y: 15, to: "cal_seam_split", tx: 10, ty: 1, label: "South into The Island That Screamed" },
      ],
    },
    cal_teeth_flame: {
      name: "Calypso · Teeth in the Lighthouse",
      room: 1,
      w: 20,
      h: 16,
      base: "kiln",
      bg: "#160a10",
      r: [[4, 3, 12, 10, "ash"]],
      props: [["fire", 5, 4], ["fire", 14, 4], ["monument", 10, 11]],
      npcs: [
        npc("cal_chained_names", "Chained-Names Watcher", 6, 8, "orig-calypso-33", [
          "Cut the bell cord gently and speak only in your own voice—even if the glass throat answers back.",
        ], { look: SEA_LOOK("#4a2434", "#ff9eb0") }),
        npc("cal_teeth_boss", "The Lighthouse Maw", 11, 5, "orig-calypso-32", [
          "Iron shutters ringed with salt-white fangs guarding names chained inside the revolving lens flame.",
        ], { art: "monument", verb: "Unchain", boss: "cal_lighthouse_maw" }),
      ],
      doors: [{ x: 0, y: 8, to: "cal_lighthouse", tx: 18, ty: 8, label: "West back to Hidden Lighthouse" }],
    },
    cal_seam_split: {
      name: "Calypso · The Island That Screamed",
      w: 20,
      h: 16,
      base: "ash",
      bg: "#0a0e18",
      r: [[9, 0, 2, 16, "stone"], [9, 7, 11, 2, "crack"], [2, 2, 5, 3, "pool"]],
      props: [["wreck", 5, 11], ["lampost", 13, 4]],
      npcs: [
        npc("cal_salt_journal", "Salt-Pressed Journal Keeper", 7, 8, "orig-calypso-37", [
          "Between these pressed pages rests the original Bell-Maker's Clapper—only it turns the final lock beneath Calypso.",
        ], { giveWeapon: "cal_bell_clapper", look: SEA_LOOK("#2f465e", "#ffd878") }),
      ],
      doors: [
        { x: 10, y: 0, to: "cal_underwater_house", tx: 10, ty: 14, label: "North to House Under the Water" },
        { x: 19, y: 8, to: "cal_flood_mirror", tx: 1, ty: 8, label: "East to The Face in the Flood" },
        { x: 10, y: 15, to: "cal_door_beneath", tx: 11, ty: 1, label: "South to The Door Beneath Calypso" },
      ],
    },
    cal_flood_mirror: {
      name: "Calypso · The Face in the Flood",
      room: 1,
      w: 20,
      h: 16,
      base: "glass",
      bg: "#040810",
      r: [[4, 3, 12, 10, "blackout"]],
      props: [["lampost", 4, 3], ["lampost", 15, 3], ["bench", 10, 12]],
      npcs: [
        npc("cal_double", "Mara's Flood Reflection", 10, 7, "orig-calypso-36", [
          "Look through the rising pane: the clapper rings without moving only until someone chooses silence out of kindness.",
        ], { look: SEA_LOOK("#16304c", "#5ce1e6") }),
      ],
      doors: [{ x: 0, y: 8, to: "cal_seam_split", tx: 18, ty: 8, label: "West back to The Island That Screamed" }],
    },
    cal_door_beneath: {
      name: "Calypso · The Door Beneath Calypso",
      room: 1,
      w: 22,
      h: 16,
      base: "void",
      bg: "#03060e",
      r: [[6, 3, 10, 10, "stone"], [8, 5, 6, 6, "gold"]],
      props: [["lampost", 6, 3], ["lampost", 15, 3], ["lampost", 6, 12], ["lampost", 15, 12]],
      npcs: [
        npc("cal_mara_final", "Mara at the Final Door", 7, 8, "orig-calypso-38", [
          "Every lighthouse on three shores is waiting on this last turn. Settle the First Silence beside the seal.",
        ], { look: SEA_LOOK("#1c4a6e", "#9fe8ff") }),
        npc("cal_seal", "Bronze Clapper Seal-Lock", 14, 8, "orig-calypso-38", [
          "Turn the salt-worn clapper clockwise to seal the door beneath Calypso cleanly.",
        ], { art: "monument", verb: "Seal", look: SEA_LOOK("#ffd84d", "#fff4d0") }),
        npc("cal_seal_boss", "The First Silence", 11, 5, "orig-calypso-38", [
          "An ancient abyssal resonance coiled behind the flooded brass gate beneath Calypso.",
        ], { art: "monument", verb: "Face", boss: "cal_first_silence" }),
      ],
      doors: [{ x: 11, y: 0, to: "cal_seam_split", tx: 10, ty: 14, label: "North up to The Island That Screamed" }],
    },
  },
  quest: [
    { id: "cal_q1", title: "The Island That Hummed", who: "cal_mara", goal: "Meet Mara on the Humming Tidal Pier.", say: "Tune the Brass Post north of the pier or descend west into The Bell Below.", btn: "Listen closely", story: "orig-calypso-1" },
    { id: "cal_q2", title: "The Path of Blue Glass", who: "cal_current", goal: "Walk through The Bell Below to the Path of Blue Glass.", say: "Take Mara's Resonant Tuning-Fork before testing the outer shoals.", btn: "Take Tuning-Fork", story: "orig-calypso-11" },
    { id: "cal_q3", title: "The Shared Beacon", who: "cal_three_shores", goal: "Cross the Second Sea to The Third Light.", say: "Relight the Triple Beacon Brazier so three keepers answer across the storm line.", btn: "Answer beacon", story: "orig-calypso-14" },
    { id: "cal_q4", title: "The Storm Archive", who: "cal_first_singer", goal: "Climb through the Hidden Lighthouse into the Storm Archive.", say: "Read the First Singer's journal—then settle the Lighthouse Maw to the east.", btn: "Read journal", story: "orig-calypso-12" },
    { id: "cal_q5", title: "The Drowned Choir", who: "cal_cantor", goal: "Descend to the Trench of Bells and enter the Drowned Choir Steps.", say: "Do not surrender your name to the flood. Quiet the Drowned Choir Cantor first.", btn: "Stand fast", story: "orig-calypso-26" },
    { id: "cal_q6", title: "The House Under Water", who: "cal_mouth_keeper", goal: "Pass through the Trench of Bells into the House Under the Water.", say: "Now you see the first song was always a seal. Climb further south into the split seabed.", btn: "Open the seal", story: "orig-calypso-28" },
    { id: "cal_q7", title: "The First Silence", who: "cal_salt_journal", goal: "Take the Bell-Maker's Clapper from The Island That Screamed.", say: "Only the Salt-Pressed Clapper opens the Door Beneath Calypso south of here.", btn: "Take Clapper", story: "orig-calypso-37" },
    { id: "cal_q8", title: "Door Beneath Calypso", who: "cal_mara_final", goal: "Face the First Silence and turn the Bronze Clapper Lock.", say: "Strike down the First Silence and turn the lock together so every island sleeps peacefully.", btn: "Seal the Deep", story: "orig-calypso-38" },
  ],
  relics: [
    { id: "r_cal_bottle", s: "cal_pier", x: 6, y: 11, name: "Bottle of Unfinished Verse", text: "Smells of salt foam and hums a fifth above middle C.", story: "orig-calypso-3" },
    { id: "r_cal_key", s: "cal_lighthouse", x: 14, y: 11, name: "Keeper's Brass Singing Key", text: "Rattles softly toward whichever shore needs a lantern lit.", story: "orig-calypso-8" },
    { id: "r_cal_stormsheet", s: "cal_storm_archive", x: 6, y: 11, name: "Stilled Gale Vellum", text: "Quiets wind rattling past the lantern glass within two measures.", story: "orig-calypso-7" },
    { id: "r_cal_blueglass", s: "cal_blue_glass", x: 12, y: 5, name: "Tidal Blue-Glass Shard", text: "Clear as frozen surf; hums softly when dipped in seawater.", story: "orig-calypso-11" },
    { id: "r_cal_lanternribbon", s: "cal_second_sea", x: 17, y: 5, name: "Star-Sail Compass Ribbon", text: "Guided the lantern ship cleanly across the outer reef.", story: "orig-calypso-4" },
    { id: "r_cal_shutterlatch", s: "cal_quiet_island", x: 10, y: 11, name: "Whispered Shutter Latch", text: "First thing opened when the silent island remembered how to listen.", story: "orig-calypso-17" },
    { id: "r_cal_songfruit", s: "cal_orchard", x: 14, y: 4, name: "Chime-Pear Blossom", text: "Each petal holds a soft warm octave note.", story: "orig-calypso-19" },
    { id: "r_cal_shellbell", s: "cal_trench_bells", x: 6, y: 11, name: "Lost Reef Shell-Bell", text: "Brought back from deep beneath the first tide stairway.", story: "orig-calypso-22" },
    { id: "r_cal_brokenfork", s: "cal_underwater_house", x: 14, y: 11, name: "Fractured Brass Fork", text: "Split cleanly on C-sharp before Mara crossed the final door.", story: "orig-calypso-29" },
    { id: "r_cal_saltjournal", s: "cal_seam_split", x: 14, y: 12, name: "Salt-Pressed Keeper Log", text: "Explains how all three beacons keep the First Silence asleep.", story: "orig-calypso-37" },
    { id: "r_cal_mirrorpane", s: "cal_flood_mirror", x: 14, y: 11, name: "Silvered Flood Lens", text: "Shows who arrives at peace rather than who walks in fear.", story: "orig-calypso-36" },
    { id: "r_cal_sealring", s: "cal_door_beneath", x: 6, y: 8, name: "Brass Seal Ring of Calypso", text: "Clicked smoothly into the sunken lock as the choir went quiet.", story: "orig-calypso-38" },
  ],
};

export function createCalypso(st, ctx) {
  const cal = (st.calypso ||= { tuned: false, indexed: false, beacons: false, sealed: false });

  function interact(e) {
    if (e.id === "cal_tune" && !cal.tuned) {
      ctx.say(e, "Tune the Pier Post to Calypso's waking harbor chord?", [
        ["Strike Tuning Post (+50 mon)", () => {
          cal.tuned = true; ctx.reward(50); ctx.save(); ctx.ping("done");
          ctx.say(e, "A clear C-sharp rings along every piling and answers from the Lighthouse. (+50 mon)");
        }, 1],
      ]);
      return true;
    }
    if (e.id === "cal_archive" && !cal.indexed) {
      ctx.say(e, "Copy the storm-quieting cadence out of the wet Storm Archive folio?", [
        ["Copy Cadence (+50 mon)", () => {
          cal.indexed = true; ctx.reward(50); ctx.save(); ctx.ping("done");
          ctx.say(e, "The glass rafters stop trembling; Mara's chart inks itself cleanly across three islands. (+50 mon)");
        }, 1],
      ]);
      return true;
    }
    if (e.id === "cal_beacon" && !cal.beacons) {
      ctx.say(e, "Align the Triple Beacon Mirror so all three islands share one horizon lane?", [
        ["Light Three Shores (+65 mon)", () => {
          cal.beacons = true; ctx.reward(65); ctx.save(); ctx.ping("done");
          ctx.say(e, "Three golden shafts meet above the Second Sea in unison! (+65 mon)");
        }, 1],
      ]);
      return true;
    }
    if (e.id === "cal_seal" && !cal.sealed) {
      ctx.say(e, "Turn the salt-worn clapper beside Mara to lock the Door Beneath Calypso?", [
        ["Turn the Seal (+80 mon)", () => {
          cal.sealed = true; ctx.reward(80); ctx.save(); ctx.ping("done");
          ctx.say(e, "The heavy bronze latch settles home. Warm sunlit swell washes gently across the reef! (+80 mon)");
        }, 1],
      ]);
      return true;
    }
    return false;
  }

  return { interact, journal: () => cal };
}
