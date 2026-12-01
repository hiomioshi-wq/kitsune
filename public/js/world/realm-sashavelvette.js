// Blackwood · Sasha & Velvette — The Missing Hour, Quiet Floor & Winter Garden Book Realm
const npc = (id, name, x, y, story, lines, o = {}) => ({ id, cast: null, name, x, y, story, lines, ...o });
const SV_LOOK = (c, a, h = "#1f121a") => ({ c, a, st: 4, sk: 2, h, e: "#232", f: "coat" });

function manorArt(g, b) {
  const x = b.x * 32, y = b.y * 32, w = b.w * 32, h = b.h * 32, top = y + h * .34, dx = (b.x + Math.floor(b.w / 2) + .5) * 32;
  g.fillStyle = "rgba(0,0,0,.3)"; g.fillRect(x + 4, y + h - 4, w, 9);
  g.fillStyle = b.c || "#4a1c2e"; g.fillRect(x, top, w, h * .66);
  g.strokeStyle = "#14080e"; g.lineWidth = 3; g.strokeRect(x, top, w, h * .66);
  g.fillStyle = b.roof || "#1f0b14";
  g.beginPath(); g.moveTo(x - 6, top + 3); g.lineTo(x + w / 2, y - 6); g.lineTo(x + w + 6, top + 3); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#52281c"; g.fillRect(dx - 11, y + h - 29, 22, 29); g.strokeRect(dx - 11, y + h - 29, 22, 29);
  g.fillStyle = "#ffd0e2"; g.fillRect(x + 12, top + 12, 13, 14); g.fillRect(x + w - 25, top + 12, 13, 14);
  g.font = "800 11px system-ui"; g.textAlign = "center";
  const m = g.measureText(b.name).width + 12;
  g.fillStyle = "rgba(22,8,16,.92)"; g.fillRect(x + w / 2 - m / 2, top - 8, m, 18);
  g.fillStyle = b.ink || "#ffd8e8"; g.fillText(b.name, x + w / 2, top + 5);
}

