// Sunken Signal — 6 walkable scenes covering orig-sunken-signal..3, orig-the-under-river-radio, orig-electric-eel-orchestra..2
const npc = (id, name, x, y, story, lines, o = {}) => ({ id, cast: null, name, x, y, story, lines, ...o });
const SG_LOOK = (c, a, h = "#142c3c") => ({ c, a, st: 4, sk: 2, h, e: "#123", f: "coat" });

function signalArt(g, b) {
  const x = b.x * 32, y = b.y * 32, w = b.w * 32, h = b.h * 32, top = y + h * .34, dx = (b.x + Math.floor(b.w / 2) + .5) * 32;
  g.fillStyle = "rgba(0,0,0,.28)"; g.fillRect(x + 4, y + h - 4, w, 9);
  g.fillStyle = b.c || "#1d445c"; g.fillRect(x, top, w, h * .66);
  g.strokeStyle = "#0a1c28"; g.lineWidth = 3; g.strokeRect(x, top, w, h * .66);
  g.fillStyle = b.roof || "#102838";
  g.beginPath(); g.moveTo(x - 6, top + 3); g.lineTo(x + w / 2, y - 6); g.lineTo(x + w + 6, top + 3); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#ffe8b0"; g.fillRect(dx - 11, y + h - 29, 22, 29); g.strokeRect(dx - 11, y + h - 29, 22, 29);
  g.fillStyle = "#5ee6ff"; g.fillRect(x + 12, top + 12, 13, 14); g.fillRect(x + w - 25, top + 12, 13, 14);
  g.font = "800 11px system-ui"; g.textAlign = "center";
  const m = g.measureText(b.name).width + 12;
  g.fillStyle = "rgba(8,20,30,.92)"; g.fillRect(x + w / 2 - m / 2, top - 8, m, 18);
  g.fillStyle = b.ink || "#c8f8ff"; g.fillText(b.name, x + w / 2, top + 5);
}

