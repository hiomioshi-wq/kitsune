// Blackwood University — Mortality Services Terminal (Dark Comedy World Expansion)
// Deep, razor-sharp bureaucratic horror & gallows humor directly inside Kitsune World.
//   1. Incident Desk — 18 branching campus incidents (54 dark-comedy rulings), live
//      Alert Level, Liability, Accreditation, Tuition Hike %, Body Count & Ledger.
//   2. Darwin Awards — 14 canon nominees across 4 categories, ballot rigging, live
//      animated ceremony, tuba/gong crash log, and collectible Darwin Plaques.
//   3. Curriculum & Pop Quizzes — 10 unaccredited courses with interactive exams,
//      GPA tracking, and the secret Academic Probation Crypt perk.
//   4. Faculty & Cast Dossiers — 12 Blackwood icons with Favor meters, escalating
//      confessionals, Bribe / Complaint / Rec Letter actions & Risk Classifications.
//   5. Tuition & Fine Print — 8 toggleable mandatory fees & 8 campus upgrades driving
//      Tuition/Semester, Student Misery, and Legal Deniability.
//   6. Archive & PR Generator — 12 achievements, dynamic endings, and a copyable
//      sanitized corporate press release built from your actual campus stats.
//
// Mounts cleanly alongside night-market.js & pet-row-expansion.js without touching world.bundle.js.

import { esc, toast } from "../util.js";
import { kvGet, kvSet } from "../store.js";

const KV_KEY = "world_blackwood_exp_v1";
const STYLE_ID = "kw-bw-style";

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const fmtMoney = (n) => `$${Math.round(n).toLocaleString()}`;

const PA_ANNOUNCEMENTS = [
  "Reminder: Dorm B's radiator is now a dues-paying member of the Faculty Senate. Please stop hanging wet socks on Dr. Clank.",
  "Will the owner of a sentient thermos last seen in Vent 4 please collect it before it files for tenure?",
  "The East Stairwell is feeling slightly neglected today. Please maintain brisk eye contact and do not offer it carbs.",
  "Fire drill notice: There is no drill. Please continue pretending the third-floor chemistry wing is a local weather pattern.",
  "Found in Lost & Found: one left shoe, three laminated waivers, and a jar labeled 'Do Not Ask (2019)'.",
  "Mandatory Gratitude Dinner begins at 6 PM. Attendance is optional if you enjoy explaining yourself to Conquest.",
  "Congratulations to Kevin for remaining technically alive for eleven consecutive days. A new department record.",
  "Tuition update: the 'Stairwell Biting Surcharge' has been rebranded as 'Interactive Architecture Enrichment'.",
  "If a turkey in the dining hall asks you about asylum law, direct it to Sasha and do not give it gravy.",
  "Sgt. Rusk reminds all students that no one will be arrested before finals so she only has to file the paperwork once.",
  "A reminder that Madison's pumpkin cupcakes are legally classified as a persuasive instrument, not baked goods.",
  "War has lost a labeled yogurt in the breakroom fridge. The campus perimeter will remain locked until it reappears.",
  "Mortality Services is hiring! Perks include dental, vision, and a laminated waiver signed on your behalf.",
  "Please note: Step 13½ is currently on sabbatical. Do not step where it used to be unless you enjoy Tuesday.",
  "The accreditation board is locked in the coatroom. Anyone passing them snacks will be placed on academic probation.",
  "Library notice: the Night Librarian requests that all overdue grimoires be returned without screaming.",
  "Famine requests that the cafeteria stop calling croutons 'a salad'. She is taking this personally.",
  "Direct Delivery IT update: we are sorry for emailing fourteen freshmen into the duck pond. Reply-all is now disabled.",
  "Lost & Found reminder: Doris is only open from 9 to 11. Do not knock on Gareth's armor. He is sensitive about his elbows.",
  "Wellness notice: the corporate mindfulness consultant has resigned and taken a chair with her. Please resume normal dread.",
  "Course evaluations are now open. Writing 'help' in the comment box counts as an enthusiastic endorsement.",
  "The Bell Tower has stopped chiming the hour and is now just heckling late freshmen. Please respect its creative arc.",
  "Sub-Basement 4 has declared itself a tax haven. All student loans mailed there will be politely returned on fire.",
  "Alumni reminder: deceased donors still qualify for the Tote Bag Tier if their estate clears before Friday.",
  "Please note: the student newspaper's obituary section is running 48 hours ahead of schedule. Do not read Page 4.",
  "Cafeteria alert: today's mystery meat has filed a formal grievance. Please eat around its union card.",
  "If you see a floating silver thermos wearing a Visitor badge, congratulate it. It just passed its probationary period.",
  "Saffron Bell reminds everyone that garlic bread is strictly for breaking curses, not for bribing Famine. We know what you did.",
  "Campus Wi-Fi has achieved mild enlightenment and refuses to load Moodle until someone says 'please.'",
  "Senior prank update: someone sold the South Quad to a hedge fund. Until Monday, please walk briskly around the zoning line.",
];

const ALERT_LEVELS = [
  { max: 15, label: "Mildly Haunted", color: "#86efac", note: "Only two stairwells are actively chewing." },
  { max: 35, label: "Insurance Void", color: "#fde047", note: "Our underwriter hung up and moved to another continent." },
  { max: 60, label: "Legally a Weather System", color: "#fb923c", note: "The third-floor chemistry wing has its own radar icon." },
  { max: 85, label: "Board Screaming", color: "#f87171", note: "Accreditation is currently banging on the coatroom door." },
  { max: 999, label: "Catastrophic Prestige", color: "#e879f9", note: "Congratulations. Tuition just doubled again." },
];

function getAlert(liab) {
  return ALERT_LEVELS.find((a) => liab <= a.max) || ALERT_LEVELS[ALERT_LEVELS.length - 1];
}