export const SASHAVELVETTE = {
  title: "Blackwood · Sasha & Velvette",
  series: "blackwood-sasha-velvette",
  start: ["sv_foyer", 18, 22],
  respawn: ["sv_quietfloor", 9, 8],
  building: manorArt,
  deathWord: "Detained under House Rules",
  endStory: "orig-blackwood-sasha-velvette-8",
  doneGoal: "The Missing Hour strikes clear, the unfinished portrait stays dry, and Sasha & Velvette rewrite House Rules.",
  deathBy: npc("sv_death", "Sasha (Stage Door)", 0, 0, "", [], { look: SV_LOOK("#5c2038", "#ffd8e8") }),
  deathLine: (n, t) => `${t} Reset #${n + 1}. Keep your unsent invitation inside your coat lining—Velvette only respects punctual guests.`,
  intro: "An unlisted velvet annex off Blackwood's north stairwell where missing hours, borrowed shadows, and unfinished canvases sit quietly past curfew.",
  ending: "You cross out the final Clause of the House Rules beside Sasha & Velvette. The missing hour chimes gently across the winter garden.",
  scenes: {
    sv_foyer: {
      name: "Velvet Annex Courtyard · Missing Hour",
      w: 36,
      h: 26,
      base: "stone",
      bg: "#120810",
      tint: "rgba(255,140,185,.08)",
      monster: "follower",
      hounds: [[11, 13], [25, 13], [14, 19], [22, 19]],
      houndLine: "A Borrowed Shadow Usher checks your pocket watch and sends you back to the vestibule.",
      r: [
        [2, 13, 32, 3, "road"],
        [8, 9, 2, 6, "path"],
        [17, 9, 3, 15, "path"],
        [26, 9, 2, 6, "path"],
        [8, 15, 2, 5, "path"],
        [26, 15, 2, 5, "path"],
      ],
      b: [
        { x: 5, y: 4, w: 8, h: 5, name: "The Quiet Floor", to: "sv_quietfloor", c: "#4e2236", roof: "#200c16" },
        { x: 15, y: 4, w: 8, h: 5, name: "Last Encore Parlor", to: "sv_encorehall", c: "#5e2a40", roof: "#26101a" },
        { x: 24, y: 4, w: 8, h: 5, name: "Borrowed Shadow Hall", to: "sv_shadowgallery", c: "#342a48", roof: "#161020" },
        { x: 5, y: 18, w: 8, h: 5, name: "Glass Winter Garden", to: "sv_wintergarden", c: "#2b4a3e", roof: "#12201b" },
        { x: 23, y: 18, w: 9, h: 5, name: "Unfinished Portrait Studio", to: "sv_portraitroom", c: "#542230", roof: "#240c14" },
      ],
      props: [["lampost", 4, 12], ["lampost", 15, 12], ["lampost", 22, 12], ["lampost", 32, 12], ["bench", 18, 16]],
      npcs: [
        npc("sv_sasha_hub", "Sasha (By the Door)", 17, 14, "orig-blackwood-sasha-velvette", [
          "Velvette locked the Unfinished Portrait Studio past midnight. Slip into the Quiet Floor first so Clerk Mirek can hand over her spare épée.",
        ], { look: SV_LOOK("#5c2038", "#ffd8e8") }),
      ],
      doors: [],
    },
    sv_quietfloor: {
      name: "The Quiet Floor · Curfew Desk",
      room: 1,
      w: 18,
      h: 10,
      base: "carpet",
      bg: "#160a12",
      props: [["desk", 8, 2], ["cabinet", 3, 2], ["cabinet", 14, 2], ["sofa", 4, 7]],
      npcs: [
        npc("sv_clerk_mirek", "Archivist Mirek-Velvet", 7, 4, "orig-blackwood-sasha-velvette-2", [
          "Take Velvette's gilt portrait rapier—she dropped it while rearranging the Missing Hour chairs.",
        ], { giveWeapon: "velvette_portrait_rapier", look: SV_LOOK("#482838", "#ffd8e8") }),
      ],
      doors: [],
    },
    sv_encorehall: {
      name: "Last Encore Parlor · Piano Bench",
      room: 1,
      w: 17,
      h: 10,
      base: "wood",
      bg: "#1c0d16",
      props: [["bench", 8, 3], ["lampost", 3, 2], ["lampost", 13, 2], ["sofa", 12, 6]],
      npcs: [
        npc("sv_velvette_parlor", "Velvette (At the Bench)", 8, 5, "orig-blackwood-sasha-velvette-3", [
          "One extra chord left unplayed keeps the Missing Hour propped open until we decide whether we even want Tuesday back.",
        ], { look: SV_LOOK("#6e243e", "#ffdfea") }),
      ],
      doors: [],
    },
    sv_shadowgallery: {
      name: "Borrowed Shadow Hall · Frame Row",
      room: 1,
      w: 17,
      h: 10,
      base: "stone",
      bg: "#130f1e",
      props: [["statue", 4, 2], ["statue", 12, 2], ["mirror", 8, 3], ["bench", 4, 7]],
      npcs: [
        npc("sv_curator_ines", "Framer Ines", 8, 5, "orig-blackwood-sasha-velvette-4", [
          "Whoever hangs their coat here borrows a shadow two sizes taller while walking through Blackwood.",
        ], { look: SV_LOOK("#3e2c52", "#e8d8ff") }),
      ],
      doors: [],
    },
    sv_wintergarden: {
      name: "Glass Winter Garden · Frost Vines",
      room: 1,
      w: 17,
      h: 10,
      base: "glass",
      bg: "#0e1a15",
      props: [["plant", 3, 2], ["plant", 13, 2], ["bench", 4, 6], ["bench", 12, 6]],
      npcs: [
        npc("sv_sasha_garden", "Sasha (Garden Glass)", 8, 4, "orig-blackwood-sasha-velvette-6", [
          "Camellias bloom reddest under frosted panes right before Velvette signs off the last canvas.",
        ], { look: SV_LOOK("#2f5848", "#d8ffe8") }),
      ],
      doors: [],
    },
    sv_portraitroom: {
      name: "Unfinished Portrait Studio · House Rules",
      room: 1,
      w: 19,
      h: 11,
      base: "wood",
      bg: "#180a10",
      tint: "rgba(255,140,185,.1)",
      props: [["desk", 9, 2], ["lampost", 3, 2], ["lampost", 15, 2], ["sofa", 4, 7]],
      npcs: [
        npc("sv_boss_npc", "The House-Rules Warden", 9, 4, "orig-blackwood-sasha-velvette-7", [
          "A towering oil-and-frame automaton guarding the unwritten half of Sasha & Velvette's portrait.",
        ], { art: "desk", verb: "Face", boss: "sashavelvette_warden_boss" }),
        npc("sv_velvette_studio", "Velvette (Atelier)", 14, 6, "orig-blackwood-sasha-velvette-8", [
          "Set the gilt brush down gently once the Warden steps out of the frame.",
        ], { look: SV_LOOK("#6e243e", "#ffdfea") }),
      ],
      doors: [],
    },
  },
  quest: [
    { id: "sv_q1", title: "The Missing Hour", who: "sv_sasha_hub", goal: "Meet Sasha in the Velvet Annex Courtyard.", say: "Step into the Quiet Floor first so Archivist Mirek-Velvet can return Velvette's portrait rapier.", btn: "Check pocket watch", story: "orig-blackwood-sasha-velvette" },
    { id: "sv_q2", title: "The Last Encore", who: "sv_velvette_parlor", goal: "Hear Velvette's final chord in the Last Encore Parlor.", say: "Cross to the Glass Winter Garden where Sasha is holding the camellia key.", btn: "Hear encore", story: "orig-blackwood-sasha-velvette-3" },
    { id: "sv_q3", title: "Unsent Invitation", who: "sv_sasha_garden", goal: "Meet Sasha in the Glass Winter Garden.", say: "Enter the Unfinished Portrait Studio south-east and face the House-Rules Warden.", btn: "Take camellia key", story: "orig-blackwood-sasha-velvette-5" },
    { id: "sv_q4", title: "House Rules Rewritten", who: "sv_boss_npc", goal: "Defeat the House-Rules Warden in Unfinished Portrait Studio.", say: "Strike through Clause Nine and close the Missing Hour with Sasha & Velvette.", btn: "Close ledger", story: "orig-blackwood-sasha-velvette-8" },
  ],
  relics: [
    { id: "r_sv_watch", s: "sv_foyer", x: 18, y: 12, name: "Twelve-Fifteen Pocket Watch", text: "Hands pause politely whenever Sasha enters a quiet hallway.", story: "orig-blackwood-sasha-velvette" },
    { id: "r_sv_pass", s: "sv_quietfloor", x: 12, y: 6, name: "Quiet-Floor Velvet Card", text: "Stamped EXEMPT FROM TUESDAY BELLS.", story: "orig-blackwood-sasha-velvette-2" },
    { id: "r_sv_sheetmusic", s: "sv_encorehall", x: 12, y: 6, name: "Four-Hand Encore Sheet", text: "Annotated with crimson margin notes in two distinct scripts.", story: "orig-blackwood-sasha-velvette-3" },
    { id: "r_sv_shadowpin", s: "sv_shadowgallery", x: 12, y: 6, name: "Borrowed Shadow Clasp", text: "Cold silver bar that anchors stray coat shadows to tile.", story: "orig-blackwood-sasha-velvette-4" },
    { id: "r_sv_camellia", s: "sv_wintergarden", x: 12, y: 6, name: "Pressed Winter-Garden Bloom", text: "Kept fresh between pages of an unsent cream invitation.", story: "orig-blackwood-sasha-velvette-6" },
    { id: "r_sv_palette", s: "sv_portraitroom", x: 13, y: 4, name: "Gilt Portrait Palette", text: "Still wet with rose-gold pigment along the seventh brush groove.", story: "orig-blackwood-sasha-velvette-8" },
  ],
};
