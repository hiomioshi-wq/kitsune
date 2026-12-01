// Moonlit Market — Midnight Bazaar of Borrowed Seconds & Lost Things
const npc = (id, name, x, y, story, lines, o = {}) => ({ id, cast: null, name, x, y, story, lines, ...o });
const BAZAAR_LOOK = (c, a, h = "#1d1824") => ({ c, a, st: 5, sk: 2, h, e: "#314", f: "robe" });

function stallBuilding(g, b) {
  const x = b.x * 32, y = b.y * 32, w = b.w * 32, h = b.h * 32, top = y + h * .34, dx = (b.x + Math.floor(b.w / 2) + .5) * 32;
  g.fillStyle = "rgba(0,0,0,.3)"; g.fillRect(x + 4, y + h - 4, w, 9);
  g.fillStyle = b.c || "#3c264a"; g.fillRect(x, top, w, h * .66);
  g.strokeStyle = "#160d20"; g.lineWidth = 3; g.strokeRect(x, top, w, h * .66);
  g.fillStyle = b.roof || "#6e387a";
  g.fillRect(x - 6, top - 12, w + 12, 16); g.strokeRect(x - 6, top - 12, w + 12, 16);
  g.fillStyle = "#ffe082"; g.fillRect(dx - 11, y + h - 29, 22, 29); g.strokeRect(dx - 11, y + h - 29, 22, 29);
  g.font = "800 11px system-ui"; g.textAlign = "center";
  const m = g.measureText(b.name).width + 12;
  g.fillStyle = "rgba(18,10,26,.92)"; g.fillRect(x + w / 2 - m / 2, top - 8, m, 18);
  g.fillStyle = b.ink || "#f8e8c8"; g.fillText(b.name, x + w / 2, top + 5);
}