// 18 branching dark-comedy campus incidents (54 outcomes)
const INCIDENTS = [
  {
    id: "inc_thermos",
    code: "MS-104",
    dept: "Dorm C Kitchenette",
    title: "The Sentient Thermos",
    body: "Kevin microwaved an unmarked thermos from the East Stairwell because 'it made a sad noise and looked cold.' It is now humming in the air vents and applying for FAFSA.",
    choices: [
      {
        label: "Issue it a Student ID & bill it tuition",
        fx: { credits: 65, tuition: 2, liability: 8, accred: 2, bodies: 0, favor: { lux: 2, kevin: 1 } },
        outcome: "Lux approves immediately. The thermos is enrolled as an undeclared Sophomore and currently has a 3.8 GPA.",
      },
      {
        label: "Send Kevin into the vents with a spatula",
        fx: { credits: 25, tuition: 0, liability: 12, accred: -3, bodies: 1, favor: { death: 2, kevin: -1 } },
        outcome: "The spatula did not survive. Kevin fell out of a ceiling tile apologizing to a ceiling fan. One intern fainted permanently.",
      },
      {
        label: "Reclassify the vents as 'Live Music'",
        fx: { credits: 40, tuition: 1, liability: 4, accred: 4, bodies: 0, favor: { yuki: 2, mina: 1 } },
        outcome: "The humming is now listed under Arts & Culture. The thermos sent Yuki a postcard thanking her for the exposure.",
      },
    ],
  },
  {
    id: "inc_turkey",
    code: "MS-118",
    dept: "Main Dining Hall",
    title: "Poultry Seeking Asylum",
    body: "During Mandatory Gratitude Dinner, the centerpiece roast turkey opened two pale human eyes above the wishbone and demanded legal representation under an unaccredited dimension treaty.",
    choices: [
      {
        label: "Make it sign a meal-plan waiver first",
        fx: { credits: 75, tuition: 3, liability: 5, accred: 3, bodies: 0, favor: { lux: 3, velvette: 2 } },
        outcome: "The turkey signed in cranberry ink. It is now entitled to asylum AND three dining swipes a week. Nobody tells it what's on the menu.",
      },
      {
        label: "Let War 'negotiate' with the carving fork",
        fx: { credits: 30, tuition: 0, liability: 16, accred: -6, bodies: 0, favor: { war: 3, famine: 2, yuki: -2 } },
        outcome: "The mahogany table is in two hemispheres. Famine ate the stuffing anyway. The turkey's lawyer is now suing the wishbone.",
      },
      {
        label: "Transfer the turkey to the Faculty Senate",
        fx: { credits: 50, tuition: 1, liability: 2, accred: 5, bodies: 0, favor: { conquest: 2, death: 1 } },
        outcome: "Surprisingly, it chairs the Curriculum Committee better than the last three deans. Only slightly drier.",
      },
    ],
  },
  {
    id: "inc_coatroom",
    code: "MS-201",
    dept: "Administrative Foyer",
    title: "Accreditation in the Coatroom",
    body: "Two inspectors from the Regional Accreditation Board arrived to review Q4 stairwell fatality metrics. Lux politely locked them in the oak coatroom with a bowl of mints and a framed photo of a staircase.",
    choices: [
      {
        label: "Slide a laminated waiver under the door",
        fx: { credits: 80, tuition: 4, liability: 6, accred: 7, bodies: 0, favor: { lux: 2, yuki: 2 } },
        outcome: "They signed it just to get a second bowl of mints. Blackwood is officially 'Fully Accredited (Conditional on Silence)'.",
      },
      {
        label: "Charge them a $40/hr Coatroom Residency Fee",
        fx: { credits: 95, tuition: 3, liability: 10, accred: -4, bodies: 0, favor: { lux: 3, conquest: 2 } },
        outcome: "One inspector wept softly onto a tweed jacket. The Bursar marked it down as 'Emotional Investment'.",
      },
      {
        label: "Release them—after Madison offers cupcakes",
        fx: { credits: 45, tuition: 1, liability: 7, accred: 6, bodies: 0, favor: { madison: 3, rusk: 1 } },
        outcome: "They emerged smiling blankly, holding pumpkin cupcakes, and gave Blackwood five stars on Yelp.",
      },
    ],
  },
  {
    id: "inc_yogurt",
    code: "MS-219",
    dept: "Faculty Breakroom",
    title: "The Labeled Yogurt Crisis",
    body: "Someone ate War's strawberry yogurt that was CLEARLY labeled 'WAR — DO NOT TOUCH — I KNOW WHERE YOU LIVE.' War has unsheathed a broadsword in the copy room.",
    choices: [
      {
        label: "Blame the printer and buy her a 6-pack",
        fx: { credits: -15, tuition: 1, liability: 2, accred: 1, bodies: 0, favor: { war: 3, mina: 1 } },
        outcome: "War decapitated the copier anyway, out of principle, then ate two yogurts straight off the blade. Crisis mildly deferred.",
      },
      {
        label: "Launch an immediate campus-wide tribunal",
        fx: { credits: 55, tuition: 2, liability: 11, accred: -2, bodies: 1, favor: { conquest: 3, rusk: 2 } },
        outcome: "Twelve suspects confessed to unrelated crimes. One adjunct was briefly tried as a garnish. The yogurt remains unsolved.",
      },
      {
        label: "Tell Famine it was actually hers",
        fx: { credits: 40, tuition: 0, liability: 18, accred: -5, bodies: 2, favor: { famine: -2, war: 1, death: 2 } },
        outcome: "The breakroom is now an open-air concept. Two chairs achieved low Earth orbit. Death gave you a gold star for overtime.",
      },
    ],
  },
  {
    id: "inc_stairwell",
    code: "MS-244",
    dept: "East Stairwell",
    title: "Do Not Feed the Architecture",
    body: "The East Stairwell grew a second set of molars between Steps 12 and 13 and bit a transfer student's backpack. The backpack contained an overdue library book and a protein bar.",
    choices: [
      {
        label: "Invoice the student for Dental Wear & Tear",
        fx: { credits: 70, tuition: 2, liability: 7, accred: 1, bodies: 0, favor: { lux: 2, doris: 0 } },
        outcome: "The Bursar billed $185 for 'Structural Orthodontics.' The stairwell looked visibly flattered and coughed up a sophomore's keys.",
      },
      {
        label: "Post a passive-aggressive sticky note",
        fx: { credits: 20, tuition: 0, liability: 3, accred: 0, bodies: 0, favor: { yuki: 1, saffron: 1 } },
        outcome: "The note read 'Please don't bite, we're a family here.' The stairwell ate the sticky note, then chewed slower.",
      },
      {
        label: "Declare Step 13½ an Historical Landmark",
        fx: { credits: 55, tuition: 1, liability: 5, accred: 5, bodies: 0, favor: { conquest: 2, velvette: 1 } },
        outcome: "Tourists now drop pennies into the handrail. Revenue is up 14% and only one tour guide is still missing a boot.",
      },
    ],
  },
  {
    id: "inc_email",
    code: "MS-260",
    dept: "IT Help Desk",
    title: "Reply-All Apocalypse",
    body: "Mina Thread's 'Direct Delivery' script accidentally emailed fourteen freshmen directly into the duck pond. Worse, someone just hit Reply All with 'Unsubscribe.'",
    choices: [
      {
        label: "Rename the pond 'Hybrid Learning Basin'",
        fx: { credits: 65, tuition: 3, liability: 6, accred: 3, bodies: 0, favor: { lux: 2, mina: 2 } },
        outcome: "Parents loved the word 'Hybrid.' Three ducks now hold minor degrees in Communications.",
      },
      {
        label: "Pull the server plug with a broom",
        fx: { credits: 20, tuition: 0, liability: 9, accred: -2, bodies: 0, favor: { mina: -1, rusk: 2 } },
        outcome: "The freshmen stayed damp, the firewall screamed in Latin, and Kevin's email signature somehow got promoted to Provost.",
      },
      {
        label: "Send a follow-up survey on pond satisfaction",
        fx: { credits: 45, tuition: 1, liability: 4, accred: 4, bodies: 0, favor: { yuki: 2, madison: 2 } },
        outcome: "Average rating: 3.4 stars. Main complaint: 'The mallards are strict graders.'",
      },
    ],
  },
  {
    id: "inc_vending",
    code: "MS-277",
    dept: "Student Union B1",
    title: "Rebellious Vending Machine",
    body: "B4 chips got stuck again. War kicked the machine twice, Luna tried to shield it with telekinesis, and now the machine is levitating and charging convenience fees for eye contact.",
    choices: [
      {
        label: "Partner with it on a Campus FinTech pilot",
        fx: { credits: 90, tuition: 2, liability: 7, accred: 2, bodies: 0, favor: { lux: 3, conquest: 1 } },
        outcome: "It took 12% equity in the cafeteria and dispensed three bags of stale pretzels as a dividend.",
      },
      {
        label: "Unplug it and hope it dies quietly",
        fx: { credits: 25, tuition: 0, liability: 5, accred: 0, bodies: 0, favor: { yuki: 1, death: 1 } },
        outcome: "It had no cord. It laughed in quarters. Luna stood by the math.",
      },
      {
        label: "Offer it Kevin's lunch money as tribute",
        fx: { credits: 40, tuition: 0, liability: 3, accred: 1, bodies: 0, favor: { kevin: -2, war: 1 } },
        outcome: "It spat out a single warm Dorito and settled back onto its feet like a satisfied gargoyle.",
      },
    ],
  },
  {
    id: "inc_cupcake",
    code: "MS-291",
    dept: "Quad Gazebo",
    title: "Unauthorized Friendship Bakery",
    body: "Madison baked 400 pumpkin cupcakes labeled 'Mandatory Joy.' Three campus police officers are now holding hands and weeping about how deeply they appreciate the concept of hallways.",
    choices: [
      {
        label: "Confiscate them for the Alumni Fundraiser",
        fx: { credits: 85, tuition: 2, liability: 6, accred: 2, bodies: 0, favor: { lux: 2, madison: 2 } },
        outcome: "Donations broke a 40-year record. One alumnus wept and endowed a fountain shaped like a hug.",
      },
      {
        label: "Have Saffron Bell bake antidote garlic bread",
        fx: { credits: 35, tuition: 0, liability: 1, accred: 5, bodies: 0, favor: { saffron: 3, rusk: 2, madison: -1 } },
        outcome: "The butter was phenomenal. The officers immediately resumed writing parking tickets with fierce clarity.",
      },
      {
        label: "Let the compulsion run until midterms",
        fx: { credits: 50, tuition: 3, liability: 14, accred: -4, bodies: 0, favor: { madison: 3, yuki: -2 } },
        outcome: "Dropout rates hit 0.0% because nobody could bear to hurt the building's feelings.",
      },
    ],
  },
  {
    id: "inc_chem",
    code: "MS-308",
    dept: "Chemistry Wing 3F",
    title: "Localized Atmospheric Incident",
    body: "Third-floor Chemistry now has its own barometric pressure, occasional frogs, and a tiny thundercloud hovering exclusively over a TA who didn't curve the midterm.",
    choices: [
      {
        label: "Sell Campus Umbrellas for $45 each",
        fx: { credits: 90, tuition: 2, liability: 6, accred: 1, bodies: 0, favor: { lux: 2, velvette: 2 } },
        outcome: "Sold out by noon. They don't stop the frogs, which is technically covered in the fine print.",
      },
      {
        label: "Rebrand it 'Climate Simulation Lab'",
        fx: { credits: 60, tuition: 1, liability: 4, accred: 6, bodies: 0, favor: { yuki: 2, conquest: 1 } },
        outcome: "A national science magazine called it 'boldly immersive.' The TA bought a raincoat.",
      },
      {
        label: "Tell the TA to curve the damn test",
        fx: { credits: 25, tuition: 0, liability: 2, accred: 2, bodies: 0, favor: { kevin: 2, saffron: 1 } },
        outcome: "The cloud apologized with a gentle drizzle and wandered down to hover over the Bursar's car.",
      },
    ],
  },
  {
    id: "inc_parents",
    code: "MS-325",
    dept: "Main Quad",
    title: "Parents' Night Tour",
    body: "A busload of mortal parents noticed the tour guide is a hollow suit of armor blowing a brass whistle and asked why the orientation packet includes a blood-type checkbox.",
    choices: [
      {
        label: "Tell them it's for 'Custom Merch Sizing'",
        fx: { credits: 70, tuition: 3, liability: 8, accred: 2, bodies: 0, favor: { lux: 3, velvette: 1 } },
        outcome: "Two dads bought hoodies in O-Negative. Nobody asked a second question.",
      },
      {
        label: "Distract them with Kevin's dad's pasta salad",
        fx: { credits: 35, tuition: 0, liability: 2, accred: 4, bodies: 0, favor: { kevin: 3, saffron: 2 } },
        outcome: "The pasta salad was alarmingly good. Three moms complimented the East Stairwell's bone structure.",
      },
      {
        label: "Hand out laminated waivers and free tote bags",
        fx: { credits: 55, tuition: 1, liability: 5, accred: 3, bodies: 0, favor: { yuki: 2, death: 1 } },
        outcome: "The tote bags said 'I Survived Orientation (So Far).' Massive hit on Instagram.",
      },
    ],
  },
  {
    id: "inc_radiator",
    code: "MS-340",
    dept: "Dorm B",
    title: "Radiator Unionization",
    body: "The creature living inside Dorm B's cast-iron radiator formed a bargaining unit, demanded 4% cost-of-living adjustments, and is threatening to bang pipes until Tuesday stops existing.",
    choices: [
      {
        label: "Offer it adjunct faculty title & zero pay",
        fx: { credits: 65, tuition: 1, liability: 4, accred: 5, bodies: 0, favor: { lux: 2, yuki: 2 } },
        outcome: "It wept steam tears of pride and immediately canceled its own office hours.",
      },
      {
        label: "Send Death to audit its HR paperwork",
        fx: { credits: 45, tuition: 0, liability: 6, accred: 3, bodies: 0, favor: { death: 3, conquest: 1 } },
        outcome: "Death found 19 missing I-9 forms from 1894. The radiator agreed to clank at a polite mezzanine volume.",
      },
      {
        label: "Turn the heat down out of spite",
        fx: { credits: 20, tuition: 0, liability: 14, accred: -4, bodies: 1, favor: { war: 1, velvette: 2 } },
        outcome: "It retaliated by turning Dorm B into a light freezer. One sophomore is now a seasonal garnish.",
      },
    ],
  },
  {
    id: "inc_ghost",
    code: "MS-356",
    dept: "Alumni Library",
    title: "Overdue Grimoire from 1794",
    body: "Bartholomew (Class of 1794) tried to return a screaming leather textbook with a 232-year late fee. The barcode scanner is weeping black ink.",
    choices: [
      {
        label: "Compound the late fee at 8% APR",
        fx: { credits: 110, tuition: 2, liability: 7, accred: 0, bodies: 0, favor: { lux: 3, conquest: 2 } },
        outcome: "Bartholomew now owes Blackwood three haunted acres and a horse. He fainted back into his portrait.",
      },
      {
        label: "Waive the fee in exchange for a guest lecture",
        fx: { credits: 45, tuition: 0, liability: 2, accred: 6, bodies: 0, favor: { yuki: 2, mina: 2 } },
        outcome: "His lecture 'Avoiding Cholera & Other Midterms' got a standing ovation.",
      },
      {
        label: "Trade it to Famine for her lunch silence",
        fx: { credits: 30, tuition: 0, liability: 9, accred: -2, bodies: 0, favor: { famine: 2, death: 1 } },
        outcome: "The grimoire tasted like 'damp parchment and hubris,' according to Famine. Late fee resolved.",
      },
    ],
  },
  {
    id: "inc_parking",
    code: "MS-372",
    dept: "Lot C (Cursed)",
    title: "Four Horsemen Parking Dispute",
    body: "Conquest parked her pale horse sideways across three faculty spots. Sgt. Rusk refuses to tow it until someone explains what jurisdiction 'Apocalypse' falls under.",
    choices: [
      {
        label: "Boot the horse & print a $95 ticket",
        fx: { credits: 75, tuition: 1, liability: 12, accred: 1, bodies: 0, favor: { rusk: 3, conquest: -2 } },
        outcome: "The horse looked genuinely offended. Conquest paid the fine in ancient Roman silver and glared for six minutes.",
      },
      {
        label: "Sell 'Reserved for End Times' permits",
        fx: { credits: 95, tuition: 3, liability: 5, accred: 2, bodies: 0, favor: { lux: 3, conquest: 2 } },
        outcome: "All four Horsemen subscribed annually. Best quarter Parking Services ever had.",
      },
      {
        label: "Declare Lot C 'Free-Range Transportation'",
        fx: { credits: 25, tuition: 0, liability: 8, accred: -1, bodies: 0, favor: { war: 2, kevin: 1 } },
        outcome: "Kevin immediately got kicked by a miniature pony. He says the pony seemed stressed.",
      },
    ],
  },
  {
    id: "inc_coffee",
    code: "MS-390",
    dept: "Student Union Cafe",
    title: "Hellfire Espresso Experiment",
    body: "Violet Cinder attempted to flash-roast espresso beans using a containment-grade hellfire Bunsen burner. The latte tastes incredible, but everyone who drinks it briefly sees next Tuesday.",
    choices: [
      {
        label: "Patent it as 'Predictive Roast' ($9.50)",
        fx: { credits: 100, tuition: 2, liability: 9, accred: 1, bodies: 0, favor: { lux: 3, velvette: 2 } },
        outcome: "Midterm scores jumped 18% because students saw the test answers in the foam.",
      },
      {
        label: "Have Imani ban open flames behind the bar",
        fx: { credits: 30, tuition: 0, liability: 1, accred: 4, bodies: 0, favor: { yuki: 2, saffron: 2 } },
        outcome: "Order restored. One-leaf latte art resumed. Nobody knows Tuesday anymore.",
      },
      {
        label: "Serve it exclusively to the Accreditation Board",
        fx: { credits: 60, tuition: 1, liability: 11, accred: 5, bodies: 0, favor: { death: 1, velvette: 3 } },
        outcome: "They saw their own future parking tickets and approved Blackwood's budget instantly.",
      },
    ],
  },
  {
    id: "inc_elevator",
    code: "MS-404",
    dept: "Bell Tower West",
    title: "Floor 13 Is Not On The Map",
    body: "The elevator stopped on a floor labeled only with a shrugging emoji. Inside is an empty office where a typewriter is actively finishing your obituary with astonishingly fair punctuation.",
    choices: [
      {
        label: "Correct two typos and take the stairs",
        fx: { credits: 35, tuition: 0, liability: 3, accred: 3, bodies: 0, favor: { yuki: 2, death: 2 } },
        outcome: "The typewriter chimed politely and upgraded your cause of death from 'clumsy' to 'ironic'.",
      },
      {
        label: "Rent the floor out as luxury studio housing",
        fx: { credits: 120, tuition: 4, liability: 13, accred: -2, bodies: 1, favor: { lux: 3, conquest: 1 } },
        outcome: "Sold in ten minutes as 'Minimalist Co-Living.' The tenant only complained about the ominous semicolon.",
      },
      {
        label: "Assign Kevin to live down there temporarily",
        fx: { credits: 40, tuition: 0, liability: 4, accred: 0, bodies: 0, favor: { kevin: -1, velvette: 2 } },
        outcome: "He brought a mini-fridge and complimented the lighting. The typewriter got confused and gave up.",
      },
    ],
  },
  {
    id: "inc_club",
    code: "MS-419",
    dept: "Auditorium Stage",
    title: "The Choir Walkout",
    body: "Blackwood's student choir resigned mid-harmony. Their unfinished chord is still hanging in the rafters, slowly opening trapdoors whenever anyone clears their throat.",
    choices: [
      {
        label: "Sell tickets to 'Interactive Trapdoor Opera'",
        fx: { credits: 85, tuition: 2, liability: 10, accred: 3, bodies: 1, favor: { lux: 2, velvette: 3 } },
        outcome: "Two patrons dropped into the sub-basement and gave it four stars for immersion.",
      },
      {
        label: "Bribe the altos with real coffee & dental",
        fx: { credits: -20, tuition: 1, liability: 1, accred: 6, bodies: 0, favor: { yuki: 3, saffron: 2 } },
        outcome: "They sang the resolving chord, snapped four trapdoors shut, and asked for a spring raise.",
      },
      {
        label: "Let Kevin hum the ending note",
        fx: { credits: 25, tuition: 0, liability: 15, accred: -5, bodies: 0, favor: { kevin: 1, death: 2 } },
        outcome: "Kevin was flat by a tritone. A broom closet briefly swapped zip codes with Des Moines.",
      },
    ],
  },
  {
    id: "inc_mascot",
    code: "MS-433",
    dept: "Stadium Tunnel",
    title: "Murder-Football Halftime Incident",
    body: "The opposing mascot challenged our gargoyle to a shirtless bare-knuckle debate on campus funding. The referees are hiding behind the nacho stand.",
    choices: [
      {
        label: "Air it live on Pay-Per-View",
        fx: { credits: 115, tuition: 3, liability: 11, accred: 1, bodies: 1, favor: { war: 3, lux: 2 } },
        outcome: "Record streaming numbers. Our gargoyle lost a wingtip but won the zoning argument.",
      },
      {
        label: "Have Sgt. Rusk issue a noise citation",
        fx: { credits: 40, tuition: 0, liability: 3, accred: 4, bodies: 0, favor: { rusk: 3, yuki: 1 } },
        outcome: "She confiscated both mascots' megaphones and told everyone to finish their essays.",
      },
      {
        label: "Send Madison out with a friendship banner",
        fx: { credits: 50, tuition: 1, liability: 6, accred: 3, bodies: 0, favor: { madison: 3, famine: 1 } },
        outcome: "The mascots are now engaged. The wedding is registered at Mortality Services.",
      },
    ],
  },
  {
    id: "inc_midterm",
    code: "MS-450",
    dept: "Registrar Vault",
    title: "Last Semester Refuses To Leave",
    body: "Fall Semester refuses to yield to Spring Semester. Freshmen are attending two competing midterms simultaneously in the same chair, and time is charging an overdraft fee.",
    choices: [
      {
        label: "Bill everyone for BOTH semesters at once",
        fx: { credits: 130, tuition: 5, liability: 14, accred: -4, bodies: 0, favor: { lux: 4, conquest: 2 } },
        outcome: "Blackwood hit Q4 profitability in a single Tuesday. Several sophomores aged into tenure.",
      },
      {
        label: "Reset the campus bell with a wrench",
        fx: { credits: 30, tuition: 0, liability: 7, accred: 3, bodies: 0, favor: { velvette: 3, mina: 1 } },
        outcome: "Velvette swung twice. Spring arrived immediately, slightly dented and apologetic.",
      },
      {
        label: "Hold a joint commencement for both",
        fx: { credits: 60, tuition: 1, liability: 5, accred: 6, bodies: 0, favor: { yuki: 2, death: 2 } },
        outcome: "Everyone received a diploma stamped 'PROBABLY'. The alumni office is thrilled.",
      },
    ],
  },
  {
    id: "inc_obit",
    code: "MS-462",
    dept: "Student Newspaper Office",
    title: "Tomorrow's Obituary Printed Early",
    body: "The Blackwood Gazette accidentally ran Friday's obituary page on Wednesday. Three sophomores are furious—not about dying, mostly about the unflattering yearbook photo.",
    choices: [
      {
        label: "Charge $15 for a headshot upgrade",
        fx: { credits: 85, tuition: 1, liability: 6, accred: 2, bodies: 0, favor: { lux: 3, velvette: 1 } },
        outcome: "All three paid immediately with campus dining cash. One requested better lighting on his epitaph.",
      },
      {
        label: "Redesignate Page 4 as 'Speculative Fiction'",
        fx: { credits: 45, tuition: 0, liability: 4, accred: 5, bodies: 0, favor: { yuki: 2, sasha: 2 } },
        outcome: "Legal approved it in ninety seconds. The Gazette won a regional satire prize.",
      },
      {
        label: "Have Death cross out the names with red pen",
        fx: { credits: 30, tuition: 0, liability: 9, accred: 1, bodies: 0, favor: { death: 3, kevin: 2 } },
        outcome: "She crossed out two, paused on Kevin's, sighed, and wrote 'unlikely, unfortunately.'",
      },
    ],
  },
  {
    id: "inc_wellness",
    code: "MS-478",
    dept: "Faculty Lounge",
    title: "The Corporate Wellness Consultant",
    body: "The Board hired an outside consultant named Brenda who keeps saying 'synergize your trauma' and handed War a stress ball shaped like a tiny house.",
    choices: [
      {
        label: "Let Brenda lead a 5-minute trust fall with Death",
        fx: { credits: 50, tuition: 1, liability: 11, accred: -2, bodies: 1, favor: { death: 3, war: 2 } },
        outcome: "Death did not catch her. Death did catch her clipboard and invoiced her estate for consulting.",
      },
      {
        label: "Feed Brenda one of Madison's cupcakes",
        fx: { credits: 65, tuition: 2, liability: 5, accred: 4, bodies: 0, favor: { madison: 3, lux: 1 } },
        outcome: "She is now weeping happily in a cardigan, muttering about how supportive the stairwell feels.",
      },
      {
        label: "Offer her a complimentary coatroom tour",
        fx: { credits: 90, tuition: 2, liability: 6, accred: 3, bodies: 0, favor: { lux: 3, conquest: 2 } },
        outcome: "The two inspectors moved over slightly to make room. Brenda's mint budget has been approved.",
      },
    ],
  },
  {
    id: "inc_meat",
    code: "MS-490",
    dept: "Main Cafeteria",
    title: "Mystery Meat Filed a Grievance",
    body: "Thursday's Salisbury steak formed a committee, demanded better gravy representation, and refused to be scooped onto plastic trays until someone identifies what animal it came from.",
    choices: [
      {
        label: "Let Famine arbitrate the tasting panel",
        fx: { credits: 45, tuition: 0, liability: 8, accred: 0, bodies: 0, favor: { famine: 4, saffron: 1 } },
        outcome: "Famine ate the committee, the gavel, and two napkins. Grievance withdrawn due to lack of quorum.",
      },
      {
        label: "Call it 'Plant-Based Adjacent' (+$3)",
        fx: { credits: 95, tuition: 2, liability: 4, accred: 2, bodies: 0, favor: { lux: 3, yuki: 1 } },
        outcome: "Sustainability club gave the cafeteria a bronze leaf sticker. Nobody looked under the gravy.",
      },
      {
        label: "Replace it with Saffron's garlic bread",
        fx: { credits: -10, tuition: 0, liability: 0, accred: 7, bodies: 0, favor: { saffron: 4, rusk: 2 } },
        outcome: "Campus morale hit an all-time high of 11%. A sophomore actually smiled without being bribed.",
      },
    ],
  },
  {
    id: "inc_bell",
    code: "MS-503",
    dept: "Bell Tower",
    title: "Heckling Bell Tower",
    body: "Blackwood's 1891 carillon stopped ringing the hour and started shouting personalized insecurities at students running late to 8 AM lectures.",
    choices: [
      {
        label: "Monetize it as 'Personalized Motivation'",
        fx: { credits: 75, tuition: 2, liability: 5, accred: 2, bodies: 0, favor: { lux: 2, velvette: 2 } },
        outcome: "Freshman tardiness dropped 40%. Self-esteem dropped 65%. Net win according to the Dean.",
      },
      {
        label: "Send Kevin up to apologize to the bell",
        fx: { credits: 25, tuition: 0, liability: 9, accred: -1, bodies: 0, favor: { kevin: 2, death: 1 } },
        outcome: "Kevin complimented its patina. The bell rang a soft C-major chord and hasn't insulted him since.",
      },
      {
        label: "Mute it with Velvette's heavy stapler",
        fx: { credits: 40, tuition: 0, liability: 6, accred: 3, bodies: 0, favor: { velvette: 3, yuki: 2 } },
        outcome: "She didn't even climb the stairs. Just threw the stapler accurately from the quad. Total silence.",
      },
    ],
  },
  {
    id: "inc_wifi",
    code: "MS-516",
    dept: "IT Server Closet",
    title: "Enlightened Campus Wi-Fi",
    body: "Blackwood-Guest achieved mild sentience during a thunderstorm. It now blocks Moodle until you type a sincere apology to your mother and refuses to stream anything depressing.",
    choices: [
      {
        label: "Bundle 'Spiritual Bandwidth' into tuition",
        fx: { credits: 105, tuition: 3, liability: 4, accred: 3, bodies: 0, favor: { lux: 3, mina: 2 } },
        outcome: "Parents applauded the sudden burst of polite text messages. Enrollment queries spiked.",
      },
      {
        label: "Let Mina negotiate using raw HTML",
        fx: { credits: 45, tuition: 0, liability: 2, accred: 5, bodies: 0, favor: { mina: 3, yuki: 2 } },
        outcome: "The router agreed to serve homework at 300 Mbps if nobody opens a single PowerPoint with Comic Sans.",
      },
      {
        label: "Unplug the Ethernet cable with a fork",
        fx: { credits: 15, tuition: 0, liability: 14, accred: -4, bodies: 1, favor: { war: 1, death: 2 } },
        outcome: "One intern's hair is now a permanent Tesla coil. The Wi-Fi forgave us anyway.",
      },
    ],
  },
  {
    id: "inc_quad",
    code: "MS-529",
    dept: "South Quad",
    title: "Someone Sold the Quad",
    body: "As a 'senior prank,' three finance majors listed the South Quad as an NFT-adjacent parking lot and sold it to a private equity firm that is now installing velvet ropes around the grass.",
    choices: [
      {
        label: "Sell the firm the East Stairwell too",
        fx: { credits: 150, tuition: 2, liability: 12, accred: -3, bodies: 1, favor: { lux: 4, sasha: 2 } },
        outcome: "Two VPs vanished during the property walkthrough. Deal voided, deposit retained.",
      },
      {
        label: "Have Sasha void the deed on a typo",
        fx: { credits: 70, tuition: 0, liability: 2, accred: 6, bodies: 0, favor: { sasha: 4, yuki: 2 } },
        outcome: "They spelled 'Blackwood' without the 'w.' Sasha reclaimed the grass and their lunch money.",
      },
      {
        label: "Charge students $4 to look at the lawn",
        fx: { credits: 85, tuition: 3, liability: 6, accred: 1, bodies: 0, favor: { conquest: 3, lux: 2 } },
        outcome: "A new revenue stream was born. The finance majors received honorary degrees in Extortion.",
      },
    ],
  },
  {
    id: "inc_tax",
    code: "MS-542",
    dept: "Sub-Basement 4",
    title: "Offshore Tax Haven Below Gym",
    body: "Beneath the weight room, an abandoned boiler room declared sovereign status, opened a Cayman-style checking account, and is offering 0% APR on soul collateral.",
    choices: [
      {
        label: "Transfer the Endowment down there immediately",
        fx: { credits: 140, tuition: 1, liability: 10, accred: -2, bodies: 0, favor: { lux: 3, conquest: 3 } },
        outcome: "Quarterly yield jumped 22%. The boiler now wears a tiny silk tie.",
      },
      {
        label: "Have Sgt. Rusk tape a jurisdictional notice",
        fx: { credits: 35, tuition: 0, liability: 3, accred: 5, bodies: 0, favor: { rusk: 3, yuki: 1 } },
        outcome: "She wrote 'Knock it off' on neon yellow paper. The boiler reluctantly resumed heating the locker room.",
      },
      {
        label: "Send Death to audit their shell corporations",
        fx: { credits: 80, tuition: 0, liability: 4, accred: 6, bodies: 0, favor: { death: 3, sasha: 2 } },
        outcome: "Turns out three of the LLCs were registered under Kevin's middle name. He didn't even know.",
      },
    ],
  },
  {
    id: "inc_gargoyle",
    code: "MS-555",
    dept: "Dorm A Roof",
    title: "Emotional Support Gargoyle",
    body: "A sophomore registered a 900-pound weeping limestone gargoyle as an emotional support animal. It keeps cracking the stairwell tiles and sitting on freshmen who sigh too loudly.",
    choices: [
      {
        label: "Approve it with a $600 Pet Deposit",
        fx: { credits: 95, tuition: 2, liability: 7, accred: 3, bodies: 0, favor: { lux: 2, madison: 2 } },
        outcome: "The gargoyle got a tiny neon vest that says 'WORKING.' Campus crime fell to zero.",
      },
      {
        label: "Assign it to guard the coatroom door",
        fx: { credits: 55, tuition: 0, liability: 3, accred: 6, bodies: 0, favor: { conquest: 3, death: 1 } },
        outcome: "The inspectors stopped knocking immediately. Best hire of the semester.",
      },
      {
        label: "Let Violet test if it's fireproof",
        fx: { credits: 25, tuition: 0, liability: 13, accred: -4, bodies: 0, favor: { violet: 3, war: 2 } },
        outcome: "It is very fireproof. Dorm A's curtains, however, are now a warm memory.",
      },
    ],
  },
  {
    id: "inc_eval",
    code: "MS-568",
    dept: "Dean's Drop Box",
    title: "Course Evaluations in Blood",
    body: "Someone submitted their Intro to Necromancy evaluation in genuine arterial ink. Worse, the handwriting is neat and they gave the professor four stars.",
    choices: [
      {
        label: "Frame it as 'Passionate Student Feedback'",
        fx: { credits: 60, tuition: 1, liability: 6, accred: 3, bodies: 0, favor: { lux: 2, velvette: 2 } },
        outcome: "It now hangs outside the Admissions Office. Tours linger twice as long.",
      },
      {
        label: "Check if it's actually cranberry sauce",
        fx: { credits: 35, tuition: 0, liability: 2, accred: 5, bodies: 0, favor: { saffron: 2, yuki: 2 } },
        outcome: "50% cranberry, 50% ink. Very autumnal. Case closed.",
      },
      {
        label: "Give the student automatic extra credit",
        fx: { credits: 40, tuition: 0, liability: 5, accred: 1, bodies: 0, favor: { violet: 2, luna: 2 } },
        outcome: "Three more students bled onto their scantrons hoping for a curve. HR is tired.",
      },
    ],
  },
  {
    id: "inc_float",
    code: "MS-581",
    dept: "Homecoming Parade Route",
    title: "Territorial Homecoming Float",
    body: "The marching band's papier-mâché dragon float developed territorial instincts, ate the Student Council golf cart, and is circling the fountain demanding snacks.",
    choices: [
      {
        label: "Charge $10 for 'Dragon Safari Rides'",
        fx: { credits: 110, tuition: 2, liability: 11, accred: 0, bodies: 1, favor: { lux: 3, war: 2 } },
        outcome: "Alumni loved it. One trustee lost a loafer and immediately wrote a bigger check.",
      },
      {
        label: "Have War wrestle it for dominance",
        fx: { credits: 50, tuition: 0, liability: 9, accred: -1, bodies: 0, favor: { war: 4, famine: 1 } },
        outcome: "War suplexed the crepe paper into a polite heap. The fountain applauded.",
      },
      {
        label: "Rewind 3 seconds with Luna Voss",
        fx: { credits: 45, tuition: 0, liability: 2, accred: 6, bodies: 0, favor: { luna: 4, yuki: 1 } },
        outcome: "She gently steered it into a quiet alley before it saw the golf cart. Crisp math.",
      },
    ],
  },
  {
    id: "inc_donor",
    code: "MS-594",
    dept: "Advancement Office",
    title: "Ghost Donor Wants Naming Rights",
    body: "Lord Harold (d. 1848) wired forty gold doubloons from the afterlife and demanded the freshman library be renamed 'Harold's Wet Crypt of Quiet Reflection.'",
    choices: [
      {
        label: "Accept the doubloons & order the brass plaque",
        fx: { credits: 135, tuition: 1, liability: 5, accred: 4, bodies: 0, favor: { lux: 3, death: 2 } },
        outcome: "Students actually study quieter when the plaque subtly sweats mist.",
      },
      {
        label: "Offer him 'Harold's Study Nook' for double",
        fx: { credits: 165, tuition: 2, liability: 4, accred: 3, bodies: 0, favor: { lux: 4, sasha: 2 } },
        outcome: "He haggled for twenty minutes, tipped his hat, and paid in Spanish silver.",
      },
      {
        label: "Have Imani ban him from the café line",
        fx: { credits: 30, tuition: 0, liability: 1, accred: 5, bodies: 0, favor: { imani: 3, yuki: 2 } },
        outcome: "No scythe needed. Imani poured one-leaf latte art and Harold vanished respectfully.",
      },
    ],
  },
  {
    id: "inc_alarm",
    code: "MS-608",
    dept: "All Campus Corridors",
    title: "Passive-Aggressive Fire Alarm",
    body: "Instead of ringing, the campus fire alarm now emits a deep disappointed sigh and broadcasts 'Honestly, you guys never listen to me anyway' while small embers drift past.",
    choices: [
      {
        label: "Upgrade it to a sarcastic baritone voice",
        fx: { credits: 70, tuition: 2, liability: 7, accred: 2, bodies: 0, favor: { velvette: 3, mina: 2 } },
        outcome: "Evacuations sped up by 300% just to make it stop lecturing everyone.",
      },
      {
        label: "Hand out fire extinguishers with smiley stickers",
        fx: { credits: 45, tuition: 0, liability: 3, accred: 5, bodies: 0, favor: { madison: 3, rusk: 1 } },
        outcome: "The stickers melted immediately, but the optimism lingered beautifully.",
      },
      {
        label: "Declare it a 'Performance Art Installation'",
        fx: { credits: 65, tuition: 1, liability: 6, accred: 4, bodies: 0, favor: { lux: 2, luna: 2 } },
        outcome: "A visiting critic wept and called it 'a brave indictment of evacuation culture.'",
      },
    ],
  },
  {
    id: "inc_roommate",
    code: "MS-621",
    dept: "Dorm C Housing",
    title: "Roommate From 1924 Refuses to Swap",
    body: "A freshman discovered her assigned roommate is a translucent jazz flapper who keeps moving the radiator and insisting tuition is 'fourteen dollars and a firm handshake.'",
    choices: [
      {
        label: "Bill the flapper retroactive inflation since 1924",
        fx: { credits: 120, tuition: 2, liability: 6, accred: 2, bodies: 0, favor: { lux: 3, sasha: 2 } },
        outcome: "She tipped her cloche hat, paid in vintage silver certificates, and vanished politely.",
      },
      {
        label: "List it as 'Living History Suite' (+$800)",
        fx: { credits: 95, tuition: 3, liability: 4, accred: 3, bodies: 0, favor: { conquest: 2, lux: 2 } },
        outcome: "Waitlist hit forty freshmen by sundown. The Charleston lessons are mandatory.",
      },
      {
        label: "Send Saffron up with warm garlic bread",
        fx: { credits: 30, tuition: 0, liability: 1, accred: 5, bodies: 0, favor: { saffron: 3, yuki: 2 } },
        outcome: "The flapper cried tears of buttered nostalgia and agreed to turn off the phonograph by midnight.",
      },
    ],
  },
  {
    id: "inc_yearbook",
    code: "MS-634",
    dept: "Photography Studio",
    title: "Picture Day Blinked Into Next Week",
    body: "The new flashbulb camera accidentally photographed students' futures instead of their faces. Half the senior class looks tired, and Kevin's photo is just a brass tuba.",
    choices: [
      {
        label: "Sell the prints as 'Premium Career Advising'",
        fx: { credits: 90, tuition: 1, liability: 5, accred: 3, bodies: 0, favor: { lux: 3, velvette: 1 } },
        outcome: "Parents gladly paid $65 for the glossy 8x10 package. Nobody framed the tuba.",
      },
      {
        label: "Re-shoot everything with Luna rewinding blinks",
        fx: { credits: 45, tuition: 0, liability: 1, accred: 6, bodies: 0, favor: { luna: 3, yuki: 2 } },
        outcome: "Crisp lighting, zero existential spoilers. Best yearbook since 1987.",
      },
      {
        label: "Destroy the negatives in Violet's Bunsen burner",
        fx: { credits: 25, tuition: 0, liability: 10, accred: -2, bodies: 0, favor: { violet: 3, death: 1 } },
        outcome: "Three smoke alarms died quietly of embarrassment. Problem mostly cremated.",
      },
    ],
  },
  {
    id: "inc_library_shh",
    code: "MS-647",
    dept: "Quiet Floor (4F)",
    title: "The Librarian Shushed a Thunderclap",
    body: "The Night Librarian got so furious at Chem 3F's thunder drifting downstairs that she shushed a bolt of lightning. Now all spoken words on Floor 4 are billed by the syllable.",
    choices: [
      {
        label: "Charge $2 per syllable during finals week",
        fx: { credits: 115, tuition: 2, liability: 4, accred: 3, bodies: 0, favor: { lux: 3, conquest: 2 } },
        outcome: "GPA rose 0.4 points because nobody could afford to complain.",
      },
      {
        label: "Issue students tiny whiteboards & chalk",
        fx: { credits: 35, tuition: 0, liability: 1, accred: 5, bodies: 0, favor: { yuki: 2, imani: 2 } },
        outcome: "Kevin still wrote 'OOPS' in 40-point font, which somehow triggered a whisper fine.",
      },
      {
        label: "Send War up to negotiate a truce",
        fx: { credits: 25, tuition: 0, liability: 12, accred: -4, bodies: 0, favor: { war: 2, death: 1 } },
        outcome: "War whispered for the first time in centuries. Honestly, it was more terrifying.",
      },
    ],
  },
  {
    id: "inc_escort",
    code: "MS-660",
    dept: "West Archway",
    title: "Emotional Support Necromancer",
    body: "A transfer student brought a licensed necromancer to class claiming 'he helps me feel grounded.' The professor stopped lecturing when the desk skeleton raised its hand.",
    choices: [
      {
        label: "Charge the skeleton half-tuition (Audit Rate)",
        fx: { credits: 85, tuition: 2, liability: 6, accred: 2, bodies: 0, favor: { lux: 3, death: 2 } },
        outcome: "Gary the Skeleton turned in the cleanest bibliography in the entire department.",
      },
      {
        label: "Check his vaccination & waiver paperwork",
        fx: { credits: 45, tuition: 0, liability: 2, accred: 6, bodies: 0, favor: { sasha: 3, rusk: 2 } },
        outcome: "Everything was notarized cleanly except his calcium intake.",
      },
      {
        label: "Assign him to monitor the East Stairwell",
        fx: { credits: 50, tuition: 0, liability: 4, accred: 4, bodies: 0, favor: { conquest: 2, yuki: 2 } },
        outcome: "Stairwell biting dropped 30% out of sheer skeletal peer pressure.",
      },
    ],
  },
  {
    id: "inc_bakeoff",
    code: "MS-673",
    dept: "Quad Tent",
    title: "Blackwood Annual Bake-Off Crisis",
    body: "Madison entered 'Mandatory Friendship Brownies,' Violet entered 'Flambéed Brioche,' and Kevin entered a foil-wrapped casserole dish from under Dorm B's radiator.",
    choices: [
      {
        label: "Disqualify everyone & confiscate the entry fees",
        fx: { credits: 100, tuition: 1, liability: 7, accred: 1, bodies: 0, favor: { lux: 3, velvette: 2 } },
        outcome: "Famine protested loudly, ate the judging table, and gave the tablecloth a 7/10.",
      },
      {
        label: "Declare Saffron Bell's garlic bread Grand Champion",
        fx: { credits: 40, tuition: 0, liability: 0, accred: 6, bodies: 0, favor: { saffron: 4, imani: 2 } },
        outcome: "First unanimous decision in Blackwood history. Nobody died during dessert.",
      },
      {
        label: "Let the accreditation inspectors judge blind",
        fx: { credits: 70, tuition: 2, liability: 9, accred: 4, bodies: 0, favor: { madison: 3, death: 1 } },
        outcome: "They gave Kevin's radiator pan 'Most Ambitious Ecosystem' and signed the waiver.",
      },
    ],
  },
  {
    id: "inc_gym",
    code: "MS-686",
    dept: "Athletics Complex",
    title: "Haunted Treadmill Runs Backwards",
    body: "Treadmill #4 at the student gym doesn't burn calories—it burns your regrets and gently deposits you back in your 2019 math class.",
    choices: [
      {
        label: "Rebrand it 'Cardio Therapy' (+$25/session)",
        fx: { credits: 90, tuition: 2, liability: 6, accred: 3, bodies: 0, favor: { lux: 3, luna: 2 } },
        outcome: "Booked solid for three months. Several grads corrected old crushes.",
      },
      {
        label: "Disconnect the plug and hang a 'Vibing' sign",
        fx: { credits: 25, tuition: 0, liability: 2, accred: 2, bodies: 0, favor: { yuki: 2, rusk: 1 } },
        outcome: "Nobody noticed the difference. Students just took selfies in front of it.",
      },
      {
        label: "Put Kevin on it for science",
        fx: { credits: 45, tuition: 0, liability: 11, accred: -2, bodies: 0, favor: { kevin: -1, war: 2 } },
        outcome: "He returned holding a 2019 Tamagotchi and two apologies. Completely unharmed.",
      },
    ],
  },
  {
    id: "inc_bus",
    code: "MS-699",
    dept: "North Gate Loop",
    title: "Campus Shuttle Drives to Tuesday",
    body: "Route 2B took a sharp left past the fountain and began dropping commuters off on last Tuesday afternoon. Half the passengers are using it to retake their midterm.",
    choices: [
      {
        label: "Launch 'Time-Saver Express' ($12 fare)",
        fx: { credits: 120, tuition: 3, liability: 8, accred: 2, bodies: 0, favor: { lux: 3, conquest: 2 } },
        outcome: "Sold out instantly. Blackwood GPA hit an implausible 3.94.",
      },
      {
        label: "Let Death punch every passenger's transfer ticket",
        fx: { credits: 50, tuition: 0, liability: 3, accred: 5, bodies: 0, favor: { death: 3, mina: 1 } },
        outcome: "She caught three seniors trying to dodge a parking ticket from 2021.",
      },
      {
        label: "Cancel Route 2B and blame leaf accumulation",
        fx: { credits: 30, tuition: 0, liability: 4, accred: 2, bodies: 0, favor: { rusk: 2, yuki: 2 } },
        outcome: "Classic municipal diplomacy. Students walked in crisp silence.",
      },
    ],
  },
  {
    id: "inc_drone",
    code: "MS-712",
    dept: "Engineering Quad",
    title: "Capstone Drone Achieved Petty Grudge",
    body: "A senior robotics drone trained on 'campus optimization' decided the biggest inefficiency is freshmen walking slowly on the sidewalk and began politely swooping at backpacks.",
    choices: [
      {
        label: "Grant it a Campus Police deputy badge",
        fx: { credits: 75, tuition: 1, liability: 7, accred: 3, bodies: 0, favor: { rusk: 3, conquest: 2 } },
        outcome: "Foot traffic efficiency spiked 42%. Only two umbrellas were confiscated.",
      },
      {
        label: "Give the seniors an A+ and a cease-and-desist",
        fx: { credits: 55, tuition: 0, liability: 2, accred: 5, bodies: 0, favor: { sasha: 3, mina: 2 } },
        outcome: "They accepted both silently and landed the drone on a dorm roof.",
      },
      {
        label: "Let Velvette swat it down with a folder",
        fx: { credits: 35, tuition: 0, liability: 5, accred: 2, bodies: 0, favor: { velvette: 3, war: 2 } },
        outcome: "One crisp backhand. The drone apologized in MIDI tones.",
      },
    ],
  },
  {
    id: "inc_plaque",
    code: "MS-725",
    dept: "Founder's Statue",
    title: "Statue Started Leaving Yelp Reviews",
    body: "The bronze statue of Founder Gideon Blackwood (1842) began critiquing student outfits, coffee orders, and campus tour pacing in glowing engraved footnotes.",
    choices: [
      {
        label: "Sell 'Statue-Approved' merch in the gift shop",
        fx: { credits: 95, tuition: 2, liability: 3, accred: 3, bodies: 0, favor: { lux: 3, madison: 2 } },
        outcome: "Hoodies sold out in two hours. Gideon gave the knit quality 4.5 stars.",
      },
      {
        label: "Drape a tarp over him until midterms end",
        fx: { credits: 25, tuition: 0, liability: 2, accred: 3, bodies: 0, favor: { yuki: 2, imani: 1 } },
        outcome: "He mumbled 'derivative' beneath the canvas and went back to judging pigeons.",
      },
      {
        label: "Tell War he insulted her broadsword",
        fx: { credits: 35, tuition: 0, liability: 13, accred: -3, bodies: 0, favor: { war: 3, velvette: 2 } },
        outcome: "Gideon is now a very modern, headless abstract sculpture.",
      },
    ],
  },
  {
    id: "inc_graduation",
    code: "MS-738",
    dept: "Main Lawn",
    title: "Diploma Printer Prints IOUs",
    body: "Due to a firmware glitch, the commencement printer substituted all Latin honors with 'OWES BLACKWOOD ONE (1) FAVOR — NON-TRANSFERABLE.'",
    choices: [
      {
        label: "Keep them! Best alumni leverage in a century",
        fx: { credits: 145, tuition: 3, liability: 9, accred: -2, bodies: 0, favor: { lux: 4, sasha: 3 } },
        outcome: "Already collected three cars, a beach house, and two decent chairs.",
      },
      {
        label: "Stamp 'PROBABLY MAGNA CUM LAUDE' over it",
        fx: { credits: 55, tuition: 0, liability: 3, accred: 5, bodies: 0, favor: { yuki: 2, death: 2 } },
        outcome: "Parents cried with pride. Nobody checked the footnote.",
      },
      {
        label: "Blame Mina's mail-merge script again",
        fx: { credits: 35, tuition: 0, liability: 5, accred: 1, bodies: 0, favor: { mina: -1, rusk: 2 } },
        outcome: "Mina sighed, added a semicolon, and accidentally graduated the duck pond.",
      },
    ],
  },
];

