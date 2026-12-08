// Calypso: The Siren Archive — 8 walkable scenes, 6 relics, 4 quests, 2 bosses, 2 weapons, and 3 interactive activities.
// Covers orig-calypso-siren-archive-1..15.
const npc = (id, name, x, y, story, lines, o = {}) => ({ id, cast: null, name, x, y, story, lines, ...o });
const SA_LOOK = (c, a, h = "#122638") => ({ c, a, st: 4, sk: 2, h, e: "#123", f: "coat" });

function archiveArt(g, b) {
  const x = b.x * 32, y = b.y * 32, w = b.w * 32, h = b.h * 32, top = y + h * .34, dx = (b.x + Math.floor(b.w / 2) + .5) * 32;
  g.fillStyle = "rgba(0,0,0,.28)"; g.fillRect(x + 4, y + h - 4, w, 9);
  g.fillStyle = b.c || "#183c58"; g.fillRect(x, top, w, h * .66);
  g.strokeStyle = "#0a1624"; g.lineWidth = 3; g.strokeRect(x, top, w, h * .66);
  g.fillStyle = b.roof || "#10243a";
  g.beginPath(); g.moveTo(x - 6, top + 3); g.lineTo(x + w / 2, y - 6); g.lineTo(x + w + 6, top + 3); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#5ce1e6"; g.fillRect(dx - 11, y + h - 29, 22, 29); g.strokeRect(dx - 11, y + h - 29, 22, 29);
  g.fillStyle = "#ffe8b0"; g.fillRect(x + 12, top + 12, 13, 14); g.fillRect(x + w - 25, top + 12, 13, 14);
  g.font = "800 11px system-ui"; g.textAlign = "center";
  const m = g.measureText(b.name).width + 12;
  g.fillStyle = "rgba(8,18,30,.92)"; g.fillRect(x + w / 2 - m / 2, top - 8, m, 18);
  g.fillStyle = b.ink || "#9fe8ff"; g.fillText(b.name, x + w / 2, top + 5);
}