export const MOONLITMARKET = {
  title: "Moonlit Market",
  series: "moonlit-market",
  start: ["mm_plaza", 18, 22],
  respawn: ["mm_lost_stall", 9, 8],
  building: stallBuilding,
  deathWord: "Seconds haggled",
  endStory: "orig-moonlit-market-7",
  doneGoal: "Every paper lantern dims politely toward morning. Walk the closed aisles freely.",
  deathBy: npc("mm_death", "Stallmaster Yael", 0, 0, "", [], { look: BAZAAR_LOOK("#522866", "#ffe39a") }),
  deathLine: (n, t) => `${t} Credit balance #${n + 1}. Keep your pocket warm with silver foil—we settle accounts after moonset.`,
  intro: "Silk awnings unfold between stars that only shine at three a.m. Merchants weigh borrowed shadows and lost Tuesdays on twin pan scales.",
  ending: "You pay the Seller of Seconds one quiet heartbeat in exact change. The midnight bazaar folds its stalls into calm dawn dew.",
  scenes: {
    mm_plaza: {
      name: "Moonlit Plaza · Night Bazaar",
      w: 36,
      h: 26,
      base: "carpet",
      bg: "#120c1a",
      tint: "rgba(215,155,255,.08)",
      monster: "follower",
      hounds: [[11, 13], [25, 13], [14, 19], [22, 19]],
      houndLine: "A Counterfeit Lantern Moth flutters off an awning and demands store credit.",
      r: [
        [2, 13, 32, 3, "road"],
        [8, 9, 2, 6, "path"],
        [17, 9, 3, 15, "path"],
        [26, 9, 2, 6, "path"],
        [8, 15, 2, 5, "path"],
        [26, 15, 2, 5, "path"],
      ],
      b: [
        { x: 5, y: 4, w: 8, h: 5, name: "Stall for Lost Things", to: "mm_lost_stall", c: "#4e2a5c", roof: "#7c3f8f" },
        { x: 15, y: 4, w: 8, h: 5, name: "Borrowed Shadow Tent", to: "mm_shadow_tent", c: "#2f2a4a", roof: "#4a4378" },
        { x: 24, y: 4, w: 8, h: 5, name: "Map Seller's Alcove", to: "mm_map_alcove", c: "#4e3e28", roof: "#7a633d" },
        { x: 5, y: 18, w: 8, h: 5, name: "Lantern Auction Ring", to: "mm_auction_ring", c: "#5e2a3c", roof: "#8f3f59" },
        { x: 23, y: 18, w: 9, h: 5, name: "Seller of Seconds Vault", to: "mm_seconds_vault", c: "#3a2248", roof: "#61367a" },
      ],
      props: [["lampost", 4, 12], ["lampost", 15, 12], ["lampost", 22, 12], ["lampost", 32, 12], ["bench", 18, 16], ["rack", 14, 12]],
      npcs: [
        npc("mm_yael", "Stallmaster Yael", 17, 14, "orig-moonlit-market", [
          "Browse the lost umbrella bins, trade a spare shadow, then settle accounts inside the Seller of Seconds Vault.",
        ], { look: BAZAAR_LOOK("#522866", "#ffe39a") }),
      ],
      doors: [],
    },
    mm_lost_stall: {
      name: "Stall for Lost Things · Bin Nine",
      room: 1,
      w: 18,
      h: 10,
      base: "wood",
      bg: "#16101d",
      props: [["shelf", 3, 2], ["shelf", 6, 2], ["shelf", 11, 2], ["table", 9, 5], ["rack", 14, 6]],
      npcs: [
        npc("mm_lost_clerk", "Peddler Nima", 7, 4, "orig-moonlit-market", [
          "Left mittens, house keys dropped in clover, and a silver scale-knife balanced to weigh promises.",
        ], { giveWeapon: "moonlit_scale_blade", look: BAZAAR_LOOK("#5c366e", "#f8e2ff") }),
      ],
      doors: [],
    },
    mm_shadow_tent: {
      name: "Borrowed Shadow Tent",
      room: 1,
      w: 17,
      h: 10,
      base: "void",
      bg: "#0e0c16",
      props: [["lampost", 3, 2], ["lampost", 13, 2], ["table", 8, 5], ["bench", 5, 7]],
      npcs: [
        npc("mm_shadow_tailor", "Shadow-Tailor Vesh", 9, 4, "orig-moonlit-market-2", [
          "Try not to step on a stranger's silhouette on the carpet—it takes three mornings to return.",
        ], { look: BAZAAR_LOOK("#2f2a52", "#d8d4ff") }),
      ],
      doors: [],
    },
    mm_map_alcove: {
      name: "Map Seller's Alcove",
      room: 1,
      w: 17,
      h: 10,
      base: "gold",
      bg: "#17130e",
      props: [["desk", 4, 2], ["desk", 12, 2], ["book", 8, 2], ["lampost", 3, 7], ["lampost", 13, 7]],
      npcs: [
        npc("mm_map_seller", "Cartographer Sima", 8, 4, "orig-moonlit-market-3", [
          "Half my charts draw alleys that only open when you forget what errand brought you out.",
        ], { look: BAZAAR_LOOK("#5e4826", "#ffefc4") }),
      ],
      doors: [],
    },
    mm_auction_ring: {
      name: "Lantern Auction Ring",
      room: 1,
      w: 17,
      h: 10,
      base: "carpet",
      bg: "#180d14",
      props: [["kilnring", 8, 2], ["seat", 4, 5], ["seat", 12, 5], ["lampost", 2, 7], ["lampost", 14, 7]],
      npcs: [
        npc("mm_auctioneer", "Crier Halim", 8, 4, "orig-moonlit-market-4", [
          "Sold once to the fox carrying two borrowed dawns and an unpaid crescent!",
        ], { look: BAZAAR_LOOK("#6b263e", "#ffe0b2") }),
      ],
      doors: [],
    },
    mm_seconds_vault: {
      name: "Seller of Seconds Vault · Balance Hall",
      room: 1,
      w: 19,
      h: 11,
      base: "gold",
      bg: "#140b1a",
      tint: "rgba(255,215,120,.09)",
      props: [["monument", 3, 2], ["monument", 15, 2], ["desk", 9, 2], ["bench", 4, 7], ["bench", 14, 7]],
      npcs: [
        npc("mm_broker_boss_npc", "The Midnight Ledger-Broker", 9, 4, "orig-moonlit-market-7", [
          "Brass weights clicking faster than pulsebeats while unspent minutes swirl underfoot.",
        ], { art: "assignor", verb: "Face", boss: "moonlit_broker_boss" }),
        npc("mm_dawn_keeper", "Teller Anis", 14, 6, "orig-moonlit-market-5", [
          "Once his pans level out, keep the spare dawn in your cuff.",
        ], { look: BAZAAR_LOOK("#3e285a", "#f5e4ff") }),
      ],
      doors: [],
    },
  },
  quest: [
    { id: "mm_q1", title: "Market Credit", who: "mm_yael", goal: "Greet Stallmaster Yael in Moonlit Plaza.", say: "Step into the Stall for Lost Things first—Peddler Nima sets aside unclaimed scale-blades for late-night walkers.", btn: "Browse Stall Nine", story: "orig-moonlit-market" },
    { id: "mm_q2", title: "Twin Scale Blade", who: "mm_lost_clerk", goal: "Claim the balanced blade from Peddler Nima.", say: "Check the Borrowed Shadow Tent and the Map Seller's Alcove so you don't pay twice on the way out.", btn: "Balance the edge", story: "orig-moonlit-market-2" },
    { id: "mm_q3", title: "Map of Forgotten Streets", who: "mm_map_seller", goal: "Consult Cartographer Sima in the Map Seller's Alcove.", say: "Take this moon-ink sketch over to the Seller of Seconds Vault in the southeast corner.", btn: "Fold the chart", story: "orig-moonlit-market-3" },
    { id: "mm_q4", title: "Exact Change at Moonset", who: "mm_broker_boss_npc", goal: "Settle accounts with the Midnight Ledger-Broker.", say: "Strike the swinging beam clean until dawn reads zero balance.", btn: "Settle account", story: "orig-moonlit-market-7" },
  ],
  relics: [
    { id: "r_mm_brass_weight", s: "mm_plaza", x: 18, y: 12, name: "Half-Second Counterweight", text: "Warm brass cylinder stamped 00:00:00.5.", story: "orig-moonlit-market" },
    { id: "r_mm_mitten_pair", s: "mm_lost_stall", x: 12, y: 6, name: "Reunited Grey Mittens", text: "Held together by a single silver safety pin.", story: "orig-moonlit-market" },
    { id: "r_mm_shadow_spool", s: "mm_shadow_tent", x: 12, y: 6, name: "Bobbins of Evening Silk", text: "Stitches trailing darkness neatly back onto heels.", story: "orig-moonlit-market-2" },
    { id: "r_mm_moon_atlas", s: "mm_map_alcove", x: 9, y: 6, name: "Foldout Bazaar Pocket Map", text: "Draws only aisles that exist between two and four a.m.", story: "orig-moonlit-market-3" },
    { id: "r_mm_gavel_chip", s: "mm_auction_ring", x: 8, y: 6, name: "Lucite Bid Token", text: "Glows pale violet during closing-stall auctions.", story: "orig-moonlit-market-4" },
    { id: "r_mm_dawn_coin", s: "mm_seconds_vault", x: 13, y: 4, name: "Borrowed Dawn Florin", text: "Always spends warm even in winter pockets.", story: "orig-moonlit-market-7" },
  ],
};