// 14 Darwin Award nominees across 4 categories
const DARWIN_NOMINEES = [
  { id: "dn_kevin_thermos", cat: "Warning Label Cuisine", name: "Kevin", feat: "Microwaved an unmarked stairwell thermos because it 'made a sad noise and looked cold.'", quote: "It stopped making the noise!", risk: "S+", icon: "🫗" },
  { id: "dn_violet_espresso", cat: "Warning Label Cuisine", name: "Violet Cinder", feat: "Flash-roasting espresso beans with a containment-grade hellfire Bunsen burner in Dorm C.", quote: "It was a very dark roast.", risk: "A", icon: "☕" },
  { id: "dn_famine_grimoire", cat: "Warning Label Cuisine", name: "Famine", feat: "Ate an unreturned 1794 necromancy grimoire because 'it smelled like crispy parchment.'", quote: "Needed salt.", risk: "B+", icon: "📕" },
  { id: "dn_war_bar", cat: "Do Not Feed the Architecture", name: "War", feat: "Offered the East Stairwell a protein bar wrapped in barbed wire.", quote: "It looked skinny!", risk: "S", icon: "🍫" },
  { id: "dn_kevin_step", cat: "Do Not Feed the Architecture", name: "Kevin", feat: "Tried to perform CPR on Step 13½ during a fire drill.", quote: "I think I heard a heartbeat!", risk: "S+", icon: "🪜" },
  { id: "dn_conquest_exit", cat: "Do Not Feed the Architecture", name: "Conquest", feat: "Redistricted the auditorium fire exit into a 'members-only foyer' mid-evacuation.", quote: "Look at the symmetry.", risk: "A+", icon: "🚪" },
  { id: "dn_luna_vending", cat: "Physics Betrayal", name: "Luna Voss", feat: "Tested if a telekinetic shield could stop a vending machine already kicked twice by War.", quote: "I stand by the math.", risk: "A", icon: "🥤" },
  { id: "dn_hero_stream", cat: "Physics Betrayal", name: "Captain Hero", feat: "Flexed during an indoor fireworks promo and accidentally set his own cape and followers on fire.", quote: "Did we get the left pec?", risk: "B", icon: "🔥" },
  { id: "dn_mina_pond", cat: "Physics Betrayal", name: "Mina Thread", feat: "Deployed a mail-merge script that emailed 14 live freshmen directly into the duck pond.", quote: "It technically delivered.", risk: "A", icon: "🦆" },
  { id: "dn_kevin_tuba", cat: "Lifetime Still Here", name: "Kevin", feat: "Fell into the orchestra pit while accepting his own Darwin Award and was cushioned by a tuba.", quote: "The tuba caught me!", risk: "S++", icon: "🎺" },
  { id: "dn_chem_wing", cat: "Lifetime Still Here", name: "Chem Wing (3F)", feat: "Legally classified as a local weather pattern since midterms and still charging lab fees.", quote: "*distant thunder & frogs*", risk: "A+", icon: "⛈️" },
  { id: "dn_dorm_b_rad", cat: "Lifetime Still Here", name: "Dorm B Radiator", feat: "Survived three exorcisms, joined the Faculty Senate, and still refuses to heat Room 204.", quote: "*CLANK CLANK*", risk: "B+", icon: "♨️" },
  { id: "dn_madison_vote", cat: "Lifetime Still Here", name: "Madison", feat: "Won Student Council President with 412% turnout after cupcaking the stairwell and Death.", quote: "Yay! Participation ribbons!", risk: "S", icon: "🧁" },
  { id: "dn_turkey_asylum", cat: "Lifetime Still Here", name: "Thanksgiving Turkey", feat: "Opened human eyes at the dinner table and successfully filed for asylum mid-carving.", quote: "My counsel is on the way.", risk: "C", icon: "🦃" },
  { id: "dn_brenda_trust", cat: "Physics Betrayal", name: "Brenda (Consultant)", feat: "Attempted a trust fall in front of the Four Horsemen and lasted 6 minutes 14 seconds.", quote: "Synergize your dread!", risk: "B+", icon: "🧘" },
  { id: "dn_kevin_button", cat: "Warning Label Cuisine", name: "Kevin", feat: "Almost pressed Mina's forbidden Reply-All key inside Lost & Found while wearing two helmets.", quote: "Just wanna see if it clicks!", risk: "S++", icon: "🔴" },
  { id: "dn_gargoyle_vest", cat: "Do Not Feed the Architecture", name: "Dorm A Gargoyle", feat: "Registered as an emotional support animal despite weighing 900 lbs and cracking stairwell tiles.", quote: "*polite limestone wheeze*", risk: "A", icon: "🗿" },
  { id: "dn_bus_tuesday", cat: "Physics Betrayal", name: "Route 2B Shuttle", feat: "Took a left past the fountain and began dropping commuters off on last Tuesday.", quote: "Exact fare only.", risk: "A+", icon: "🚌" },
  { id: "dn_drone_cop", cat: "Do Not Feed the Architecture", name: "Capstone Drone #4", feat: "Achieved sentience and started writing citations for slow freshmen on the sidewalk.", quote: "*aggressive MIDI beep*", risk: "B", icon: "🛸" },
  { id: "dn_gary_skel", cat: "Lifetime Still Here", name: "Gary the Skeleton", feat: "Audited Intro to Necromancy and submitted the cleanest bibliography in the department.", quote: "*quietly rattles pen*", risk: "C+", icon: "🦴" },
];

