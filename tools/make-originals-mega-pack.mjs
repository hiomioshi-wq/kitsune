// Generates a rich expansion pack of Kitsune Originals:
// - 16 original prose one-shots & novellas (.txt + bespoke .svg covers)
// - 12 original illustrated manga chapters across 6 new series (5 pages + cover each)
// Run: node tools/make-originals-mega-pack.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const ONESHOT_DIR = resolve(ROOT, "public/originals/one-shots");
const ORIG_DIR = resolve(ROOT, "public/originals");

mkdirSync(ONESHOT_DIR, { recursive: true });

const esc = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

function wrapLines(text, maxChars) {
  const words = String(text).split(/\s+/).filter(Boolean);
  const lines = [];
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length > maxChars && cur) {
      lines.push(cur);
      cur = w;
    } else {
      cur = (cur + " " + w).trim();
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

function makeBookCover({ title, tag, badge, top, mid, bot, accent, trim, motif }) {
  const lines = wrapLines(title, 15).slice(0, 4);
  const fontSize = lines.length >= 4 ? 26 : 30;
  const lineStep = lines.length >= 4 ? 32 : 36;
  const tspans = lines
    .map((l, i) => `<tspan x="180" dy="${i === 0 ? 0 : lineStep}">${esc(l)}</tspan>`)
    .join("");

  const motifs = {
    lantern: `<path d="M180 250 L180 266" stroke="${trim}" stroke-width="2.2"/><rect x="148" y="266" width="64" height="84" rx="22" fill="${mid}" stroke="${trim}" stroke-width="2.4"/><line x1="148" y1="294" x2="212" y2="294" stroke="${accent}" stroke-width="1.2" opacity="0.7"/><line x1="148" y1="322" x2="212" y2="322" stroke="${accent}" stroke-width="1.2" opacity="0.7"/><circle cx="180" cy="308" r="14" fill="${accent}" opacity="0.75"/>`,
    compass: `<circle cx="180" cy="312" r="64" fill="none" stroke="${trim}" stroke-width="2.2"/><circle cx="180" cy="312" r="50" fill="none" stroke="${accent}" stroke-width="1" stroke-dasharray="4 5"/><polygon points="180,256 191,312 180,368 169,312" fill="${accent}" opacity="0.9"/><polygon points="124,312 180,301 236,312 180,323" fill="${trim}" opacity="0.8"/>`,
    wave: `<circle cx="180" cy="310" r="66" fill="${mid}" stroke="${trim}" stroke-width="2.2"/><path d="M124 316 Q152 288 180 316 T236 316" fill="none" stroke="${accent}" stroke-width="2.6"/><path d="M132 336 Q156 314 180 336 T228 336" fill="none" stroke="${trim}" stroke-width="1.8" opacity="0.8"/>`,
    key: `<circle cx="180" cy="284" r="30" fill="none" stroke="${trim}" stroke-width="3"/><circle cx="180" cy="284" r="14" fill="none" stroke="${accent}" stroke-width="1.6"/><line x1="180" y1="314" x2="180" y2="378" stroke="${trim}" stroke-width="4"/><line x1="180" y1="348" x2="206" y2="348" stroke="${accent}" stroke-width="3"/><line x1="180" y1="364" x2="198" y2="364" stroke="${trim}" stroke-width="3"/>`,
    clock: `<circle cx="180" cy="312" r="66" fill="${mid}" stroke="${trim}" stroke-width="2.4"/><circle cx="180" cy="312" r="56" fill="none" stroke="${accent}" stroke-width="1" stroke-dasharray="2 10"/><line x1="180" y1="312" x2="180" y2="270" stroke="${accent}" stroke-width="2.8" stroke-linecap="round"/><line x1="180" y1="312" x2="210" y2="328" stroke="${trim}" stroke-width="2.4" stroke-linecap="round"/><circle cx="180" cy="312" r="5" fill="${accent}"/>`,
    star: `<polygon points="180,248 197,294 246,298 208,330 220,378 180,350 140,378 152,330 114,298 163,294" fill="none" stroke="${trim}" stroke-width="2.2"/><circle cx="180" cy="314" r="18" fill="${accent}" opacity="0.8"/>`,
    door: `<rect x="138" y="252" width="84" height="126" rx="42" fill="${mid}" stroke="${trim}" stroke-width="2.4"/><rect x="150" y="264" width="60" height="102" rx="30" fill="none" stroke="${accent}" stroke-width="1.2" opacity="0.7"/><circle cx="196" cy="322" r="4" fill="${trim}"/>`,
    book: `<rect x="128" y="264" width="104" height="96" rx="6" fill="${mid}" stroke="${trim}" stroke-width="2.2"/><line x1="180" y1="264" x2="180" y2="360" stroke="${accent}" stroke-width="2"/><line x1="142" y1="286" x2="168" y2="286" stroke="${accent}" stroke-width="1.4" opacity="0.75"/><line x1="142" y1="302" x2="168" y2="302" stroke="${accent}" stroke-width="1.4" opacity="0.75"/><line x1="192" y1="286" x2="218" y2="286" stroke="${trim}" stroke-width="1.4" opacity="0.75"/><line x1="192" y1="302" x2="218" y2="302" stroke="${trim}" stroke-width="1.4" opacity="0.75"/>`,
  };

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 520" width="360" height="520">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${top}"/>
      <stop offset="52%" stop-color="${mid}"/>
      <stop offset="100%" stop-color="${bot}"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.5" cy="0.58" r="0.46">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0.4"/>
      <stop offset="62%" stop-color="${accent}" stop-opacity="0.08"/>
      <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="trim" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${trim}"/>
      <stop offset="100%" stop-color="${accent}"/>
    </linearGradient>
  </defs>
  <rect width="360" height="520" fill="url(#bg)"/>
  <rect x="14" y="14" width="332" height="492" fill="none" stroke="url(#trim)" stroke-width="1.2" opacity="0.48"/>
  <rect x="20" y="20" width="320" height="480" fill="none" stroke="${accent}" stroke-width="0.6" opacity="0.24"/>
  <circle cx="180" cy="312" r="144" fill="url(#glow)"/>
  ${motifs[motif] || motifs.star}
  <text x="180" y="54" text-anchor="middle" font-family="Trebuchet MS, system-ui, sans-serif" font-size="11.5" font-weight="700" letter-spacing="5" fill="${accent}">${esc(badge)}</text>
  <line x1="112" y1="66" x2="248" y2="66" stroke="url(#trim)" stroke-width="0.9" opacity="0.6"/>
  <text x="180" y="106" text-anchor="middle" font-family="Georgia, serif" font-size="${fontSize}" font-weight="700" fill="#f7efe3">${tspans}</text>
  <line x1="90" y1="450" x2="270" y2="450" stroke="url(#trim)" stroke-width="0.8" opacity="0.5"/>
  <text x="180" y="474" text-anchor="middle" font-family="Trebuchet MS, system-ui, sans-serif" font-size="11" font-weight="700" letter-spacing="3.5" fill="${trim}">${esc(tag)}</text>
</svg>\n`;
}

// ---------- 16 NEW PROSE ONE-SHOTS & NOVELLAS ----------
const proseOriginals = [
  {
    id: "orig-the-night-tram-to-kestrel-bay",
    slug: "the-night-tram-to-kestrel-bay",
    title: "The Night Tram to Kestrel Bay",
    label: "One-shot",
    minutes: 5,
    mature: false,
    blurb: "Route 19 only appears on wet Thursdays, carrying tired commuters past the seawall to a coastal platform where the sea gives back one lost object per passenger.",
    palette: { top: "#0b1724", mid: "#15324b", bot: "#060d14", accent: "#6bd6f2", trim: "#f2c97d", motif: "wave" },
    paragraphs: [
      "The municipal timetable claimed Route 19 ended at Harbor Foundry, but everyone who worked the late shift at the cannery knew that when the rain leaned sideways off the bay, the yellow tram bell rang one stop too late.",
      "Nora stepped aboard with damp cuffs and a thermos of cold ginger tea. The conductor—a spare man with salt drying along the brim of his cap—punched a blue paper ticket twice. 'One item tonight?' he asked. 'If the tide cooperates.'",
      "Through the steamed window, streetlights stretched into amber needles. Then the tracks curved out onto a narrow timber trestle that did not exist in daylight. Below, black water lapped gently against barnacled pilings lit by green harbor floats.",
      "At Kestrel Bay, the platform smelled of wet cedar and roasting chestnuts. A stone bench sat at the end of the planks, piled neatly with things the city had dropped into storm drains and ferry wakes: a single leather glove, a brass compass stuck at northeast, a cassette tape wrapped in wax paper.",
      "Nora walked straight past the watches and keys. She knew what she was looking for only when she saw it resting inside a dry oyster shell—her grandfather's tiny folded map of every fishing cove where the herring used to turn silver before dawn.",
      "She did not unfold it on the platform. She tucked it safely inside her coat pocket, right next to her heart, where the paper still felt improbably warm.",
      "On the return ride, the conductor rang the bell once for Harbor Foundry and twice for the rain stopping. Nora stepped off onto familiar concrete, wondering how many other people were walking home with something the bay had been holding in trust.",
    ],
  },
  {
    id: "orig-apothecary-of-unwritten-letters",
    slug: "apothecary-of-unwritten-letters",
    title: "The Apothecary of Unwritten Letters",
    label: "One-shot",
    minutes: 5,
    mature: false,
    blurb: "Between a dry cleaner and a watchmaker, Juniper bottles ink distilled from words people meant to send—until a stranger asks for a letter his sister never had time to write.",
    palette: { top: "#1e1217", mid: "#3b1d28", bot: "#0f090b", accent: "#f29a86", trim: "#efd089", motif: "lantern" },
    paragraphs: [
      "The amber bottles on Juniper's highest shelf were never labeled with diseases. They bore dates, first names, and small penciled notes: *Apology held back in October*. *Congratulations swallowed by pride*. *Tell him before the train leaves*.",
      "Most clients wanted relief, not closure. They drank a thimble of peppermint-steeped blue ink and walked out lighter by one stubborn silence.",
      "Then a carpenter named Devon arrived just before closing, sawdust still clinging to his collar. He laid a folded blank envelope on the marble counter. 'My sister moved north three winters ago,' he said. 'We kept meaning to write proper letters. Now the box is full of postcards that only talk about the weather.'",
      "Juniper lifted down a clear glass phial tinted faintly with violet. 'We don't forge words here,' she warned. 'We only distill what was already waiting.'",
      "She heated the stopper over a brass spirit lamp until a curl of silver vapor rose inside the glass, carrying the unmistakable scent of pine needles, cinnamon toast, and a hurried postscript.",
      "Devon dipped his fountain pen and listened. For twenty minutes, the only sound in the shop was the steady scratch of nib against cotton paper. He did not write everything he wished he had said—only the three true sentences that had been waiting in the quiet between them.",
      "Outside, the streetlamps blinked on one by one. Devon sealed the flap with red wax, dropped a brass coin on the counter, and stepped out toward the midnight postbox.",
    ],
  },
  {
    id: "orig-clockmakers-debt",
    slug: "clockmakers-debt",
    title: "The Clockmaker's Debt",
    label: "One-shot · Rated R",
    minutes: 6,
    mature: true,
    blurb: "When a debt collector demands the twelve missing minutes from a city's cathedral clock, horologist Mara has to decide which memory the town can afford to lose.",
    palette: { top: "#17130d", mid: "#302618", bot: "#0b0906", accent: "#f0be5b", trim: "#e8d6b3", motif: "clock" },
    paragraphs: [
      "Every brass gear in the Saint Jude belfry owed its silence to Mara's grandfather, who had borrowed twelve minutes from the summer of 1974 to keep the harbor floodgates closed during the worst gale in a century.",
      "Now the lender had sent a clerk in a dry charcoal coat to collect.",
      "'Principal plus interest comes to one quiet hour,' the clerk said, tapping a silver pocket watch that ticked backward. 'You may pay from any morning the city no longer celebrates.'",
      "Mara climbed the narrow spiral stairs above the nave, grease darkening her knuckles as she inspected the bronze escapement. From the slit windows she could see the whole harbor waking: coffee steam from the bakery vent, gulls wheeling over the fish market, a boy running to catch the ferry with his shoelace trailing.",
      "She knew exactly which hour the clerk wanted—the one nobody wrote in the ledgers, the stubborn gray hour after a storm when neighbors stayed on the seawall to pass blankets and hot broth without asking names.",
      "Instead, Mara reached behind the counterweight and pulled out a dusty glass cylinder sealed with her grandfather's signet. Inside ticked a different twelve minutes: the bitter afternoon the harbor council voted to wall off the old lighthouse from the town.",
      "She slid the cylinder across the belfry table. The clerk raised an eyebrow, held it up to the cold sky, and pocketed it without a word.",
      "When the noon bell finally struck, it rang clean and unburdened across the water. Down at the seawall, someone had propped open the rusted gate to the lighthouse path for the first time in fifty years.",
    ],
  },
  {
    id: "orig-the-elevator-that-remembers",
    slug: "the-elevator-that-remembers",
    title: "The Elevator That Remembers",
    label: "One-shot",
    minutes: 5,
    mature: false,
    blurb: "Car Four in the Mercer Building remembers every conversation riders had while alone between floors—and starts playing back the best advice at midnight.",
    palette: { top: "#101421", mid: "#232a45", bot: "#080a11", accent: "#9fb5ff", trim: "#f0d48a", motif: "door" },
    paragraphs: [
      "Maintenance had tried to replace the brass call panel in Car Four three times, yet every replacement plate grew back a faint hairline button labeled *B*. Nobody knew what stood behind it because the basement ended at Parking Level 2.",
      "Samir discovered the truth at 11:48 p.m. with a cardboard box of cleared-out desk plants under his arm. The doors slid shut with a polite sigh, the floor numbers blinked amber, and instead of dropping to the lobby, the cab paused quietly between Seven and Six.",
      "From the ceiling speaker—the one that had only emitted static since 2012—came a clear, wry voice: 'Don't sign the buyout before Tuesday. And stop rehearsing arguments with people who aren't in the room.'",
      "Samir froze. It sounded uncannily like his former mentor, Helen, who had retired to coastal Maine two years ago.",
      "'You're stuck,' he muttered to the brass mirror.",
      "'No,' a second voice chimed gently from the grille, younger and laughing. 'We just hold the spare sentences people whisper when they think the elevator isn't listening. Somebody forgot to clear the buffer.'",
      "Samir set his box of ferns on the worn rubber mat and laughed for the first time all week. When the doors finally opened onto the lobby, he left the spare umbrella propped beside the button panel for whoever needed dry shoulders next.",
    ],
  },
  {
    id: "orig-greenhouse-under-the-ice",
    slug: "greenhouse-under-the-ice",
    title: "The Greenhouse Under the Ice",
    label: "Novella",
    minutes: 18,
    mature: false,
    blurb: "Three kilometers beneath a frozen moon, botanist Ilyana discovers an abandoned glass dome still blooming with citrus trees—and a logbook written in tomorrow's handwriting.",
    palette: { top: "#071a1d", mid: "#11383d", bot: "#040d0e", accent: "#73f0d3", trim: "#f5d78c", motif: "star" },
    paragraphs: [
      "The drill rig broke through into warm air twenty-two hours ahead of schedule, turning the frost on Ilyana's visor straight into beaded water.",
      "Below the borehole stretched an arch of riveted amber glass, dimly lit by bioluminescent moss trailing along steel ribs. Rows of dwarf mandarin trees stood in neat ceramic troughs, their leaves impossibly dark and glossy against the eternal polar silence.",
      "Ilyana lowered herself on the winch line, boots crunching on pale gravel. No beacon showed up on orbital telemetry. No colony registry listed a southern conservatory. Yet someone had pruned the branches less than a week ago.",
      "Inside the caretaker's shed, a kettle hung cold over a copper induction plate. Beside it lay a cloth-bound ledger with pressed orange blossoms tucked between every fifth page. Ilyana flipped to the last entry and stared.",
      "The date belonged to the following Tuesday. The handwriting—tall, slanted, crossing its t's twice—was unmistakably her own.",
      "*Tell the surface crew to keep the bore capped until spring,* the ink read. *The orchard remembers the first sun it ever saw, and it isn't done resting yet.*",
      "Ilyana closed the ledger slowly, picked a single fallen blossom from the gravel, and tapped the radio key twice to ask the surface for a quiet week of maintenance.",
    ],
  },
  {
    id: "orig-salt-glass-and-lanterns",
    slug: "salt-glass-and-lanterns",
    title: "Salt, Glass, and Lanterns",
    label: "One-shot",
    minutes: 5,
    mature: false,
    blurb: "On the longest night of winter, island glassblowers melt sea glass into storm lanterns that glow brighter whenever a lost boat comes within three miles.",
    palette: { top: "#151226", mid: "#2d254f", bot: "#090812", accent: "#c7a3ff", trim: "#ffd884", motif: "lantern" },
    paragraphs: [
      "By noon the sky above Marrow Sound had narrowed to a strip of pewter light. Inside the boathouse furnace, salt-crusted shards of green bottle glass sagged into bright orange honey.",
      "Toma worked the blowpipe in steady, practiced circles while his aunt dusted the iron mold with wet ash. Every winter solstice they shaped twelve lanterns—never eleven, never thirteen—and hung them along the breakwall before the wind turned.",
      "'Why twelve?' Toma had asked as a boy.",
      "'One for each month that tries to keep a boat past dark,' his aunt had answered, tapping the warm rim with her shears.",
      "At dusk, the fog rolled in thick enough to hide the harbor bell. Nine lanterns burned calm and steady. The tenth pulsed sharp gold, leaning outward over the black water like a dog catching a scent.",
      "Toma grabbed the brass megaphone and rang the foghorn in three short bursts. Ten minutes later, a scarred dory eased through the mist with a broken radio and two grinning fishermen clutching warm paper cups of cider.",
    ],
  },
  {
    id: "orig-the-bookbinder-of-echo-street",
    slug: "the-bookbinder-of-echo-street",
    title: "The Bookbinder of Echo Street",
    label: "One-shot",
    minutes: 5,
    mature: false,
    blurb: "When books return damaged from borrowed homes, binder Mei-Ling repairs the torn pages by listening to the exact laughter that creased the spine.",
    palette: { top: "#1d1612", mid: "#3b2c23", bot: "#0d0a08", accent: "#f2b872", trim: "#e6d3b3", motif: "book" },
    paragraphs: [
      "The best repairs never tried to hide where a book had been loved. Mei-Ling kept three grades of linen thread, rice paste cooled in blue stoneware, and a brass tuning fork she used to listen for loose signatures.",
      "When a water-stained copy of an old island atlas arrived in a brown paper parcel, she recognized the coffee ring on page forty immediately—it belonged to the retired ferry captain who had moved upriver last spring.",
      "Inside the back cover, tucked neatly beneath the endpaper, lay a tiny penciled note in a child's careful block letters: *For whoever gets lost next. The bakery by the north pier still gives out warm crusts at seven.*",
      "Mei-Ling smoothed the curled corners under a beechwood press, re-sewed the split hinge with indigo thread, and left the note exactly where she found it.",
      "Some histories were meant to be cataloged. Others only survived because someone left a crumb of kindness between the binding and the board.",
    ],
  },
  {
    id: "orig-department-of-minor-miracles",
    slug: "department-of-minor-miracles",
    title: "Department of Minor Miracles",
    label: "One-shot",
    minutes: 5,
    mature: false,
    blurb: "Down on Sub-basement 4, overworked clerks handle green lights for late ambulances, found keys under sofas, and the one sunny bench in February.",
    palette: { top: "#0e1c17", mid: "#1d3b30", bot: "#070e0b", accent: "#7ee8b2", trim: "#f5d784", motif: "key" },
    paragraphs: [
      "The budget for major miracles had been frozen since 1998, which left Room 4B running strictly on petty cash and ingenuity.",
      "Elena opened her morning queue with a sigh and a fresh cup of burnt breakroom coffee. Pending tickets blinked softly across the brass pneumatic tube rack: *Missing wedding ring in laundromat lint trap (urgent)*. *Two delayed trains crossing at exactly the right second for an old reunion*. *One lost orange tabby needing a dry porch before midnight*.",
      "Her supervisor, Mr. Okafor, slid a stamped voucher across her desk. 'We're down to six green traffic lights and a half-ounce of good weather for the whole tri-county area,' he said. 'Use them wisely.'",
      "Elena routed the green wave straight to the eastbound ambulance on Oak Street, coaxed a stray key out from beneath a radiator with a well-timed sneeze, and borrowed ten minutes of pale golden sun for a park bench where two sisters hadn't spoken in a year.",
      "At five o'clock, the ledger balanced down to the last decimal. Nobody on the street above would ever file a thank-you form—and honestly, Elena preferred it that way.",
    ],
  },
  {
    id: "orig-constellations-for-insomniacs",
    slug: "constellations-for-insomniacs",
    title: "Constellations for Insomniacs",
    label: "One-shot",
    minutes: 4,
    mature: false,
    blurb: "From the tar roof above a 24-hour laundromat, two sleepless neighbors draw new constellations out of airplane lights, antenna blinkers, and one brave satellite.",
    palette: { top: "#0b0e1f", mid: "#1b2447", bot: "#05070f", accent: "#88c2ff", trim: "#f5d382", motif: "star" },
    paragraphs: [
      "At 2:40 a.m. the city stopped pretending to be important. The traffic lights pulsed yellow for nobody, the bakery exhaust smelled faintly of yeast, and the rooftop ledge was still warm from the laundromat vents beneath it.",
      "Tariq sketched with a piece of green chalk on the parapet wall. 'That cluster of red blinkers over the water tower,' he said, pointing upward. 'The Great Unanswered Text.'",
      "Hannah snorted into her mug of chamomile. 'Too dramatic. Call it the Coffee Machine That Needs Descaling.'",
      "They passed an hour inventing honest maps for the sky nobody bothered to photograph: the Orion of Late Deliveries, the Dipper of Half-Read Paperbacks, the twin stars of two windows still lit across the avenue where somebody else couldn't sleep either.",
      "By 4:15, the horizon thinned to blue milk. Both of them yawned at once, folded their lawn chairs, and went back downstairs feeling mysteriously less alone in the dark.",
    ],
  },
  {
    id: "orig-the-map-that-folded-backward",
    slug: "the-map-that-folded-backward",
    title: "The Map That Folded Backward",
    label: "One-shot",
    minutes: 5,
    mature: false,
    blurb: "A cartographer buys a battered road atlas at a yard sale that doesn't show where roads go—it shows the detours that made travelers happiest.",
    palette: { top: "#1e1a11", mid: "#3b321f", bot: "#0f0d08", accent: "#f2ca6b", trim: "#c7e0b4", motif: "compass" },
    paragraphs: [
      "The spine of the 1986 atlas had been taped twice with masking tape, and every highway exit past mile marker forty was circled in soft blue pencil.",
      "Rohan traced the line with his thumb. The loops didn't follow interstates or scenic overlooks. One turned off down a gravel spur labeled *Good peaches behind the white barn*. Another ended at a concrete bridge where the water ran clear enough to count trout.",
      "He took the atlas in the passenger seat the next Saturday and ignored his phone's urgent magenta line for an entire afternoon.",
      "He missed the museum before it closed, caught a sudden cloudburst outside a roadside diner, and drank the finest cup of dark roast he had ever tasted beside a screen door humming with June bugs.",
      "Before driving home, Rohan pulled a blue pencil from his glovebox and added one small circle of his own beside the bridge.",
    ],
  },
  {
    id: "orig-midnight-ferry-piano",
    slug: "midnight-ferry-piano",
    title: "The Midnight Ferry Piano",
    label: "One-shot",
    minutes: 4,
    mature: false,
    blurb: "An upright piano bolted to the upper deck of the Sound ferry stays miraculously in tune—and only plays clear chords when someone confesses what they're leaving behind.",
    palette: { top: "#0f1422", mid: "#212e4a", bot: "#070a12", accent: "#9ed0f5", trim: "#f0c97a", motif: "wave" },
    paragraphs: [
      "Everyone knew salt air ruined felt hammers, yet the mahogany upright on the MV *Alder* rang crisp and bright on every 11:30 crossing.",
      "When Jonah sat down on the vinyl bench, the deckhand didn't even look up from his thermos. 'Just don't play the low F,' he warned. 'Wakes the gulls.'",
      "Jonah rested his hands on the yellowed keys and thought about the apartment box still sitting in his trunk: two mugs, a stack of unread paperbacks, a city that had finally run out of excuses for him.",
      "He pressed a soft G major chord. The note didn't drop away into the diesel hum—it drifted out across the wakes like a paper lantern, warm and unhurried.",
      "Two rows back, a stranger leaned her head against the glass and smiled as if she had finally heard the exact song she needed to cross the water.",
    ],
  },
  {
    id: "orig-iron-orchard",
    slug: "iron-orchard",
    title: "The Iron Orchard",
    label: "One-shot · Rated R",
    minutes: 6,
    mature: true,
    blurb: "Behind a rusted foundry fence, a quiet gardener grows copper apples that remember the names of every worker who ever clocked the graveyard shift.",
    palette: { top: "#1c120d", mid: "#3b2317", bot: "#0d0806", accent: "#f28c5c", trim: "#e6cf9c", motif: "lantern" },
    paragraphs: [
      "The city surveyors called it a brownfield and drew a tidy grey rectangle over the whole block. Old Mateo called it an orchard and kept his pruning shears oiled.",
      "When the foundry shut down in ninety-nine, the furnaces cooled for the last time—except beneath the cracked brick yard, where stubborn roots wrapped around buried slag pipes and drank up iron and rain alike.",
      "Each October the saplings bore heavy bronze fruit that clinked faintly when the wind came down off the river. Mateo never sold a single one. He left them in milk crates on the stoop of the union hall beside a hand-painted sign: *Take one if you knew the night bell*.",
      "On Friday evening, a young inspector with a clipboard and a clean hard hat paused at the chain-link gate. Mateo handed her a copper apple through the wire. It was cool and heavy as a river stone.",
      "'What do I do with it?' she asked.",
      "'Set it on your desk,' Mateo said gently. 'Next time somebody tells you nothing grew here, tap it once and listen.'",
    ],
  },
  {
    id: "orig-the-last-payphone-in-vermilion",
    slug: "the-last-payphone-in-vermilion",
    title: "The Last Payphone in Vermilion",
    label: "One-shot",
    minutes: 5,
    mature: false,
    blurb: "Out beside the canyon gas station, a scratched aluminum booth still takes quarters—and connects callers straight to the exact afternoon they stopped being afraid.",
    palette: { top: "#211110", mid: "#42201c", bot: "#100807", accent: "#ff9b70", trim: "#f5d78c", motif: "door" },
    paragraphs: [
      "The phone company had lost the work order to pull the booth in Vermilion three years running, so the glass stayed dusty and the yellow sign stayed crooked.",
      "Every Friday at sunset, trucks slowed to idle while drivers dropped a single worn quarter into the chrome slot. Nobody ever dialed seven digits. They just stood with the heavy coiled cord pressed against their ear, listening to distant traffic, kitchen radios, and the sound of a screen door slapping shut in July.",
      "When Leo tried it during a break in the summer heat, the line clicked twice and opened onto the hum of a box fan in his grandmother's porch room.",
      "Nobody spoke. Nobody had to. Just hearing the crickets beyond her screen was enough to loosen a knot he had carried across three states.",
    ],
  },
  {
    id: "orig-winter-train-to-sora",
    slug: "winter-train-to-sora",
    title: "The Winter Train to Sora",
    label: "Novella",
    minutes: 16,
    mature: false,
    blurb: "A sleeper car running only between snowstorms collects passengers who need one uninterrupted night of reading, tea, and quiet before the world resumes.",
    palette: { top: "#0d1626", mid: "#1d3154", bot: "#060b14", accent: "#b0d9ff", trim: "#f5d98a", motif: "clock" },
    paragraphs: [
      "The dining car opened at nine with brass lamps glowing low against the blowing snow. Every table held a small earthenware pot of roasted barley tea, a plate of buttered toast, and an unmarked paperback chosen quietly by the porter.",
      "Clara sank into the velvet booth with her wool coat still over her knees. Across the aisle, an architect slept with a ruler sticking out of his breast pocket, and a baker read poetry with flour still dusting her eyebrows.",
      "Outside, pine trees bowed white against the glass. The wheels clicked a slow, forgiving rhythm that sounded nothing like deadlines or morning alarms.",
      "By dawn the storm had cleared to pale rose over the pass. Every passenger left their paperback neatly stacked beside the saucer, stepped off onto crisp snow, and remembered how good it felt to begin a chapter without rushing to the end.",
    ],
  },
  {
    id: "orig-observatory-of-quiet-storms",
    slug: "observatory-of-quiet-storms",
    title: "Observatory of Quiet Storms",
    label: "One-shot",
    minutes: 5,
    mature: false,
    blurb: "High above the fog line, meteorologist Bea logs invisible weather fronts made of sudden nostalgia, Tuesday exhaustion, and unexpected relief.",
    palette: { top: "#10162b", mid: "#24305e", bot: "#080b16", accent: "#8faaff", trim: "#f0d284", motif: "compass" },
    paragraphs: [
      "The anemometer spun lazily in dry mountain air while Bea inked a neat spiral across the afternoon chart.",
      "'Barometer's steady,' her assistant called down from the catwalk. 'Any rain expected?'",
      "'Not the wet kind,' Bea said, squinting through the brass eyepiece at the glowing valleys below. 'Big front of second-guessing rolling east around four. Clear skies right behind it by dinner.'",
      "She poured two cups of strong black tea and opened the shuttered roof hatch so the crisp scent of spruce could drift through the copper dome. Even the quietest storms passed eventually—and it helped to know someone was watching the sky for you.",
    ],
  },
  {
    id: "orig-the-lost-and-found-symphony",
    slug: "the-lost-and-found-symphony",
    title: "The Lost & Found Symphony",
    label: "One-shot",
    minutes: 5,
    mature: false,
    blurb: "Every abandoned instrument in the municipal transit depot wakes up for ten minutes after the last train to rehearse the song nobody stayed to hear.",
    palette: { top: "#191124", mid: "#34224d", bot: "#0c0812", accent: "#d49eff", trim: "#f5cf7f", motif: "star" },
    paragraphs: [
      "Shelf C held three chipped violin cases, a dented cornet with a red ribbon tied to the valve, and a small accordion wrapped in a plaid scarf.",
      "Night clerk Benjy never locked the cabinet door after the 1:05 express cleared the platform. By 1:12, the strings hummed warm on their own, tuning against the soft electric buzz of the fluorescent tubes.",
      "It wasn't grand concert music—just patient, lopsided melodies played by things that remembered the hands that had once carried them home in a hurry.",
      "Benjy swept the tile floor in time with the brass, humming softly until the first delivery truck rumbled overhead and the depot fell politely silent again.",
    ],
  },
];

for (const story of proseOriginals) {
  const txt = `${story.title}\nA Kitsune Original. CC BY 4.0.\n\n${story.paragraphs.join("\n\n")}\n`;
  writeFileSync(resolve(ONESHOT_DIR, `${story.slug}.txt`), txt, "utf8");
  const svg = makeBookCover({
    title: story.title,
    tag: story.label.toUpperCase(),
    badge: story.mature ? "KITSUNE ORIGINAL · R" : "KITSUNE ORIGINAL",
    ...story.palette,
  });
  writeFileSync(resolve(ONESHOT_DIR, `${story.slug}.svg`), svg, "utf8");
}

// ---------- 12 NEW ORIGINAL MANGA CHAPTERS (6 SERIES × 2 CHAPTERS, 5 PAGES + COVER EACH) ----------
const mangaStories = [
  {
    id: "orig-night-ferry-amber-1",
    slug: "night-ferry-amber-1",
    title: "Night Ferry to Amber Island · Ch. 1: The Lantern Ticket",
    series: "Night Ferry to Amber Island",
    volume: 1,
    minutes: 4,
    blurb: "A deckhand apprentice finds a brass lantern stamped with the name of an island that vanishes from every daytime chart.",
    sky: "#1c2845", ground: "#354b75", accent: "#f5c76e", coat: "#d97a54",
    pages: [
      [["harbor", "At midnight the fog horn rang twice.", "Sora checked the manifest for Amber Island."], ["lantern", "A brass ticket sat on the bollard.", "Its flame burned warm against the rain."]],
      [["boat", "The ferry captain smiled behind his collar.", "Some passengers only travel after dark."], ["sea", "Beyond the breakwater, the stars floated", "just below the surface of the tide."]],
      [["harbor", "Sora: How do we know when we arrive?", "Captain: When the clock stops dripping."], ["lantern", "A distant pier flickered through the mist.", "Dozens of paper lamps swayed in unison."]],
      [["door", "At the dock gate stood a polite fox clerk.", "He stamped Sora's ticket with amber wax."], ["star", "Above the island, two moons crossed slowly", "over roofs tiled in sea-green glass."]],
      [["boat", "Sora knew the return bell would ring soon.", "Still, he pocketed the warm brass ticket."], ["lantern", "Next Friday, the harbor manifest listed", "two more names nobody recognized."]],
    ],
  },
  {
    id: "orig-night-ferry-amber-2",
    slug: "night-ferry-amber-2",
    title: "Night Ferry to Amber Island · Ch. 2: The Bellmaker's Pier",
    series: "Night Ferry to Amber Island",
    volume: 2,
    minutes: 4,
    blurb: "On his second crossing, Sora delivers a cracked bronze clapper to the quiet workshop at the far edge of Amber Island.",
    sky: "#16223b", ground: "#2e4166", accent: "#ffd078", coat: "#d97a54",
    pages: [
      [["boat", "The return tide smelled of cedar and salt.", "Sora carried a wrapped bronze parcel."], ["harbor", "The fox clerk pointed east past the market.", "Follow the humming wires to the pier."]],
      [["clock", "Every bell in the workshop swung gently.", "None of them rang until touched."], ["lantern", "The bellmaker tapped the parcel twice.", "A clear silver note floated to the rafters."]],
      [["sea", "Bellmaker: A harbor needs an honest voice.", "Especially when the fog forgets the shore."], ["door", "Sora helped hoist the bright new clapper.", "The whole dock sighed in relief."]],
      [["star", "Across the water, the city lights sharpened.", "Lost dinghies turned gently toward home."], ["boat", "As a thank-you, the bellmaker gifted Sora", "a pocket compass pointing toward calm water."]],
      [["harbor", "At dawn the island dissolved into gold mist.", "Only the warm bronze echo remained."], ["lantern", "On the ferry rail sat a fresh envelope", "addressed to the Lighthouse of Pines."]],
    ],
  },
  {
    id: "orig-clockwork-apothecary-1",
    slug: "clockwork-apothecary-1",
    title: "The Clockwork Apothecary · Ch. 1: Oil for a Tired Heart",
    series: "The Clockwork Apothecary",
    volume: 1,
    minutes: 4,
    blurb: "Behind a ticking storefront, herbalist Mina brews chamomile tea and fine watch oil for townsfolk and automata alike.",
    sky: "#2c2118", ground: "#544030", accent: "#f2be6b", coat: "#7ab8a8",
    pages: [
      [["shop", "Mina opened the brass shutters at six.", "Rain pattered on the skylight copper."], ["clock", "Her first visitor was a postman automaton.", "His mainspring wheezed on every step."]],
      [["tea", "Mina poured lavender steam into a thimble.", "Sit still while I oil the third gear."], ["key", "A tiny silver key lay caught in the hinge.", "Where did you pick this up, friend?"]],
      [["shop", "Postman: Outside the old greenhouse gate.", "It kept ticking inside the mailbox."], ["lantern", "Mina held the key to her desk lamp.", "Engraved inside: OPEN ONLY IN SPRING."]],
      [["door", "They wound the small brass clock on the sill.", "Its pendulum answered with a cheerful chime."], ["tea", "The postman marched out stronger than before.", "Even the rain seemed lighter down the lane."]],
      [["clock", "Mina hung the silver key above her mortar.", "Tomorrow they would check the greenhouse."], ["star", "Beneath the glass, one pale green bud", "had quietly unfolded overnight."]],
    ],
  },
  {
    id: "orig-clockwork-apothecary-2",
    slug: "clockwork-apothecary-2",
    title: "The Clockwork Apothecary · Ch. 2: The Greenhouse Gate",
    series: "The Clockwork Apothecary",
    volume: 2,
    minutes: 4,
    blurb: "Mina and the postman follow the silver key to an overgrown glasshouse where mechanical birds guard the last winter roses.",
    sky: "#243025", ground: "#425943", accent: "#a8e6a3", coat: "#7ab8a8",
    pages: [
      [["door", "The iron gate creaked open on the first turn.", "Warm mist tumbled out onto the cobblestones."], ["star", "Inside, brass robins hopped between vines.", "Every wingbeat ticked like a pocket watch."]],
      [["tea", "Mina brewed cedar oil beside the fountain.", "A quiet robin perched on her wrist."], ["key", "Under its copper nest lay a tin seed box.", "Each packet bore a different month's name."]],
      [["clock", "The greenhouse clock read half past April.", "Snow still lined the outer glass panes."], ["shop", "Mina set one seed pot on the sunny bench.", "Spring doesn't have to rush for anyone."]],
      [["lantern", "Before leaving, she left a jar of oil.", "Enough to keep the birds singing all winter."], ["door", "The gate latched softly behind their boots.", "The lock hummed like a satisfied cat."]],
      [["star", "Back at the shop, a ribboned note waited.", "Thank you for finding the missing season."], ["tea", "Mina smiled and turned the teapot low.", "More travelers would knock before noon."]],
    ],
  },
  {
    id: "orig-sublevel-nine-1",
    slug: "sublevel-nine-1",
    title: "Sublevel Nine Botanical · Ch. 1: The Glowing Fern",
    series: "Sublevel Nine Botanical",
    volume: 1,
    minutes: 4,
    blurb: "Deep below the commuter subway, night botanist Ren tends an accidental garden fed by warm tunnel air and platform light.",
    sky: "#122624", ground: "#224a45", accent: "#6df2c8", coat: "#e8a87c",
    pages: [
      [["door", "Past the maintenance hatch lay Sublevel Nine.", "The rails vanished into emerald moss."], ["star", "Every time the midnight express passed above,", "tiny blue ferns pulsed along the brick."]],
      [["lantern", "Ren logged the humidity in his pocket book.", "Warm air rising from Platform Four."], ["tea", "A stray mole in a tiny knit scarf waited.", "He liked the quiet corner by the pipe."]],
      [["key", "Beneath the bench gleamed a bronze valve.", "Someone had etched a leaf into the handle."], ["star", "When Ren nudged it, warm mist drifted out.", "Three hidden orchids brightened immediately."]],
      [["harbor", "Rainwater seeped cleanly down the stone wall.", "It collected in a shallow mirror basin."], ["lantern", "Ren sketched the pool by bioluminescent glow.", "Even cities hide soft places underground."]],
      [["door", "At five a.m. he buttoned his work coat.", "The hatch clicked shut above the quiet fern."], ["star", "Tomorrow he would bring a fresh notebook.", "The garden was growing a new staircase."]],
    ],
  },
  {
    id: "orig-sublevel-nine-2",
    slug: "sublevel-nine-2",
    title: "Sublevel Nine Botanical · Ch. 2: Platform of Moss",
    series: "Sublevel Nine Botanical",
    volume: 2,
    minutes: 4,
    blurb: "Following the newly grown moss steps, Ren discovers an old tiled platform where forgotten station clocks bloom like sunflowers.",
    sky: "#102126", ground: "#1f404a", accent: "#73e6f2", coat: "#e8a87c",
    pages: [
      [["door", "The moss steps curved behind an iron sign.", "It read: BOTANICAL TRANSFER ONLY."], ["clock", "Round station clocks hung from ivy arches.", "Their hands pointed gently toward dawn."]],
      [["star", "Fireflies gathered in the cracked glass bulbs.", "Lighting the tiles like a quiet festival."], ["tea", "Ren found a wooden bench clear of roots.", "He sat and listened to the distant trains."]],
      [["lantern", "A brass token rolled neatly to his boot.", "Stamped with a fern instead of a number."], ["harbor", "The mole tucked it beside his little teacup.", "Looks like we're officially regulars."]],
      [["key", "Ren swept dried petals from the drain grate.", "Water hummed happily down the channel."], ["clock", "One clock chimed softly at quarter past two.", "The whole cavern answered with blue sparks."]],
      [["door", "Back upstairs, the city smelled of wet pavement.", "Nobody noticed the fern leaf on his collar."], ["star", "Ren smiled and boarded the morning car.", "Nine floors below, the garden stayed bright."]],
    ],
  },
  {
    id: "orig-kite-messengers-1",
    slug: "kite-messengers-1",
    title: "Kite Messengers of Oakhaven · Ch. 1: Windward Post",
    series: "Kite Messengers of Oakhaven",
    volume: 1,
    minutes: 4,
    blurb: "When bridge storms cut off the cliffside villages, young courier Kiko launches paper kites bright enough to ride the high gusts.",
    sky: "#223859", ground: "#486b8a", accent: "#ffd470", coat: "#e06d53",
    pages: [
      [["harbor", "The canyon bridge swung shut in the gale.", "Oakhaven's mail bags piled by the rail."], ["kite", "Kiko checked the cedar frame of Kite Four.", "Tight silk, strong twine, dry wax seal."]],
      [["star", "The first gust caught and lifted the tail.", "Up past the clouds and the circling hawks."], ["lantern", "A small bell rang high along the line.", "Signal received on the far ridge tower."]],
      [["kite", "Kiko let out forty paces of waxed cord.", "The red diamond danced against slate sky."], ["door", "Across the gorge, a courier waved a scarf.", "The parcel slid smoothly down the pulley."]],
      [["tea", "Back inside the loft, they warmed cold fingers.", "Ginger broth after a windy crossing."], ["star", "A return kite drifted in before dusk.", "Carrying apples and a thank-you drawing."]],
      [["harbor", "By sunset the canyon wind settled quiet.", "Kiko neatly coiled the damp silk twine."], ["kite", "Tomorrow the valley fair needed invitations.", "Every rooftop would fly a bright lantern."]],
    ],
  },
  {
    id: "orig-kite-messengers-2",
    slug: "kite-messengers-2",
    title: "Kite Messengers of Oakhaven · Ch. 2: The Paper Storm",
    series: "Kite Messengers of Oakhaven",
    volume: 2,
    minutes: 4,
    blurb: "A runaway gust scatters festival lanterns across the valley, and Kiko races the sky currents to guide every light safely home.",
    sky: "#2b325c", ground: "#545d8f", accent: "#ffbe73", coat: "#e06d53",
    pages: [
      [["lantern", "Thirty paper lanterns broke loose at dusk.", "Drifting like orange moons above the pines."], ["kite", "Kiko launched the wide blue rescue kite.", "Catch the updraft past the miller's ridge."]],
      [["star", "One by one, the drifting strings tangled gently.", "Following Kiko's line back toward town."], ["harbor", "Villagers cheered from the lit stone square.", "Holding warm cocoa and spare bamboo poles."]],
      [["kite", "The last lantern hovered near the bell tower.", "Steady hands guided it down to the sill."], ["door", "A baker tied a golden ribbon to the kite.", "First prize for calmest wings in the storm."]],
      [["tea", "They hung the rescued lamps across the bridge.", "The valley glowed like a harbor in the hills."], ["star", "Above them, the wind dropped to a whisper.", "Even the hawks drifted home to roost."]],
      [["lantern", "Kiko brushed chalk dust from the loft map.", "Every village connected by thread and sky."], ["kite", "Next week: the long flight to Coastal Pine.", "Time to stitch an extra bright tail."]],
    ],
  },
  {
    id: "orig-borrowed-umbrella-1",
    slug: "borrowed-umbrella-1",
    title: "The Borrowed Umbrella Society · Ch. 1: Number Seven",
    series: "The Borrowed Umbrella Society",
    volume: 1,
    minutes: 4,
    blurb: "In a quiet bookshop rack stand nine loaner umbrellas—each tagged with a note from the last stranger who walked home dry.",
    sky: "#1f2c3d", ground: "#3d516b", accent: "#8fd4ff", coat: "#c985a3",
    pages: [
      [["harbor", "April rain drummed hard on the bookshop awning.", "Hana reached for the painted brass stand."], ["umbrella", "Number Seven wore a cheerful yellow handle.", "A paper tag hung neatly from the clasp."]],
      [["door", "Hana read the tag under the porch lamp:", "Turn left at the bakery for good luck."], ["tea", "The rain eased into a cool silver mist.", "Hana followed the warm scent of cardamom."]],
      [["shop", "Inside the bakery sat an old friend reading.", "They hadn't caught up in nearly two years."], ["umbrella", "They shared warm buns and dry paper napkins.", "Number Seven dripped happily by the door."]],
      [["lantern", "Before leaving, Hana added her own penciled line:", "Ask for the rosemary loaf before it cools."], ["star", "She returned the umbrella by the closing bell.", "Already another shopper glanced at the rack."]],
      [["umbrella", "Good stories travel best from hand to hand.", "Especially when the forecast calls for rain."], ["door", "On the stand, Number Four began to shimmer.", "Waiting for tomorrow's sudden downpour."]],
    ],
  },
  {
    id: "orig-borrowed-umbrella-2",
    slug: "borrowed-umbrella-2",
    title: "The Borrowed Umbrella Society · Ch. 2: The Lost Note",
    series: "The Borrowed Umbrella Society",
    volume: 2,
    minutes: 4,
    blurb: "A soaked postcard tucked inside Umbrella Four sends Hana across three rainy bus stops to return a grandmother's recipe.",
    sky: "#1a2838", ground: "#354a61", accent: "#9be0d8", coat: "#c985a3",
    pages: [
      [["umbrella", "Number Four snapped open with a polite pop.", "A small postcard fluttered onto the curb."], ["tea", "On the back: careful measurements for plum jam.", "And a faded address near Cedar Park."]],
      [["harbor", "Hana boarded the slow 42 crosstown bus.", "Rain traced soft maps down the glass."], ["door", "Number Fourteen had a bright blue mailbox.", "A geranium bloomed under the dry eaves."]],
      [["shop", "A smiling man opened the door in an apron.", "I thought I lost that card last autumn!"], ["lantern", "He insisted on wrapping a warm jar of jam.", "Tell the society we owe them a sunny day."]],
      [["umbrella", "The clouds parted just past the corner stop.", "Hana folded Number Four with a happy tap."], ["star", "Gold light spilled across the wet sidewalks.", "Turning puddles into bright little mirrors."]],
      [["door", "Back at the shop, the brass stand stood full.", "Nine quiet guardians ready for the sky."], ["tea", "Hana wrote a fresh tag for the yellow handle.", "Carry something kind when you step outside."]],
    ],
  },
  {
    id: "orig-signal-zero-diner-1",
    slug: "signal-zero-diner-1",
    title: "Signal Zero Diner · Ch. 1: Coffee at Mile 404",
    series: "Signal Zero Diner",
    volume: 1,
    minutes: 4,
    blurb: "Out on a quiet desert highway, a chrome diner stays open between radio stations—serving warm pie to drifters and off-course satellites.",
    sky: "#19152b", ground: "#382c4f", accent: "#ff8c9e", coat: "#7dc7d6",
    pages: [
      [["shop", "Neon buzzed softly over the gravel lot.", "Miles of empty mesa stretched out dark."], ["tea", "Vera wiped the counter and flipped a pancake.", "The coffee pot stayed fresh past three a.m."]],
      [["star", "A silver rover pulled up by the diesel pump.", "Its little antenna blinked a polite hello."], ["lantern", "Vera slid a mug of warm oil beside the ketchup.", "Long trip down from the ridge tonight?"]],
      [["clock", "The jukebox hummed an old coastal ballad.", "Static softened into calm piano chords."], ["door", "A tired trucker joined the quiet booth.", "Nobody asked where the others were headed."]],
      [["star", "Outside, a meteor drew a green chalk line.", "Reflecting clean across the chrome toaster."], ["tea", "Vera set out two slices of spiced pear pie.", "On the house whenever the sky puts on a show."]],
      [["shop", "At dawn the rover rolled quietly back north.", "Leaving a tiny brass star beside the tip."], ["lantern", "Vera pinned it cleanly by the register.", "Signal Zero stayed lit for whoever came next."]],
    ],
  },
  {
    id: "orig-signal-zero-diner-2",
    slug: "signal-zero-diner-2",
    title: "Signal Zero Diner · Ch. 2: The Quiet Frequency",
    series: "Signal Zero Diner",
    volume: 2,
    minutes: 4,
    blurb: "When a desert thunderstorm knocks out the highway radio, Vera tunes the diner's old jukebox to guide a lost mail van inside.",
    sky: "#17142e", ground: "#312952", accent: "#a8c6ff", coat: "#7dc7d6",
    pages: [
      [["star", "Thunder rolled flat across the canyon rim.", "The neon sign flickered twice and held."], ["clock", "The radio dial spun blindly past every tower.", "Only soft rain answered through the speaker."]],
      [["lantern", "Vera tapped the brass antenna on the roof.", "A warm amber beam lit the wet asphalt."], ["door", "Ten minutes later, headlights found the lot.", "A soaked mail van coasted neatly inside."]],
      [["tea", "Driver: Thought I missed the turnoff forever.", "Vera: You found the coffee instead."], ["shop", "She poured thick mugs while the rain poured down.", "Dry towels stacked neatly beside the booth."]],
      [["star", "The storm broke cleanly at half past four.", "Revealing a sky packed bright with stars."], ["lantern", "The driver left a bundle of postcards stamped", "FOR THE BEST STOP ON ROUTE 404."]],
      [["clock", "Morning light turned the chrome windows rose.", "Vera swept red dust off the welcome mat."], ["tea", "Time to put a fresh pot on the burner.", "The highway always brought another friend."]],
    ],
  },
];

function drawMangaScene(w, h, story, scene, idx) {
  const accent = story.accent;
  const ink = "#181a2c";
  const cream = "#fff7e8";
  const motifs = {
    harbor: `<rect x="0" y="${h * 0.62}" width="${w}" height="${h * 0.38}" fill="${story.ground}" opacity="0.85"/><path d="M0 ${h * 0.72} Q${w * 0.25} ${h * 0.66} ${w * 0.5} ${h * 0.72} T${w} ${h * 0.7}" fill="none" stroke="${accent}" stroke-width="5" opacity="0.55"/><rect x="${w * 0.62}" y="${h * 0.36}" width="54" height="${h * 0.3}" fill="#2b3048" stroke="${ink}" stroke-width="5"/><rect x="${w * 0.635}" y="${h * 0.32}" width="24" height="24" fill="${accent}"/>`,
    lantern: `<circle cx="${w * 0.52}" cy="${h * 0.4}" r="110" fill="${accent}" opacity="0.2"/><line x1="${w * 0.52}" y1="0" x2="${w * 0.52}" y2="${h * 0.24}" stroke="${ink}" stroke-width="6"/><rect x="${w * 0.45}" y="${h * 0.24}" width="128" height="168" rx="44" fill="${accent}" stroke="${ink}" stroke-width="7"/><line x1="${w * 0.45}" y1="${h * 0.34}" x2="${w * 0.45 + 128}" y2="${h * 0.34}" stroke="${ink}" stroke-width="3" opacity="0.45"/><line x1="${w * 0.45}" y1="${h * 0.42}" x2="${w * 0.45 + 128}" y2="${h * 0.42}" stroke="${ink}" stroke-width="3" opacity="0.45"/>`,
    boat: `<path d="M${w * 0.2} ${h * 0.58} L${w * 0.8} ${h * 0.58} L${w * 0.72} ${h * 0.72} L${w * 0.28} ${h * 0.72} Z" fill="${story.coat}" stroke="${ink}" stroke-width="6"/><rect x="${w * 0.36}" y="${h * 0.4}" width="180" height="90" rx="8" fill="${cream}" stroke="${ink}" stroke-width="5"/><circle cx="${w * 0.45}" cy="${h * 0.47}" r="16" fill="${accent}"/><circle cx="${w * 0.56}" cy="${h * 0.47}" r="16" fill="${accent}"/>`,
    sea: `<rect x="0" y="${h * 0.55}" width="${w}" height="${h * 0.45}" fill="${story.ground}"/><circle cx="${w * 0.5}" cy="${h * 0.3}" r="58" fill="${accent}" opacity="0.85"/><path d="M${w * 0.15} ${h * 0.68} Q${w * 0.5} ${h * 0.62} ${w * 0.85} ${h * 0.68}" fill="none" stroke="${accent}" stroke-width="6" opacity="0.7"/><path d="M${w * 0.25} ${h * 0.78} Q${w * 0.5} ${h * 0.73} ${w * 0.75} ${h * 0.78}" fill="none" stroke="${cream}" stroke-width="4" opacity="0.4"/>`,
    door: `<rect x="${w * 0.36}" y="${h * 0.18}" width="240" height="360" rx="120" fill="${story.ground}" stroke="${ink}" stroke-width="7"/><rect x="${w * 0.39}" y="${h * 0.22}" width="186" height="304" rx="93" fill="${story.sky}" stroke="${accent}" stroke-width="4" opacity="0.8"/><circle cx="${w * 0.58}" cy="${h * 0.48}" r="12" fill="${accent}"/>`,
    star: `<circle cx="${w * 0.5}" cy="${h * 0.36}" r="140" fill="${accent}" opacity="0.16"/><polygon points="${w * 0.5},${h * 0.15} ${w * 0.54},${h * 0.3} ${w * 0.66},${h * 0.33} ${w * 0.56},${h * 0.42} ${w * 0.59},${h * 0.56} ${w * 0.5},${h * 0.47} ${w * 0.41},${h * 0.56} ${w * 0.44},${h * 0.42} ${w * 0.34},${h * 0.33} ${w * 0.46},${h * 0.3}" fill="${accent}" stroke="${ink}" stroke-width="5"/>`,
    clock: `<circle cx="${w * 0.5}" cy="${h * 0.4}" r="145" fill="${cream}" stroke="${ink}" stroke-width="8"/><circle cx="${w * 0.5}" cy="${h * 0.4}" r="122" fill="none" stroke="${story.ground}" stroke-width="4" stroke-dasharray="6 14"/><line x1="${w * 0.5}" y1="${h * 0.4}" x2="${w * 0.5}" y2="${h * 0.2}" stroke="${ink}" stroke-width="9" stroke-linecap="round"/><line x1="${w * 0.5}" y1="${h * 0.4}" x2="${w * 0.5 + 88}" y2="${h * 0.44}" stroke="${story.coat}" stroke-width="7" stroke-linecap="round"/>`,
    key: `<circle cx="${w * 0.38}" cy="${h * 0.38}" r="66" fill="none" stroke="${accent}" stroke-width="18"/><circle cx="${w * 0.38}" cy="${h * 0.38}" r="66" fill="none" stroke="${ink}" stroke-width="5"/><rect x="${w * 0.45}" y="${h * 0.35}" width="220" height="28" rx="8" fill="${accent}" stroke="${ink}" stroke-width="5"/><rect x="${w * 0.58}" y="${h * 0.39}" width="24" height="58" rx="4" fill="${accent}" stroke="${ink}" stroke-width="4"/><rect x="${w * 0.63}" y="${h * 0.39}" width="24" height="42" rx="4" fill="${accent}" stroke="${ink}" stroke-width="4"/>`,
    shop: `<rect x="${w * 0.16}" y="${h * 0.22}" width="${w * 0.68}" height="${h * 0.52}" rx="8" fill="${story.ground}" stroke="${ink}" stroke-width="7"/><path d="M${w * 0.12} ${h * 0.26} L${w * 0.88} ${h * 0.26} L${w * 0.82} ${h * 0.14} L${w * 0.18} ${h * 0.14} Z" fill="${story.coat}" stroke="${ink}" stroke-width="6"/><rect x="${w * 0.24}" y="${h * 0.34}" width="220" height="160" rx="6" fill="${accent}" opacity="0.85" stroke="${ink}" stroke-width="5"/><rect x="${w * 0.56}" y="${h * 0.34}" width="120" height="210" rx="6" fill="${cream}" stroke="${ink}" stroke-width="5"/>`,
    tea: `<path d="M${w * 0.35} ${h * 0.44} L${w * 0.65} ${h * 0.44} Q${w * 0.63} ${h * 0.68} ${w * 0.5} ${h * 0.68} Q${w * 0.37} ${h * 0.68} ${w * 0.35} ${h * 0.44} Z" fill="${cream}" stroke="${ink}" stroke-width="7"/><path d="M${w * 0.64} ${h * 0.48} Q${w * 0.72} ${h * 0.48} ${w * 0.7} ${h * 0.58} Q${w * 0.68} ${h * 0.62} ${w * 0.61} ${h * 0.61}" fill="none" stroke="${ink}" stroke-width="7"/><path d="M${w * 0.44} ${h * 0.35} Q${w * 0.47} ${h * 0.25} ${w * 0.43} ${h * 0.18}" fill="none" stroke="${accent}" stroke-width="6" opacity="0.8"/><path d="M${w * 0.54} ${h * 0.36} Q${w * 0.57} ${h * 0.26} ${w * 0.53} ${h * 0.19}" fill="none" stroke="${accent}" stroke-width="6" opacity="0.8"/>`,
    kite: `<polygon points="${w * 0.5},${h * 0.12} ${w * 0.68},${h * 0.36} ${w * 0.5},${h * 0.62} ${w * 0.32},${h * 0.36}" fill="${story.coat}" stroke="${ink}" stroke-width="7"/><line x1="${w * 0.5}" y1="${h * 0.12}" x2="${w * 0.5}" y2="${h * 0.62}" stroke="${ink}" stroke-width="4"/><line x1="${w * 0.32}" y1="${h * 0.36}" x2="${w * 0.68}" y2="${h * 0.36}" stroke="${ink}" stroke-width="4"/><path d="M${w * 0.5} ${h * 0.62} Q${w * 0.4} ${h * 0.72} ${w * 0.55} ${h * 0.8}" fill="none" stroke="${accent}" stroke-width="6"/>`,
    umbrella: `<path d="M${w * 0.22} ${h * 0.48} Q${w * 0.5} ${h * 0.08} ${w * 0.78} ${h * 0.48} Z" fill="${accent}" stroke="${ink}" stroke-width="7"/><line x1="${w * 0.5}" y1="${h * 0.48}" x2="${w * 0.5}" y2="${h * 0.74}" stroke="${ink}" stroke-width="8"/><path d="M${w * 0.5} ${h * 0.74} Q${w * 0.5} ${h * 0.82} ${w * 0.42} ${h * 0.8}" fill="none" stroke="${ink}" stroke-width="8"/>`,
  };
  const stars = Array.from({ length: 18 }, (_, i) => {
    const x = ((i * 197 + idx * 71) % (w - 40)) + 20;
    const y = ((i * 113 + idx * 37) % Math.floor(h * 0.5)) + 16;
    return `<circle cx="${x}" cy="${y}" r="${(i % 3) + 1.5}" fill="#fff" opacity="${0.35 + (i % 4) * 0.15}"/>`;
  }).join("");
  return `<rect width="${w}" height="${h}" fill="${story.sky}"/>${stars}${motifs[scene] || motifs.star}`;
}

function drawMangaPanel(story, [scene, line1, line2], y, h, idx) {
  const ink = "#181a2c";
  const cream = "#fff7e8";
  return `<svg x="40" y="${y}" width="920" height="${h}" viewBox="0 0 920 ${h}">
    ${drawMangaScene(920, h, story, scene, idx)}
    <rect x="24" y="${h - 118}" width="760" height="94" rx="10" fill="${cream}" stroke="${ink}" stroke-width="4.5"/>
    <text x="48" y="${h - 76}" fill="${ink}" font-size="30" font-family="Trebuchet MS, system-ui, sans-serif" font-weight="700">${esc(line1)}</text>
    <text x="48" y="${h - 40}" fill="${ink}" font-size="28" font-family="Trebuchet MS, system-ui, sans-serif" font-weight="600" opacity="0.9">${esc(line2)}</text>
    <rect x="3" y="3" width="914" height="${h - 6}" fill="none" stroke="${ink}" stroke-width="7"/>
  </svg>`;
}

for (const story of mangaStories) {
  const dir = resolve(ORIG_DIR, story.slug);
  mkdirSync(dir, { recursive: true });
  const ink = "#181a2c";
  const cream = "#fff7e8";

  // 000.svg = cover
  const coverScene = story.pages[0][0][0];
  const titleLines = wrapLines(story.series, 18).slice(0, 2);
  const titleSvg = titleLines
    .map((l, i) => `<tspan x="88" dy="${i === 0 ? 0 : 72}">${esc(l)}</tspan>`)
    .join("");
  const subtitle = story.title.includes("·") ? story.title.split("·")[1].trim() : `Chapter ${story.volume}`;
  const cover = `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1500" viewBox="0 0 1000 1500">
    <title>${esc(story.title)} · Cover</title>
    <rect width="1000" height="1500" fill="${cream}"/>
    ${drawMangaScene(1000, 1500, story, coverScene, 1)}
    <rect x="52" y="56" width="896" height="${titleLines.length > 1 ? 330 : 265}" rx="12" fill="${ink}" opacity="0.94" stroke="${story.accent}" stroke-width="4"/>
    <text x="88" y="118" fill="${story.accent}" font-size="26" font-family="Trebuchet MS, system-ui, sans-serif" font-weight="800" letter-spacing="5">KITSUNE ORIGINALS · MANGA</text>
    <text x="88" y="206" fill="${cream}" font-size="64" font-family="Georgia, serif" font-weight="700">${titleSvg}</text>
    <text x="88" y="${titleLines.length > 1 ? 344 : 280}" fill="${story.accent}" font-size="32" font-family="Trebuchet MS, system-ui, sans-serif" font-weight="700">${esc(subtitle)}</text>
  </svg>\n`;
  writeFileSync(resolve(dir, "000.svg"), cover, "utf8");

  // 001..005.svg = 5 story pages (6 total images including cover)
  story.pages.forEach((panels, pIdx) => {
    const split = pIdx % 2 ? 625 : 750;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1500" viewBox="0 0 1000 1500">
      <title>${esc(story.title)} · Page ${pIdx + 1}</title>
      <rect width="1000" height="1500" fill="${cream}"/>
      ${drawMangaPanel(story, panels[0], 36, split, pIdx * 2)}
      ${drawMangaPanel(story, panels[1] || panels[0], 56 + split, 1372 - split, pIdx * 2 + 1)}
      <text x="500" y="1474" text-anchor="middle" fill="${ink}" font-size="24" font-family="Trebuchet MS, system-ui, sans-serif" font-weight="700">${pIdx + 1}</text>
    </svg>\n`;
    writeFileSync(resolve(dir, `${String(pIdx + 1).padStart(3, "0")}.svg`), svg, "utf8");
  });
}

// Output manifest JSON to help verify/register cleanly
const manifest = {
  prose: proseOriginals.map((s) => ({
    id: s.id,
    title: s.title,
    label: s.label,
    file: `/originals/one-shots/${s.slug}.txt`,
    cover: `/originals/one-shots/${s.slug}.svg`,
    blurb: s.blurb,
    type: "book",
    ...(s.mature ? { mature: true } : {}),
    minutes: s.minutes,
  })),
  manga: mangaStories.map((s) => ({
    id: s.id,
    type: "manga",
    title: s.title,
    series: s.series,
    volume: s.volume,
    pages: s.pages.length + 1,
    cover: `/originals/${s.slug}/000.svg`,
    blurb: s.blurb,
    urls: Array.from({ length: s.pages.length + 1 }, (_, i) => `/originals/${s.slug}/${String(i).padStart(3, "0")}.svg`),
    minutes: s.minutes,
  })),
};

console.log(`Generated ${manifest.prose.length} prose originals and ${manifest.manga.length} manga chapters (${manifest.manga.reduce((a, b) => a + b.pages, 0)} SVG pages).`);
