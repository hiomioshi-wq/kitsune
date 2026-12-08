// Last Paper Circus — 6 walkable scenes covering orig-the-last-paper-circus..2, orig-ghostlight-tailors..2, orig-cloudberry-night-school..2
const npc = (id, name, x, y, story, lines, o = {}) => ({ id, cast: null, name, x, y, story, lines, ...o });
const PC_LOOK = (c, a, h = "#4a1e2c") => ({ c, a, st: 4, sk: 2, h, e: "#123", f: "coat" });

function circusArt(g, b) {
  const x = b.x * 32, y = b.y * 32, w = b.w * 32, h = b.h * 32, top = y + h * .34, dx = (b.x + Math.floor(b.w / 2) + .5) * 32;
  g.fillStyle = "rgba(0,0,0,.28)"; g.fillRect(x + 4, y + h - 4, w, 9);
  g.fillStyle = b.c || "#8a2840"; g.fillRect(x, top, w, h * .66);
  g.strokeStyle = "#340c16"; g.lineWidth = 3; g.strokeRect(x, top, w, h * .66);
  g.fillStyle = b.roof || "#521424";
  g.beginPath(); g.moveTo(x - 6, top + 3); g.lineTo(x + w / 2, y - 6); g.lineTo(x + w + 6, top + 3); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#ffe8b0"; g.fillRect(dx - 11, y + h - 29, 22, 29); g.strokeRect(dx - 11, y + h - 29, 22, 29);
  g.fillStyle = "#ffdf8e"; g.fillRect(x + 12, top + 12, 13, 14); g.fillRect(x + w - 25, top + 12, 13, 14);
  g.font = "800 11px system-ui"; g.textAlign = "center";
  const m = g.measureText(b.name).width + 12;
  g.fillStyle = "rgba(32,10,16,.92)"; g.fillRect(x + w / 2 - m / 2, top - 8, m, 18);
  g.fillStyle = b.ink || "#ffecd8"; g.fillText(b.name, x + w / 2, top + 5);
}