// 10 unaccredited courses with dark-comedy pop quizzes
const COURSES = [
  {
    id: "bw_101", code: "WAIV 101", title: "Laminated Waiver Redaction", prof: "Yuki", credits: 3, reward: 45,
    q: "A freshman asks why Clause 14 says 'the university reserves the right to reuse your shadow.' What is the correct response?",
    opts: [
      { t: "Tell them to read it in a dimmer room and offer a free pen.", ok: true, msg: "Full credit. Plausible deniability achieved." },
      { t: "Explain the honest legal implications to them.", ok: false, msg: "F. You have been reassigned to the coatroom." },
      { t: "Hand them a second waiver waiving the first waiver.", ok: true, msg: "Bonus credit! Lux just smiled slightly." },
    ],
  },
  {
    id: "bw_102", code: "ARCH 204", title: "East Stairwell Diplomacy", prof: "Death", credits: 4, reward: 55,
    q: "Step 13½ begins humming in B-flat and nudging your ankle. You should:",
    opts: [
      { t: "Maintain brisk posture, say 'good evening,' and keep walking.", ok: true, msg: "Correct. Respect buys three seconds." },
      { t: "Throw Kevin's protein bar at it.", ok: false, msg: "F. You just started a territorial dispute with War." },
      { t: "Ask if it accepts dining swipes.", ok: false, msg: "F. It prefers overdue library books." },
    ],
  },
  {
    id: "bw_103", code: "FOOD 112", title: "Mandatory Gratitude Studies", prof: "Saffron Bell", credits: 2, reward: 40,
    q: "The Thanksgiving turkey demands asylum before the carving fork touches it. Proper protocol is:",
    opts: [
      { t: "Have it sign a meal-plan waiver before granting asylum.", ok: true, msg: "A+. Now it owes us gravy." },
      { t: "Let War cleave the mahogany table in half.", ok: false, msg: "F. Dishes until Easter for you." },
      { t: "Pass the stuffing quietly and pretend you're deaf.", ok: true, msg: "A-. Strong survival instincts." },
    ],
  },
  {
    id: "bw_104", code: "ECON 309", title: "Creative Tuition Hikes", prof: "Lux", credits: 4, reward: 65,
    q: "How do you justify a $420 'Atmospheric Enrichment Fee' after the chem lab exploded?",
    opts: [
      { t: "Call it 'Live Cross-Disciplinary Weather Exposure.'", ok: true, msg: "Dean's List material. Magnificent." },
      { t: "Apologize and issue refunds.", ok: false, msg: "EXPELLED. Wait—no, we don't refund tuition either." },
      { t: "Bundle it with a commemorative umbrella.", ok: true, msg: "A+. Sold out in 20 minutes." },
    ],
  },
  {
    id: "bw_105", code: "BAKE 215", title: "Applied Cupcake Ballistics", prof: "Madison", credits: 3, reward: 50,
    q: "What is the optimal frost-to-compulsion ratio for winning a campus election?",
    opts: [
      { t: "Enough buttercream that even the stairwell votes twice.", ok: true, msg: "Yay! 412% turnout achieved!" },
      { t: "Skip the frosting and debate policy.", ok: false, msg: "F. Nobody read your platform." },
      { t: "Include a tiny paper flag that says 'Bestie!'", ok: true, msg: "A+. Even Death teared up a little." },
    ],
  },
  {
    id: "bw_106", code: "LAW 401", title: "Litigating the Undead", prof: "Sasha", credits: 4, reward: 65,
    q: "A ghost from 1794 insists his tuition check 'is in the mail.' Your move?",
    opts: [
      { t: "Compound interest from 1794 and seize his portrait.", ok: true, msg: "Ruthless. Sasha nodded once." },
      { t: "Accept an heirloom turnip as settlement.", ok: false, msg: "F. Turnips are not legal tender outside Famine's dorm." },
      { t: "Charge him a 'Posthumous Late Convenience Fee.'", ok: true, msg: "A+. He evaporated in shame." },
    ],
  },
  {
    id: "bw_107", code: "COMP 220", title: "IT & Literal Scripting", prof: "Mina Thread", credits: 3, reward: 50,
    q: "You accidentally emailed 14 students into the duck pond. Your first patch note says:",
    opts: [
      { t: "'Added exciting amphibious onboarding workflow.'", ok: true, msg: "Senior Engineer material." },
      { t: "Admit it was a bug in production.", ok: false, msg: "F. Never admit fault in writing." },
      { t: "Disable Reply-All and call it a feature freeze.", ok: true, msg: "A. Mina poured herself more tea." },
    ],
  },
  {
    id: "bw_108", code: "POLI 330", title: "HR for the Four Horsemen", prof: "Death", credits: 3, reward: 55,
    q: "War's labeled yogurt has disappeared from the breakroom fridge. You should:",
    opts: [
      { t: "Quietly lock the copy room and pray for the toner.", ok: true, msg: "A. Sensible triage." },
      { t: "Say 'Maybe someone needed it more than you.'", ok: false, msg: "F. You are now a decorative mural." },
      { t: "Blame the Accreditation Board in the coatroom.", ok: true, msg: "A+. War kicked the coatroom door once and calmed down." },
    ],
  },
  {
    id: "bw_109", code: "SAFE 100", title: "Kevin Containment Lab", prof: "Sgt. Rusk", credits: 2, reward: 40,
    q: "Kevin finds a humming unmarked object in a vent. How many seconds until it becomes a campus emergency?",
    opts: [
      { t: "Four seconds if he has a microwave nearby.", ok: true, msg: "Accurate to the millisecond." },
      { t: "He'll turn it in to Lost & Found safely.", ok: false, msg: "F. Have you met Kevin?" },
      { t: "Negative two seconds—it already bit a tuba.", ok: true, msg: "A+. Sgt. Rusk sighs in approval." },
    ],
  },
  {
    id: "bw_110", code: "ARTS 388", title: "Weaponized Stationery", prof: "Velvette", credits: 3, reward: 60,
    q: "Which office supply provides the cleanest cross-examination at a Student Council hearing?",
    opts: [
      { t: "A silver letter opener and devastating eye contact.", ok: true, msg: "A+. Velvette applauds slowly." },
      { t: "A polite Post-it note.", ok: false, msg: "F. Embarrassing." },
      { t: "A heavy brass stapler loaded with silence.", ok: true, msg: "A. Classic, theatrical, effective." },
    ],
  },
];

// 12 Faculty & Cast Dossiers
const CAST = [
  {
    id: "lux", name: "Lux", role: "Student Council Emperor / Bursar", icon: "🥂", risk: "EXTREME",
    bio: "Turns every campus catastrophe into a gala and a 6% tuition hike before the ambulance finishes turning.",
    lines: [
      "If you're going to die on campus, darling, at least make it theatrical enough for the brochure.",
      "I didn't lock oversight in the coatroom out of malice. I did it for *ambiance*.",
      "We are not 'negligent.' We are 'aggressively curated.'",
      "Honestly, if the stairwell bites you twice, that's a reading comprehension issue.",
    ],
  },
  {
    id: "velvette", name: "Velvette", role: "Chief Corrector & Knife Enthusiast", icon: "🗡️", risk: "EXTREME",
    bio: "Handles rewrites, carving knives, and any committee that forgets to respect the seating chart.",
    lines: [
      "Pass the gravy before it unionizes.",
      "I brought a letter opener, not a threat. Though I am flexible.",
      "Everyone wants 'closure' until I close the door.",
      "Call it a 'hostile audit' one more time and I'll demonstrate.",
    ],
  },
  {
    id: "yuki", name: "Yuki", role: "Mortality Services Intern (Exhausted)", icon: "📋", risk: "MODERATE",
    bio: "Running on black coffee, laminated waivers, and the faint hope of clocking out before the sun explodes.",
    lines: [
      "Everyone gets a waiver. Some of them are laminated. None of them work.",
      "I have a three-hour shift after this and the Reaper threatened to dock my soul.",
      "Please stop asking if the ice bucket is for drinks. It's for reattachments.",
      "My retirement plan is literally 'wait for the meteor to miss me slightly less.'",
    ],
  },
  {
    id: "kevin", name: "Kevin", role: "Statistical Anomaly (Junior)", icon: "🪖", risk: "CATACLYSMIC",
    bio: "Wears a bicycle helmet to formal dinners. Has survived 14 fatal incidents purely by apologizing to inanimate objects.",
    lines: [
      "I'm okay! The tuba caught me!",
      "It was making a sad noise and looked cold, so I put it on popcorn mode.",
      "Wait—is the pan under the radiator in Dorm B *not* green bean casserole?",
      "I tried to return the toaster, but it called me 'son' and bit my sleeve.",
    ],
  },
  {
    id: "death", name: "Death", role: "HR & Ledger Compliance", icon: "💀", risk: "INEVITABLE",
    bio: "Quietly exasperated, refuses to do dishes until Easter, and tracks Kevin's survival odds like a fantasy league.",
    lines: [
      "Do not open that foil, Kevin. There are three civilizations living in that Bechamel.",
      "Ceremony adjourned. Nobody touch anything on the way out. Especially you, Kevin.",
      "I have been on this payroll since 1347 and they still haven't fixed the breakroom printer.",
      "If you die on a Friday afternoon, I am putting you in a folder until Monday.",
    ],
  },
  {
    id: "madison", name: "Madison", role: "Student Council President (412% Vote)", icon: "🧁", risk: "ADORABLY LETHAL",
    bio: "Weaponizes pastel frosted baked goods and aggressive mandatory optimism. Loves zip codes that don't let anyone leave.",
    lines: [
      "Yay! Does everyone get a participation ribbon?",
      "I'm thankful for friendship, and mandatory attendance policies, and locked gates!",
      "Try a pumpkin cupcake! It tastes like agreeing with me!",
      "Nobody's lonely if we legally abolish leaving campus!",
    ],
  },
  {
    id: "war", name: "War", role: "Faculty Meeting Disruptor", icon: "⚔️", risk: "HIGH",
    bio: "Brought a broadsword to a curriculum vote once. Deeply protective of labeled strawberry yogurt.",
    lines: [
      "That stairwell bit me first!",
      "Finally! A Thanksgiving where the food fights back!",
      "It looked skinny! I gave it a protein bar!",
      "Whoever ate my yogurt is going to learn a brand-new tense of 'was.'",
    ],
  },
  {
    id: "famine", name: "Famine", role: "Buffet Threat Assessment", icon: "🥣", risk: "MODERATE",
    bio: "Perpetually starving, brings a soup ladle to formal dinners, still mad the Ur flatbread needed salt.",
    lines: [
      "I'm thankful for carbs. Everything else is a distraction.",
      "If you call croutons a salad one more time, I'm eating the menu.",
      "That 1794 grimoire tasted like damp parchment and hubris.",
      "Wait—is anyone finishing that coatroom inspector's mint bowl?",
    ],
  },
  {
    id: "conquest", name: "Conquest", role: "Seating Chart Architect", icon: "👑", risk: "HIGH",
    bio: "Obsessed with symmetry, cornering exits behind three deans, and subtle hostile real estate maneuvers.",
    lines: [
      "Look at how symmetrical the seating is. Nobody can reach an exit.",
      "I didn't steal the hallway. I optimized its ownership.",
      "A good coatroom lock is worth a thousand committees.",
      "Please stop leaning on my fire-code workaround.",
    ],
  },
  {
    id: "rusk", name: "Sgt. Doris Rusk", role: "Campus Police (Procedural)", icon: "🚓", risk: "LOW (TIRED)",
    bio: "Refuses to arrest anyone before finals so she doesn't have to file the same stack of carbon forms three times.",
    lines: [
      "Nobody gets arrested until Thursday. I am not typing this twice.",
      "Yes, the horse is double-parked. No, I'm not calling a tow truck for a prophecy.",
      "Drop the spatula, Kevin. Slowly.",
      "If it's haunted, it goes in Box C. Box A is full of frogs.",
    ],
  },
  {
    id: "mina", name: "Mina Thread", role: "IT Help Desk / Pond Deployer", icon: "💻", risk: "MODERATE",
    bio: "Everything she writes works a little too literally. Deeply tired of explaining why the duck pond has an SMTP port.",
    lines: [
      "It delivered the freshmen with zero packet loss. You're welcome.",
      "No, I cannot un-email a sophomore. Check their spam folder.",
      "I told you not to plug the haunted vending machine into the Wi-Fi.",
      "Have you tried turning your soul off and back on again?",
    ],
  },
  {
    id: "saffron", name: "Saffron Bell", role: "Cafeteria Chef / Reality Anchor", icon: "🥖", risk: "BENIGN",
    bio: "Calls everyone 'sweet pea' and cooks real garlic bread strong enough to break mind-control cupcakes.",
    lines: [
      "Eat some real butter, sweet pea. Madison's frosting wears off in twenty minutes.",
      "If the turkey starts quoting treaties again, bring it to the kitchen. I'll listen.",
      "Kevin, put the radiator pan down before I call your mother.",
      "A warm biscuit fixes most curses. The rest need a shovel.",
    ],
  },
  {
    id: "sasha", name: "Sasha", role: "Legal Counsel & Fine-Print Assassin", icon: "✒️", risk: "HIGH",
    bio: "Drafts prenups, estate waivers, and cease-and-desist letters capable of making ghosts cry.",
    lines: [
      "Never sign anything printed on paper that feels faintly warm.",
      "They spelled 'Blackwood' without the 'w,' so technically we own their parking lot now.",
      "I read the marriage contract twice. Nobody survived clause forty-eight.",
      "Give me ten minutes and a notary stamp. The turkey will be paying *us*.",
    ],
  },
  {
    id: "imani", name: "Imani", role: "Student Union Barista (Off-Duty Reaper?)", icon: "🍵", risk: "CALM",
    bio: "Dry, unflappable, pours flawless one-leaf latte art while three cursed freshmen argue behind her.",
    lines: [
      "No scythe on duty. Just oat milk and disappointment.",
      "If your espresso is glowing, that's Violet's burner. Not my register.",
      "Drink your latte before Tuesday steals your seat.",
      "I don't gossip. I just remember who tips.",
    ],
  },
  {
    id: "violet", name: "Violet Cinder", role: "Pyro-Barista / Dorm C Hazard", icon: "🔥", risk: "HIGH",
    bio: "Treats containment-grade hellfire Bunsen burners as artisanal kitchen appliances.",
    lines: [
      "It was a very dark roast. And the smoke alarm was already broken.",
      "Technically, singed eyebrows are an aesthetic choice.",
      "If the gargoyle didn't want to be tested, it shouldn't have looked so smug.",
      "Pour-over tastes better at twelve hundred degrees. Trust me.",
    ],
  },
  {
    id: "luna", name: "Luna Voss", role: "Chrono-Deadpan / Vending Theorist", icon: "⏳", risk: "MODERATE",
    bio: "Casually rewinds time by three seconds whenever someone annoying tries to sit at her table.",
    lines: [
      "The chips were stuck on B4. I stand by the math.",
      "I rewound this conversation twice. It didn't improve.",
      "Relax. If the float eats the golf cart, I'll undo the golf cart.",
      "You're about to spill your coffee. ...Too late. Fixing it.",
    ],
  },
];

// 8 absurd mandatory student fees
const FEES = [
  { id: "fee_stair", name: "Stairwell Biting Surcharge", amt: 420, misery: 8, desc: "Covers orthodontics for Steps 12–13½." },
  { id: "fee_rad", name: "Haunted Radiator Dues", amt: 280, misery: 5, desc: "Union-negotiated steam-clanking stipend." },
  { id: "fee_cup", name: "Mandatory Friendship Levy", amt: 195, misery: 6, desc: "Funds pumpkin cupcakes & smiling." },
  { id: "fee_chan", name: "Archduke Chandelier Depreciation", amt: 360, misery: 7, desc: "Allegedly 'vintage,' definitely stolen." },
  { id: "fee_kevin", name: "Kevin Containment Escrow", amt: 550, misery: 4, desc: "Actuarially recommended by three weeping firms." },
  { id: "fee_wx", name: "Indoor Weather Licensing", amt: 310, misery: 6, desc: "Permits for frogs inside Chemistry 3F." },
  { id: "fee_coat", name: "Coatroom Hospitality Fund", amt: 240, misery: 3, desc: "Mints & locks for visiting inspectors." },
  { id: "fee_exit", name: "Exit Sign Relocation Tax", amt: 185, misery: 9, desc: "Moves fire exits 4 feet further from reality." },
];

// 8 institutional upgrades
const UPGRADES = [
  { id: "up_lam", name: "Industrial Waiver Laminator", cost: 120, deniability: 12, accred: 3, icon: "🪪", desc: "Waterproofs liability waivers against tears and ectoplasm." },
  { id: "up_board", name: "Plush Coatroom Bench", cost: 150, deniability: 8, accred: 6, icon: "🛋️", desc: "Keeps accreditation inspectors comfortable while locked inside." },
  { id: "up_tuba", name: "Reinforced Orchestra Tuba", cost: 100, deniability: 5, accred: 2, icon: "🎺", desc: "Official Kevin safety cushion for auditorium ceremonies." },
  { id: "up_ice", name: "Larger Reattachment Ice Bucket", cost: 140, deniability: 9, accred: 4, icon: "🧊", desc: "Now with wheels and a cheerful 'You Tried!' sticker." },
  { id: "up_garlic", name: "Emergency Garlic Bread Vault", cost: 165, deniability: 6, accred: 5, icon: "🥖", desc: "Breaks unauthorized cupcake compulsions in seconds." },
  { id: "up_radar", name: "Doppler Radar for Chem 3F", cost: 190, deniability: 10, accred: 4, icon: "⛈️", desc: "Broadcasts frog advisories directly to student phones." },
  { id: "up_exit", name: "Escher Exit Signs", cost: 210, deniability: 14, accred: 2, icon: "🚪", desc: "Technically points toward an exit. Never specifies which century." },
  { id: "up_pr", name: "Sanitized PR Megaphone", cost: 240, deniability: 16, accred: 8, icon: "📢", desc: "Auto-replaces 'fatality' with 'unexpected graduation'." },
];