export const SIRENARCHIVE = {
  title: "Calypso: The Siren Archive",
  series: "siren-archive",
  start: ["sa_atrium", 19, 22],
  respawn: ["sa_index_yes", 9, 8],
  building: archiveArt,
  deathWord: "Indexed in the Redaction Tide",
  endStory: "orig-calypso-siren-archive-15",
  doneGoal: "Unstrike the Redaction Tide, restore the Choir under her tongue, and reclaim the Guest List beyond the page.",
  deathBy: npc("sa_death", "Archivist Vera-Salt", 0, 0, "orig-calypso-siren-archive-1", [], { look: SA_LOOK("#183c58", "#5ce1e6") }),
  deathLine: (n, t) => `${t} Filing #${n + 1}. Never read footnotes aloud while standing inside ankle-deep tidewater.`,
  intro: "A drowned cathedral of sea-glass filing stacks where Calypso's footnotes eat margins and every guest gets one dangerous encore.",
  ending: "The Queen's Index snaps shut calmly; every borrowed silence returns safely to its speaker along the dry atrium floor.",
  scenes: {
    sa_atrium: {
      name: "Siren Archive · Sea-Glass Atrium",
      w: 38, h: 26, base: "marble", bg: "#061420", tint: "rgba(92,225,230,.08)",
      monster: "follower", hounds: [[11, 13], [27, 13], [14, 19], [24, 19]],
      houndLine: "A wet footnote ribbon coiled sharply around your boots.",
      r: [
        [2, 13, 34, 3, "path"],
        [7, 9, 2, 5, "path"], [18, 9, 3, 15, "path"], [28, 9, 2, 5, "path"],
        [6, 15, 2, 5, "path"], [13, 15, 2, 5, "path"], [25, 15, 2, 5, "path"], [32, 15, 2, 5, "path"],
      ],
      b: [
        { x: 4, y: 4, w: 7, h: 5, name: "The Index of Yes", to: "sa_index_yes", c: "#183c58" },
        { x: 15, y: 4, w: 8, h: 5, name: "The Redaction Tide", to: "sa_redaction_tide", c: "#264866" },
        { x: 26, y: 4, w: 8, h: 5, name: "Footnotes Gallery", to: "sa_footnotes_hall", c: "#34325c" },
        { x: 3, y: 18, w: 7, h: 5, name: "Undertow Guest List", to: "sa_guest_list", c: "#4a2440" },
        { x: 11, y: 18, w: 7, h: 5, name: "Choir Below Shelf Nine", to: "sa_choir_shelf", c: "#1c505a" },
        { x: 22, y: 18, w: 7, h: 5, name: "The Red Room Reader", to: "sa_red_room", c: "#5a1e2e" },
        { x: 30, y: 18, w: 7, h: 5, name: "Beyond the Page Vault", to: "sa_page_vault", c: "#122644" },
      ],
      props: [["lampost", 4, 12], ["lampost", 16, 12], ["lampost", 22, 12], ["lampost", 34, 12], ["bench", 19, 16]],
      npcs: [
        npc("sa_curator", "Index Clerk Sera-SA", 19, 14, "orig-calypso-siren-archive-1", [
          "Every 'yes' spoken near Calypso is filed below water—visit The Index of Yes north for our Archive Letter-Pike.",
        ], { look: SA_LOOK("#183c58", "#5ce1e6") }),
      ],
      doors: [],
    },
    sa_index_yes: {
      name: "Index of Yes · Brass Card Catalog",
      room: 1, w: 18, h: 10, base: "wood", bg: "#081824",
      props: [["desk", 8, 2], ["cabinet", 3, 2], ["lampost", 14, 2]],
      npcs: [
        npc("sa_indexer", "Keeper Mara-Index", 6, 5, "orig-calypso-siren-archive-1", [
          "Take our Siren Index Spear—cuts redaction ink cleanly off soaked index cards.",
        ], { giveWeapon: "sa_index_spear", look: SA_LOOK("#183c58", "#9fe8ff") }),
        npc("sa_index_act", "The Index of Yes Drawer", 12, 5, "orig-calypso-siren-archive-4", [
          "Lock Drawer Yes before the index eats its own author's signature.",
        ], { art: "cabinet", verb: "Stamp Drawer", look: SA_LOOK("#5ce1e6", "#fff") }),
      ],
      doors: [],
    },
    sa_redaction_tide: {
      name: "The Redaction Tide Chamber",
      room: 1, w: 17, h: 10, base: "stone", bg: "#0a1a28",
      props: [["table", 8, 3], ["lampost", 3, 2], ["lampost", 13, 2]],
      npcs: [
        npc("sa_tide_act", "Tide-Stained Blotter", 8, 5, "orig-calypso-siren-archive-2", [
          "Rinse black censor silt off three drowned witness slips.",
        ], { art: "monument", verb: "Rinse Ink", look: SA_LOOK("#264866", "#bfe8ff") }),
      ],
      doors: [],
    },
    sa_footnotes_hall: {
      name: "Queen in the Footnotes Gallery",
      room: 1, w: 17, h: 10, base: "carpet", bg: "#101228",
      props: [["cabinet", 3, 2], ["cabinet", 13, 2], ["bench", 8, 6]],
      npcs: [
        npc("sa_scholar", "Annotator Eli-SA", 8, 5, "orig-calypso-siren-archive-3", [
          "Never read footnote 74 aloud—she lives right inside the smaller type at the bottom of the margin.",
        ], { look: SA_LOOK("#34325c", "#d8c8ff") }),
      ],
      doors: [],
    },
    sa_guest_list: {
      name: "Undertow Guest List & Encore",
      room: 1, w: 18, h: 10, base: "marble", bg: "#180c16",
      props: [["desk", 8, 2], ["lampost", 3, 2], ["lampost", 14, 2]],
      npcs: [
        npc("sa_encore_act", "Encore Guestbook Stand", 6, 5, "orig-calypso-siren-archive-5", [
          "Cross your own name out cleanly before everybody gets an unwanted encore.",
        ], { art: "monument", verb: "Strike Name", look: SA_LOOK("#4a2440", "#ffd8e8") }),
        npc("sa_usher", "Usher Nadia-SA", 12, 5, "orig-calypso-siren-archive-6", [
          "Carry our Encore Tuning Fork—rings clear C-natural whenever crowd applause turns hypnotic.",
        ], { giveWeapon: "sa_encore_fork", look: SA_LOOK("#4a2440", "#ffe8b0") }),
      ],
      doors: [],
    },
    sa_choir_shelf: {
      name: "The Choir & Last Shelf Below",
      room: 1, w: 18, h: 10, base: "stone", bg: "#081c22",
      props: [["lampost", 3, 2], ["lampost", 14, 2], ["monument", 9, 2]],
      npcs: [
        npc("sa_choir_boss", "The Drowned Index Choir", 9, 4, "orig-calypso-siren-archive-10", [
          "A multi-voiced sea-glass catalog humming stolen names across Shelf Nine.",
        ], { art: "monument", verb: "Close Shelf", boss: "sa_drowned_index" }),
      ],
      doors: [],
    },
    sa_red_room: {
      name: "Reader in the Red Room",
      room: 1, w: 17, h: 10, base: "carpet", bg: "#1c0810",
      props: [["lampost", 3, 2], ["lampost", 13, 2], ["table", 8, 3]],
      npcs: [
        npc("sa_reader", "Host Lin-RedRoom", 8, 5, "orig-calypso-siren-archive-13", [
          "The author is a terrible host—keep your bookmark dry and walk straight toward the east vault.",
        ], { look: SA_LOOK("#5a1e2e", "#ff9fb8") }),
      ],
      doors: [],
    },
    sa_page_vault: {
      name: "Beyond the Page Vault",
      room: 1, w: 19, h: 11, base: "marble", bg: "#061022",
      props: [["lampost", 3, 2], ["lampost", 15, 2], ["monument", 9, 2], ["bench", 4, 7]],
      npcs: [
        npc("sa_boss_npc", "The Queen's Index Warden", 9, 4, "orig-calypso-siren-archive-12", [
          "A gilded archive sovereign binding every unspoken silence behind coral clasps.",
        ], { art: "monument", verb: "Unbind Index", boss: "sa_queen_index" }),
        npc("sa_end_sera", "Sera-Vault", 14, 6, "orig-calypso-siren-archive-15", [
          "All margins stand blank and bright; the Siren Archive closes quietly for the night.",
        ], { look: SA_LOOK("#122644", "#9fe8ff") }),
      ],
      doors: [],
    },
  },
  quest: [
    { id: "sa_q1", title: "The Index of Yes", who: "sa_curator", goal: "Speak with Index Clerk Sera in Sea-Glass Atrium.", say: "Visit Index of Yes north for the Index Spear and rinse the Redaction Tide chamber.", btn: "Check ledger", story: "orig-calypso-siren-archive-1" },
    { id: "sa_q2", title: "Strike the Guest List", who: "sa_usher", goal: "Strike your name at Undertow Guest List.", say: "Take the Encore Tuning Fork and confront The Drowned Index Choir in Shelf Nine.", btn: "Strike name", story: "orig-calypso-siren-archive-6" },
    { id: "sa_q3", title: "Silence Shelf Nine", who: "sa_choir_boss", goal: "Settle The Drowned Index Choir.", say: "Step through Reader in the Red Room toward Beyond the Page Vault.", btn: "Mute shelf", story: "orig-calypso-siren-archive-10" },
    { id: "sa_q4", title: "Guest Beyond the Page", who: "sa_boss_npc", goal: "Overcome The Queen's Index Warden in Beyond the Page Vault.", say: "Release every silent margin cleanly so the archive settles.", btn: "Close volume", story: "orig-calypso-siren-archive-15" },
  ],
  relics: [
    { id: "r_sa_card", s: "sa_atrium", x: 19, y: 12, name: "Waterproof Index Card", text: "Stamped YES IN TRIPLICATE.", story: "orig-calypso-siren-archive-1" },
    { id: "r_sa_blotter", s: "sa_redaction_tide", x: 12, y: 6, name: "Salt-Rinsed Blotter", text: "Lifts black censor bars cleanly back into legible blue ink.", story: "orig-calypso-siren-archive-2" },
    { id: "r_sa_note", s: "sa_footnotes_hall", x: 12, y: 6, name: "Tiny Margin Bookmark", text: "Keeps footnotes strictly at the bottom of the page.", story: "orig-calypso-siren-archive-3" },
    { id: "r_sa_stub", s: "sa_guest_list", x: 12, y: 6, name: "Unclaimed Encore Stub", text: "Torn cleanly in half before the curtain rose.", story: "orig-calypso-siren-archive-6" },
    { id: "r_sa_key", s: "sa_red_room", x: 12, y: 6, name: "Red Room Latchkey", text: "Warm brass smelling of salt cedar.", story: "orig-calypso-siren-archive-13" },
    { id: "r_sa_seal", s: "sa_page_vault", x: 13, y: 4, name: "Blank Page Seal", text: "Leaves the final page quietly yours.", story: "orig-calypso-siren-archive-15" },
  ],
};

