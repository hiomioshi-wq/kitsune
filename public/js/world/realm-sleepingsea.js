// The Sleeping Sea — 6 walkable scenes, 6 relics, 4 quests, 1 boss, and 1 weapon.
// Covers orig-the-sleeping-sea..2, orig-the-last-greenhouse..2, and orig-cinder-snow..2.
const npc = (id, name, x, y, story, lines, o = {}) => ({ id, cast: null, name, x, y, story, lines, ...o });
const SS2_LOOK = (c, a, h = "#142634") => ({ c, a, st: 4, sk: 2, h, e: "#123", f: "coat" });

function seaGlassArt(g, b) {
  const x = b.x * 32, y = b.y * 32, w = b.w * 32, h = b.h * 32, top = y + h * .34, dx = (b.x + Math.floor(b.w / 2) + .5) * 32;
  g.fillStyle = "rgba(0,0,0,.28)"; g.fillRect(x + 4, y + h - 4, w, 9);
  g.fillStyle = b.c || "#1d4258"; g.fillRect(x, top, w, h * .66);
  g.strokeStyle = "#0e1d28"; g.lineWidth = 3; g.strokeRect(x, top, w, h * .66);
  g.fillStyle = b.roof || "#13293a";
  g.beginPath(); g.moveTo(x - 6, top + 3); g.lineTo(x + w / 2, y - 6); g.lineTo(x + w + 6, top + 3); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#ffe8b0"; g.fillRect(dx - 11, y + h - 29, 22, 29); g.strokeRect(dx - 11, y + h - 29, 22, 29);
  g.fillStyle = "#92e8ff"; g.fillRect(x + 12, top + 12, 13, 14); g.fillRect(x + w - 25, top + 12, 13, 14);
  g.font = "800 11px system-ui"; g.textAlign = "center";
  const m = g.measureText(b.name).width + 12;
  g.fillStyle = "rgba(8,18,28,.92)"; g.fillRect(x + w / 2 - m / 2, top - 8, m, 18);
  g.fillStyle = b.ink || "#d8f5ff"; g.fillText(b.name, x + w / 2, top + 5);
}