const ACHIEVEMENTS = [
  { id: "a_first", name: "First Laminated Sin", icon: "📜", desc: "Resolve your first campus incident.", check: (s) => s.resolved >= 1 },
  { id: "a_five", name: "Middle Management Material", icon: "🗂️", desc: "Resolve 5 campus incidents.", check: (s) => s.resolved >= 5 },
  { id: "a_ten", name: "Dean of Bad Decisions", icon: "🏛️", desc: "Resolve 10 campus incidents.", check: (s) => s.resolved >= 10 },
  { id: "a_darwin", name: "Nature Tried", icon: "🏆", desc: "Host a Darwin Awards Ceremony.", check: (s) => s.ceremonies >= 1 },
  { id: "a_rig", name: "Democracy, But Make It Blackwood", icon: "🗳️", desc: "Rig a Darwin Awards vote.", check: (s) => s.rigged >= 1 },
  { id: "a_quiz", name: "Still Accredited", icon: "🎓", desc: "Pass 3 unaccredited courses.", check: (s) => Object.values(s.courses).filter((c) => c === "pass").length >= 3 },
  { id: "a_crypt", name: "Probation Crypt Regular", icon: "🪦", desc: "Fail 2 exams to unlock the Crypt.", check: (s) => Object.values(s.courses).filter((c) => c === "fail").length >= 2 },
  { id: "a_fees", name: "Master of Fine Print", icon: "💸", desc: "Enable at least 4 mandatory fees.", check: (s) => Object.values(s.fees).filter(Boolean).length >= 4 },
  { id: "a_up", name: "Institutional Excellence", icon: "🏗️", desc: "Buy 3 campus upgrades.", check: (s) => Object.keys(s.upgrades).length >= 3 },
  { id: "a_bribe", name: "Greasing the Scythe", icon: "🪙", desc: "Bribe or charm cast members 5 times.", check: (s) => s.castActions >= 5 },
  { id: "a_pr", name: "Unexpected Graduation", icon: "📰", desc: "Generate an official PR release.", check: (s) => s.prCount >= 1 },
  { id: "a_chaos", name: "Legally a Weather System", icon: "⛈️", desc: "Reach 50+ Liability without closing.", check: (s) => s.liability >= 50 },
  { id: "a_senate", name: "Filibuster Survivor", icon: "🗳️", desc: "Pass or bury 3 Faculty Senate bills.", check: (s) => Object.keys(s.senateVotes || {}).length >= 3 },
  { id: "a_lost", name: "Nine to Eleven Only", icon: "📦", desc: "Auction or claim 3 Lost & Found items.", check: (s) => Object.keys(s.lostClaimed || {}).length >= 3 },
  { id: "a_waiver", name: "Laminated Forever", icon: "🧾", desc: "Generate 2 custom legal waivers.", check: (s) => (s.waiversMade || 0) >= 2 },
  { id: "a_twenty", name: "Full-Time Disaster Manager", icon: "🔥", desc: "Resolve 20 campus incidents.", check: (s) => s.resolved >= 20 },
  { id: "a_cast10", name: "Very Expensive Friends", icon: "🥂", desc: "Bribe or charm cast members 10 times.", check: (s) => s.castActions >= 10 },
  { id: "a_tuition", name: "Board's Favorite Monster", icon: "💰", desc: "Push tuition hike to +30% or higher.", check: (s) => s.tuitionPct >= 30 },
  { id: "a_map", name: "Tour Guide (Still Breathing)", icon: "🗺️", desc: "Visit 6 cursed locations on the Campus Map.", check: (s) => Object.keys(s.visited || {}).length >= 6 },
  { id: "a_map_all", name: "Blackwood Cartographer", icon: "🧭", desc: "Visit all 12 cursed locations.", check: (s) => Object.keys(s.visited || {}).length >= 12 },
  { id: "a_court", name: "Hanging Judge (With Lamination)", icon: "⚖️", desc: "Issue 4 verdicts in Honor Court.", check: (s) => Object.keys(s.verdicts || {}).length >= 4 },
  { id: "a_news", name: "Print the Legend", icon: "📰", desc: "Print a custom Gazette front page.", check: (s) => (s.gazettePrints || 0) >= 1 },
  { id: "a_vault_all", name: "Doris's Nightmare", icon: "🗝️", desc: "Liquidate 8 items from Lost & Found.", check: (s) => Object.keys(s.lostClaimed || {}).length >= 8 },
  { id: "a_thirty", name: "Immortal Bureaucrat", icon: "💀", desc: "Resolve 30 campus incidents.", check: (s) => s.resolved >= 30 },
];

// 12 Faculty Senate bills
const SENATE_BILLS = [
  { id: "bill_sirens", code: "SB-101", title: "Replace Fire Sirens with Smooth Jazz", sponsor: "Velvette", desc: "Students evacuate calmer—or at least with better posture—during minor explosions.", yesFx: { credits: 45, accred: 3, liability: 4 }, noFx: { credits: 25, accred: 2, liability: 1 }, rollYes: "Lux (Y), Velvette (Y), Death (Abstain — 'I don't dance'), War (N — 'Needs drums').", rollNo: "Siren remains a disappointed baritone. Everyone is slightly sadder." },
  { id: "bill_radiator", code: "SB-108", title: "Grant Dorm B Radiator Full Tenure", sponsor: "Yuki", desc: "It has already outlived three deans and refuses to retire anyway.", yesFx: { credits: 50, accred: 5, liability: 2 }, noFx: { credits: 20, accred: -2, liability: 8 }, rollYes: "Dr. Clank bangs three times in solemn acceptance. Salary: $0 + occasional steam.", rollNo: "Radiator responds by turning Room 204 into a mild glacier for a week." },
  { id: "bill_zipcode", code: "SB-114", title: "Abolish Leaving the Zip Code", sponsor: "Madison", desc: "Improves retention statistics to 100.0% permanently.", yesFx: { credits: 85, accred: -3, liability: 10 }, noFx: { credits: 30, accred: 4, liability: 0 }, rollYes: "Madison beams: 'Yay! Nobody's lonely!' The bus driver quietly turns around.", rollNo: "Students may still leave—with a laminated exit essay signed by Sasha." },
  { id: "bill_frogs", code: "SB-122", title: "Classify Chem 3F Frogs as Protein", sponsor: "Famine", desc: "Cuts dining-hall supply costs by 18% during thunderstorm season.", yesFx: { credits: 75, accred: -2, liability: 7 }, noFx: { credits: 20, accred: 3, liability: 1 }, rollYes: "Famine brings her own ladle. The cafeteria menu now lists 'Local Amphibian Medallions.'", rollNo: "Saffron Bell refuses to fry a single tadpole. Garlic bread remains supreme." },
  { id: "bill_ghostfee", code: "SB-131", title: "Charge Ghosts Late Checkout Fees", sponsor: "Lux", desc: "Haunting past May Commencement incurs $40/hour in spectral occupancy.", yesFx: { credits: 110, accred: 2, liability: 5 }, noFx: { credits: 20, accred: 2, liability: 2 }, rollYes: "Bartholomew (Class of 1794) wept ectoplasm onto a promissory note.", rollNo: "Ghosts celebrate by slamming three lockers in polite solidarity." },
  { id: "bill_helmet", code: "SB-140", title: "Mandate Two Helmets for Kevin", sponsor: "Sgt. Rusk", desc: "One for the head, one for whichever tuba catches him next.", yesFx: { credits: 35, accred: 6, liability: -4 }, noFx: { credits: 25, accred: -2, liability: 9 }, rollYes: "Kevin proudly wears a bicycle helmet atop a colander. Underwriter sighs gently.", rollNo: "Kevin waves appreciatively and immediately trips over a fire hydrant." },
  { id: "bill_duck", code: "SB-147", title: "Make the Duck Pond an Academic Minor", sponsor: "Mina Thread", desc: "Retroactively justifies emailing 14 freshmen into it last October.", yesFx: { credits: 70, accred: 4, liability: 2 }, noFx: { credits: 20, accred: 0, liability: 4 }, rollYes: "Three mallards are now listed as Adjunct Lecturers. RateMyProfessors gives them 4.8.", rollNo: "IT quietly adds a 'Do Not Swim' footer to the orientation email." },
  { id: "bill_turkey", code: "SB-155", title: "Let the Turkey Chair Curriculum", sponsor: "Conquest", desc: "At least it reads the syllabus before carving.", yesFx: { credits: 60, accred: 7, liability: 1 }, noFx: { credits: 30, accred: -1, liability: 3 }, rollYes: "The turkey calls to order with a crisp gobble and tables three tuition hikes.", rollNo: "The turkey files a polite dissent citing unaccredited treaty law." },
  { id: "bill_tuesday", code: "SB-162", title: "Outlaw Tuesdays Near Step 13½", sponsor: "Luna Voss", desc: "Cuts spontaneous temporal disappearances by 24%.", yesFx: { credits: 65, accred: 5, liability: -3 }, noFx: { credits: 20, accred: -1, liability: 6 }, rollYes: "Mondays now connect directly to Wednesdays. Everyone feels weirdly rested.", rollNo: "Route 2B immediately drops off a sophomore in 2019." },
  { id: "bill_thermos", code: "SB-171", title: "Grant Sentient Appliances Dental", sponsor: "Death", desc: "Retains the front-desk thermos before it jumps to a rival academy.", yesFx: { credits: 40, accred: 8, liability: -2 }, noFx: { credits: 25, accred: -3, liability: 7 }, rollYes: "The thermos chimes softly and cancels three unpaid intern panic attacks.", rollNo: "The thermos begins loudly humming Union songs in Vent 4." },
  { id: "bill_gargoyle", code: "SB-180", title: "Recognize Gargoyles as Faculty", sponsor: "Lux", desc: "Counts as 4 additional PhDs on the accreditation brochure.", yesFx: { credits: 80, accred: 6, liability: 3 }, noFx: { credits: 20, accred: 0, liability: 2 }, rollYes: "Two rooftop gargoyles now hold office hours via brooding silence.", rollNo: "They sigh dust onto the Dean's parked sedan." },
  { id: "bill_garlic", code: "SB-192", title: "Declare Garlic Bread Campus Currency", sponsor: "Saffron Bell", desc: "Replaces dining swipes and breaks unauthorized frosting compulsions.", yesFx: { credits: 90, accred: 5, liability: -4 }, noFx: { credits: 25, accred: 1, liability: 4 }, rollYes: "Blackwood economy stabilizes overnight. Famine asks for a checking account.", rollNo: "Madison smiles softly and adds extra glitter sprinkles." },
];

// 16 Lost & Found Vault items (Doris's 9-to-11 clearance)
const LOST_ITEMS = [
  { id: "lf_jar", icon: "🫙", name: 'Jar Labeled "Do Not Ask (2019)"', value: 45, note: "Still faintly warm. Taps back if you tap twice.", buyer: "Violet Cinder" },
  { id: "lf_gauntlet", icon: "🧤", name: "Gareth's Damp Gauntlet", value: 35, note: "Do NOT knock on the rest of him. He's shy.", buyer: "Sgt. Rusk" },
  { id: "lf_spatula", icon: "🍳", name: "Kevin's Apologetic Spatula", value: 30, note: "Bent in the shape of a ceiling vent.", buyer: "Yuki" },
  { id: "lf_vinyl", icon: "📀", name: "1978 Reaper Bee Gees Vinyl", value: 65, note: "Slightly warped from Winter Formal.", buyer: "Death" },
  { id: "lf_yogurt", icon: "🥛", name: 'Strawberry Yogurt ("WAR")', value: 90, note: "DO NOT EAT. Return immediately for survival.", buyer: "War" },
  { id: "lf_key", icon: "🗝️", name: "Oak Coatroom Master Key", value: 75, note: "Smells like mints and muffled screaming.", buyer: "Lux" },
  { id: "lf_waiver", icon: "📄", name: "Pre-Signed Blank Waiver", value: 55, note: "Somehow already notarized for next Tuesday.", buyer: "Sasha" },
  { id: "lf_tooth", icon: "🦷", name: "Step 13½'s Baby Tooth", value: 60, note: "Still humming softly in B-flat.", buyer: "Conquest" },
  { id: "lf_btn", icon: "🔴", name: "Mina's Forbidden Reply-All Key", value: 50, note: "Sticky. Reeks faintly of duck pond.", buyer: "Mina Thread" },
  { id: "lf_pin", icon: "🥐", name: "Madison's Glitter Rolling Pin", value: 70, note: "Leaves tiny heart prints on your willpower.", buyer: "Madison" },
  { id: "lf_bread", icon: "🥖", name: "Emergency Garlic Bread Talisman", value: 40, note: "Still crisp after six weeks. Reality anchor.", buyer: "Saffron Bell" },
  { id: "lf_lanyard", icon: "🪪", name: "Thermos Visitor Badge #001", value: 80, note: "Grants 24/7 dental & vent privileges.", buyer: "Famine" },
  { id: "lf_tamag", icon: "🥚", name: "Kevin's 2019 Tamagotchi", value: 45, note: "Still hungry. Speaks fluent Latin now.", buyer: "Kevin" },
  { id: "lf_crys", icon: "🔮", name: "Brenda's Abandoned Crystal", value: 55, note: "Whispers 'synergize' when near paperwork.", buyer: "Imani" },
  { id: "lf_gavel", icon: "🔨", name: "Turkey's Interim Senate Gavel", value: 85, note: "Tables tuition hikes automatically.", buyer: "Velvette" },
  { id: "lf_clock", icon: "⏱️", name: "Luna's Spare 3-Second Watch", value: 95, note: "Rewinds awkward hallway eye contact.", buyer: "Luna Voss" },
];

// 12 explorable cursed Campus Map locations
const CAMPUS_MAP = [
  { id: "map_stair", icon: "🪜", name: "East Stairwell (Steps 12–13½)", danger: "HIGH", reward: 30, events: ["Step 13½ sighed politely and returned someone's lost AirPod.", "You dropped a penny on the handrail. It tipped you back a dime.", "War taped a warning sign: 'HE BIT FIRST.'"] },
  { id: "map_coat", icon: "🚪", name: "The Oak Coatroom", danger: "MINTY", reward: 35, events: ["Inspectors Gale and Patty asked if it's still Tuesday. You slid them a mint.", "Found a stack of unsigned accreditation renewals behind a trench coat.", "The trench coat offered you dental insurance."] },
  { id: "map_dormb", icon: "♨️", name: "Dorm B (Dr. Clank's Suite)", danger: "MOD", reward: 25, events: ["Dr. Clank banged twice to approve your shoes.", "Smelled Kevin's foil-wrapped casserole. Left immediately.", "Discovered a tiny plaque: 'Tenured Radiator — No Socks.'"] },
  { id: "map_chem", icon: "⛈️", name: "Chemistry Wing 3F", danger: "WET", reward: 40, events: ["A tiny cloud apologized after raining two polite frogs onto your sleeve.", "Found a lab coat humming softly in B-flat.", "The midterm curve drifted out the window like mist."] },
  { id: "map_sub4", icon: "🏦", name: "Sub-Basement 4 Tax Haven", danger: "SHADY", reward: 50, events: ["The boiler handed you a Cayman brochure and a free stress ball.", "You accidentally incorporated a broom closet for 0% APR.", "Found three LLCs filed under Kevin's middle name."] },
  { id: "map_ms", icon: "💀", name: "Mortality Services Basement", danger: "TIRED", reward: 30, events: ["Yuki handed you a laminated sticker for making eye contact without crying.", "The front-desk thermos gave you flawless posture feedback.", "Death reminded you not to die after 4:45 PM on Friday."] },
  { id: "map_vault", icon: "📦", name: "Doris's 9-to-11 Vault", danger: "STRICT", reward: 35, events: ["You didn't knock on Gareth. Gareth respected the boundary.", "Spotted a glowing jar tapping Morse code for 'BRUNCH.'", "Doris stamped your hand 'NOT A LATE CLAIM.'"] },
  { id: "map_pond", icon: "🦆", name: "The Duck Pond (Minor)", danger: "DAMP", reward: 25, events: ["A mallard in a tiny scarf graded your thesis outline a B+.", "Recovered three damp orientation emails from last October.", "A swan demanded two dining swipes for crossing the bridge."] },
  { id: "map_dining", icon: "🦃", name: "Main Dining Hall", danger: "SAVORY", reward: 30, events: ["Saffron Bell slid you warm garlic bread. You suddenly remember your zip code.", "The Thanksgiving turkey nodded politely from the faculty booth.", "Famine asked if you were going to finish your napkin."] },
  { id: "map_bell", icon: "🔔", name: "Bell Tower (Heckling)", danger: "LOUD", reward: 35, events: ["The bell shouted 'NICE POSTURE, NERD' and dropped a quarter.", "Found Velvette's spare brass stapler lodged in a shingle.", "Climbed 140 steps just to hear the chimes sigh."] },
  { id: "map_lotc", icon: "🐎", name: "Lot C (Apocalypse Parking)", danger: "HIGH", reward: 40, events: ["Conquest's pale horse glared at your parallel parking.", "Sgt. Rusk left a sticky note: 'Arrests resume Thursday.'", "Found a shiny Roman denarius beneath a traffic cone."] },
  { id: "map_pit", icon: "🎺", name: "Auditorium Orchestra Pit", danger: "KEVIN", reward: 45, events: ["The brass tuba is slightly dented and smells faintly of apology.", "Picked up an abandoned Darwin Awards envelope stuffed with coupons.", "Heard faint applause from the empty balcony."] },
];

// 10 Honor Court Tribunal cases
const COURT_CASES = [
  { id: "cc_mw", title: "Kevin vs. Breakroom Microwave", charge: "Unauthorized thermos sentience & emotional distress to popcorn mode.", fine: 55, gText: "Kevin fined 55₵ and ordered to stand 12 feet from all appliances.", aText: "Acquitted via laminated waiver. Thermos named co-plaintiff." },
  { id: "cc_war", title: "War vs. Breakroom Fridge", charge: "Decapitating a photocopier over missing strawberry yogurt.", fine: 70, gText: "Copier repaired out of War's discretionary broadsword budget.", aText: "Case dismissed. Judge agrees the yogurt had a serif sticky note." },
  { id: "cc_turk", title: "Turkey vs. Carving Fork", charge: "Seeking unaccredited dimension asylum mid-entree.", fine: 60, gText: "Turkey ordered to sign a meal-plan waiver before leaving the platter.", aText: "Asylum granted with complimentary gravy immunity." },
  { id: "cc_bart", title: "Bartholomew (1794) vs. Library", charge: "232-year overdue screaming grimoire.", fine: 95, gText: "8% APR compounded. Portrait garnished until 2099.", aText: "Forgiven in exchange for one hilarious cholera lecture." },
  { id: "cc_pond", title: "Duck Pond vs. IT Help Desk", charge: "Delivering 14 live freshmen via SMTP.", fine: 65, gText: "Mina sentenced to disable Reply-All and buy mallard feed.", aText: "Reclassified as 'Hybrid Onboarding.' Case tossed." },
  { id: "cc_step", title: "Step 13½ vs. Sophomore Backpack", charge: "Autonomous chewing without a dental license.", fine: 50, gText: "Stairwell issued a stern sticky note and a mouthguard.", aText: "Acquitted. Backpack contained an illegal protein bar." },
  { id: "cc_clank", title: "Dr. Clank vs. Room 204", charge: "Refusing to heat freshmen after 6 PM.", fine: 45, gText: "Dr. Clank hissed solemnly and lowered output by 4%.", aText: "Protected under Academic Tenure. Room 204 buys sweaters." },
  { id: "cc_brenda", title: "Brenda vs. Insurance Waiver", charge: "Running a trust fall with the Four Horsemen.", fine: 80, gText: "Brenda billed $120 'Consultant Departure Convenience Fee.'", aText: "She fled before the gavel dropped. Default judgment." },
  { id: "cc_vend", title: "Vending Machine vs. Luna Voss", charge: "Charging eye-contact convenience fees after being kicked.", fine: 75, gText: "Machine unplugged emotionally and dispensed one warm Dorito.", aText: "Luna rewound three seconds and never owed a dime." },
  { id: "cc_quad", title: "Finance Majors vs. South Quad", charge: "Selling campus lawn to private equity as a prank.", fine: 120, gText: "Deed voided by Sasha on a typo. Deposit retained.", aText: "Graduated with honors in Creative Extortion." },
];

// Gazette front-page content
const GAZETTE_HEADLINES = [
  "BREAKING: Chem 3F Upgrades Frog Advisory from 'Polite' to 'Brisk'",
  "OPINION: Why Being Locked in a Coatroom Builds Character (by Gale, Sent From Coatroom)",
  "ECONOMY: Tuition Hike Rebranded as 'Aggressive Excellence Momentum'",
  "SPORTS: Gargoyle Wins Zoning Debate Against Rival Mascot in 3 Rounds",
  "CAREERS: Sentient Thermos Receives Dental Plan Before Intern Yuki",
  "CAMPUS LIFE: Three Mallards Named Adjunct Lecturers at Duck Pond Minor",
  "ALERT: Please Stop Offering Step 13½ Gluten-Free Snacks",
  "ADMIN: Accreditation Board Declines Comment (Door Slightly Jammed)",
  "DINING: Mystery Meat Grievance Delayed Pending Gravy Quorum",
  "WEATHER: Tuesday Temporarily Relocated to Sub-Basement 4",
  "ALUMNI: 1848 Ghost Donor Demands Library Renamed 'Wet Crypt'",
  "PROFILE: How Kevin Survived Eleven Days With One Helmet & Pure Luck",
];

