// Incarnate expansion wing II: Calypso's All-Inclusive Boardwalk, Legal Pavilion, Passenger Deck, and Under-Tide City.
const npc = (id, cast, name, x, y, story, lines, o = {}) => ({ id, cast, name, x, y, story, lines, ...o });

export function addCalypsoEmpire(IN) {
  const S = IN.scenes;
  if (S.inc_calypso_boardwalk) return;

  // East terrace door from 24-Hour Calypso Diner into her Resort Boardwalk
  (S.calypso_diner.doors ||= []).push({ x: 19, y: 5, to: "inc_calypso_boardwalk", tx: 1, ty: 18, label: "Step out onto the All-Inclusive Boardwalk" });

  Object.assign(S, {
    inc_calypso_boardwalk: {
      name: "Calypso's All-Inclusive Boardwalk · Pier Zero",
      w: 56,
      h: 36,
      base: "stone",
      bg: "#130b16",
      tint: "rgba(255,110,175,.09)",
      monster: "follower",
      hounds: [[12, 16], [24, 15], [36, 16], [46, 15], [22, 30], [36, 30]],
      houndLine: "An Over-Polite Concierge blocks the boardwalk with a silver room-key and asks you to rate your stay.",
      r: [
        [1, 16, 54, 4, "road"],
        [6, 9, 3, 9, "path"],
        [16, 9, 3, 9, "path"],
        [26, 9, 3, 9, "path"],
        [36, 9, 3, 9, "path"],
        [46, 9, 3, 9, "path"],
        [6, 19, 3, 12, "path"],
        [17, 19, 3, 12, "path"],
        [27, 19, 3, 16, "path"],
        [37, 19, 3, 12, "path"],
        [48, 19, 3, 12, "path"],
        [6, 30, 45, 2, "path"],
      ],
      b: [
        { x: 3, y: 4, w: 8, h: 5, name: "Terminal C Lounge", to: "inc_airport_lounge", c: "#2e4656", roof: "#17252f" },
        { x: 13, y: 4, w: 8, h: 5, name: "Starlight Talent Tent", to: "cal_talent_show", c: "#5a2648", roof: "#2c1124" },
        { x: 23, y: 4, w: 8, h: 5, name: "The Uncut Screening", to: "inc_uncut", c: "#3b2c44", roof: "#1c1322" },
        { x: 33, y: 4, w: 8, h: 5, name: "Penthouse Room Service", to: "cal_room_service", c: "#4d3826", roof: "#261b11" },
        { x: 43, y: 4, w: 9, h: 5, name: "Open Tab Velvet Bar", to: "cal_open_tab", c: "#4e1d36", roof: "#280c1b" },
        { x: 3, y: 23, w: 9, h: 5, name: "Terms of Service Pavilion", to: "cal_terms_of_service", c: "#3e2236", roof: "#1e0f1a" },
        { x: 14, y: 23, w: 8, h: 5, name: "Calypso Print Room", to: "cal_print_room", c: "#423c32", roof: "#201d18" },
        { x: 24, y: 23, w: 8, h: 5, name: "One-Way Fare Counter", to: "cal_one_way_fare", c: "#2e424e", roof: "#162129" },
        { x: 34, y: 23, w: 9, h: 5, name: "Siren Passenger Desk", to: "cal_passenger_list", c: "#4e2a3c", roof: "#26121d" },
        { x: 45, y: 23, w: 8, h: 5, name: "Dry Land Lookout", to: "cal_dry_land", c: "#3c4a34", roof: "#1d2618" },
      ],
      props: [
        ["lampost", 4, 15], ["lampost", 15, 15], ["lampost", 25, 15], ["lampost", 35, 15], ["lampost", 45, 15],
        ["vend", 21, 15], ["bench", 11, 20], ["bench", 32, 20], ["bench", 44, 20], ["plant", 53, 15],
      ],
      npcs: [
        npc("cal_boardwalk_guide", null, "Concierge Marlowe", 10, 17, "inc-all-inclusive", [
          "Everything on the pier is already charged to a name you signed four lifetimes ago, bestie.",
          "Check the South Seawall Steps if you dare walk down beneath the tide.",
        ], { look: { c: "#64264e", a: "#ffd7ea", st: 4, sk: 2, h: "#1c141d", e: "#312", f: "coat" } }),
        npc("cal_boardwalk_singer", null, "Encore Usher June", 41, 18, "cal-talent-show", [
          "Half the boardwalk is singing in C-sharp and the other half swears it only wandered out for ice cream.",
        ], { look: { c: "#384e68", a: "#f5dfba", st: 3, sk: 3, h: "#4a2e22", e: "#224", f: "hoodie" } }),
      ],
      doors: [
        { x: 0, y: 18, to: "calypso_diner", tx: 18, ty: 5, label: "Back into 24-Hour Calypso Diner" },
        { x: 28, y: 35, to: "inc_under_tide_city", tx: 22, ty: 1, label: "Descend to Under-Tide City" },
      ],
    },

    inc_airport_lounge: {
      name: "Terminal C Lounge · Gate Infinity",
      room: 1,
      w: 18,
      h: 11,
      base: "carpet",
      bg: "#101720",
      props: [["sofa", 3, 3], ["sofa", 13, 3], ["desk", 8, 2], ["screen", 10, 2], ["vend", 15, 7], ["bench", 4, 7]],
      npcs: [
        npc("cal_lounge_attendant", "Calypso", "Calypso (Lounge VIP)", 9, 4, "inc-airport-lounge", [
          "Boarding Zone Nine never actually boards, darling. Look at the pretzels. Look at the Rimowa luggage. Sit down.",
        ]),
        npc("cal_lounge_flyer", null, "Grounded Passenger Neil", 5, 5, "inc-airport-lounge", [
          "My ticket says DEP 4:45 A.M. in a font that keeps blinking whenever she stirs her espresso.",
        ], { look: { c: "#445264", a: "#dce8f2", st: 2, sk: 1, h: "#52463a", e: "#234", f: "coat" } }),
      ],
      doors: [],
    },

    cal_talent_show: {
      name: "Starlight Talent Tent · Halcyon Auditions",
      room: 1,
      w: 19,
      h: 11,
      base: "gold",
      bg: "#1a0e19",
      tint: "rgba(255,150,210,.1)",
      props: [["lampost", 3, 2], ["lampost", 15, 2], ["seat", 4, 7], ["seat", 7, 7], ["seat", 11, 7], ["seat", 14, 7], ["table", 9, 2]],
      npcs: [
        npc("cal_talent_judge", null, "MC Velvet", 9, 4, "cal-talent-show", [
          "Every contestant thinks they invented stage fright until Calypso walks onstage without backing music.",
        ], { look: { c: "#6e1c4a", a: "#ffe37a", st: 6, sk: 3, h: "#18141c", e: "#412", f: "robe" } }),
        npc("cal_talent_act", "Devon", "Devon (Backstage Prop)", 4, 5, "cal-talent-show", [
          "Nobody won first place, everybody went home with four harmonies stuck in their teeth.",
        ]),
      ],
      doors: [],
    },

    inc_uncut: {
      name: "The Uncut Screening · Reel Nine",
      room: 1,
      w: 18,
      h: 10,
      base: "void",
      bg: "#100c14",
      props: [["screen", 8, 2], ["screen", 9, 2], ["seat", 4, 5], ["seat", 7, 5], ["seat", 11, 5], ["seat", 14, 5]],
      npcs: [
        npc("cal_uncut_editor", null, "Projectionist Faye", 12, 3, "inc-uncut", [
          "Sixteen minutes cut from the final season because the director forgot which twin was humming.",
        ], { look: { c: "#362844", a: "#efd8ff", st: 4, sk: 1, h: "#1c1824", e: "#224", f: "hoodie" } }),
        npc("cal_uncut_guest", "Vince", "Vince (Front Row)", 5, 6, "inc-uncut", [
          "Even in the outtakes I didn't read the fine print on the back of the napkin.",
        ]),
      ],
      doors: [],
    },

    cal_room_service: {
      name: "Penthouse Room Service · Suite 444",
      room: 1,
      w: 18,
      h: 11,
      base: "carpet",
      bg: "#17110d",
      props: [["table", 8, 5], ["sofa", 3, 3], ["stove", 14, 2], ["fridge", 16, 2], ["plate", 8, 4], ["lampost", 2, 8]],
      npcs: [
        npc("cal_room_steward", null, "Steward Tarek", 6, 4, "cal-room-service", [
          "Silver cloche, two warm scones, one tiny clause transferring the bill to the next person who opens the door.",
        ], { look: { c: "#4e3927", a: "#f6ebd4", st: 5, sk: 3, h: "#201815", e: "#211", f: "apron" } }),
        npc("cal_room_guest", "Dolly", "Dolly (Silver Tray)", 12, 6, "cal-room-service", [
          "Do not tip the cart unless you're ready to adopt three backup singers.",
        ]),
      ],
      doors: [],
    },

    cal_open_tab: {
      name: "The Open Tab Velvet Bar",
      room: 1,
      w: 19,
      h: 11,
      base: "wood",
      bg: "#180a12",
      tint: "rgba(255,90,150,.11)",
      props: [["desk", 4, 2], ["desk", 5, 2], ["desk", 6, 2], ["table", 5, 6], ["table", 13, 6], ["vend", 15, 2], ["lampost", 2, 8]],
      npcs: [
        npc("cal_tab_bartender", null, "Bartender Cleo", 5, 3, "cal-open-tab", [
          "Zero cover charge. The catch lands next Tuesday when you realize your signature is in treble clef.",
        ], { look: { c: "#5a1a34", a: "#ffcadc", st: 6, sk: 2, h: "#2e101d", e: "#312", f: "apron" } }),
        npc("cal_tab_patron", "Brad", "Brad (Tab Regular)", 13, 5, "cal-open-tab", [
          "Four sparkling waters and somehow I owe forty thousand years of encore applause.",
        ]),
      ],
      doors: [],
    },

    cal_terms_of_service: {
      name: "Terms of Service Pavilion",
      room: 1,
      w: 19,
      h: 11,
      base: "office",
      bg: "#160f16",
      props: [["desk", 4, 2], ["desk", 14, 2], ["cabinet", 3, 6], ["cabinet", 15, 6], ["printer", 11, 2]],
      npcs: [
        npc("cal_terms_counsel", null, "Notary Sybil", 6, 5, "cal-terms-of-service", [
          "Clause nine-thousand-and-four states that humming inside a 24-hour booth constitutes binding consent.",
          "Take this silver fountain-rapier up through the North Court if you intend to annul the rider.",
        ], { giveWeapon: "terms_fountain_rapier", look: { c: "#3c2848", a: "#f0e4d2", st: 5, sk: 1, h: "#1a1820", e: "#213", f: "coat" } }),
        npc("cal_terms_intern", "Mark", "Mark (Reading Paragraph 88)", 13, 6, "cal-terms-of-service", [
          "I skipped the scroll bar once in tenth grade and now I owe backup harmonies to a cruise ship.",
        ]),
      ],
      doors: [{ x: 9, y: 0, to: "cal_terms_court", tx: 9, ty: 9, label: "Enter the Sovereign Arbitration Court" }],
    },

    cal_terms_court: {
      name: "Sovereign Arbitration Court",
      room: 1,
      w: 19,
      h: 11,
      base: "gold",
      bg: "#180b18",
      tint: "rgba(255,140,180,.09)",
      props: [["monument", 3, 2], ["monument", 15, 2], ["bench", 4, 7], ["bench", 14, 7], ["book", 12, 2]],
      npcs: [
        npc("cal_terms_boss_npc", null, "The Clause Arbiter", 9, 4, "cal-terms-of-service", [
          "Every footnote you scrolled past now has subpoena power.",
        ], { art: "assignor", verb: "Face", boss: "cal_terms_boss" }),
        npc("cal_terms_clerk", "Noor", "Noor (Voiding Clauses)", 4, 5, "cal-terms-of-service", [
          "Cross out your initials on line seven and step clear.",
        ]),
      ],
      doors: [{ x: 9, y: 10, to: "cal_terms_of_service", tx: 9, ty: 1, label: "Back to Terms Pavilion" }],
    },

    cal_print_room: {
      name: "Calypso Print Room · Glossy Inserts",
      room: 1,
      w: 18,
      h: 10,
      base: "lino",
      bg: "#171410",
      props: [["printer", 3, 2], ["printer", 14, 2], ["shelf", 8, 2], ["desk", 11, 6], ["typewriter", 5, 6]],
      npcs: [
        npc("cal_print_foreman", null, "Pressman Aldo", 7, 4, "cal-the-print-room", [
          "Ten thousand saddle-stitched tour brochures before sunrise, every single map pointing back to the diner.",
        ], { look: { c: "#5e4c36", a: "#f6ebd4", st: 4, sk: 2, h: "#28221e", e: "#211", f: "apron" } }),
        npc("cal_print_runner", "Ivy", "Ivy (Proof Check)", 12, 4, "cal-the-print-room", [
          "I didn't authorize my headshot on page four of the pamphlet.",
        ]),
      ],
      doors: [],
    },

    cal_one_way_fare: {
      name: "One-Way Fare Counter",
      room: 1,
      w: 18,
      h: 10,
      base: "stone",
      bg: "#10171d",
      props: [["desk", 6, 2], ["desk", 11, 2], ["bench", 4, 6], ["bench", 13, 6], ["lampost", 2, 2]],
      npcs: [
        npc("cal_fare_agent", null, "Agent Priya", 9, 4, "cal-one-way-fare", [
          "Outbound tickets only. Return stubs get turned into confetti for the midnight departure parade.",
        ], { look: { c: "#2b4d5e", a: "#e2f0f8", st: 3, sk: 3, h: "#181820", e: "#234", f: "coat" } }),
        npc("cal_fare_traveler", "Timothy", "Timothy (Holding Ticket)", 5, 5, "cal-one-way-fare", [
          "Ask twice before buying any fare that comes with free lounge peanuts.",
        ]),
      ],
      doors: [],
    },

    cal_passenger_list: {
      name: "Siren Passenger Desk",
      room: 1,
      w: 19,
      h: 11,
      base: "carpet",
      bg: "#190e16",
      props: [["desk", 4, 2], ["cabinet", 14, 2], ["table", 12, 6], ["book", 8, 2], ["lampost", 2, 8]],
      npcs: [
        npc("cal_manifest_purser", null, "Purser Mireille", 6, 5, "cal-the-passenger-list", [
          "Four hundred berths sold to people who only walked onto the plank to return a borrowed umbrella.",
        ], { look: { c: "#54223a", a: "#f8dce8", st: 5, sk: 2, h: "#281c22", e: "#312", f: "coat" } }),
        npc("cal_manifest_guest", "Wren", "Wren (Checking Cabin Zero)", 13, 4, "cal-the-passenger-list", [
          "Check the manifest twice—half the names on Deck Two belong to towns that sank.",
        ]),
      ],
      doors: [{ x: 9, y: 0, to: "cal_cruise_deck", tx: 10, ty: 9, label: "Board the Siren Liner Promenade" }],
    },

    cal_cruise_deck: {
      name: "SS Afterparty · Promenade Deck",
      room: 1,
      w: 21,
      h: 11,
      base: "wood",
      bg: "#0e121a",
      tint: "rgba(255,120,185,.08)",
      props: [["lampost", 2, 2], ["lampost", 18, 2], ["bench", 4, 7], ["bench", 16, 7], ["canoe", 3, 3]],
      npcs: [
        npc("cal_admiral_boss_npc", null, "The Siren Cruise Admiral", 10, 4, "cal-the-passenger-list", [
          "All ashore that's going ashore—nobody leaves the promenade while the brass band still has breath.",
        ], { art: "armor", verb: "Face", boss: "cal_cruise_admiral" }),
        npc("cal_deck_stoker", "Pia", "Pia (Lifeboat Watch)", 15, 6, "cal-the-passenger-list", [
          "Cut the mooring line on three. I kept one oar dry.",
        ]),
      ],
      doors: [{ x: 10, y: 10, to: "cal_passenger_list", tx: 9, ty: 1, label: "Back down to Passenger Desk" }],
    },

    cal_dry_land: {
      name: "Dry Land Lookout · End of the Pier",
      room: 1,
      w: 18,
      h: 10,
      base: "lawn",
      bg: "#101812",
      props: [["tree", 3, 2], ["tree", 14, 2], ["bench", 8, 6], ["lampost", 14, 7], ["plant", 5, 7]],
      npcs: [
        npc("cal_dryland_watcher", "Ena", "Ena (Solid Ground)", 9, 4, "cal-dry-land", [
          "Boots on salt gravel, zero buffet tables in sight. Funny how heavy real sand feels after a resort week.",
        ]),
        npc("cal_dryland_walker", "Kaina", "Kaina (Packing Sand)", 5, 5, "cal-dry-land", [
          "Keep the dry pocket full of stones—it anchors you if the boardwalk hum follows you home.",
        ]),
      ],
      doors: [],
    },

    inc_under_tide_city: {
      name: "Under-Tide City · After the Storm",
      w: 44,
      h: 28,
      base: "void",
      bg: "#070c14",
      tint: "rgba(95,180,245,.09)",
      monster: "clump",
      hounds: [[12, 13], [22, 13], [32, 13], [16, 23], [28, 23]],
      houndLine: "A Drowned Bell-Ringer rises from the floodglass tiles before the storm current washes you back.",
      r: [
        [21, 1, 3, 24, "stone"],
        [8, 12, 28, 3, "stone"],
        [9, 10, 2, 4, "path"],
        [21, 10, 3, 4, "path"],
        [34, 10, 2, 4, "path"],
        [13, 15, 2, 9, "path"],
        [29, 15, 2, 9, "path"],
      ],
      b: [
        { x: 5, y: 5, w: 9, h: 5, name: "Storm Choir Rotunda", to: "cal_storm_choir", c: "#263a52", roof: "#111c29" },
        { x: 18, y: 5, w: 9, h: 5, name: "The Bottle City Atrium", to: "cal_bottle_city", c: "#2f4e52", roof: "#152629" },
        { x: 31, y: 5, w: 9, h: 5, name: "The Ship School", to: "cal_ship_school", c: "#433c50", roof: "#201c28" },
        { x: 10, y: 16, w: 9, h: 5, name: "Sunken Buoy Switchboard", to: "cal_sunken_aftermath", c: "#2e4246", roof: "#142022" },
        { x: 25, y: 16, w: 10, h: 5, name: "Bell of the Last Voice", to: "cal_last_voice_bell", c: "#54223a", roof: "#290e1c" },
      ],
      props: [
        ["lampost", 7, 13], ["lampost", 18, 13], ["lampost", 25, 13], ["lampost", 36, 13],
        ["monument", 22, 13], ["canoe", 4, 21], ["wreck", 38, 21], ["bench", 19, 24],
      ],
      npcs: [
        npc("cal_undertide_watcher", null, "Storm-Tide Keeper Talia", 20, 14, "calypso-after-the-storm-ep01", [
          "After the hurricane ripped the billboard down, everybody thought Calypso sank for good.",
          "Look down through the floodglass. She built a whole second city out of bottled lullabies.",
        ], { look: { c: "#1d4a66", a: "#ccf0ff", st: 4, sk: 2, h: "#16202a", e: "#235", f: "coat" } }),
        npc("cal_undertide_messenger", "Calypso", "Calypso (Floodglass Coat)", 25, 11, "calypso-after-the-storm-ep02", [
          "Still dry under the collar, bestie. Come see how the sunken bells kept my spare names safe.",
        ]),
      ],
      doors: [{ x: 22, y: 0, to: "inc_calypso_boardwalk", tx: 28, ty: 34, label: "Climb back up to the Boardwalk" }],
    },

    cal_storm_choir: {
      name: "Storm Choir Rotunda · Under-Tide",
      room: 1,
      w: 18,
      h: 11,
      base: "glass",
      bg: "#0b1420",
      props: [["kilnring", 8, 2], ["bench", 3, 4], ["bench", 14, 4], ["lampost", 2, 8], ["lampost", 15, 8]],
      npcs: [
        npc("cal_storm_cantor", null, "Under-Tide Cantor Sela", 8, 4, "calypso-after-the-storm-ep01", [
          "Rain beats the glass dome in five-eight time. The choir stopped screaming and started keeping tempo.",
        ], { look: { c: "#2b4f6e", a: "#d8f2ff", st: 6, sk: 2, h: "#20242c", e: "#236", f: "robe" } }),
        npc("cal_storm_singer", "Eri", "Eri (Listening dry)", 13, 6, "calypso-after-the-storm-ep01", [
          "Even underwater the acoustics prefer honest breathing to forced vibrato.",
        ]),
      ],
      doors: [],
    },

    cal_bottle_city: {
      name: "The Bottle City Atrium",
      room: 1,
      w: 18,
      h: 11,
      base: "linoG",
      bg: "#0c191b",
      props: [["tank", 3, 2], ["tank", 14, 2], ["shelf", 7, 2], ["shelf", 10, 2], ["table", 8, 6]],
      npcs: [
        npc("cal_bottle_archivist", null, "Bottler Henri", 6, 4, "calypso-after-the-storm-ep02", [
          "Seven hundred corked bottles labeled by weather, decade, and which harbor forgot its own dock-song.",
        ], { look: { c: "#2b5e54", a: "#e4f8f0", st: 3, sk: 3, h: "#4a3b2c", e: "#243", f: "apron" } }),
        npc("cal_bottle_visitor", "Himo", "Himo (Uncorking Bottle 12)", 12, 5, "calypso-after-the-storm-ep02", [
          "Don't smell the amber ones—two whiffs and you start writing postcards to imaginary islands.",
        ]),
      ],
      doors: [],
    },

    cal_ship_school: {
      name: "The Ship School · Hull Classroom",
      room: 1,
      w: 18,
      h: 10,
      base: "wood",
      bg: "#12101a",
      props: [["desk", 4, 3], ["desk", 8, 3], ["desk", 12, 3], ["canoe", 3, 7], ["board", 9, 1]],
      npcs: [
        npc("cal_ship_teacher", null, "Captain Teacher Lin", 6, 5, "calypso-after-the-storm-ep03", [
          "First lesson aboard the flooded timber hall: how to steer toward silence without capsizing your past.",
        ], { look: { c: "#433a62", a: "#f2e6ff", st: 4, sk: 2, h: "#1a1820", e: "#224", f: "coat" } }),
        npc("cal_ship_pupil", "Raven", "Raven (Chalk Seat)", 12, 6, "calypso-after-the-storm-ep03", [
          "Turns out navigation is mostly refusing to drop anchor in shallow compliments.",
        ]),
      ],
      doors: [],
    },

    cal_sunken_aftermath: {
      name: "Sunken Buoy Switchboard · Post-Storm",
      room: 1,
      w: 18,
      h: 10,
      base: "stone",
      bg: "#0c1416",
      props: [["screen", 4, 2], ["screen", 13, 2], ["desk", 8, 2], ["cabinet", 3, 6], ["bench", 12, 6]],
      npcs: [
        npc("cal_buoy_operator", null, "Operator Dana", 8, 4, "calypso-after-the-storm-ep04", [
          "Every red distress wire belongs to someone still answering an old ringtone inside their sleep.",
          "Pull my trident off the emergency cleat before you enter the Last Voice Bell.",
        ], { giveWeapon: "nine_name_trident", look: { c: "#2e5456", a: "#d4f5ee", st: 5, sk: 1, h: "#322420", e: "#244", f: "coat" } }),
        npc("cal_buoy_listener", "Cosmi", "Cosmi (Dry Switch)", 13, 5, "calypso-after-the-storm-ep04", [
          "Leave line zero plugged in so newcomers always know where the surface is.",
        ]),
      ],
      doors: [],
    },

    cal_last_voice_bell: {
      name: "Sanctum of the Last Voice Bell",
      room: 1,
      w: 19,
      h: 11,
      base: "gold",
      bg: "#160a14",
      tint: "rgba(255,95,165,.11)",
      props: [["kilnring", 3, 2], ["kilnring", 15, 2], ["fire", 4, 7], ["fire", 14, 7], ["monument", 9, 2]],
      npcs: [
        npc("cal_last_voice_npc", null, "The Drowned Bell", 9, 4, "calypso-after-the-storm-ep05", [
          "Nine forgotten names echo under a cracked bronze dome. Ring once and speak your own instead.",
        ], { art: "kilnring", verb: "Face", boss: "cal_last_voice_boss" }),
        npc("cal_last_voice_guide", "Calypso", "Calypso (Nine Names)", 5, 6, "calypso-after-the-storm-ep05", [
          "Past the east bronze arch lies the vault where I finally shelved the crowns I didn't need.",
        ]),
      ],
      doors: [{ x: 18, y: 5, to: "cal_nine_names_vault", tx: 1, ty: 5, label: "Enter the Vault of Nine Names" }],
    },

    cal_nine_names_vault: {
      name: "Vault of Nine Names",
      room: 1,
      w: 18,
      h: 10,
      base: "glass",
      bg: "#0e0b16",
      tint: "rgba(255,180,220,.08)",
      props: [["shelf", 3, 2], ["shelf", 6, 2], ["shelf", 11, 2], ["shelf", 14, 2], ["book", 9, 3], ["lampost", 2, 7], ["lampost", 15, 7]],
      npcs: [
        npc("cal_vault_keeper", "Vera", "Vera (Vault of Nine Names)", 9, 5, "calypso-after-the-storm-ep05", [
          "Each shelf holds a name Calypso tried on across forty millennia before leaving the door propped open for free.",
        ]),
        npc("cal_vault_echo", null, "Ninth Echo", 13, 6, "cal-dry-land", [
          "The last shelf is empty on purpose—that one's only a chair by the morning tide.",
        ], { look: { c: "#4e2e52", a: "#f5dcf8", st: 2, sk: 1, h: "#e0d8e8", e: "#314", f: "robe" } }),
      ],
      doors: [{ x: 0, y: 5, to: "cal_last_voice_bell", tx: 17, ty: 5, label: "Back to Last Voice Bell" }],
    },
  });

  const R = (id, s, x, y, name, text, story) => ({ id, s, x, y, name, text, story });
  IN.relics.push(
    R("r_cal_lounge_keycard", "inc_calypso_boardwalk", 28, 17, "Infinite Stay Keycard", "Magnetic strip demagnetizes cleanly the moment you say 'check out'.", "inc-all-inclusive"),
    R("r_cal_rimowa_tag", "inc_airport_lounge", 13, 6, "Zone Nine Bag Tag", "Reads HALCYON / NOWHERE / VIP in gold foil.", "inc-airport-lounge"),
    R("r_cal_talent_mic", "cal_talent_show", 14, 4, "Feedback Tuning Mic", "Still humming four bars ahead of whatever room you enter.", "cal-talent-show"),
    R("r_cal_uncut_splice", "inc_uncut", 13, 6, "Spliced 35mm Leader", "Twelve frames of Calypso winking straight at the booth.", "inc-uncut"),
    R("r_cal_silver_cloche", "cal_room_service", 9, 7, "Warm Silver Cloche", "Rings a polite C-sharp whenever opened past midnight.", "cal-room-service"),
    R("r_cal_swizzle_pin", "cal_open_tab", 9, 6, "Treble-Clef Cocktail Pick", "Bent out of silver wire into an overdue invoice.", "cal-open-tab"),
    R("r_cal_tos_rider", "cal_terms_of_service", 13, 3, "Clause 9004 Addendum", "Printed in two-point gold type along the margins.", "cal-terms-of-service"),
    R("r_cal_arbiter_stamp", "cal_terms_court", 14, 6, "Annulled Arbitration Seal", "Cracked right down the word BINDING.", "cal-terms-of-service"),
    R("r_cal_print_galley", "cal_print_room", 9, 6, "Glossy Boardwalk Pamphlet", "Folded map where every arrow leads back to Table 4.", "cal-the-print-room"),
    R("r_cal_fare_stub", "cal_one_way_fare", 9, 6, "Punched Outbound Stub", "Stamped NO RETURNS / PLEASURE CRUISE.", "cal-one-way-fare"),
    R("r_cal_passenger_ledger", "cal_passenger_list", 10, 6, "Deck Two Passenger Folio", "Half the entries list favorite songs instead of hometowns.", "cal-the-passenger-list"),
    R("r_cal_admiral_compass", "cal_cruise_deck", 15, 3, "Promenade Sextant", "Aligned exclusively to neon diners and lounge lights.", "cal-the-passenger-list"),
    R("r_cal_dry_sand_bottle", "cal_dry_land", 11, 5, "Pocket of Dry Gravel", "Plain grey grit from beyond the last pier piling.", "cal-dry-land"),
    R("r_cal_storm_baton", "cal_storm_choir", 12, 6, "Floodglass Tempo Baton", "Marks five beats to the wave against the rotunda.", "calypso-after-the-storm-ep01"),
    R("r_cal_bottle_city_cork", "cal_bottle_city", 6, 7, "Waxed Lullaby Cork", "Smells faintly of sea salt and rain-soaked stage curtains.", "calypso-after-the-storm-ep02"),
    R("r_cal_ship_sextant", "cal_ship_school", 14, 6, "Hull Classroom Slate", "Shows how to draw a shoreline that stays put.", "calypso-after-the-storm-ep03"),
    R("r_cal_sunken_bell_clapper", "cal_last_voice_bell", 14, 5, "Ninth Bronze Clapper", "Heavy enough to crack floodglass on a single swing.", "calypso-after-the-storm-ep05"),
    R("r_cal_nine_names_shawl", "cal_nine_names_vault", 6, 6, "Unpinned Stage Shawl", "Lined with nine faded name tags sorted in chronological order.", "calypso-after-the-storm-ep05"),
  );

  IN.quest.push(
    {
      id: "cal_boardwalk_tour",
      title: "Complimentary Stay",
      who: "cal_boardwalk_guide",
      goal: "Step out the east door of the 24-Hour Calypso Diner onto the All-Inclusive Boardwalk.",
      say: "Welcome to Pier Zero—complimentary keycard, endless sparkling water, zero checkout counter. Check Notary Sybil inside the Terms Pavilion before you accidentally sign up for Season Eight.",
      btn: "Decline upgrade",
      story: "inc-all-inclusive",
    },
    {
      id: "cal_terms_void",
      title: "Void Clause 9004",
      who: "cal_terms_counsel",
      goal: "Visit Notary Sybil in the Terms of Service Pavilion on the southwest boardwalk.",
      say: "Every humming booth transfers one small freedom unless you cross the north threshold into the Sovereign Arbitration Court and break the Clause Arbiter's stamp.",
      btn: "Challenge the rider",
      story: "cal-terms-of-service",
    },
    {
      id: "cal_manifest_check",
      title: "Deck Two Manifest",
      who: "cal_manifest_purser",
      goal: "Inspect the Siren Passenger Desk and board the SS Afterparty Promenade Deck.",
      say: "Check the Promenade Deck above if you're looking for passengers who stepped up to return an umbrella and never clocked back onto land.",
      btn: "Board the liner",
      story: "cal-the-passenger-list",
    },
    {
      id: "cal_dry_sand",
      title: "Gravel Beyond the Pier",
      who: "cal_dryland_watcher",
      goal: "Reach Dry Land Lookout at the southeast corner of Calypso's Boardwalk.",
      say: "Once your heels hit plain coastal gravel, the jukebox bass stops vibrating in your pocket. Put a pebble in your coat before dropping beneath the seawall.",
      btn: "Pocket the gravel",
      story: "cal-dry-land",
    },
    {
      id: "cal_undertide_city",
      title: "City of Bottled Choruses",
      who: "cal_undertide_watcher",
      goal: "Take the south seawall stairs on the boardwalk down into Under-Tide City.",
      say: "Nothing Calypso sang after the storm ever truly vanished—she sealed every verse in glass vaults down here. Speak with Dana at the Sunken Switchboard and head for the Bell of the Last Voice.",
      btn: "Walk under the glass",
      story: "calypso-after-the-storm-ep01",
    },
    {
      id: "cal_nine_names",
      title: "The Ninth Name",
      who: "cal_vault_keeper",
      goal: "Ring past the Last Voice Bell in Under-Tide City into the Vault of Nine Names.",
      say: "Every shelf holds an alias she wore before leaving the diner door unlocked. Read the empty ninth slot—it means the song finally lets everyone go home.",
      btn: "Close the ledger",
      story: "calypso-after-the-storm-ep05",
    },
  );
}