export const SLEEPINGSEA = {
  title: "The Sleeping Sea & Cinder Snow",
  series: "sleeping-sea",
  start: ["ss2_breakwater", 19, 22],
  respawn: ["ss2_still_waves", 9, 8],
  building: seaGlassArt,
  deathWord: "Rocked asleep over calm glass tide",
  endStory: "orig-cinder-snow-2",
  doneGoal: "Wake the sunken lighthouse lens, tend the Quiet Greenhouse seeds, and bank the Ashfall Vault furnace.",
  deathBy: npc("ss2_death", "Lookout Mara-Sea", 0, 0, "orig-the-sleeping-sea", [], { look: SS2_LOOK("#1d4258", "#92e8ff") }),
  deathLine: (n, t) => `${t} Tide #${n + 1}. Hold onto warm ash lanterns when wind drops over sleeping water.`,
  intro: "A mirror-still sea pausing between waves, tethered beside a quiet planet's last greenhouse and warm volcanic winter furnaces.",
  ending: "Sunlight pours over the sleeping swells while green seedlings answer cinder warmth along the breakwater.",
  scenes: {
    ss2_breakwater: {
      name: "Sleeping Sea · Quiet Breakwater",
      w: 38, h: 26, base: "stone", bg: "#08141e", tint: "rgba(146,232,255,.08)",
      monster: "follower", hounds: [[11, 13], [27, 13], [14, 19], [24, 19]],
      houndLine: "A crystal swell rose motionless beneath the granite seawall.",
      r: [
        [2, 13, 34, 3, "path"],
        [7, 9, 2, 5, "path"], [18, 9, 3, 15, "path"], [28, 9, 2, 5, "path"],
        [9, 15, 2, 5, "path"], [27, 15, 2, 5, "path"],
      ],
      b: [
        { x: 4, y: 4, w: 7, h: 5, name: "When the Waves Stop", to: "ss2_still_waves", c: "#1d4862" },
        { x: 15, y: 4, w: 8, h: 5, name: "The Lighthouse Below", to: "ss2_below_light", c: "#224e58" },
        { x: 26, y: 4, w: 8, h: 5, name: "The Quiet Greenhouse", to: "ss2_quiet_greenhouse", c: "#2b523c" },
        { x: 7, y: 18, w: 7, h: 5, name: "The Cinder Furnace", to: "ss2_cinder_furnace", c: "#5a281e" },
        { x: 25, y: 18, w: 7, h: 5, name: "The Ashfall Vault", to: "ss2_ashfall_vault", c: "#3a2028" },
      ],
      props: [["lampost", 4, 12], ["lampost", 16, 12], ["lampost", 22, 12], ["lampost", 34, 12], ["bench", 19, 16]],
      npcs: [
        npc("ss2_keeper", "Sea-Watcher Orin", 19, 14, "orig-the-sleeping-sea", [
          "Every crest froze mid-curl at dawn—visit When the Waves Stop north for our Still-Tide Pike.",
        ], { look: SS2_LOOK("#1d4862", "#92e8ff") }),
      ],
      doors: [],
    },
    ss2_still_waves: {
      name: "Still Waves Observation Quay",
      room: 1, w: 18, h: 10, base: "marble", bg: "#0a1824",
      props: [["desk", 8, 2], ["lampost", 3, 2], ["lampost", 14, 2]],
      npcs: [
        npc("ss2_pilot", "Boatwright Nori-Still", 7, 5, "orig-the-sleeping-sea", [
          "Carry the Still-Tide Lighthouse Pike—striking it rings green buoys two fathoms beneath calm swell.",
        ], { giveWeapon: "ss2_lighthouse_pike", look: SS2_LOOK("#1d4862", "#d8f5ff") }),
      ],
      doors: [],
    },
    ss2_below_light: {
      name: "The Lighthouse Below · Lens Chamber",
      room: 1, w: 17, h: 10, base: "stone", bg: "#08141c",
      props: [["monument", 8, 2], ["bench", 4, 6], ["bench", 12, 6]],
      npcs: [
        npc("ss2_diver", "Diver Lin-Beacon", 8, 5, "orig-the-sleeping-sea-2", [
          "Someone moored the real Fresnel lens upside down under forty feet of dreaming brine.",
        ], { look: SS2_LOOK("#224e58", "#92e8ff") }),
      ],
      doors: [],
    },
    ss2_quiet_greenhouse: {
      name: "The Last Quiet Greenhouse",
      room: 1, w: 18, h: 10, base: "carpet", bg: "#0c1c12",
      props: [["table", 8, 3], ["cabinet", 3, 2], ["cabinet", 14, 2]],
      npcs: [
        npc("ss2_botanist", "Seed-Keeper Wren-Leaf", 6, 5, "orig-the-last-greenhouse", [
          "Ten packets of star-clover seeds saved dry above winter soot waiting for gentle spring drizzle.",
        ], { look: SS2_LOOK("#2b523c", "#d8ffe8") }),
        npc("ss2_bird_watcher", "Lookout Sol-Bird", 12, 5, "orig-the-last-greenhouse-2", [
          "Listen—a green bird just tapped thrice outside the northern transom pane!",
        ], { look: SS2_LOOK("#2b523c", "#ffe8b0") }),
      ],
      doors: [],
    },
    ss2_cinder_furnace: {
      name: "Cinder Snow · Winter Furnace",
      room: 1, w: 17, h: 10, base: "stone", bg: "#1c100c",
      props: [["lampost", 3, 2], ["lampost", 13, 2], ["table", 8, 3]],
      npcs: [
        npc("ss2_stoker", "Furnace-Tender Sol-Ash", 8, 5, "orig-cinder-snow", [
          "Soft cinder snow drifts warm as goose feathers wherever volcano grates exhale slow orange sparks.",
        ], { look: SS2_LOOK("#5a281e", "#ff9e5e") }),
      ],
      doors: [],
    },
    ss2_ashfall_vault: {
      name: "The Ashfall Map Vault · Submerged Hearth",
      room: 1, w: 19, h: 11, base: "marble", bg: "#140a10",
      props: [["lampost", 3, 2], ["lampost", 15, 2], ["monument", 9, 2], ["bench", 4, 7]],
      npcs: [
        npc("ss2_boss_npc", "The Still-Water Lighthouse Keeper", 9, 4, "orig-cinder-snow-2", [
          "A towering salt-crusted sentinel steering warm ashfall arcs cleanly over paused glass swells.",
        ], { art: "monument", verb: "Bank Fire", boss: "ss2_still_lighthouse" }),
        npc("ss2_end_orin", "Orin-Vault", 14, 6, "orig-cinder-snow-2", [
          "Waves breathe freely again along Quiet Breakwater while greenhouse panes blush warm spring rose.",
        ], { look: SS2_LOOK("#3a2028", "#ffcf70") }),
      ],
      doors: [],
    },
  },
  quest: [
    { id: "ss2_q1", title: "When the Tide Sleeps", who: "ss2_keeper", goal: "Meet Sea-Watcher Orin on Quiet Breakwater.", say: "Claim the Lighthouse Pike north and inspect The Lighthouse Below.", btn: "Walk jetty", story: "orig-the-sleeping-sea" },
    { id: "ss2_q2", title: "Seeds Beside Frost", who: "ss2_botanist", goal: "Visit The Quiet Greenhouse northeast.", say: "Listen for the bird outside the pane, then step south into The Cinder Furnace.", btn: "Pack seeds", story: "orig-the-last-greenhouse" },
    { id: "ss2_q3", title: "Map of Warm Ash", who: "ss2_stoker", goal: "Speak with Furnace-Tender Sol in The Cinder Furnace.", say: "Follow the ember draft east into The Ashfall Vault.", btn: "Carry lantern", story: "orig-cinder-snow" },
    { id: "ss2_q4", title: "Wake the Lighthouse", who: "ss2_boss_npc", goal: "Resolve The Still-Water Lighthouse Keeper in The Ashfall Vault.", say: "Bank the ember furnace evenly so sea and greenhouse warm together.", btn: "Kindle beacon", story: "orig-cinder-snow-2" },
  ],
  relics: [
    { id: "r_ss2_shell", s: "ss2_breakwater", x: 19, y: 12, name: "Paused-Wave Shell", text: "Holds a single silent drop of ocean sunrise.", story: "orig-the-sleeping-sea" },
    { id: "r_ss2_lens", s: "ss2_below_light", x: 12, y: 6, name: "Submerged Prism Fragment", text: "Bends blue sea-light into warm amber sparks.", story: "orig-the-sleeping-sea-2" },
    { id: "r_ss2_pod", s: "ss2_quiet_greenhouse", x: 12, y: 6, name: "Planet Seed Tin", text: "Warm against palm skin even in February snow.", story: "orig-the-last-greenhouse" },
    { id: "r_ss2_feather", s: "ss2_quiet_greenhouse", x: 6, y: 7, name: "Window-Sill Feather", text: "Dropped lightly outside quiet conservatory panes.", story: "orig-the-last-greenhouse-2" },
    { id: "r_ss2_ash", s: "ss2_cinder_furnace", x: 12, y: 6, name: "Cinder Snowflake Vial", text: "Glows orange without ever scorching paper.", story: "orig-cinder-snow" },
    { id: "r_ss2_map", s: "ss2_ashfall_vault", x: 13, y: 4, name: "Ashfall Chart Roll", text: "Traces warm undersea vents directly back to Hollow Pine.", story: "orig-cinder-snow-2" },
  ],
};