const GAZETTE_OBITS = [
  { name: "Breakroom Photocopier #2", note: "Survived 14 jams. Did not survive War's yogurt." },
  { name: "Brenda's Trust Fall Seminar", note: "Gone too soon (6 minutes, 14 seconds). Leave crystals at desk." },
  { name: "Reply-All Button", note: "Reunited with the Duck Pond after a brief heroic life." },
  { name: "Kevin (Tentative — Check Friday)", note: "Still technically breathing. Editor left blank space just in case." },
  { name: "Old Fire Siren (Pre-Jazz Era)", note: "Replaced by smooth saxophone and mild confusion." },
  { name: "Dorm A Curtains", note: "Bravely tested Violet Cinder's dark roast." },
  { name: "Student Council Golf Cart", note: "Consumed by Homecoming Dragon. Missed by no one." },
  { name: "Gideon's Statue Head", note: "Insulted a broadsword. Still gives 4-star Yelp reviews." },
];

const GAZETTE_CLASSIFIEDS = [
  "ROOMMATE WANTED: Dorm C. Must respect 1924 jazz hours & ignore glowing tea.",
  "FOR SALE: Slightly warped 1978 Bee Gees LP. Haunted only on B-side.",
  "LOST: Labeled strawberry yogurt. Severe consequences for finder.",
  "HELP WANTED: Mortality Services Intern. Perks: tote bag, laminated waiver.",
  "FREE: Squishy stress house. Lightly bruised by projector cart.",
  "TUTORING: Necromancy & Citations. Ask for Gary (back row, rattling).",
];

const WAIVER_ROLES = [
  "Freshman (Uninsured)",
  "Transfer Student (Optimistic)",
  "Kevin (Statistical Anomaly)",
  "Regional Accreditation Inspector",
  "Sentient Kitchen Appliance",
  "Horseman of the Apocalypse",
];

const WAIVER_CLAUSES = [
  { id: "arch", label: "Interactive Architecture Bites", text: "Signatory acknowledges that the East Stairwell (specifically Steps 12–13½) retains autonomous chewing privileges and waives all dental claims." },
  { id: "frog", label: "Chem 3F Frog Precipitation", text: "Signatory consents to localized atmospheric frogs, thunderclouds, and unscheduled weather events above GPA 2.0." },
  { id: "coat", label: "Coatroom Hospitality Clause", text: "University reserves the right to detain oversight personnel inside the oak coatroom with complimentary butterscotch mints until silence is achieved." },
  { id: "smtp", label: "Duck Pond SMTP Routing", text: "Signatory releases IT Help Desk from liability if mail-merge scripts physically relocate signatory into campus waterfowl habitats." },
  { id: "cup", label: "Mandatory Friendship Frosting", text: "Consumption of pumpkin cupcakes constitutes an irrevocable vote for Student Council President and waiver of personal exit rights." },
  { id: "post", label: "Posthumous Tuition Auto-Pay", text: "Unexpected early graduation does not pause, refund, or interrupt scheduled Bursar disbursements through 2099." },
  { id: "yog", label: "Breakroom Yogurt Indemnity", text: "Touching any strawberry dairy product bearing the name 'WAR' voids all warranties of limbs, printers, and drywall." },
  { id: "tue", label: "Missing Tuesday Disclaimer", text: "University is not responsible if Step 13½, an elevator, or a microwave swaps Tuesday with Des Moines." },
];

const DEFAULT_STATE = () => ({
  credits: 180,
  tuitionPct: 12,
  liability: 14,
  accred: 54,
  bodies: 0,
  resolved: 0,
  ceremonies: 0,
  rigged: 0,
  castActions: 0,
  prCount: 0,
  waiversMade: 0,
  paOn: true,
  paIdx: 0,
  tab: "desk",
  incIdx: 0,
  lastOutcome: null,
  selectedCast: "lux",
  castLineIdx: {},
  favor: { lux: 2, velvette: 1, yuki: 3, kevin: 0, death: 1, madison: 2, war: 0, famine: 0, conquest: 1, rusk: 1, mina: 1, saffron: 2, sasha: 2, imani: 2, violet: 1, luna: 2 },
  courses: {},
  darwinVotes: {},
  plaques: [],
  fees: { fee_stair: true, fee_kevin: true },
  upgrades: {},
  claimed: {},
  senateVotes: {},
  lostClaimed: {},
  visited: {},
  verdicts: {},
  lastVisit: null,
  gazettePrints: 0,
  customHeadline: "",
  waiverRole: "Freshman (Uninsured)",
  waiverClauses: { arch: true, frog: true, coat: true },
  waiverDraft: "",
  ledger: [
    { ts: "Day 1", text: "Mortality Services terminal booted. Waivers pre-signed." },
    { ts: "Day 1", text: "Accreditation inspectors politely placed in the oak coatroom." },
  ],
  ceremonyLog: null,
  prDraft: "",
  activeQuiz: null,
});

function injectStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const st = document.createElement("style");
  st.id = STYLE_ID;
  st.textContent = `
    .kw-bw-dock {
      position: fixed; right: 16px; bottom: 458px; z-index: 65;
      display: inline-flex; align-items: center; gap: 7px;
      padding: 8px 13px; border-radius: 999px; cursor: pointer;
      border: 1px solid rgba(251, 191, 36, 0.45);
      background: linear-gradient(135deg, rgba(28, 12, 24, 0.94), rgba(56, 18, 36, 0.94));
      color: #fde68a; font: 700 12.5px/1 system-ui, sans-serif;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.48), 0 0 14px rgba(217, 70, 239, 0.18);
      backdrop-filter: blur(8px); transition: transform .15s, border-color .15s;
    }
    .kw-bw-dock:hover { transform: translateY(-2px); border-color: rgba(251, 191, 36, 0.85); }
    .kw-bw-ticker {
      position: fixed; top: 14px; left: 50%; transform: translateX(-50%); z-index: 54;
      max-width: min(620px, calc(100vw - 140px));
      display: flex; align-items: center; gap: 8px;
      padding: 6px 13px; border-radius: 999px;
      background: rgba(20, 9, 18, 0.86); border: 1px solid rgba(251, 191, 36, 0.35);
      color: #f8e8c8; font: 500 11.5px/1.25 Georgia, serif;
      box-shadow: 0 6px 20px rgba(0,0,0,0.45); backdrop-filter: blur(8px);
      cursor: pointer; user-select: none;
    }
    .kw-bw-ticker b { color: #fbbf24; font-family: system-ui, sans-serif; font-size: 10px; letter-spacing: .08em; text-transform: uppercase; white-space: nowrap; }
    .kw-bw-ticker span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .kw-bw-drawer {
      position: fixed; top: 14px; right: 14px; bottom: 14px; z-index: 95;
      width: min(460px, calc(100vw - 24px));
      display: flex; flex-direction: column; border-radius: 16px; overflow: hidden;
      background: linear-gradient(180deg, rgba(22, 10, 20, 0.97), rgba(14, 7, 15, 0.98));
      border: 1px solid rgba(251, 191, 36, 0.38);
      color: #f3e8d8; font: 13px/1.4 system-ui, sans-serif;
      box-shadow: 0 22px 60px rgba(0, 0, 0, 0.72); backdrop-filter: blur(14px);
    }
    .kw-bw-drawer[hidden] { display: none !important; }
    .kw-bw-head {
      padding: 13px 15px 10px;
      border-bottom: 1px solid rgba(251, 191, 36, 0.2);
      background: linear-gradient(90deg, rgba(90, 20, 48, 0.55), rgba(30, 12, 26, 0.45));
      display: flex; align-items: center; justify-content: space-between; gap: 10px;
    }
    .kw-bw-title { font: 700 15px/1.1 Georgia, serif; color: #fde68a; letter-spacing: .02em; }
    .kw-bw-sub { font-size: 11px; color: #d6c3c9; margin-top: 2px; }
    .kw-bw-stats {
      display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px;
      padding: 8px 12px; border-bottom: 1px solid rgba(255,255,255,0.08);
      background: rgba(0,0,0,0.22);
    }
    .kw-bw-stat {
      text-align: center; padding: 5px 4px; border-radius: 8px;
      background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.07);
    }
    .kw-bw-stat .v { font-weight: 800; font-size: 13px; color: #fde68a; }
    .kw-bw-stat .k { font-size: 9.5px; text-transform: uppercase; letter-spacing: .05em; color: #b8a3ac; }
    .kw-bw-tabs {
      display: flex; gap: 4px; padding: 8px 10px; overflow-x: auto;
      border-bottom: 1px solid rgba(255,255,255,0.08);
    }
    .kw-bw-tab {
      flex: 0 0 auto; padding: 6px 10px; border-radius: 999px; cursor: pointer;
      border: 1px solid rgba(255,255,255,0.12); background: rgba(255,255,255,0.04);
      color: #e5d5dc; font: 600 11.5px/1 system-ui, sans-serif;
    }
    .kw-bw-tab.on { background: rgba(251, 191, 36, 0.2); border-color: #fbbf24; color: #fde68a; }
    .kw-bw-body { flex: 1; overflow-y: auto; padding: 12px 14px 18px; }
    .kw-bw-card {
      padding: 11px 12px; border-radius: 12px; margin-bottom: 10px;
      background: rgba(255,255,255,0.045); border: 1px solid rgba(255,255,255,0.1);
    }
    .kw-bw-card.accent { border-left: 3px solid #fbbf24; background: rgba(251, 191, 36, 0.06); }
    .kw-bw-card.danger { border-left: 3px solid #f43f5e; background: rgba(244, 63, 94, 0.07); }
    .kw-bw-card h4 { margin: 0 0 4px; font: 700 13.5px/1.25 Georgia, serif; color: #fef3c7; }
    .kw-bw-meta { font-size: 10.5px; text-transform: uppercase; letter-spacing: .06em; color: #e879f9; margin-bottom: 4px; font-weight: 700; }
    .kw-bw-btn {
      display: inline-flex; align-items: center; justify-content: center; gap: 6px;
      padding: 7px 11px; border-radius: 9px; cursor: pointer;
      border: 1px solid rgba(251, 191, 36, 0.42);
      background: rgba(251, 191, 36, 0.14); color: #fde68a;
      font: 600 12px/1.2 system-ui, sans-serif; transition: background .12s;
    }
    .kw-bw-btn:hover { background: rgba(251, 191, 36, 0.28); }
    .kw-bw-btn.block { width: 100%; justify-content: flex-start; text-align: left; margin-top: 6px; padding: 8px 10px; }
    .kw-bw-btn.rose { border-color: rgba(244,63,94,0.45); background: rgba(244,63,94,0.14); color: #fecdd3; }
    .kw-bw-btn.rose:hover { background: rgba(244,63,94,0.28); }
    .kw-bw-btn.ghost { border-color: rgba(255,255,255,0.18); background: rgba(255,255,255,0.05); color: #e5d5dc; }
    .kw-bw-btn:disabled { opacity: 0.45; cursor: not-allowed; }
    .kw-bw-row { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
    .kw-bw-between { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .kw-bw-pill {
      display: inline-block; padding: 2px 7px; border-radius: 999px; font-size: 10px;
      font-weight: 700; letter-spacing: .04em; background: rgba(255,255,255,0.09); color: #f3e8d8;
    }
    .kw-bw-cast-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; margin-bottom: 10px; }
    .kw-bw-cast-chip {
      padding: 7px 6px; border-radius: 10px; text-align: center; cursor: pointer;
      border: 1px solid rgba(255,255,255,0.1); background: rgba(255,255,255,0.04); color: #efe3d8;
      font-size: 11px; font-weight: 600;
    }
    .kw-bw-cast-chip.on { border-color: #fbbf24; background: rgba(251,191,36,0.18); color: #fde68a; }
    .kw-bw-bar { height: 7px; border-radius: 99px; background: rgba(255,255,255,0.1); overflow: hidden; margin-top: 4px; }
    .kw-bw-bar > i { display: block; height: 100%; border-radius: 99px; background: linear-gradient(90deg, #f59e0b, #e879f9); }
    .kw-bw-pre {
      white-space: pre-wrap; font: 11.5px/1.45 Georgia, serif; color: #f5ebd6;
      background: rgba(0,0,0,0.34); border: 1px solid rgba(251,191,36,0.28);
      padding: 10px 12px; border-radius: 10px; margin-top: 8px;
    }
    @media (max-width: 640px) {
      .kw-bw-dock { right: 12px; bottom: 432px; padding: 7px 11px; font-size: 12px; }
      .kw-bw-ticker { top: 8px; max-width: calc(100vw - 24px); }
    }
  `;
  document.head.appendChild(st);
}

