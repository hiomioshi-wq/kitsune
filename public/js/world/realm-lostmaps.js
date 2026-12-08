// Library of Lost Maps — 6 walkable scenes covering orig-library-of-lost-maps..4
const npc = (id, name, x, y, story, lines, o = {}) => ({ id, cast: null, name, x, y, story, lines, ...o });
const LM_LOOK = (c, a, h = "#3a2c1c") => ({ c, a, st: 4, sk: 2, h, e: "#123", f: "smart" });

function mapArt(g, b) {
  const x = b.x * 32, y = b.y * 32, w = b.w * 32, h = b.h * 32, top = y + h * .34, dx = (b.x + Math.floor(b.w / 2) + .5) * 32;
  g.fillStyle = "rgba(0,0,0,.28)"; g.fillRect(x + 4, y + h - 4, w, 9);
  g.fillStyle = b.c || "#5a4228"; g.fillRect(x, top, w, h * .66);
  g.strokeStyle = "#24180c"; g.lineWidth = 3; g.strokeRect(x, top, w, h * .66);
  g.fillStyle = b.roof || "#2e2014";
  g.beginPath(); g.moveTo(x - 6, top + 3); g.lineTo(x + w / 2, y - 6); g.lineTo(x + w + 6, top + 3); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#ffe8b0"; g.fillRect(dx - 11, y + h - 29, 22, 29); g.strokeRect(dx - 11, y + h - 29, 22, 29);
  g.fillStyle = "#ffd878"; g.fillRect(x + 12, top + 12, 13, 14); g.fillRect(x + w - 25, top + 12, 13, 14);
  g.font = "800 11px system-ui"; g.textAlign = "center";
  const m = g.measureText(b.name).width + 12;
  g.fillStyle = "rgba(24,18,10,.92)"; g.fillRect(x + w / 2 - m / 2, top - 8, m, 18);
  g.fillStyle = b.ink || "#ffefc4"; g.fillText(b.name, x + w / 2, top + 5);
}

