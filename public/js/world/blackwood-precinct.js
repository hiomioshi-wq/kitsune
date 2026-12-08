// Blackwood University Northwest Administrative Quarter: Vow & Dead-Letter Precinct.
// 14 walkable scenes + 10 relics + 2 bosses + 2 weapons + 3 interactive activities
// covering the-vow-auditor (Ep 1-4) and dead-letter-lease (Ep 1-3).
export const PRECINCT_PLAZA = "bw_precinct_plaza";

const npc = (id, cast, name, x, y, story, lines, o = {}) => ({ id, cast, name, x, y, story, lines, ...o });

export const PRECINCT_RELICS = [
  { id: "bw_pr_latefee_coin", s: "bw_precinct_plaza", x: 18, y: 12, name: "Closing-Hour Brass Late Token", text: "Issued whenever a witness stays past 5:00 p.m. on a certified marriage parchment.", story: "the-vow-auditor" },
  { id: "bw_pr_witness_pen", s: "bw_vow_lobby", x: 14, y: 7, name: "Audited Witness Fountain Pen", text: "Writes both sides of every promise at the exact same speed.", story: "the-vow-auditor-ep02" },
  { id: "bw_pr_clause_ribbon", s: "bw_vow_voluntary_court", x: 13, y: 6, name: "Two-Sided Marriage Ribbon", text: "Signed by Inez on the left margin and Cel down the right.", story: "the-vow-auditor-ep02" },
  { id: "bw_pr_six_oranges", s: "bw_vow_hospital_ward", x: 14, y: 7, name: "Cel's Six Hospital Oranges", text: "Brought to Ward 12 while twelve uninvited visitors queued for billing.", story: "the-vow-auditor-ep03" },
  { id: "bw_pr_june_stamp", s: "bw_vow_june_vault", x: 14, y: 6, name: "Postdated Date-Stamp (Next June)", text: "Clicks crisply onto bedside agreements dated eight months into next summer.", story: "the-vow-auditor-ep04" },
  { id: "bw_pr_future_key", s: "bw_lease_agency", x: 15, y: 7, name: "Viewing Flat Key #9M", text: "Unlocks a flat your ex already painted nine months before you signed the viewing card.", story: "dead-letter-lease" },
  { id: "bw_pr_nine_month_bill", s: "bw_lease_flat_future", x: 13, y: 6, name: "Future Electricity Receipt", text: "Billed for last Tuesday's winter heater and next autumn's rainstorm.", story: "dead-letter-lease" },
  { id: "bw_pr_winter_twentypound", s: "bw_lease_winter_locksmith", x: 14, y: 7, name: "Sold-Winter Sovereign Coin (£20)", text: "Paid downstairs to bottle up an entire January beneath oak floorboards.", story: "dead-letter-lease-ep02" },
  { id: "bw_pr_framed_frost", s: "bw_lease_framer_shop", x: 13, y: 6, name: "Picture-Framer's Frost Glass", text: "Preserves a quiet Tuesday morning behind museum-grade anti-glare panes.", story: "dead-letter-lease-ep02" },
  { id: "bw_pr_stolen_years_deed", s: "bw_lease_stolen_years", x: 14, y: 7, name: "Voided Tenant Years Addendum", text: "Restores seven reclaimed Aprils straight back into the former tenants' coats.", story: "dead-letter-lease-ep03" },
];