export function mountBlackwoodExpansion(view) {
  injectStyles();
  let state = DEFAULT_STATE();
  let disposed = false;

  const dock = document.createElement("button");
  dock.type = "button";
  dock.className = "kw-bw-dock";
  dock.innerHTML = `<span>⚰️</span><span>Blackwood</span>`;
  dock.title = "Blackwood University · Mortality Services Terminal";

  const ticker = document.createElement("div");
  ticker.className = "kw-bw-ticker";
  ticker.title = "Click for next Blackwood PA announcement";

  const drawer = document.createElement("aside");
  drawer.className = "kw-bw-drawer";
  drawer.hidden = true;

  document.body.appendChild(dock);
  document.body.appendChild(ticker);
  document.body.appendChild(drawer);

  const save = () => { try { kvSet(KV_KEY, state); } catch {} };

  const logEntry = (text) => {
    state.ledger.unshift({ ts: `Inc #${state.resolved}`, text });
    if (state.ledger.length > 26) state.ledger.length = 26;
  };

  function calcTuition() {
    const base = 24800;
    const feeSum = FEES.reduce((acc, f) => acc + (state.fees[f.id] ? f.amt : 0), 0);
    return Math.round((base + feeSum) * (1 + state.tuitionPct / 100));
  }

  function calcMisery() {
    const feeMis = FEES.reduce((acc, f) => acc + (state.fees[f.id] ? f.misery : 0), 0);
    return clamp(22 + feeMis + Math.round(state.liability * 0.4) + state.bodies * 4, 0, 100);
  }

  function calcDeniability() {
    const upDen = UPGRADES.reduce((acc, u) => acc + (state.upgrades[u.id] ? u.deniability : 0), 0);
    return clamp(18 + upDen + Math.round(state.accred * 0.25), 0, 100);
  }

  function calcGpa() {
    const vals = Object.values(state.courses);
    if (!vals.length) return "—";
    const pts = vals.reduce((a, v) => a + (v === "pass" ? 4.0 : 0.7), 0);
    return (pts / vals.length).toFixed(2);
  }

  function checkAchievements() {
    let unlocked = 0;
    for (const a of ACHIEVEMENTS) {
      if (!state.claimed[a.id] && a.check(state)) {
        state.claimed[a.id] = true;
        state.credits += 35;
        unlocked++;
        toast(`🏆 Blackwood Achievement: ${a.name} (+35 Credits)`);
      }
    }
    if (unlocked) save();
  }

  function updateTicker() {
    ticker.hidden = !state.paOn;
    if (!state.paOn) return;
    const msg = PA_ANNOUNCEMENTS[state.paIdx % PA_ANNOUNCEMENTS.length];
    ticker.innerHTML = `<b>PA · Blackwood</b><span>${esc(msg)}</span>`;
  }

  const paTimer = setInterval(() => {
    if (disposed || !state.paOn) return;
    state.paIdx = (state.paIdx + 1) % PA_ANNOUNCEMENTS.length;
    updateTicker();
  }, 11000);

  ticker.onclick = () => {
    state.paIdx = (state.paIdx + 1) % PA_ANNOUNCEMENTS.length;
    updateTicker();
  };

  async function load() {
    try {
      const saved = await kvGet(KV_KEY);
      if (saved && typeof saved === "object") {
        state = {
          ...DEFAULT_STATE(),
          ...saved,
          favor: { ...DEFAULT_STATE().favor, ...(saved.favor || {}) },
          fees: { ...(saved.fees || DEFAULT_STATE().fees) },
          upgrades: { ...(saved.upgrades || {}) },
          courses: { ...(saved.courses || {}) },
          darwinVotes: { ...(saved.darwinVotes || {}) },
          claimed: { ...(saved.claimed || {}) },
          senateVotes: { ...(saved.senateVotes || {}) },
          lostClaimed: { ...(saved.lostClaimed || {}) },
          visited: { ...(saved.visited || {}) },
          verdicts: { ...(saved.verdicts || {}) },
          waiverClauses: { ...(saved.waiverClauses || DEFAULT_STATE().waiverClauses) },
          plaques: Array.isArray(saved.plaques) ? saved.plaques : [],
          ledger: Array.isArray(saved.ledger) && saved.ledger.length ? saved.ledger : DEFAULT_STATE().ledger,
        };
      }
    } catch {}
    if (!disposed) {
      updateTicker();
      if (!drawer.hidden) render();
    }
  }

  function generatePressRelease() {
    const alert = getAlert(state.liability);
    const tuition = fmtMoney(calcTuition());
    const den = calcDeniability();
    const topNom = state.plaques[0] || "Kevin";
    const lines = [
      `FOR IMMEDIATE RELEASE — BLACKWOOD UNIVERSITY OFFICE OF STRATEGIC OPTIMISM`,
      ``,
      `Following a vibrant academic cycle (${state.resolved} documented "learning opportunities"), Blackwood University is proud to report a campus status of "${alert.label}."`,
      ``,
      `Regarding the ${state.bodies} unexpected early graduation(s) recorded since Tuesday: Mortality Services confirms all affected students signed or were in the general vicinity of a laminated waiver. Our Legal Deniability Index currently stands at ${den}%.`,
      ``,
      `To honor this momentum and offset our new East Stairwell orthodontics initiative, next semester's tuition has been adjusted to ${tuition} (+${state.tuitionPct}%). We remain deeply grateful to our accreditation board, who continue to enjoy complimentary mints inside the oak coatroom.`,
      ``,
      `Special recognition goes to ${topNom} for exemplary survival theater. Please do not feed the architecture.`,
      ``,
      `— Signed, Student Council Emperor Lux & Intern Yuki (Please Let Me Go Home)`,
    ];
    state.prDraft = lines.join("\n");
    state.prCount += 1;
    logEntry("Issued official sanitized corporate press release.");
    checkAchievements();
    save();
    render();
  }

  function renderDesk() {
    const inc = INCIDENTS[state.incIdx % INCIDENTS.length];
    const alert = getAlert(state.liability);
    return `
      <div class="kw-bw-card danger">
        <div class="kw-bw-between">
          <div>
            <div class="kw-bw-meta">Campus Alert Status</div>
            <div style="font-weight:800;font-size:14px;color:${alert.color}">${esc(alert.label)}</div>
            <div style="font-size:11.5px;color:#d6c3c9">${esc(alert.note)}</div>
          </div>
          <button class="kw-bw-btn ghost" data-bw-pa>${state.paOn ? "🔊 PA On" : "🔇 PA Off"}</button>
        </div>
      </div>

      ${state.lastOutcome ? `
        <div class="kw-bw-card accent">
          <div class="kw-bw-meta">Latest Ruling · ${esc(state.lastOutcome.code)}</div>
          <div style="font-size:12.5px;color:#fef3c7">${esc(state.lastOutcome.text)}</div>
          <div style="font-size:11px;color:#fde68a;margin-top:4px">${esc(state.lastOutcome.delta)}</div>
        </div>
      ` : ""}

      <div class="kw-bw-card">
        <div class="kw-bw-between">
          <span class="kw-bw-meta">${esc(inc.code)} · ${esc(inc.dept)}</span>
          <button class="kw-bw-btn ghost" style="padding:4px 8px;font-size:10.5px" data-bw-skip>Next File ↻</button>
        </div>
        <h4>${esc(inc.title)}</h4>
        <div style="font-size:12.5px;color:#e8dbe0;margin-bottom:8px">${esc(inc.body)}</div>
        ${inc.choices.map((c, idx) => `
          <button class="kw-bw-btn block" data-bw-choice="${idx}">
            <span>⚖️</span><span>${esc(c.label)}</span>
          </button>
        `).join("")}
      </div>

      <div class="kw-bw-card">
        <div class="kw-bw-between" style="margin-bottom:6px">
          <span class="kw-bw-meta" style="margin:0">Mortality Services Ledger</span>
          <button class="kw-bw-btn rose" style="padding:4px 8px;font-size:10.5px" data-bw-redact>Stamp: Redact All (−10 Liab / 30₵)</button>
        </div>
        ${state.ledger.slice(0, 8).map((e) => `
          <div style="padding:4px 0;border-bottom:1px solid rgba(255,255,255,0.06);font-size:11.5px">
            <b style="color:#fbbf24">${esc(e.ts)}</b> — ${esc(e.text)}
          </div>
        `).join("")}
      </div>
    `;
  }

  function renderDarwin() {
    const cats = [...new Set(DARWIN_NOMINEES.map((n) => n.cat))];
    const totalVotes = Object.values(state.darwinVotes).reduce((a, b) => a + b, 0);
    return `
      <div class="kw-bw-card accent">
        <div class="kw-bw-between">
          <div>
            <h4 style="margin-bottom:2px">🏆 Blackwood Annual Darwin Awards</h4>
            <div style="font-size:11.5px;color:#d6c3c9">"Nature Tried. We Documented It." — ${totalVotes} votes cast · ${state.plaques.length} plaques won.</div>
          </div>
          <button class="kw-bw-btn" data-bw-ceremony>Hold Ceremony</button>
        </div>
        ${state.ceremonyLog ? `<div class="kw-bw-pre" style="margin-top:8px">${esc(state.ceremonyLog)}</div>` : ""}
      </div>

      ${cats.map((cat) => `
        <div style="margin:10px 0 6px;font:700 11px/1 system-ui;text-transform:uppercase;letter-spacing:.08em;color:#e879f9">${esc(cat)}</div>
        ${DARWIN_NOMINEES.filter((n) => n.cat === cat).map((n) => {
          const v = state.darwinVotes[n.id] || 0;
          return `
            <div class="kw-bw-card" style="padding:9px 11px;margin-bottom:7px">
              <div class="kw-bw-between">
                <div style="font-weight:700;color:#fef3c7">${n.icon} ${esc(n.name)} <span class="kw-bw-pill">Risk ${n.risk}</span></div>
                <span style="font-size:11px;color:#fde68a;font-weight:700">${v} vote${v === 1 ? "" : "s"}</span>
              </div>
              <div style="font-size:12px;color:#e5d5dc;margin:3px 0">${esc(n.feat)}</div>
              <div style="font-size:11px;font-style:italic;color:#c9b2bc;margin-bottom:6px">"${esc(n.quote)}"</div>
              <div class="kw-bw-row">
                <button class="kw-bw-btn" style="padding:4px 9px;font-size:11px" data-bw-vote="${n.id}">Vote Free</button>
                <button class="kw-bw-btn rose" style="padding:4px 9px;font-size:11px" data-bw-rig="${n.id}">Rig Ballot (+5 votes · 25₵)</button>
              </div>
            </div>
          `;
        }).join("")}
      `).join("")}
    `;
  }

  function renderClasses() {
    const failed = Object.values(state.courses).filter((v) => v === "fail").length;
    const passed = Object.values(state.courses).filter((v) => v === "pass").length;
    const active = state.activeQuiz ? COURSES.find((c) => c.id === state.activeQuiz) : null;
    return `
      <div class="kw-bw-card accent">
        <div class="kw-bw-between">
          <div>
            <h4>🎓 Unaccredited Curriculum</h4>
            <div style="font-size:11.5px;color:#d6c3c9">GPA: <b>${calcGpa()}</b> · Passed: <b>${passed}/10</b> · Failed: <b>${failed}</b></div>
          </div>
          ${failed >= 2 ? `<span class="kw-bw-pill" style="background:rgba(232,121,249,0.22);color:#f5d0fe">🪦 Probation Crypt Unlocked</span>` : ""}
        </div>
      </div>

      ${active ? `
        <div class="kw-bw-card danger">
          <div class="kw-bw-meta">Pop Quiz · ${esc(active.code)} (Prof. ${esc(active.prof)})</div>
          <h4>${esc(active.title)}</h4>
          <div style="font-size:12.5px;color:#f5ebd6;margin-bottom:8px">${esc(active.q)}</div>
          ${active.opts.map((o, i) => `
            <button class="kw-bw-btn block" data-bw-ans="${i}">${esc(o.t)}</button>
          `).join("")}
          <button class="kw-bw-btn ghost" style="margin-top:8px" data-bw-cancel-quiz>Flee Exam Hall</button>
        </div>
      ` : ""}

      ${COURSES.map((c) => {
        const st = state.courses[c.id];
        return `
          <div class="kw-bw-card" style="padding:9px 11px;margin-bottom:7px">
            <div class="kw-bw-between">
              <div>
                <div style="font-size:10.5px;color:#e879f9;font-weight:700">${esc(c.code)} · Prof. ${esc(c.prof)} · ${c.credits} cr</div>
                <div style="font-weight:700;color:#fef3c7">${esc(c.title)}</div>
              </div>
              <button class="kw-bw-btn ${st === "fail" ? "rose" : ""}" style="padding:5px 10px;font-size:11px" data-bw-quiz="${c.id}">
                ${st === "pass" ? "✓ Retake" : st === "fail" ? "✗ Retake" : "Take Exam"}
              </button>
            </div>
          </div>
        `;
      }).join("")}
    `;
  }

  function renderCast() {
    const ch = CAST.find((c) => c.id === state.selectedCast) || CAST[0];
    const fav = state.favor[ch.id] || 0;
    const lineIdx = state.castLineIdx[ch.id] || 0;
    const line = ch.lines[lineIdx % ch.lines.length];
    return `
      <div class="kw-bw-cast-grid">
        ${CAST.map((c) => `
          <button class="kw-bw-cast-chip ${c.id === ch.id ? "on" : ""}" data-bw-cast="${c.id}">
            <div>${c.icon}</div>
            <div>${esc(c.name.split(" ")[0])}</div>
          </button>
        `).join("")}
      </div>

      <div class="kw-bw-card accent">
        <div class="kw-bw-between">
          <div>
            <h4>${ch.icon} ${esc(ch.name)}</h4>
            <div style="font-size:11.5px;color:#d6c3c9">${esc(ch.role)}</div>
          </div>
          <span class="kw-bw-pill">Risk: ${esc(ch.risk)}</span>
        </div>
        <div style="font-size:12px;color:#e8dbe0;margin:7px 0">${esc(ch.bio)}</div>
        <div class="kw-bw-pre" style="font-style:italic">"${esc(line)}"</div>
        <div style="margin-top:8px;font-size:11px;color:#fde68a">Favor / Tolerance: <b>${fav}/10</b></div>
        <div class="kw-bw-bar"><i style="width:${clamp(fav * 10, 5, 100)}%"></i></div>
        <div class="kw-bw-row" style="margin-top:10px">
          <button class="kw-bw-btn" data-bw-talk="${ch.id}">💬 Office Hours</button>
          <button class="kw-bw-btn" data-bw-bribe="${ch.id}">🪙 Bribe (20₵)</button>
          <button class="kw-bw-btn rose" data-bw-complain="${ch.id}">📄 File Complaint</button>
        </div>
      </div>
    `;
  }

  function renderBudget() {
    const tuition = calcTuition();
    const misery = calcMisery();
    const den = calcDeniability();
    return `
      <div class="kw-bw-card accent">
        <div class="kw-bw-between">
          <div>
            <div class="kw-bw-meta">Semester Tuition</div>
            <div style="font:800 22px/1 Georgia,serif;color:#fde68a">${fmtMoney(tuition)}</div>
          </div>
          <button class="kw-bw-btn" data-bw-hike>Hike +2% (+35₵)</button>
        </div>
        <div style="margin-top:8px;font-size:11px;color:#d6c3c9">Student Misery: <b>${misery}%</b> · Legal Deniability: <b>${den}%</b></div>
        <div class="kw-bw-bar"><i style="width:${misery}%"></i></div>
      </div>

      <div style="margin:8px 0 6px;font:700 11px/1 system-ui;text-transform:uppercase;letter-spacing:.08em;color:#e879f9">Mandatory Student Fees</div>
      ${FEES.map((f) => {
        const on = !!state.fees[f.id];
        return `
          <div class="kw-bw-card" style="padding:8px 10px;margin-bottom:6px">
            <div class="kw-bw-between">
              <div>
                <div style="font-weight:700;color:#fef3c7;font-size:12.5px">${esc(f.name)} <span style="color:#fbbf24">+$${f.amt}</span></div>
                <div style="font-size:11px;color:#c9b2bc">${esc(f.desc)} · Misery +${f.misery}</div>
              </div>
              <button class="kw-bw-btn ${on ? "" : "ghost"}" style="padding:5px 9px;font-size:11px" data-bw-fee="${f.id}">
                ${on ? "Active" : "Enable"}
              </button>
            </div>
          </div>
        `;
      }).join("")}

      <div style="margin:12px 0 6px;font:700 11px/1 system-ui;text-transform:uppercase;letter-spacing:.08em;color:#e879f9">Institutional Upgrades</div>
      ${UPGRADES.map((u) => {
        const owned = !!state.upgrades[u.id];
        return `
          <div class="kw-bw-card" style="padding:8px 10px;margin-bottom:6px">
            <div class="kw-bw-between">
              <div>
                <div style="font-weight:700;color:#fef3c7;font-size:12.5px">${u.icon} ${esc(u.name)}</div>
                <div style="font-size:11px;color:#c9b2bc">${esc(u.desc)} (+${u.deniability}% Deniability)</div>
              </div>
              <button class="kw-bw-btn" style="padding:5px 9px;font-size:11px" data-bw-up="${u.id}" ${owned ? "disabled" : ""}>
                ${owned ? "Owned" : `${u.cost}₵`}
              </button>
            </div>
          </div>
        `;
      }).join("")}
    `;
  }

  function renderArchive() {
    const doneCount = Object.keys(state.claimed).length;
    const alert = getAlert(state.liability);
    const ending = state.bodies >= 5
      ? "Ending: 'Legally Uninsurable Landmark' — Blackwood is now fenced off as a satirical national park."
      : state.tuitionPct >= 26
        ? "Ending: 'Prestigious Extortion' — Tuition exceeds the GDP of a small island, and applications are up."
        : state.accred >= 75
          ? "Ending: 'Miracle of Lamination' — The Accreditation Board gave up and joined the choir."
          : "Ending: 'Ongoing Situation' — Nobody has left the zip code since Tuesday.";
    return `
      <div class="kw-bw-card accent">
        <h4>📰 Official Press Release Generator</h4>
        <div style="font-size:11.5px;color:#d6c3c9;margin-bottom:8px">Sanitize your current stats (${alert.label}, ${state.bodies} early graduations, +${state.tuitionPct}% tuition) into corporate prose.</div>
        <div class="kw-bw-row">
          <button class="kw-bw-btn" data-bw-pr>Draft Press Release</button>
          ${state.prDraft ? `<button class="kw-bw-btn ghost" data-bw-copy>Copy Text</button>` : ""}
        </div>
        ${state.prDraft ? `<div class="kw-bw-pre">${esc(state.prDraft)}</div>` : ""}
      </div>

      <div class="kw-bw-card">
        <div class="kw-bw-meta">Current Projected Legacy</div>
        <div style="font-size:12.5px;color:#fef3c7">${esc(ending)}</div>
      </div>

      <div style="margin:10px 0 6px;font:700 11px/1 system-ui;text-transform:uppercase;letter-spacing:.08em;color:#e879f9">Achievements (${doneCount}/${ACHIEVEMENTS.length})</div>
      ${ACHIEVEMENTS.map((a) => {
        const ok = !!state.claimed[a.id];
        return `
          <div class="kw-bw-card" style="padding:7px 10px;margin-bottom:5px;opacity:${ok ? 1 : 0.55}">
            <div class="kw-bw-between">
              <div style="font-size:12px"><b>${a.icon} ${esc(a.name)}</b> — <span style="color:#c9b2bc">${esc(a.desc)}</span></div>
              <span class="kw-bw-pill">${ok ? "✓" : "Locked"}</span>
            </div>
          </div>
        `;
      }).join("")}
    `;
  }

  function renderSenate() {
    const voted = Object.keys(state.senateVotes || {}).length;
    return `
      <div class="kw-bw-card accent">
        <h4>🗳️ Faculty Senate & Student Council Votes</h4>
        <div style="font-size:11.5px;color:#d6c3c9">Voted on <b>${voted}/${SENATE_BILLS.length}</b> bills. The coatroom counts as a valid filibuster.</div>
      </div>
      ${SENATE_BILLS.map((b) => {
        const res = state.senateVotes?.[b.id];
        return `
          <div class="kw-bw-card" style="padding:10px 11px;margin-bottom:8px">
            <div class="kw-bw-between">
              <span class="kw-bw-meta" style="margin:0">${esc(b.code)} · Sponsor: ${esc(b.sponsor)}</span>
              ${res ? `<span class="kw-bw-pill">${res === "yes" ? "PASSED" : "BURIED"}</span>` : ""}
            </div>
            <h4>${esc(b.title)}</h4>
            <div style="font-size:12px;color:#e5d5dc;margin-bottom:7px">${esc(b.desc)}</div>
            ${res ? `<div style="font-size:11.5px;color:#fde68a;font-style:italic">${esc(res === "yes" ? b.rollYes : b.rollNo)}</div>` : `
              <div class="kw-bw-row">
                <button class="kw-bw-btn" style="padding:5px 10px;font-size:11px" data-bw-bill="${b.id}" data-bw-dir="yes">Vote YES</button>
                <button class="kw-bw-btn rose" style="padding:5px 10px;font-size:11px" data-bw-bill="${b.id}" data-bw-dir="no">Bury in Coatroom</button>
              </div>
            `}
          </div>
        `;
      }).join("")}
    `;
  }

  function renderLost() {
    const claimed = Object.keys(state.lostClaimed || {}).length;
    return `
      <div class="kw-bw-card accent">
        <h4>📦 Doris's 9-to-11 Lost & Found Vault</h4>
        <div style="font-size:11.5px;color:#d6c3c9">Unclaimed items liquidated: <b>${claimed}/${LOST_ITEMS.length}</b>. Do not knock on Gareth's armor.</div>
      </div>
      ${LOST_ITEMS.map((it) => {
        const sold = !!state.lostClaimed?.[it.id];
        return `
          <div class="kw-bw-card" style="padding:9px 11px;margin-bottom:7px;opacity:${sold ? 0.62 : 1}">
            <div class="kw-bw-between">
              <div style="font-weight:700;color:#fef3c7">${it.icon} ${esc(it.name)}</div>
              <span style="font-size:11px;color:#fbbf24;font-weight:700">${it.value}₵</span>
            </div>
            <div style="font-size:11.5px;color:#c9b2bc;margin:2px 0 6px">${esc(it.note)} · Interested buyer: <b>${esc(it.buyer)}</b></div>
            <button class="kw-bw-btn" style="padding:5px 10px;font-size:11px" data-bw-sell="${it.id}" ${sold ? "disabled" : ""}>
              ${sold ? "✓ Liquidated" : `Sell to ${esc(it.buyer)} (+${it.value}₵)`}
            </button>
          </div>
        `;
      }).join("")}
    `;
  }

  function renderWaivers() {
    return `
      <div class="kw-bw-card accent">
        <h4>🧾 Laminated Waiver Generator</h4>
        <div style="font-size:11.5px;color:#d6c3c9;margin-bottom:7px">Draft airtight legal fiction. Waivers laminated: <b>${state.waiversMade || 0}</b></div>
        <label style="font-size:11px;color:#e879f9;font-weight:700;display:block;margin-bottom:4px">Signatory Classification</label>
        <select data-bw-wrole style="width:100%;padding:6px 8px;border-radius:8px;background:rgba(0,0,0,0.45);border:1px solid rgba(251,191,36,0.35);color:#fef3c7;margin-bottom:9px">
          ${WAIVER_ROLES.map((r) => `<option value="${esc(r)}" ${state.waiverRole === r ? "selected" : ""}>${esc(r)}</option>`).join("")}
        </select>
        ${WAIVER_CLAUSES.map((cl) => {
          const on = !!state.waiverClauses?.[cl.id];
          return `
            <label style="display:flex;align-items:flex-start;gap:7px;padding:4px 0;font-size:11.5px;color:#efe3d8;cursor:pointer">
              <input type="checkbox" data-bw-wclause="${cl.id}" ${on ? "checked" : ""} style="margin-top:2px" />
              <span><b>${esc(cl.label)}</b> — <span style="color:#c9b2bc">${esc(cl.text)}</span></span>
            </label>
          `;
        }).join("")}
        <div class="kw-bw-row" style="margin-top:9px">
          <button class="kw-bw-btn" data-bw-wgen>Laminate Waiver (+30₵)</button>
          ${state.waiverDraft ? `<button class="kw-bw-btn ghost" data-bw-wcopy>Copy Waiver</button>` : ""}
        </div>
        ${state.waiverDraft ? `<div class="kw-bw-pre">${esc(state.waiverDraft)}</div>` : ""}
      </div>
    `;
  }

  function renderMap() {
    const count = Object.keys(state.visited || {}).length;
    return `
      <div class="kw-bw-card accent">
        <h4>🗺️ Blackwood Cursed Campus Map</h4>
        <div style="font-size:11.5px;color:#d6c3c9">Locations visited: <b>${count}/${CAMPUS_MAP.length}</b>. Keep lanyards tucked inside your shirt near Step 13½.</div>
      </div>
      ${state.lastVisit ? `
        <div class="kw-bw-card danger">
          <div class="kw-bw-meta">Latest Sighting · ${esc(state.lastVisit.name)}</div>
          <div style="font-size:12.5px;color:#fef3c7">${esc(state.lastVisit.text)}</div>
        </div>
      ` : ""}
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:7px">
        ${CAMPUS_MAP.map((loc) => {
          const seen = !!state.visited?.[loc.id];
          return `
            <button class="kw-bw-card" style="text-align:left;cursor:pointer;margin:0;padding:9px 10px;border-color:${seen ? "rgba(251,191,36,0.45)" : "rgba(255,255,255,0.1)"}" data-bw-visit="${loc.id}">
              <div class="kw-bw-between">
                <span style="font-size:16px">${loc.icon}</span>
                <span class="kw-bw-pill">${seen ? "✓ Seen" : esc(loc.danger)}</span>
              </div>
              <div style="font-weight:700;font-size:11.5px;color:#fef3c7;margin-top:4px">${esc(loc.name)}</div>
              <div style="font-size:10.5px;color:#fbbf24;margin-top:2px">+${loc.reward}₵ explore</div>
            </button>
          `;
        }).join("")}
      </div>
    `;
  }

  function renderCourt() {
    const done = Object.keys(state.verdicts || {}).length;
    return `
      <div class="kw-bw-card accent">
        <h4>⚖️ Blackwood Honor Court Tribunal</h4>
        <div style="font-size:11.5px;color:#d6c3c9">Cases judged: <b>${done}/${COURT_CASES.length}</b>. Appeals are stored inside the oak coatroom.</div>
      </div>
      ${COURT_CASES.map((cc) => {
        const v = state.verdicts?.[cc.id];
        return `
          <div class="kw-bw-card" style="padding:10px 11px;margin-bottom:8px">
            <div class="kw-bw-between">
              <h4 style="margin:0;font-size:13px">${esc(cc.title)}</h4>
              ${v ? `<span class="kw-bw-pill">${v === "guilty" ? "GUILTY" : "ACQUITTED"}</span>` : ""}
            </div>
            <div style="font-size:11.5px;color:#d6c3c9;margin:3px 0 7px">${esc(cc.charge)}</div>
            ${v ? `<div style="font-size:11.5px;color:#fde68a;font-style:italic">${esc(v === "guilty" ? cc.gText : cc.aText)}</div>` : `
              <div class="kw-bw-row">
                <button class="kw-bw-btn rose" style="padding:5px 10px;font-size:11px" data-bw-verdict="${cc.id}" data-bw-v="guilty">Guilty (+${cc.fine}₵ fine)</button>
                <button class="kw-bw-btn" style="padding:5px 10px;font-size:11px" data-bw-verdict="${cc.id}" data-bw-v="acquit">Acquit via Waiver</button>
              </div>
            `}
          </div>
        `;
      }).join("")}
    `;
  }

  function renderGazette() {
    const alert = getAlert(state.liability);
    return `
      <div class="kw-bw-card accent">
        <div class="kw-bw-between">
          <div>
            <h4>📰 The Blackwood Gazette</h4>
            <div style="font-size:11px;color:#d6c3c9">Est. 1842 · "All the Dread That Fits in Print"</div>
          </div>
          <button class="kw-bw-btn" style="padding:5px 9px;font-size:11px" data-bw-print>Print Issue</button>
        </div>
        ${state.customHeadline ? `<div class="kw-bw-pre" style="font-weight:700;color:#fde68a">${esc(state.customHeadline)}</div>` : ""}
      </div>

      <div style="margin:8px 0 5px;font:700 11px/1 system-ui;text-transform:uppercase;letter-spacing:.08em;color:#e879f9">Front Page Headlines</div>
      <div class="kw-bw-card" style="padding:8px 11px">
        ${GAZETTE_HEADLINES.map((h) => `<div style="padding:4px 0;border-bottom:1px solid rgba(255,255,255,0.06);font-size:11.5px;color:#f5ebd6">${esc(h)}</div>`).join("")}
      </div>

      <div style="margin:10px 0 5px;font:700 11px/1 system-ui;text-transform:uppercase;letter-spacing:.08em;color:#e879f9">Page 4 — "Upcoming" Obituaries (${esc(alert.label)})</div>
      <div class="kw-bw-card danger" style="padding:8px 11px">
        ${GAZETTE_OBITS.map((o) => `<div style="padding:4px 0;border-bottom:1px solid rgba(255,255,255,0.06);font-size:11.5px"><b>${esc(o.name)}:</b> <span style="color:#d6c3c9">${esc(o.note)}</span></div>`).join("")}
      </div>

      <div style="margin:10px 0 5px;font:700 11px/1 system-ui;text-transform:uppercase;letter-spacing:.08em;color:#e879f9">Campus Classifieds</div>
      <div class="kw-bw-card" style="padding:8px 11px">
        ${GAZETTE_CLASSIFIEDS.map((c) => `<div style="padding:4px 0;border-bottom:1px solid rgba(255,255,255,0.06);font-size:11.5px;font-style:italic;color:#e8dbe0">${esc(c)}</div>`).join("")}
      </div>
    `;
  }

  function render() {
    const tabs = [
      { id: "desk", label: "📜 Desk" },
      { id: "map", label: "🗺️ Map" },
      { id: "court", label: "⚖️ Court" },
      { id: "news", label: "📰 Gazette" },
      { id: "senate", label: "🗳️ Senate" },
      { id: "lost", label: "📦 Vault" },
      { id: "waivers", label: "🧾 Waivers" },
      { id: "darwin", label: "🏆 Darwin" },
      { id: "classes", label: "🎓 Classes" },
      { id: "cast", label: "🏛️ Cast" },
      { id: "budget", label: "💸 Tuition" },
      { id: "archive", label: "🪦 Archive" },
    ];
    const bodyHtml =
      state.tab === "map" ? renderMap() :
      state.tab === "court" ? renderCourt() :
      state.tab === "news" ? renderGazette() :
      state.tab === "senate" ? renderSenate() :
      state.tab === "lost" ? renderLost() :
      state.tab === "waivers" ? renderWaivers() :
      state.tab === "darwin" ? renderDarwin() :
      state.tab === "classes" ? renderClasses() :
      state.tab === "cast" ? renderCast() :
      state.tab === "budget" ? renderBudget() :
      state.tab === "archive" ? renderArchive() :
      renderDesk();

    drawer.innerHTML = `
      <div class="kw-bw-head">
        <div>
          <div class="kw-bw-title">⚰️ Blackwood University</div>
          <div class="kw-bw-sub">Mortality Services · "Nature Tried. We Documented It."</div>
        </div>
        <button class="kw-bw-btn ghost" style="padding:5px 9px" data-bw-close>✕</button>
      </div>
      <div class="kw-bw-stats">
        <div class="kw-bw-stat"><div class="v">${state.credits}₵</div><div class="k">Credits</div></div>
        <div class="kw-bw-stat"><div class="v">${state.liability}</div><div class="k">Liability</div></div>
        <div class="kw-bw-stat"><div class="v">${state.accred}%</div><div class="k">Accred.</div></div>
        <div class="kw-bw-stat"><div class="v">+${state.tuitionPct}%</div><div class="k">Tuition</div></div>
      </div>
      <div class="kw-bw-tabs">
        ${tabs.map((t) => `<button class="kw-bw-tab ${state.tab === t.id ? "on" : ""}" data-bw-tab="${t.id}">${t.label}</button>`).join("")}
      </div>
      <div class="kw-bw-body">${bodyHtml}</div>
    `;

    drawer.querySelector("[data-bw-close]")?.addEventListener("click", () => { drawer.hidden = true; });
    drawer.querySelectorAll("[data-bw-tab]").forEach((b) => {
      b.onclick = () => { state.tab = b.dataset.bwTab; save(); render(); };
    });

    // Desk
    drawer.querySelector("[data-bw-pa]")?.addEventListener("click", () => {
      state.paOn = !state.paOn;
      updateTicker();
      save();
      render();
    });
    drawer.querySelector("[data-bw-skip]")?.addEventListener("click", () => {
      state.incIdx = (state.incIdx + 1) % INCIDENTS.length;
      save();
      render();
    });
    drawer.querySelector("[data-bw-redact]")?.addEventListener("click", () => {
      if (state.credits < 30) return toast("Need 30 Credits to buy black highlighter fluid.");
      state.credits -= 30;
      state.liability = Math.max(0, state.liability - 10);
      logEntry("REDACTED 14 pages of incident history with a sharpie.");
      toast("Liability −10. Nothing ever happened.");
      save();
      render();
    });
    drawer.querySelectorAll("[data-bw-choice]").forEach((b) => {
      b.onclick = () => {
        const inc = INCIDENTS[state.incIdx % INCIDENTS.length];
        const ch = inc.choices[Number(b.dataset.bwChoice)];
        if (!ch) return;
        const fx = ch.fx;
        state.credits = Math.max(0, state.credits + (fx.credits || 0));
        state.tuitionPct += fx.tuition || 0;
        state.liability = Math.max(0, state.liability + (fx.liability || 0));
        state.accred = clamp(state.accred + (fx.accred || 0), 0, 100);
        state.bodies += fx.bodies || 0;
        state.resolved += 1;
        if (fx.favor) {
          for (const [k, v] of Object.entries(fx.favor)) {
            state.favor[k] = clamp((state.favor[k] || 0) + v, 0, 10);
          }
        }
        const parts = [];
        if (fx.credits) parts.push(`${fx.credits > 0 ? "+" : ""}${fx.credits}₵`);
        if (fx.tuition) parts.push(`Tuition +${fx.tuition}%`);
        if (fx.liability) parts.push(`Liab ${fx.liability > 0 ? "+" : ""}${fx.liability}`);
        if (fx.accred) parts.push(`Accred ${fx.accred > 0 ? "+" : ""}${fx.accred}%`);
        if (fx.bodies) parts.push(`+${fx.bodies} early grad`);
        state.lastOutcome = { code: inc.code, text: ch.outcome, delta: parts.join(" · ") };
        logEntry(`${inc.title}: "${ch.label}" (${parts.join(", ")})`);
        state.incIdx = (state.incIdx + 1) % INCIDENTS.length;
        toast(`Stamped: ${parts.join(" · ")}`);
        checkAchievements();
        save();
        render();
      };
    });

    // Darwin
    drawer.querySelectorAll("[data-bw-vote]").forEach((b) => {
      b.onclick = () => {
        const id = b.dataset.bwVote;
        state.darwinVotes[id] = (state.darwinVotes[id] || 0) + 1;
        state.credits += 10;
        save();
        render();
      };
    });
    drawer.querySelectorAll("[data-bw-rig]").forEach((b) => {
      b.onclick = () => {
        if (state.credits < 25) return toast("Need 25 Credits to bribe the envelope holder.");
        const id = b.dataset.bwRig;
        state.credits -= 25;
        state.darwinVotes[id] = (state.darwinVotes[id] || 0) + 5;
        state.rigged += 1;
        state.liability += 2;
        logEntry("Quietly stuffed a black-edged Darwin Awards envelope.");
        toast("Ballot rigged! +5 votes.");
        checkAchievements();
        save();
        render();
      };
    });
    drawer.querySelector("[data-bw-ceremony]")?.addEventListener("click", () => {
      const sorted = [...DARWIN_NOMINEES].sort((a, b) => (state.darwinVotes[b.id] || 0) - (state.darwinVotes[a.id] || 0));
      const winner = (state.darwinVotes[sorted[0].id] || 0) > 0 ? sorted[0] : pick(DARWIN_NOMINEES);
      state.ceremonies += 1;
      state.credits += 40;
      if (!state.plaques.includes(winner.name)) state.plaques.unshift(winner.name);
      state.ceremonyLog = [
        `🎺 *GONG* — THE BLACKWOOD DARWIN AWARDS`,
        `Velvette slits the black-edged envelope with a silver letter opener...`,
        `WINNER: ${winner.icon} ${winner.name} — "${winner.feat}"`,
        winner.name === "Kevin"
          ? `Kevin bows, trips over his shoelaces, and vanishes into the orchestra pit. "I'm okay! The tuba caught me!"`
          : `Death snaps her ledger shut: "Ceremony adjourned. Nobody touch anything. Especially you, Kevin."`,
        `Reward: +40 Mortality Credits.`,
      ].join("\n");
      logEntry(`Darwin Awards Winner: ${winner.name} (ceremony #${state.ceremonies}).`);
      toast(`🏆 ${winner.name} won the Darwin Award! (+40₵)`);
      checkAchievements();
      save();
      render();
    });

    // Classes
    drawer.querySelectorAll("[data-bw-quiz]").forEach((b) => {
      b.onclick = () => { state.activeQuiz = b.dataset.bwQuiz; render(); };
    });
    drawer.querySelector("[data-bw-cancel-quiz]")?.addEventListener("click", () => {
      state.activeQuiz = null;
      render();
    });
    drawer.querySelectorAll("[data-bw-ans]").forEach((b) => {
      b.onclick = () => {
        const c = COURSES.find((x) => x.id === state.activeQuiz);
        const opt = c?.opts[Number(b.dataset.bwAns)];
        if (!c || !opt) return;
        if (opt.ok) {
          state.courses[c.id] = "pass";
          state.credits += c.reward;
          state.accred = clamp(state.accred + 2, 0, 100);
          logEntry(`Passed ${c.code}: ${c.title} (+${c.reward}₵).`);
          toast(`✓ Passed ${c.code}! ${opt.msg}`);
        } else {
          state.courses[c.id] = "fail";
          state.liability += 3;
          logEntry(`Failed ${c.code}: ${opt.msg}`);
          toast(`✗ Failed ${c.code}: ${opt.msg}`);
        }
        state.activeQuiz = null;
        checkAchievements();
        save();
        render();
      };
    });

    // Cast
    drawer.querySelectorAll("[data-bw-cast]").forEach((b) => {
      b.onclick = () => { state.selectedCast = b.dataset.bwCast; render(); };
    });
    drawer.querySelectorAll("[data-bw-talk]").forEach((b) => {
      b.onclick = () => {
        const id = b.dataset.bwTalk;
        state.castLineIdx[id] = (state.castLineIdx[id] || 0) + 1;
        state.credits += 8;
        state.castActions += 1;
        checkAchievements();
        save();
        render();
      };
    });
    drawer.querySelectorAll("[data-bw-bribe]").forEach((b) => {
      b.onclick = () => {
        if (state.credits < 20) return toast("Need 20 Credits for an tasteful envelope.");
        const id = b.dataset.bwBribe;
        const ch = CAST.find((c) => c.id === id);
        state.credits -= 20;
        state.favor[id] = clamp((state.favor[id] || 0) + 2, 0, 10);
        state.accred = clamp(state.accred + 1, 0, 100);
        state.castActions += 1;
        logEntry(`Discreetly handed ${ch?.name || id} an unlabeled envelope.`);
        toast(`${ch?.name || id} Favor +2.`);
        checkAchievements();
        save();
        render();
      };
    });
    drawer.querySelectorAll("[data-bw-complain]").forEach((b) => {
      b.onclick = () => {
        const id = b.dataset.bwComplain;
        const ch = CAST.find((c) => c.id === id);
        state.favor[id] = clamp((state.favor[id] || 0) - 1, 0, 10);
        state.credits += 25;
        state.liability += 4;
        state.castActions += 1;
        logEntry(`Filed a formal complaint against ${ch?.name || id}. They framed it.`);
        toast(`Complaint filed! +25₵ processing fee kept.`);
        checkAchievements();
        save();
        render();
      };
    });

    // Budget
    drawer.querySelector("[data-bw-hike]")?.addEventListener("click", () => {
      state.tuitionPct += 2;
      state.credits += 35;
      state.liability += 2;
      logEntry(`Emergency tuition hike (+2%) rebranded as 'Excellence Momentum'.`);
      toast("Tuition +2%! (+35 Credits)");
      checkAchievements();
      save();
      render();
    });
    drawer.querySelectorAll("[data-bw-fee]").forEach((b) => {
      b.onclick = () => {
        const id = b.dataset.bwFee;
        state.fees[id] = !state.fees[id];
        checkAchievements();
        save();
        render();
      };
    });
    drawer.querySelectorAll("[data-bw-up]").forEach((b) => {
      b.onclick = () => {
        const u = UPGRADES.find((x) => x.id === b.dataset.bwUp);
        if (!u || state.upgrades[u.id]) return;
        if (state.credits < u.cost) return toast(`Need ${u.cost} Credits.`);
        state.credits -= u.cost;
        state.upgrades[u.id] = true;
        state.accred = clamp(state.accred + u.accred, 0, 100);
        logEntry(`Installed campus upgrade: ${u.name}.`);
        toast(`${u.icon} Installed ${u.name}!`);
        checkAchievements();
        save();
        render();
      };
    });

    // Map
    drawer.querySelectorAll("[data-bw-visit]").forEach((b) => {
      b.onclick = () => {
        const loc = CAMPUS_MAP.find((x) => x.id === b.dataset.bwVisit);
        if (!loc) return;
        const first = !state.visited[loc.id];
        state.visited[loc.id] = true;
        const ev = pick(loc.events);
        const gain = first ? loc.reward : Math.round(loc.reward * 0.4);
        state.credits += gain;
        state.lastVisit = { name: loc.name, text: `${ev} (+${gain}₵)` };
        logEntry(`Visited ${loc.name}: ${ev}`);
        toast(`${loc.icon} ${loc.name} (+${gain}₵)`);
        checkAchievements();
        save();
        render();
      };
    });

    // Court
    drawer.querySelectorAll("[data-bw-verdict]").forEach((b) => {
      b.onclick = () => {
        const cc = COURT_CASES.find((x) => x.id === b.dataset.bwVerdict);
        const v = b.dataset.bwV;
        if (!cc || state.verdicts[cc.id]) return;
        state.verdicts[cc.id] = v;
        if (v === "guilty") {
          state.credits += cc.fine;
          state.liability += 2;
          logEntry(`Honor Court (${cc.title}): GUILTY (+${cc.fine}₵).`);
          toast(`⚖️ GUILTY! Fine collected (+${cc.fine}₵).`);
        } else {
          state.accred = clamp(state.accred + 2, 0, 100);
          state.credits += 20;
          logEntry(`Honor Court (${cc.title}): ACQUITTED via waiver.`);
          toast(`⚖️ Acquitted via waiver! (+20₵ filing fee).`);
        }
        checkAchievements();
        save();
        render();
      };
    });

    // Gazette
    drawer.querySelector("[data-bw-print]")?.addEventListener("click", () => {
      const alert = getAlert(state.liability);
      state.gazettePrints = (state.gazettePrints || 0) + 1;
      state.credits += 25;
      state.customHeadline = `EXTRA! "${alert.label.toUpperCase()}" DECLARED AFTER ${state.resolved} INCIDENTS — TUITION HITS +${state.tuitionPct}%, ${state.bodies} UNEXPECTED GRADUATIONS REPORTED, KEVIN STILL AT LARGE.`;
      logEntry("Printed custom Blackwood Gazette front page (+25₵).");
      toast("Extra! Gazette printed (+25₵).");
      checkAchievements();
      save();
      render();
    });

    // Senate
    drawer.querySelectorAll("[data-bw-bill]").forEach((b) => {
      b.onclick = () => {
        const bill = SENATE_BILLS.find((x) => x.id === b.dataset.bwBill);
        const dir = b.dataset.bwDir;
        if (!bill || state.senateVotes[bill.id]) return;
        const fx = dir === "yes" ? bill.yesFx : bill.noFx;
        state.senateVotes[bill.id] = dir;
        state.credits = Math.max(0, state.credits + (fx.credits || 0));
        state.accred = clamp(state.accred + (fx.accred || 0), 0, 100);
        state.liability = Math.max(0, state.liability + (fx.liability || 0));
        logEntry(`${bill.code} (${dir === "yes" ? "PASSED" : "BURIED"}): ${bill.title}`);
        toast(`${bill.code} ${dir === "yes" ? "Passed" : "Buried"}! ${fx.credits ? `+${fx.credits}₵` : ""}`);
        checkAchievements();
        save();
        render();
      };
    });

    // Lost & Found
    drawer.querySelectorAll("[data-bw-sell]").forEach((b) => {
      b.onclick = () => {
        const it = LOST_ITEMS.find((x) => x.id === b.dataset.bwSell);
        if (!it || state.lostClaimed[it.id]) return;
        state.lostClaimed[it.id] = true;
        state.credits += it.value;
        state.liability += 2;
        logEntry(`Auctioned "${it.name}" to ${it.buyer} (+${it.value}₵).`);
        toast(`${it.icon} Sold to ${it.buyer}! (+${it.value}₵)`);
        checkAchievements();
        save();
        render();
      };
    });

    // Waivers
    drawer.querySelector("[data-bw-wrole]")?.addEventListener("change", (e) => {
      state.waiverRole = e.target.value;
      save();
    });
    drawer.querySelectorAll("[data-bw-wclause]").forEach((cb) => {
      cb.onchange = () => {
        state.waiverClauses[cb.dataset.bwWclause] = cb.checked;
        save();
      };
    });
    drawer.querySelector("[data-bw-wgen]")?.addEventListener("click", () => {
      const active = WAIVER_CLAUSES.filter((c) => state.waiverClauses[c.id]);
      const lines = [
        `BLACKWOOD UNIVERSITY — LAMINATED WAIVER #BW-${1000 + (state.waiversMade || 0) * 17}`,
        `SIGNATORY CLASSIFICATION: ${state.waiverRole}`,
        ``,
        ...(active.length ? active.map((c, i) => `${i + 1}. [${c.label.toUpperCase()}] ${c.text}`) : ["1. Signatory waives the right to ask why this document is blank."]),
        ``,
        `By breathing within 40 feet of the East Stairwell, Signatory agrees to all terms above in perpetuity (including Tuesdays).`,
        `Notarized by: Intern Yuki & The Coatroom Inspectors (Unwillingly).`,
      ];
      state.waiverDraft = lines.join("\n");
      state.waiversMade = (state.waiversMade || 0) + 1;
      state.credits += 30;
      state.accred = clamp(state.accred + 1, 0, 100);
      logEntry(`Laminated custom waiver for ${state.waiverRole} (${active.length} clauses).`);
      toast("Waiver laminated! (+30 Credits)");
      checkAchievements();
      save();
      render();
    });
    drawer.querySelector("[data-bw-wcopy]")?.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(state.waiverDraft);
        toast("Waiver copied to clipboard.");
      } catch {
        toast("Could not copy automatically.");
      }
    });

    // Archive
    drawer.querySelector("[data-bw-pr]")?.addEventListener("click", generatePressRelease);
    drawer.querySelector("[data-bw-copy]")?.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(state.prDraft);
        toast("Press release copied to clipboard.");
      } catch {
        toast("Could not copy automatically.");
      }
    });
  }

  dock.onclick = () => {
    drawer.hidden = !drawer.hidden;
    if (!drawer.hidden) render();
  };

  load();

  return () => {
    disposed = true;
    clearInterval(paTimer);
    dock.remove();
    ticker.remove();
    drawer.remove();
  };
}