export const SUNKENSIGNAL = {
  title: "Sunken Signal",
  series: "sunken-signal",
  start: ["sg_pier", 18, 22],
  respawn: ["sg_seawall", 9, 8],
  building: signalArt,
  deathWord: "Dropped below harbor frequency",
  endStory: "orig-sunken-signal-3",
  doneGoal: "Count all seven echoes cleanly in the Sea Wall Tower alongside Tess and the Electric Eel Orchestra.",
  deathBy: npc("sg_death", "Static Undercable", 0, 0, "orig-sunken-signal-2", [], { look: SG_LOOK("#1d445c", "#5ee6ff") }),
  deathLine: (n, t) => `${t} Transmission #${n + 1}. Ground your brass sonar baton whenever the eels hit high C.`,
  intro: "Submarine shortwave broadcasts, silt-floor jazz pianos, and electric eels tuning harbor cables at dawn.",
  ending: "Seven clear sea-wall echoes ring out in harmony as Bo's river request and the eel orchestra play the pier home.",
  scenes: {
    sg_pier: {
      name: "Sunken Signal · Hydrophone Pier",
      w: 36, h: 26, base: "stone", bg: "#08141e", tint: "rgba(94,230,255,.09)",
      monster: "follower", hounds: [[11, 13], [25, 13], [14, 19], [22, 19]],
      houndLine: "A frayed copper hydrophone cable snapped sparks across the pier planks.",
      r: [[2, 13, 32, 3, "road"], [8, 9, 2, 6, "path"], [17, 9, 3, 15, "path"], [26, 9, 2, 6, "path"], [8, 15, 2, 5, "path"], [26, 15, 2, 5, "path"]],
      b: [
        { x: 5, y: 4, w: 8, h: 5, name: "Sea Wall Speaker Room", to: "sg_seawall", c: "#1d445c" },
        { x: 15, y: 4, w: 8, h: 5, name: "Under-River Radio Booth", to: "sg_silt_booth", c: "#265258" },
        { x: 24, y: 4, w: 8, h: 5, name: "Electric Eel Orchestra Pit", to: "sg_eel_pit", c: "#2e3c68" },
        { x: 5, y: 18, w: 8, h: 5, name: "Lone Buoy Solo Cove", to: "sg_buoy_solo", c: "#204c52" },
        { x: 23, y: 18, w: 9, h: 5, name: "Seven-Echo Sea Tower", to: "sg_echo_tower", c: "#142c44" },
      ],
      props: [["lampost", 4, 12], ["lampost", 15, 12], ["lampost", 22, 12], ["canoe", 32, 12], ["bench", 18, 16]],
      npcs: [
        npc("sg_tess", "Sound-Tech Tess", 17, 14, "orig-sunken-signal", [
          "Tape deck four caught a harbor warning radiating up right through the wet pier pilings!",
        ], { look: SG_LOOK("#1d445c", "#5ee6ff") }),
      ],
      doors: [],
    },
    sg_seawall: {
      name: "Sea Wall Speaker Room · Brass Horn",
      room: 1, w: 18, h: 10, base: "pool", bg: "#0a1824",
      props: [["desk", 8, 2], ["cabinet", 3, 2], ["bench", 4, 7]],
      npcs: [
        npc("sg_speaker_tech", "Seawall Engineer Ken", 7, 5, "orig-sunken-signal-2", [
          "Take the Sonar Hydrophone Baton before checking the silt booth and the eel concert cables.",
        ], { giveWeapon: "sg_sonar_baton", look: SG_LOOK("#1d445c", "#ffd878") }),
      ],
      doors: [],
    },
    sg_silt_booth: {
      name: "Under-River Radio · Midnight Silt Console",
      room: 1, w: 17, h: 10, base: "sand", bg: "#0c1c1e",
      props: [["screen", 8, 2], ["cabinet", 3, 2], ["bench", 13, 6]],
      npcs: [
        npc("sg_bo_radio", "DJ Bo (Under-River)", 8, 5, "orig-the-under-river-radio", [
          "Hold still—the river current itself just phoned in with an anniversary song request on 88.1!",
        ], { look: SG_LOOK("#265258", "#7dffb2") }),
      ],
      doors: [],
    },
    sg_eel_pit: {
      name: "Submerged Score · Electric Eel Orchestra",
      room: 1, w: 17, h: 10, base: "pool", bg: "#0a1228",
      props: [["lampost", 3, 2], ["lampost", 13, 2], ["bench", 8, 7]],
      npcs: [
        npc("sg_diver_eels", "Orchestra Diver Hana-E", 8, 5, "orig-electric-eel-orchestra", [
          "Four hundred electric eels coiled around the harbor telegraph line playing a wet Vivaldi score!",
        ], { look: SG_LOOK("#2e3c68", "#ffe8b0") }),
      ],
      doors: [],
    },
    sg_buoy_solo: {
      name: "Lone Buoy Solo Cove · Baton Channel",
      room: 1, w: 17, h: 10, base: "pool", bg: "#081c20",
      props: [["canoe", 3, 2], ["lampost", 13, 2], ["bench", 8, 7]],
      npcs: [
        npc("sg_buoy_watcher", "Buoy Scout Leo", 8, 5, "orig-electric-eel-orchestra-2", [
          "Follow that pulsing harbor buoy light southeast straight back to the Seven-Echo Tower.",
        ], { look: SG_LOOK("#204c52", "#9fe8ff") }),
      ],
      doors: [],
    },
    sg_echo_tower: {
      name: "Seven-Echo Sea Tower · Hydrophone Vault",
      room: 1, w: 19, h: 11, base: "stone", bg: "#06101c",
      props: [["lampost", 3, 2], ["lampost", 15, 2], ["monument", 9, 2], ["bench", 4, 7]],
      npcs: [
        npc("sg_boss_npc", "Chorus of Seven Echoes", 9, 4, "orig-sunken-signal-3", [
          "Seven overlapping submerged sonar pulses rebounding off every concrete pier piling at once.",
        ], { art: "monument", verb: "Balance", boss: "sg_seven_echoes" }),
        npc("sg_tess_end", "Tess at Clean Carrier", 14, 6, "orig-sunken-signal-3", [
          "All seven echoes ring clean without feedback—Bo and the eel orchestra play smoothly to midnight.",
        ], { look: SG_LOOK("#142c44", "#5ee6ff") }),
      ],
      doors: [],
    },
  },
  quest: [
    { id: "sg_q1", title: "Radio Beneath the Pier", who: "sg_tess", goal: "Meet Tess on Hydrophone Pier.", say: "Step into Sea Wall Speaker Room for Ken's Sonar Hydrophone Baton.", btn: "Cue hydrophone", story: "orig-sunken-signal" },
    { id: "sg_q2", title: "Broadcast from Silt", who: "sg_bo_radio", goal: "Visit DJ Bo in Under-River Radio.", say: "Next hear the Electric Eel Orchestra rehearse inside their pit.", btn: "Patch current", story: "orig-the-under-river-radio" },
    { id: "sg_q3", title: "The Buoy's Solo", who: "sg_buoy_watcher", goal: "Follow the Lone Buoy pulse.", say: "Trace all seven harmonics east to the Seven-Echo Sea Tower.", btn: "Count pulse", story: "orig-electric-eel-orchestra-2" },
    { id: "sg_q4", title: "Sea Wall Frequency", who: "sg_boss_npc", goal: "Balance the Chorus of Seven Echoes.", say: "Mute harbor static and let the river score carry clearly to shore.", btn: "Lock frequency", story: "orig-sunken-signal-3" },
  ],
  relics: [
    { id: "r_sg_tape", s: "sg_pier", x: 18, y: 12, name: "Tess's Reef Cassette", text: "Recorded at low water right beside Piling Four.", story: "orig-sunken-signal" },
    { id: "r_sg_speaker", s: "sg_seawall", x: 12, y: 6, name: "Brine-Sealed Diaphragm", text: "Vibrates gently even six fathoms deep.", story: "orig-sunken-signal-2" },
    { id: "r_sg_tube", s: "sg_silt_booth", x: 12, y: 6, name: "Riverbed Vacuum Tube", text: "Glows warm sea-green on midnight shifts.", story: "orig-the-under-river-radio" },
    { id: "r_sg_score", s: "sg_eel_pit", x: 12, y: 6, name: "Waterproof Vivaldi Folio", text: "Conducted nightly by silver river eels.", story: "orig-electric-eel-orchestra" },
    { id: "r_sg_buoybulb", s: "sg_buoy_solo", x: 12, y: 6, name: "Solo Tempo Bulb", text: "Blinks cleanly in three-quarter harbor time.", story: "orig-electric-eel-orchestra-2" },
    { id: "r_sg_echocrystal", s: "sg_echo_tower", x: 13, y: 4, name: "Seven-Harmonic Tuning Fork", text: "Calms sub-sea echoes into one warm chord.", story: "orig-sunken-signal-3" },
  ],
};