export const PAPERCIRCUS = {
  title: "The Last Paper Circus",
  series: "the-last-paper-circus",
  start: ["pc_ring", 18, 22],
  respawn: ["pc_tailor_tent", 9, 8],
  building: circusArt,
  deathWord: "Creased flat by wind",
  endStory: "orig-the-last-paper-circus-2",
  doneGoal: "Unfold the Paper Lion smoothly in Pia's tent and return Ghostlight Tailors' coat to its owner.",
  deathBy: npc("pc_death", "Origami Gust", 0, 0, "orig-the-last-paper-circus", [], { look: PC_LOOK("#8a2840", "#ffdf8e") }),
  deathLine: (n, t) => `${t} Fold #${n + 1}. Hold the paper lion's crease gently so it keeps its brave heart.`,
  intro: "Origami big tops unfolding in snow, waving empty coat sleeves under platform lamps, and midnight night schools.",
  ending: "Pia pulls the tent flaps wide so the paper lion steps smoothly into open clover while Rumi finishes the missing lesson.",
  scenes: {
    pc_ring: {
      name: "Paper Circus · Folded Big-Top Ring",
      w: 36, h: 26, base: "paper", bg: "#1c0e14", tint: "rgba(255,223,142,.08)",
      monster: "follower", hounds: [[11, 13], [25, 13], [14, 19], [22, 19]],
      houndLine: "A folded card-stock trapeze hoop spun past the sawdust ring.",
      r: [[2, 13, 32, 3, "carpet"], [8, 9, 2, 6, "path"], [17, 9, 3, 15, "path"], [26, 9, 2, 6, "path"], [8, 15, 2, 5, "path"], [26, 15, 2, 5, "path"]],
      b: [
        { x: 5, y: 4, w: 8, h: 5, name: "Ghostlight Tailors Shop", to: "pc_tailor_tent", c: "#4a3864" },
        { x: 15, y: 4, w: 8, h: 5, name: "Waving Sleeve Loft", to: "pc_sleeve_loft", c: "#3a3858" },
        { x: 24, y: 4, w: 8, h: 5, name: "Cloudberry Night School", to: "pc_night_school", c: "#345668" },
        { x: 5, y: 18, w: 8, h: 5, name: "Snow-Chalk Desk Room", to: "pc_snow_desk", c: "#4e5c68" },
        { x: 23, y: 18, w: 9, h: 5, name: "The Unfolded Lion Tent", to: "pc_lion_tent", c: "#8a2840" },
      ],
      props: [["lampost", 4, 12], ["lampost", 15, 12], ["lampost", 22, 12], ["lampost", 32, 12], ["bench", 18, 16]],
      npcs: [
        npc("pc_pia", "Ring-Folder Pia", 17, 14, "orig-the-last-paper-circus", [
          "This whole circus unfolded out of a pocket flyer—start inside Paz's Ghostlight Tailors Shop first.",
        ], { look: PC_LOOK("#8a2840", "#ffdf8e") }),
      ],
      doors: [],
    },
    pc_tailor_tent: {
      name: "Ghostlight Tailors · Coat for the Unseen",
      room: 1, w: 18, h: 10, base: "wood", bg: "#141020",
      props: [["desk", 8, 2], ["cabinet", 3, 2], ["bench", 4, 7]],
      npcs: [
        npc("pc_paz", "Tailor Paz", 7, 5, "orig-ghostlight-tailors", [
          "A coat that casts a shadow even before dawn needs sharp brass shears—carry these Ghostlight Paper Shears!",
        ], { giveWeapon: "pc_paper_shears", look: PC_LOOK("#4a3864", "#d8b4ff") }),
      ],
      doors: [],
    },
    pc_sleeve_loft: {
      name: "Waving Sleeve Loft · Unseen Coat Lining",
      room: 1, w: 17, h: 10, base: "carpet", bg: "#161424",
      props: [["shelf", 3, 2], ["shelf", 13, 2], ["table", 8, 3]],
      npcs: [
        npc("pc_sleeve_guide", "Lining-Stitcher Sol", 8, 5, "orig-ghostlight-tailors-2", [
          "Look sewn inside the left cuff: our unseen passenger left his train platform transfer tucked in red thread.",
        ], { look: PC_LOOK("#3a3858", "#ffe8b0") }),
      ],
      doors: [],
    },
    pc_night_school: {
      name: "Cloudberry Night School · Class of Unfinished Things",
      room: 1, w: 17, h: 10, base: "office", bg: "#101a24",
      props: [["desk", 8, 2], ["board", 3, 2], ["bench", 13, 6]],
      npcs: [
        npc("pc_rumi", "Scholar Rumi", 8, 5, "orig-cloudberry-night-school", [
          "At Cloudberry Night School everybody opens their notebook cleanly back to whatever dream they left behind.",
        ], { look: PC_LOOK("#345668", "#dff4ff") }),
      ],
      doors: [],
    },
    pc_snow_desk: {
      name: "Snow-Chalk Desk Room · Missing Lesson",
      room: 1, w: 17, h: 10, base: "frost", bg: "#121a20",
      props: [["desk", 8, 3], ["bench", 4, 7], ["lampost", 13, 2]],
      npcs: [
        npc("pc_teacher", "Snow-Board Teacher", 8, 5, "orig-cloudberry-night-school-2", [
          "Brush the snow gently off that page—today's lost math lesson teaches the paper lion how to walk outside.",
        ], { look: PC_LOOK("#4e5c68", "#e8f4ff") }),
      ],
      doors: [],
    },
    pc_lion_tent: {
      name: "The Unfolded Lion Tent · Center Ring",
      room: 1, w: 19, h: 11, base: "paper", bg: "#1c0a10",
      props: [["lampost", 3, 2], ["lampost", 15, 2], ["monument", 9, 2], ["bench", 4, 7]],
      npcs: [
        npc("pc_boss_npc", "The Unfolded Paper Lion", 9, 4, "orig-the-last-paper-circus-2", [
          "Eight-foot mane cut from golden poster parchment refusing to fold flat back inside a suitcase.",
        ], { art: "monument", verb: "Unfold", boss: "pc_unfolded_lion" }),
        npc("pc_pia_end", "Pia at Open Curtain", 14, 6, "orig-the-last-paper-circus-2", [
          "Hold the tent flap high—the paper lion is choosing the clover hillside for himself tonight.",
        ], { look: PC_LOOK("#8a2840", "#ffdf8e") }),
      ],
      doors: [],
    },
  },
  quest: [
    { id: "pc_q1", title: "The Folded Ring", who: "pc_pia", goal: "Meet Pia inside the Folded Big-Top Ring.", say: "Step into Ghostlight Tailors Shop for Paz's Ghostlight Paper Shears.", btn: "Take flyer", story: "orig-the-last-paper-circus" },
    { id: "pc_q2", title: "The Sleeve That Waved", who: "pc_sleeve_guide", goal: "Inspect the coat lining in Waving Sleeve Loft.", say: "Walk next door into Cloudberry Night School to check Rumi's notebook.", btn: "Check lining", story: "orig-ghostlight-tailors-2" },
    { id: "pc_q3", title: "The Missing Lesson", who: "pc_rumi", goal: "Join Rumi at Cloudberry Night School.", say: "Find the Snow-Chalk lesson and bring courage south to The Unfolded Lion Tent.", btn: "Open desk", story: "orig-cloudberry-night-school" },
    { id: "pc_q4", title: "Lion That Wouldn't Fold", who: "pc_boss_npc", goal: "Face The Unfolded Paper Lion beside Pia.", say: "Stand tall beside the proud origami lion until the open tent lets him walk free.", btn: "Lift tent flap", story: "orig-the-last-paper-circus-2" },
  ],
  relics: [
    { id: "r_pc_flyer", s: "pc_ring", x: 18, y: 12, name: "Folded Circus Flyer", text: "Smells of popcorn caramel and crisp white parchment.", story: "orig-the-last-paper-circus" },
    { id: "r_pc_chalk", s: "pc_tailor_tent", x: 12, y: 6, name: "Paz's Tailor Chalk", text: "Draws clean cuffs that hold straight even in gales.", story: "orig-ghostlight-tailors" },
    { id: "r_pc_trainticket", s: "pc_sleeve_loft", x: 12, y: 6, name: "Sleeve-Cuff Train Transfer", text: "Stamped LAST TRAIN PAST PLATFORM ZERO.", story: "orig-ghostlight-tailors-2" },
    { id: "r_pc_cloudberry", s: "pc_night_school", x: 12, y: 6, name: "Pressed Cloudberry Bookmark", text: "Marks the exact page where you left off.", story: "orig-cloudberry-night-school" },
    { id: "r_pc_snowslate", s: "pc_snow_desk", x: 12, y: 6, name: "Frost-Dusted Lesson Card", text: "Written cleanly in midnight blue ink.", story: "orig-cloudberry-night-school-2" },
    { id: "r_pc_manecrown", s: "pc_lion_tent", x: 13, y: 4, name: "Gilded Paper Lion Mane", text: "Folded with thirty crisp celebratory pleats.", story: "orig-the-last-paper-circus-2" },
  ],
};