export function createSirenArchive(st, ctx) {
  const sa = (st.sirenArchive ||= { stamped: false, rinsed: false, struck: false });

  function interact(e) {
    if (e.id === "sa_index_act" && !sa.stamped) {
      ctx.say(e, "Lock the brass Index of Yes drawer before it files its own author?", [
        ["Lock Drawer Yes (+60 mon)", () => {
          sa.stamped = true; ctx.reward(60); ctx.save(); ctx.ping("done");
          ctx.say(e, "Click! The catalog locks neatly without swallowing a single signature! (+60 mon)");
        }, 1],
      ]);
      return true;
    }
    if (e.id === "sa_tide_act" && !sa.rinsed) {
      ctx.say(e, "Wash black redaction ink off three drowned witness slips?", [
        ["Rinse Witness Slips (+60 mon)", () => {
          sa.rinsed = true; ctx.reward(60); ctx.save(); ctx.ping("done");
          ctx.say(e, "Three clear witness names surface through blue tidewater! (+60 mon)");
        }, 1],
      ]);
      return true;
    }
    if (e.id === "sa_encore_act" && !sa.struck) {
      ctx.say(e, "Cross your own name cleanly off the Undertow Guest List?", [
        ["Strike Encore Line (+65 mon)", () => {
          sa.struck = true; ctx.reward(65); ctx.save(); ctx.ping("done");
          ctx.say(e, "The guestbook closes politely with zero encores owed! (+65 mon)");
        }, 1],
      ]);
      return true;
    }
    return false;
  }

  return { interact, journal: () => sa };
}