export const LOSTMAPS = {
  title: "Library of Lost Maps",
  series: "lost-maps",
  start: ["lm_foyer", 18, 22],
  respawn: ["lm_foldedcoast", 9, 8],
  building: mapArt,
  deathWord: "Folded between two map creases",
  endStory: "orig-library-of-lost-maps-4",
  doneGoal: "Meet the Mapmaker inside the vellum window after settling the Escaped Inland Sea.",
  deathBy: npc("lm_death", "Restless Compass Ink", 0, 0, "orig-library-of-lost-maps-2", [], { look: LM_LOOK("#4a3820", "#ffd878") }),
  deathLine: (n, t) => `${t} Folio #${n + 1}. Never step across fresh coastline ink before blotting the legend.`,
  intro: "Paper-creased coastlines, leaky inland ink seas, and an attic window opening onto a painted horizon.",
  ending: "Eli closes the folded folio gently while the Mapmaker leaves one sunlit window unlatched for next autumn.",
  scenes: {
    lm_foyer: {
      name: "Library of Lost Maps · Reading Rotunda",
      w: 36, h: 26, base: "paper", bg: "#1c1610", tint: "rgba(255,216,120,.08)",
      monster: "follower", hounds: [[11, 13], [25, 13], [14, 19], [22, 19]],
      houndLine: "A brass-edged paper boat skidded across the parquet tiles.",
      r: [[2, 13, 32, 3, "wood"], [8, 9, 2, 6, "path"], [17, 9, 3, 15, "path"], [26, 9, 2, 6, "path"], [8, 15, 2, 5, "path"], [26, 15, 2, 5, "path"]],
      b: [
        { x: 5, y: 4, w: 8, h: 5, name: "Folded Coast Wing", to: "lm_foldedcoast", c: "#34566c" },
        { x: 15, y: 4, w: 8, h: 5, name: "Inland Sea Gallery", to: "lm_inlandsea", c: "#284c5c" },
        { x: 24, y: 4, w: 8, h: 5, name: "The Unfolding Room", to: "lm_unfolding", c: "#5a4228" },
        { x: 5, y: 18, w: 8, h: 5, name: "Mapmaker's Window", to: "lm_window", c: "#4a3858" },
        { x: 23, y: 18, w: 9, h: 5, name: "Cartographer's Atelier", to: "lm_atelier", c: "#2f4a3c" },
      ],
      props: [["lampost", 4, 12], ["lampost", 15, 12], ["lampost", 22, 12], ["shelf", 32, 12], ["bench", 18, 16]],
      npcs: [
        npc("lm_eli", "Eli the Map Archivist", 17, 14, "orig-library-of-lost-maps", [
          "The blue-ink sea on Folio Twelve slipped off the paper again—start with the Folded Coast Wing.",
        ], { look: LM_LOOK("#5a4228", "#ffe8b0") }),
      ],
      doors: [],
    },
    lm_foldedcoast: {
      name: "Folded Coast Wing · Origami Pier",
      room: 1, w: 18, h: 10, base: "wood", bg: "#141820",
      props: [["canoe", 3, 2], ["desk", 8, 2], ["shelf", 14, 2]],
      npcs: [
        npc("lm_skipper", "Paper-Boat Skipper", 7, 5, "orig-library-of-lost-maps", [
          "Crease clean corners twice and take this Folding Survey Compass before the sea spills over Shelf 4.",
        ], { giveWeapon: "lm_folding_compass", look: LM_LOOK("#34566c", "#9fe8ff") }),
      ],
      doors: [],
    },
    lm_inlandsea: {
      name: "Inland Sea Gallery · Cobalt Blotter",
      room: 1, w: 17, h: 10, base: "pool", bg: "#0e1a28",
      props: [["shelf", 3, 2], ["shelf", 13, 2], ["bench", 8, 7]],
      npcs: [
        npc("lm_inkwarden", "Blue-Ink Keeper", 8, 5, "orig-library-of-lost-maps-2", [
          "If the missing cobalt sea runs down the steps, fold the legend margin into a weir!",
        ], { look: LM_LOOK("#284c5c", "#bfe8ff") }),
      ],
      doors: [],
    },
    lm_unfolding: {
      name: "Unfolding Room · Unfinished Journeys",
      room: 1, w: 17, h: 10, base: "paper", bg: "#1c1814",
      props: [["table", 8, 3], ["cabinet", 3, 2], ["cabinet", 13, 2]],
      npcs: [
        npc("lm_folder", "Margin Crease-Guide", 8, 5, "orig-library-of-lost-maps-3", [
          "Every dotted trail in this room belonged to a traveler who changed their mind half a hill from home.",
        ], { look: LM_LOOK("#5a4228", "#ffe8b0") }),
      ],
      doors: [],
    },
    lm_window: {
      name: "Mapmaker's Window · East Horizon Pane",
      room: 1, w: 17, h: 10, base: "wood", bg: "#161224",
      props: [["desk", 8, 3], ["lampost", 3, 2], ["bench", 5, 7]],
      npcs: [
        npc("lm_window_frame", "Painted Window Watcher", 8, 5, "orig-library-of-lost-maps-4", [
          "Reach through the sunlit margin frame—the Mapmaker works from inside the painted hills to the east.",
        ], { look: LM_LOOK("#4a3858", "#ffdfc8") }),
      ],
      doors: [],
    },
    lm_atelier: {
      name: "Cartographer's Atelier · Inner Horizon",
      room: 1, w: 19, h: 11, base: "paper", bg: "#121a16",
      props: [["lampost", 3, 2], ["lampost", 15, 2], ["monument", 9, 2], ["table", 14, 7]],
      npcs: [
        npc("lm_boss_npc", "The Escaped Inland Sea", 9, 4, "orig-library-of-lost-maps-2", [
          "A towering tide of spilled mapmakers' ultramarine ink cresting across drafted mountain ranges.",
        ], { art: "monument", verb: "Blot", boss: "lm_escaped_sea" }),
        npc("lm_mapmaker", "The Interior Mapmaker", 14, 6, "orig-library-of-lost-maps-4", [
          "Thank you for keeping my blue ink on the paper—every unfinished journey stays warm under glass.",
        ], { look: LM_LOOK("#2f4a3c", "#ffd878") }),
      ],
      doors: [],
    },
  },
  quest: [
    { id: "lm_q1", title: "The Folded Coast", who: "lm_eli", goal: "Meet Eli inside the Reading Rotunda.", say: "Step into the Folded Coast Wing and collect the Folding Survey Compass.", btn: "Take folio index", story: "orig-library-of-lost-maps" },
    { id: "lm_q2", title: "Track the Missing Blue", who: "lm_inkwarden", goal: "Visit the Inland Sea Gallery.", say: "Check the Unfolding Room next to trace where the travelers went.", btn: "Blot the sea", story: "orig-library-of-lost-maps-2" },
    { id: "lm_q3", title: "Unfinished Journeys", who: "lm_folder", goal: "Inspect the folded trails inside the Unfolding Room.", say: "Follow the dotted ink east toward the Cartographer's Atelier.", btn: "Open crease", story: "orig-library-of-lost-maps-3" },
    { id: "lm_q4", title: "The Mapmaker's Window", who: "lm_boss_npc", goal: "Contain the Escaped Inland Sea inside the Atelier.", say: "Settle the spilled ultramarine wave beside the Interior Mapmaker.", btn: "Steady the ink", story: "orig-library-of-lost-maps-4" },
  ],
  relics: [
    { id: "r_lm_boat", s: "lm_foyer", x: 18, y: 12, name: "Folded Coastline Schooner", text: "Floats across inked margins without softening the paper.", story: "orig-library-of-lost-maps" },
    { id: "r_lm_compass", s: "lm_foldedcoast", x: 12, y: 6, name: "Origami Protractor", text: "Draws crisp thirty-degree tacks across paper gulfs.", story: "orig-library-of-lost-maps" },
    { id: "r_lm_inkbottle", s: "lm_inlandsea", x: 12, y: 6, name: "Stoppered Inland Cobalt", text: "Sloshes politely only when someone shakes the shelf.", story: "orig-library-of-lost-maps-2" },
    { id: "r_lm_trailcard", s: "lm_unfolding", x: 12, y: 6, name: "Dotted-Line Bookmark", text: "Marks half a morning's walk left untouched for later.", story: "orig-library-of-lost-maps-3" },
    { id: "r_lm_sillpen", s: "lm_window", x: 12, y: 6, name: "Window-Frame Nib", text: "Writes sunlit ridges straight onto blank endpapers.", story: "orig-library-of-lost-maps-4" },
    { id: "r_lm_sealsheet", s: "lm_atelier", x: 13, y: 4, name: "Mapmaker's Window Latch", text: "Keeps warm parchment light pouring gently over the studio.", story: "orig-library-of-lost-maps-4" },
  ],
};