export function addPrecinct(world) {
  world.campus.doors.push({ x: 12, y: 0, to: PRECINCT_PLAZA, tx: 22, ty: 24, label: "Northwest to Vow & Lease Precinct" });
  if (world.bw_hp_culdesac) {
    world.bw_hp_culdesac.doors.push({ x: 0, y: 13, to: PRECINCT_PLAZA, tx: 42, ty: 13, label: "West into Vow & Lease Precinct" });
  }

  world[PRECINCT_PLAZA] = {
    name: "Blackwood Precinct · Vow & Dead-Letter Square",
    w: 44,
    h: 26,
    base: "stone",
    bg: "#16141e",
    tint: "rgba(215,175,110,.09)",
    gargoyles: true,
    monster: "mini",
    hounds: [[11, 13], [32, 13], [22, 19]],
    houndLine: "A Precinct process-server hound tried to notarize your shoelaces.",
    r: [
      [21, 0, 2, 26, "path"],
      [0, 12, 44, 2, "path"],
      [7, 8, 1, 4, "path"],
      [21, 8, 1, 4, "path"],
      [35, 8, 1, 4, "path"],
      [8, 14, 1, 5, "path"],
      [21, 14, 1, 5, "path"],
      [35, 14, 1, 5, "path"],
      [18, 9, 8, 6, "marble"],
    ],
    b: [
      { x: 4, y: 4, w: 7, h: 4, name: "Vow Auditor Lobby", to: "bw_vow_lobby", c: "#4a2434" },
      { x: 18, y: 4, w: 7, h: 4, name: "Hospital Billing Ward", to: "bw_vow_hospital_ward", c: "#344854" },
      { x: 32, y: 4, w: 7, h: 4, name: "Dead Letter Agency", to: "bw_lease_agency", c: "#4e3c28" },
      { x: 4, y: 17, w: 7, h: 5, name: "Winter Locksmith", to: "bw_lease_winter_locksmith", c: "#2e4658" },
      { x: 18, y: 17, w: 7, h: 5, name: "Stolen Open House", to: "bw_lease_open_house", c: "#542a3a" },
      { x: 32, y: 17, w: 7, h: 5, name: "Curb & Rooftop Alley", to: "bw_lease_curb_alley", c: "#2e323e" },
    ],
    props: [
      ["lampost", 18, 9], ["lampost", 25, 9], ["lampost", 18, 15], ["lampost", 25, 15],
      ["bench", 20, 10], ["bench", 24, 14], ["monument", 22, 12],
    ],
    npcs: [
      npc("bw_pr_inez", null, "Inez (Checking Closing Time)", 20, 12, "the-vow-auditor", [
        "Every courthouse clerk in this square locks the brass shutters at five sharp—with one witness still on the tab.",
        "Explore the Vow Auditor Wing west or the Dead Letter Lease blocks east.",
      ], { look: { c: "#4a2434", a: "#ffe8b0", st: 4, sk: 2, h: "#2a1820", e: "#211", f: "coat" } }),
      npc("bw_pr_june", null, "June (Holding Viewing Slip)", 24, 12, "dead-letter-lease", [
        "My ex is already making coffee in the flat we haven't even toured yet.",
      ], { look: { c: "#2e4658", a: "#bfe8ff", st: 3, sk: 1, h: "#3a2818", e: "#123", f: "smart" } }),
    ],
    doors: [
      { x: 22, y: 25, to: "campus", tx: 12, ty: 2, label: "South back to Blackwood Main Quad" },
      ...(world.bw_hp_culdesac ? [{ x: 43, y: 13, to: "bw_hp_culdesac", tx: 2, ty: 13, label: "East into Hell's Peak Estates" }] : []),
    ],
  };

  // --- VOW AUDITOR WING (5 SCENES) ---
  world.bw_vow_lobby = {
    name: "Vow Auditor · Witness Intake Lobby",
    room: 1,
    w: 18,
    h: 11,
    base: "marble",
    bg: "#18121a",
    props: [["desk", 4, 3], ["desk", 13, 3], ["bench", 5, 8], ["bench", 12, 8]],
    npcs: [
      npc("bw_pr_cel_lobby", null, "Cel (Reading Both Margins)", 9, 5, "the-vow-auditor-ep02", [
        "Notice how our certificate lists both witness dues AND voluntary addendum clauses in microscopic ink?",
      ], { look: { c: "#344854", a: "#ffe8b0", st: 5, sk: 2, h: "#20242c", e: "#123", f: "smart" } }),
    ],
    doors: [
      { x: 9, y: 10, to: PRECINCT_PLAZA, tx: 7, ty: 9, label: "Back to Precinct Square" },
      { x: 17, y: 5, to: "bw_vow_witness_desk", tx: 1, ty: 5, label: "East to the Witness Fee Desk" },
      { x: 0, y: 5, to: "bw_vow_voluntary_court", tx: 15, ty: 5, label: "West into Voluntary Clause Court" },
    ],
  };

  world.bw_vow_witness_desk = {
    name: "Vow Auditor · Witness Fee Window",
    room: 1,
    w: 17,
    h: 10,
    base: "office",
    bg: "#141018",
    props: [["desk", 8, 3], ["cabinet", 3, 2], ["cabinet", 13, 2]],
    npcs: [
      npc("bw_pr_auditor_gavel_npc", "Pendleton", "Notary Pendleton (Witness Desk)", 8, 5, "the-vow-auditor", [
        "Five minutes to five! Take this Notary Gavel into Voluntary Clause Court if you're arguing a double-sided promise.",
      ], { giveWeapon: "bw_auditor_gavel" }),
    ],
    doors: [{ x: 0, y: 5, to: "bw_vow_lobby", tx: 16, ty: 5, label: "West to Vow Intake Lobby" }],
  };

  world.bw_vow_voluntary_court = {
    name: "Voluntary Clause · Side-by-Side Chamber",
    room: 1,
    w: 17,
    h: 10,
    base: "wood",
    bg: "#161018",
    props: [["table", 8, 4], ["shelf", 3, 1], ["shelf", 13, 1]],
    npcs: [
      npc("bw_pr_inez_court", null, "Inez (Holding Both Contracts)", 6, 5, "the-vow-auditor-ep02", [
        "If we read the marriage promise from both margins at once, their collection notice voids itself.",
      ], { verb: "Read Both Sides of Clause", look: { c: "#4a2434", a: "#ffe8b0", st: 4, sk: 2, h: "#2a1820", e: "#211", f: "coat" } }),
    ],
    doors: [{ x: 16, y: 5, to: "bw_vow_lobby", tx: 2, ty: 5, label: "East back to Vow Lobby" }],
  };

  world.bw_vow_hospital_ward = {
    name: "Billing Ward 12 · Next of Kin (Ep. 3)",
    room: 1,
    w: 18,
    h: 11,
    base: "lino",
    bg: "#101820",
    props: [["bed", 4, 3], ["bed", 13, 3], ["desk", 9, 4], ["bench", 4, 8]],
    npcs: [
      npc("bw_pr_cel_ward", null, "Cel (Bringing Six Oranges)", 9, 5, "the-vow-auditor-ep03", [
        "Twelve uninvited ghosts billed themselves to Inez's bedside chart. Help peel six oranges while we check Next June's signature.",
      ], { look: { c: "#344854", a: "#ffe8b0", st: 5, sk: 2, h: "#20242c", e: "#123", f: "smart" } }),
    ],
    doors: [
      { x: 9, y: 10, to: PRECINCT_PLAZA, tx: 21, ty: 9, label: "South to Precinct Square" },
      { x: 9, y: 0, to: "bw_vow_june_vault", tx: 8, ty: 8, label: "North into the Later-Signature Vault (Ep. 4)" },
    ],
  };

  world.bw_vow_june_vault = {
    name: "Bedside Signature Vault · Next June (Ep. 4)",
    room: 1,
    w: 17,
    h: 10,
    base: "stone",
    bg: "#120c18",
    props: [["cabinet", 3, 2], ["cabinet", 13, 2], ["monument", 8, 3]],
    npcs: [
      npc("bw_pr_vow_boss_npc", null, "The Later-Signature Collector", 8, 5, "the-vow-auditor-ep04", [], { art: "armor", verb: "Challenge Date-Stamp", boss: "bw_vow_collector" }),
    ],
    doors: [{ x: 8, y: 9, to: "bw_vow_hospital_ward", tx: 9, ty: 2, label: "South back to Billing Ward 12" }],
  };

  // --- DEAD LETTER LEASE WING (8 SCENES) ---
  world.bw_lease_agency = {
    name: "Dead Letter Lease Agency · Desk 9M",
    room: 1,
    w: 18,
    h: 11,
    base: "office",
    bg: "#161210",
    props: [["desk", 8, 3], ["cabinet", 3, 2], ["cabinet", 14, 2], ["bench", 4, 8]],
    npcs: [
      npc("bw_pr_june_agency", null, "June (Sorting Dead Keys)", 6, 5, "dead-letter-lease", [
        "The estate agent booked a flat viewing for Thursday, except the kitchen toaster inside already belongs to next August.",
      ], { look: { c: "#2e4658", a: "#bfe8ff", st: 3, sk: 1, h: "#3a2818", e: "#123", f: "smart" } }),
      npc("bw_pr_locksmith_key_npc", "Sasha", "Sasha (Spare Keyring)", 12, 5, "dead-letter-lease-ep02", [
        "Take this Winter Masterkey before touring Flat 9M north.",
      ], { giveWeapon: "bw_winter_masterkey" }),
    ],
    doors: [
      { x: 9, y: 10, to: PRECINCT_PLAZA, tx: 35, ty: 9, label: "South to Precinct Square" },
      { x: 9, y: 0, to: "bw_lease_flat_future", tx: 8, ty: 8, label: "North into Flat 9M (Nine Months Ahead)" },
    ],
  };

  world.bw_lease_flat_future = {
    name: "Flat 9M · Nine Months Ahead",
    room: 1,
    w: 17,
    h: 10,
    base: "carpet",
    bg: "#141016",
    props: [["sofa", 4, 3], ["table", 9, 4], ["fridge", 14, 2], ["lampost", 3, 7]],
    npcs: [
      npc("bw_pr_ex_tenant", null, "Future Subletter", 9, 5, "dead-letter-lease", [
        "Did you bring next September's spare lightbulb? The hallway mirror refuses to load until Tuesday.",
      ], { look: { c: "#4e3c28", a: "#ffd8a8", st: 4, sk: 2, h: "#2a2018", e: "#222", f: "casual" } }),
    ],
    doors: [{ x: 8, y: 9, to: "bw_lease_agency", tx: 9, ty: 2, label: "South to Lease Agency" }],
  };

  world.bw_lease_winter_locksmith = {
    name: "Locksmith's Sold-Winter Workshop (Ep. 2)",
    room: 1,
    w: 18,
    h: 11,
    base: "wood",
    bg: "#0c141c",
    props: [["bench", 4, 3], ["rack", 13, 2], ["cabinet", 4, 8], ["table", 9, 5]],
    npcs: [
      npc("bw_pr_winter_locksmith", null, "Master Locksmith Bram-L", 7, 5, "dead-letter-lease-ep02", [
        "Downstairs neighbor sold a whole twenty-pound winter. Help me crack the cellar bolt so the frost can stretch its legs.",
      ], { verb: "Unlock Sold Winter", look: { c: "#2e4658", a: "#bfe8ff", st: 6, sk: 2, h: "#8a867c", e: "#123", f: "apron" } }),
    ],
    doors: [
      { x: 9, y: 0, to: PRECINCT_PLAZA, tx: 8, ty: 16, label: "North to Precinct Square" },
      { x: 17, y: 5, to: "bw_lease_framer_shop", tx: 1, ty: 5, label: "East into the Picture-Framer's Gallery" },
    ],
  };

  world.bw_lease_framer_shop = {
    name: "Picture-Framer's Frost Glass Shop (Ep. 2)",
    room: 1,
    w: 17,
    h: 10,
    base: "glass",
    bg: "#0e1620",
    props: [["table", 8, 4], ["rack", 3, 2], ["rack", 13, 2]],
    npcs: [
      npc("bw_pr_framer_npc", null, "The Picture Framer", 8, 5, "dead-letter-lease-ep02", [
        "Once we lifted the oak floorboard, three weeks of crisp January drifted straight out like silver moths.",
      ], { look: { c: "#344854", a: "#e8f4ff", st: 5, sk: 2, h: "#4a3220", e: "#211", f: "apron" } }),
    ],
    doors: [{ x: 0, y: 5, to: "bw_lease_winter_locksmith", tx: 16, ty: 5, label: "West to Locksmith Workshop" }],
  };

  world.bw_lease_open_house = {
    name: "Open House Showing · Stolen Years (Ep. 3)",
    room: 1,
    w: 18,
    h: 11,
    base: "carpet",
    bg: "#1c1018",
    props: [["sofa", 4, 3], ["table", 9, 4], ["lampost", 14, 3], ["desk", 14, 8]],
    npcs: [
      npc("bw_pr_broker_boss_npc", null, "The Estate Years Broker", 9, 5, "dead-letter-lease-ep03", [], { art: "armor", verb: "Evict", boss: "bw_estate_broker" }),
      npc("bw_pr_tenant_organizer", "Velvette", "Velvette (Backing the Tenants)", 4, 5, "dead-letter-lease-ep03", [
        "If anyone tries to auction off a freshman's sophomore April during an Open House, knock their gavel clean across the rug.",
      ]),
    ],
    doors: [
      { x: 9, y: 0, to: PRECINCT_PLAZA, tx: 21, ty: 16, label: "North to Precinct Square" },
      { x: 17, y: 5, to: "bw_lease_stolen_years", tx: 1, ty: 5, label: "East to the Stolen-Years Ledger Room" },
    ],
  };

  world.bw_lease_stolen_years = {
    name: "Stolen-Years Claim Ledger Room (Ep. 3)",
    room: 1,
    w: 17,
    h: 10,
    base: "office",
    bg: "#160e16",
    props: [["cabinet", 3, 2], ["cabinet", 13, 2], ["desk", 8, 4]],
    npcs: [
      npc("bw_pr_stolen_ledger_clerk", null, "Tenants' Collective Clerk", 8, 5, "dead-letter-lease-ep03", [
        "Stamp VOID on the auction lots so every reclaimed winter returns straight to its tenant.",
      ], { verb: "Audit Stolen-Years Ledger", look: { c: "#542a3a", a: "#ffd8e8", st: 4, sk: 2, h: "#2a1820", e: "#222", f: "smart" } }),
    ],
    doors: [{ x: 0, y: 5, to: "bw_lease_open_house", tx: 16, ty: 5, label: "West back to Open House" }],
  };

  world.bw_lease_curb_alley = {
    name: "Dead-Letter Curb & Back Stair",
    room: 1,
    w: 17,
    h: 10,
    base: "road",
    bg: "#101218",
    props: [["lampost", 3, 2], ["lampost", 13, 2], ["bench", 8, 7]],
    npcs: [
      npc("bw_pr_yuki_curb", "Yuki", "Yuki (Holding Old Deeds)", 8, 5, "dead-letter-lease-ep03", [
        "The back iron stair leads up to the Precinct Rooftop where Lux left a pot of lemon tea.",
      ]),
    ],
    doors: [
      { x: 8, y: 0, to: PRECINCT_PLAZA, tx: 35, ty: 16, label: "North to Precinct Square" },
      { x: 16, y: 5, to: "bw_lease_rooftop_deed", tx: 1, ty: 5, label: "Up to Precinct Rooftop Terrace" },
    ],
  };

  world.bw_lease_rooftop_deed = {
    name: "Precinct Rooftop · Unclaimed Deeds Overlook",
    room: 1,
    w: 17,
    h: 10,
    base: "stone",
    bg: "#0a0e18",
    props: [["table", 8, 4], ["bench", 4, 7], ["bench", 12, 7], ["lampost", 3, 2], ["lampost", 13, 2]],
    npcs: [
      npc("bw_pr_lux_roof", "Lux", "Lux (Overlooking Precinct)", 8, 5, "the-vow-auditor-ep04", [
        "Half of Blackwood sits on unclosed leases, and the other half won't stop arguing over late fees. Honest work, honestly.",
      ]),
    ],
    doors: [{ x: 0, y: 5, to: "bw_lease_curb_alley", tx: 15, ty: 5, label: "Down to Dead-Letter Curb" }],
  };
}

export function createPrecinct(st, ctx) {
  const pr = (st.precinct ||= { clauseRead: false, winterUnlocked: false, yearsAudited: false });

  function interact(e) {
    if (e.id === "bw_pr_inez_court" && !pr.clauseRead) {
      ctx.say(e, "Read both the Witness Fee clause and the Voluntary Clause simultaneously before closing bell?", [
        ["Read Both Sides Aloud (+60 mon)", () => {
          pr.clauseRead = true;
          ctx.reward(60);
          ctx.save();
          ctx.ping("done");
          ctx.say(e, "Both margins cancelled cleanly out to zero! No late fee remains on Cel & Inez's file. (+60 mon)");
        }, 1],
      ]);
      return true;
    }
    if (e.id === "bw_pr_winter_locksmith" && !pr.winterUnlocked) {
      ctx.say(e, "Turn the Winter Masterkey in the cellar bolt to release the twenty-pound January?", [
        ["Unlock Sold Winter (+60 mon)", () => {
          pr.winterUnlocked = true;
          ctx.reward(60);
          ctx.save();
          ctx.ping("done");
          ctx.say(e, "Fresh silver frost breathes cleanly across the workshop! (+60 mon)");
        }, 1],
      ]);
      return true;
    }
    if (e.id === "bw_pr_stolen_ledger_clerk" && !pr.yearsAudited) {
      ctx.say(e, "Void all stolen-year auction lots in Ledger 3 so tenants reclaim every lost season?", [
        ["Audit Stolen-Years Ledger (+60 mon)", () => {
          pr.yearsAudited = true;
          ctx.reward(60);
          ctx.save();
          ctx.ping("done");
          ctx.say(e, "Every lot marked VOID IN FULL! Tenants along the quad are already counting spring twice. (+60 mon)");
        }, 1],
      ]);
      return true;
    }
    return false;
  }

  return { interact, journal: () => pr };
}
