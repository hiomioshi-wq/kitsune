// Calypso Mind Control — Siren Queen Command Deck (Big Expansion)
// A deep, lore-accurate Incarnate / Calypso mind-control expansion for Kitsune World:
//   1. Three Notes — Interactive Web Audio harmonic sequencer (8 discoverable named chords),
//      live Siren Phase progression, Chorus/Resonance/Immunity/Pearl Notes meters & live commands.
//   2. Siren Court — 12 branching mind-control encounters (36 choices) spanning Halcyon High,
//      Tidal Pier (8:17 Harbor Clock), House with No Doors, Afterparty Diner & the Cruise.
//   3. Chorus Roster — 12 canon characters with live Entanglement meters, escalating lines,
//      Juniper Vance's 912-burnings immunity mechanic, and Hum / Tribute / Release actions.
//   4. Siren Archive — Vault of Nine Names (aliases), 8 Bottle Songs, and a copyable
//      "Yes Receipt" generator built from your live stats.
//   5. Eras & Relics — 5 switchable Calypso eras (dynamic mood & multipliers) + 10 relics.
//   6. Feats & Shatter — 14 achievements + interactive "Break the Clapper" timing mini-game.
//
// Mounts cleanly alongside blackwood-expansion.js without modifying world.bundle.js.

import { esc, toast } from "../util.js";
import { kvGet, kvSet } from "../store.js";

const KV_KEY = "world_calypso_exp_v1";
const STYLE_ID = "kw-cal-style";

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const fmt = (n) => Math.round(n).toLocaleString();

const NOTES = [
  { id: "C", label: "C4", name: "Tide", freq: 261.63, color: "#38bdf8" },
  { id: "D", label: "D4", name: "Shell", freq: 293.66, color: "#60a5fa" },
  { id: "E", label: "E4", name: "Glass", freq: 329.63, color: "#818cf8" },
  { id: "G", label: "G4", name: "Bell", freq: 392.0, color: "#a78bfa" },
  { id: "A", label: "A4", name: "Velvet", freq: 440.0, color: "#e879f9" },
  { id: "B", label: "B4", name: "Crown", freq: 493.88, color: "#fb7185" },
];

const CHORDS = [
  {
    id: "borrowed_applause",
    seq: ["C", "E", "G"],
    name: "The Borrowed Applause",
    tag: "Classic",
    desc: "Stops the harbor clock at 8:17. Every palm in the square strikes the same beat.",
    fx: { chorus: 24, pearls: 18, resonance: 6, immunity: 2 },
    line: "“Oh, good. You found the rhythm. It only took all of you.”",
  },
  {
    id: "turn_around",
    seq: ["E", "G", "B"],
    name: "Turn Around",
    tag: "Crowd",
    desc: "Pivots an entire square row by row in a slow, obedient wave.",
    fx: { chorus: 38, pearls: 14, resonance: 8, immunity: 3 },
    line: "“There. Much better. I hate an audience that stares.”",
  },
  {
    id: "quiet_harbor",
    seq: ["C", "D", "A"],
    name: "Quiet Harbor",
    tag: "Silence",
    desc: "Pulls the opening hymn right out of a choir's throats and seals it in a blue bead.",
    fx: { chorus: 18, pearls: 26, resonance: 10, immunity: -2 },
    line: "“I stole one note. The festival misplaced the rest of itself.”",
  },
  {
    id: "stand_still",
    seq: ["D", "G", "D"],
    name: "Stand Still",
    tag: "Mirror",
    desc: "The sea-woman's trick — locks knees and lanterns alike. Works twice as hard in doorways.",
    fx: { chorus: 12, pearls: 22, resonance: 12, immunity: 1 },
    line: "“That is my trick. I hate seeing it done badly.”",
  },
  {
    id: "afterparty_encore",
    seq: ["A", "E", "C"],
    name: "Afterparty Encore",
    tag: "Diner",
    desc: "Loops a jukebox inside a 24-hour diner at the edge of a blank page.",
    fx: { chorus: 30, pearls: 30, resonance: 9, immunity: 0 },
    line: "“You reopened the app after the end? Cute. Slide into the booth, babe.”",
  },
  {
    id: "cruise_humming",
    seq: ["G", "A", "B"],
    name: "Four Thousand Humming",
    tag: "Cruise",
    desc: "Sweeps across seven decks beside a stolen Rimowa until even the gulls stay on key.",
    fx: { chorus: 75, pearls: 42, resonance: 14, immunity: 6 },
    line: "“I don't force anybody, darling. I just eat the part of you that says no.”",
  },
  {
    id: "broken_bell",
    seq: ["B", "E", "D"],
    name: "The Shattered Glass",
    tag: "Counter",
    desc: "Turns loose nails and window shards into a chord that fractures someone else's hold.",
    fx: { chorus: -10, pearls: 36, resonance: 16, immunity: -8 },
    line: "“You have no idea how many people have tried to make me behave.”",
  },
  {
    id: "last_note",
    seq: ["B", "A", "G"],
    name: "Last Note Is Mine",
    tag: "Sovereign",
    desc: "The apex cadence. Pierces even the oldest wards and bends rusted clappers silent.",
    fx: { chorus: 95, pearls: 65, resonance: 22, immunity: -5 },
    line: "“Sing it back if you want, babe. It still ends on my name.”",
  },
];

const PHASES = [
  { min: 0, label: "Humming Whisper", color: "#7dd3fc", note: "A faint three-note hook in the corridor." },
  { min: 150, label: "Festival Silence", color: "#a5b4fc", note: "The harbor clock just froze at 8:17." },
  { min: 450, label: "Halcyon Homecoming", color: "#d8b4fe", note: "Every hallway echoes your chorus." },
  { min: 1000, label: "Cruise Ship Chorus", color: "#f0abfc", note: "Four thousand passengers humming in key." },
  { min: 2200, label: "Cosmic Siren Sovereign", color: "#fda4af", note: "No one remembers how to say no." },
];

function getPhase(chorus) {
  let out = PHASES[0];
  for (const p of PHASES) if (chorus >= p.min) out = p;
  return out;
}

const ERAS = [
  {
    id: "halcyon",
    name: "Halcyon Queen (Book I)",
    badge: "B1",
    accent: "#38bdf8",
    mult: 1.0,
    desc: "Cheer captain, homecoming court, and a 40,000-year-old appetite hiding under lip gloss.",
    tickers: [
      "Halcyon High PA: Reminder — do NOT hum the three notes you heard near the trophy case.",
      "Raven left another note taped to her mirror in her own handwriting: CALYPSO IS NOT A GIRL.",
      "Juniper Vance just burned Calypso's name for the 912th time. Smoke alarm muted for finals.",
      "Homecoming voting is closed. All ballots simply read: 'Yes, babe.'",
    ],
  },
  {
    id: "borrowed",
    name: "The Borrowed Chorus",
    badge: "BC",
    accent: "#818cf8",
    mult: 1.2,
    desc: "Harbor clock stopped at 8:17. One stolen opening note locked in a blue glass bead.",
    tickers: [
      "Harbor Clock status: still 8:17. Do not adjust your watch; it already agreed.",
      "Festival of First Light update: the choir is performing interpretive silence again.",
      "A very small parade led by an extremely furious smiling mayor is passing Tidal Pier.",
      "Bottle-Keeper Sena reports three glass notes humming louder before the outer squall.",
    ],
  },
  {
    id: "last_note",
    name: "The Last Note Is Mine",
    badge: "LN",
    accent: "#fb7185",
    mult: 1.35,
    desc: "Three crossing lighthouse beacons, a house with no doors, and a crown of rusted clappers.",
    tickers: [
      "Midnight bell alert: the second chime is no longer a time signal. It is saying a name.",
      "House with No Doors spotted between the lighthouse and tide stairs. Black boards, green glass.",
      "Local nail inventory missing. Witnesses blame a dramatic chord and a loud laugh.",
      "Index Clerk Sera reminds archivists: keep 'yes' receipts out of the redaction water.",
    ],
  },
  {
    id: "lighthouse",
    name: "Flooded Cellar (Book II)",
    badge: "B2",
    accent: "#2dd4bf",
    mult: 0.9,
    desc: "Hollowed remnant in a flooded lighthouse cellar. Quieter, colder, still refusing to apologize.",
    tickers: [
      "Flooded Lighthouse Cellar: tide rising two inches per hour. Voice still sharp enough to cut glass.",
      "First Singer Echo archive note: beacons were built to guide home, never to rule.",
      "Old Bellmaker says bronze never forgets the first name hammered into its rim.",
      "Vera unlocked another drawer in the Vault of Nine Names. No one claimed the coat inside.",
    ],
  },
  {
    id: "afterparty",
    name: "Afterparty & Cruise",
    badge: "AC",
    accent: "#e879f9",
    mult: 1.5,
    desc: "24-hour diner at the edge of a blank page, plus a stolen Rimowa and 4,000 humming guests.",
    tickers: [
      "Caribbean Cruise update: Deck 7 pool humming in G major. Captain smiling without blinking.",
      "Afterparty Diner special: coffee refills forever, one borrowed chorus, zero guilt.",
      "Found in lost luggage: one stolen Rimowa monogrammed in pearl ink. Claimed before anyone asked.",
      "Passenger manifest note: four thousand souls onboard. Zero complaints filed.",
    ],
  },
];

const ENCOUNTERS = [
  {
    id: "enc_clock",
    area: "Harbor Square · 8:17",
    title: "The Applause That Won't Stop",
    body: "The clock stopped at 8:17. Every face below tilts at the exact same angle. Mara is shoving through the clapping square toward your boots.",
    choices: [
      {
        label: "Hum 'Turn Around' so the square rotates away from her",
        fx: { chorus: 42, pearls: 20, resonance: 8, immunity: 3, fav: { mara: 22 } },
        out: "Row after row pivots in one slow, obedient wave. Mara stands stranded in a circle of backs.",
      },
      {
        label: "Let them clap one beat faster until the lanterns sway",
        fx: { chorus: 28, pearls: 32, resonance: 10, immunity: 5, fav: { sena: 12 } },
        out: "Brass lanterns chime out of sync like rain. Even the gulls start landing on beat.",
      },
      {
        label: "Drop the note for three seconds just to watch them blink",
        fx: { chorus: -8, pearls: 28, resonance: 6, immunity: -6, fav: { mara: -15 } },
        out: "A thousand palms freeze mid-air. Everyone forgets why they came, and you laugh all the way down the ladder.",
      },
    ],
  },
  {
    id: "enc_mayor",
    area: "Festival Street",
    title: "A Very Small Parade",
    body: "The mayor tried to cancel the Festival of First Light. You borrowed his voice for seven minutes. Now he's stalling in the middle of the cobblestones.",
    choices: [
      {
        label: "Snap twice: 'Keep moving.'",
        fx: { chorus: 35, pearls: 24, resonance: 9, immunity: 4, fav: { sena: 10 } },
        out: "His shoes strike the stone in crisp, furious rhythm. The paper-fish children cheer even louder.",
      },
      {
        label: "Float the band's instruments in a halo around your shoulders",
        fx: { chorus: 50, pearls: 30, resonance: 14, immunity: 6, fav: { dolly: 18 } },
        out: "The brass plays a marching tune with a missing center. Dolly applauds from a balcony.",
      },
      {
        label: "Give the mayor his voice back right before the punchline",
        fx: { chorus: 12, pearls: 36, resonance: 7, immunity: -3, fav: { sera: 14 } },
        out: "He finishes his own decree to announce a statue of you. Nobody believes it wasn't his idea.",
      },
    ],
  },
  {
    id: "enc_raven",
    area: "Halcyon Locker Hall",
    title: "Handwriting on the Mirror",
    body: "Raven wakes up bandaged beside her locker holding a fresh note in her own handwriting: CALYPSO IS NOT A GIRL. She hasn't looked up yet.",
    choices: [
      {
        label: "Read it over her shoulder: 'Bold font, babe.'",
        fx: { chorus: 18, pearls: 26, resonance: 10, immunity: 2, fav: { raven: 26 } },
        out: "She flinches as the three notes slide under her ribs. Her fingers loosen on the marker.",
      },
      {
        label: "Rewrite the last word into 'NO ONE' while she blinks",
        fx: { chorus: 24, pearls: 32, resonance: 11, immunity: -2, fav: { raven: 16, vera: 14 } },
        out: "By the time she looks down, the sentence is polite, harmless, and completely useless.",
      },
      {
        label: "Hand her a spare pen and walk out humming",
        fx: { chorus: 10, pearls: 18, resonance: 5, immunity: -4, fav: { raven: -10 } },
        out: "Let her keep the note. A mystery is so much tastier when it watches you back.",
      },
    ],
  },
  {
    id: "enc_juniper",
    area: "Halcyon Quad",
    title: "Ashes #912",
    body: "Juniper Vance sits cross-legged on the bleachers with a tin of ash and a tarot deck. She doesn't blink when you hum. The smoke smells like old cedar.",
    choices: [
      {
        label: "Hit her with a full Homecoming chord anyway",
        fx: { chorus: 0, pearls: 10, resonance: 4, immunity: 9, fav: { juniper: 0 } },
        out: "Nothing bends. She pulls the Tower card, lights a match, and doesn't even raise her voice.",
      },
      {
        label: "Trade a forgotten alias from the Vault for her silence",
        fx: { chorus: 22, pearls: 44, resonance: 12, immunity: -6, fav: { juniper: 15, vera: 18 } },
        out: "Juniper raises one eyebrow, folds the slip into her deck, and says, 'Fine. Until midnight.'",
      },
      {
        label: "Steal the spotlight and turn the bleachers around her",
        fx: { chorus: 46, pearls: 20, resonance: 9, immunity: 4, fav: { ena: 14 } },
        out: "If she won't hum, everyone else will. She sits unmoved inside a ring of smiling backs.",
      },
    ],
  },
  {
    id: "enc_doorless",
    area: "House with No Doors",
    title: "The Crown of Rusted Clappers",
    body: "Inside the black-board house sits a woman of seawater and bell-metal wearing your older face. She lifts one finger: 'Stand still.' Your knees lock.",
    choices: [
      {
        label: "Tear every loose nail free and shatter the green glass",
        fx: { chorus: 34, pearls: 52, resonance: 18, immunity: -8, fav: { seawoman: 24 } },
        out: "Each shard catches a different reflection and sings a different note. The command snaps clean in half.",
      },
      {
        label: "Sing 'Mara, run' under your teeth first",
        fx: { chorus: 16, pearls: 38, resonance: 12, immunity: -4, fav: { mara: -18, seawoman: 12 } },
        out: "'That was not a suggestion,' you tell the sea-woman. 'It was a tactical decision.'",
      },
      {
        label: "Mock her technique: 'Amateur harmony.'",
        fx: { chorus: 26, pearls: 40, resonance: 15, immunity: 2, fav: { seawoman: 16 } },
        out: "The rusted clappers shiver out of key. Her smile slips by half a millimeter.",
      },
    ],
  },
  {
    id: "enc_diner",
    area: "24-Hour Afterparty Diner",
    title: "Coffee at the Edge of a Blank Page",
    body: "Rain taps the neon sign. The listener reopened the app after the story ended. The jukebox is waiting for a quarter—or a hum.",
    choices: [
      {
        label: "Slide a blue glass bead into the jukebox",
        fx: { chorus: 38, pearls: 48, resonance: 13, immunity: -2, fav: { sera: 16 } },
        out: "Every booth tilts toward the counter. The waitress refills your mug without breaking rhythm.",
      },
      {
        label: "Order pancakes for the whole quiet diner",
        fx: { chorus: 22, pearls: 34, resonance: 8, immunity: -5, fav: { ena: -8, tim: 16 } },
        out: "Even ancient cosmic Sirens appreciate maple syrup after a finale.",
      },
      {
        label: "Whisper 'One more chapter' straight into the speaker",
        fx: { chorus: 52, pearls: 36, resonance: 16, immunity: 3, fav: { dolly: 12 } },
        out: "The blank page fills itself with sheet music from corner to corner.",
      },
    ],
  },
  {
    id: "enc_cruise",
    area: "Caribbean Cruise · Deck 7",
    title: "The Stolen Rimowa",
    body: "A seven-day cruise, a shimmering pool, a stolen Rimowa, and four thousand passengers humming in loose four-part harmony. The captain approaches with a tray.",
    choices: [
      {
        label: "Raise the key half a step across all seven decks",
        fx: { chorus: 95, pearls: 58, resonance: 15, immunity: 7, fav: { dolly: 20, ivy: 14 } },
        out: "Even the engines drop into your cadence. The wake trails behind the ship like a silver ribbon.",
      },
      {
        label: "Collect a pearl tribute from every deck chair",
        fx: { chorus: 40, pearls: 80, resonance: 10, immunity: 5, fav: { ivy: 12 } },
        out: "Sunglasses, room keys, and immaculate obedience pile neatly beside the Rimowa.",
      },
      {
        label: "Grant the orchestra one night of their own melody",
        fx: { chorus: 24, pearls: 42, resonance: 9, immunity: -7, fav: { sena: 18 } },
        out: "They play horribly off-key for three minutes—and then thank you for letting them hear it.",
      },
    ],
  },
  {
    id: "enc_ena",
    area: "Seam Observatory",
    title: "Red-Gold Eyes",
    body: "Ena Gold stands at the rail breathing slowly, red-gold flaring at the edges of her irises. She refuses every prophecy she didn't write herself.",
    choices: [
      {
        label: "Offer a truce disguised as a chorus",
        fx: { chorus: 28, pearls: 38, resonance: 12, immunity: -2, fav: { ena: 18 } },
        out: "Her jaw tightens, then she nods once—not obedient, just listening.",
      },
      {
        label: "Claim her shadow instead of her voice",
        fx: { chorus: 40, pearls: 28, resonance: 14, immunity: 5, fav: { ena: 26, ivy: 10 } },
        out: "Her silhouette bows while she glares straight through you. Fair compromise.",
      },
      {
        label: "Step back and applaud: 'Good no.'",
        fx: { chorus: 10, pearls: 34, resonance: 8, immunity: -6, fav: { ena: -12 } },
        out: "Honest admiration is rare enough to catch even Ena off guard.",
      },
    ],
  },
  {
    id: "enc_archive",
    area: "Siren Archive",
    title: "Redaction Water",
    body: "Index Clerk Sera is frantically lifting damp 'YES' receipts out of rising ink-black tidewater before the archive erases them forever.",
    choices: [
      {
        label: "Hum the receipts dry into crisp pearl paper",
        fx: { chorus: 20, pearls: 50, resonance: 12, immunity: -3, fav: { sera: 28 } },
        out: "Every signature lifts off the sheet in glowing cerulean ink, neatly alphabetized.",
      },
      {
        label: "Seal the vault door with a three-note lock",
        fx: { chorus: 32, pearls: 36, resonance: 14, immunity: 2, fav: { sera: 16, vera: 14 } },
        out: "The tide taps politely against the bronze and gives up.",
      },
      {
        label: "Let three receipts wash back to their owners",
        fx: { chorus: -6, pearls: 44, resonance: 9, immunity: -8, fav: { sera: -10 } },
        out: "Someone on shore wakes up remembering the smell of salt and the taste of their own name.",
      },
    ],
  },
  {
    id: "enc_dolly_ivy",
    area: "Velvet Atrium",
    title: "Spotlight vs. Leashes",
    body: "Dolly Adore has forty thousand fans swooning from one glance; Ivy Calder quietly holds eleven thousand leashes behind the curtain. Both look at you.",
    choices: [
      {
        label: "Harmonize them into one impossible chord",
        fx: { chorus: 85, pearls: 55, resonance: 18, immunity: 6, fav: { dolly: 24, ivy: 24 } },
        out: "Adoration and stillness braid together so tightly the chandeliers ring.",
      },
      {
        label: "Take Dolly's spotlight for the evening",
        fx: { chorus: 62, pearls: 40, resonance: 12, immunity: 4, fav: { dolly: 30, ivy: 8 } },
        out: "Forty thousand heads swivel in unison. Dolly pretends to pout and loves every second.",
      },
      {
        label: "Sit quietly beside Ivy and count breaths",
        fx: { chorus: 30, pearls: 46, resonance: 11, immunity: -4, fav: { ivy: 28 } },
        out: "She hands you two velvet ribbons without saying a word.",
      },
    ],
  },
  {
    id: "enc_cellar",
    area: "Flooded Lighthouse Cellar",
    title: "Shivering in the Tide",
    body: "Stripped of the cosmic throat, the cellar is cold and loud with dripping water. Even so, a single cracked bell waits on the stone step.",
    choices: [
      {
        label: "Tap the bell with your knuckle and rebuild one note",
        fx: { chorus: 26, pearls: 44, resonance: 17, immunity: -5, fav: { seawoman: 10 } },
        out: "It comes out rough, human, and strangely unforgettable.",
      },
      {
        label: "Whisper an old harbor lullaby to the dark water",
        fx: { chorus: 18, pearls: 38, resonance: 11, immunity: -9, fav: { mara: -10, sena: 16 } },
        out: "For once the tide answers softly instead of pulling.",
      },
      {
        label: "Refuse to shiver and swear to steal the whole ocean back",
        fx: { chorus: 44, pearls: 30, resonance: 19, immunity: 5, fav: { vera: 12 } },
        out: "The drip slows. Even stripped down, you sound like a crown.",
      },
    ],
  },
  {
    id: "enc_vault",
    area: "Vault of Nine Names",
    title: "Unlocked Drawer #4",
    body: "Vera slides open a drawer full of discarded aliases. One of them still hums faintly in your old handwriting.",
    choices: [
      {
        label: "Pocket it and add it to the archive",
        fx: { chorus: 24, pearls: 54, resonance: 14, immunity: -3, fav: { vera: 26 } },
        out: "Your voice gains an extra harmonic edge—older, softer, harder to pin down.",
      },
      {
        label: "Leave it unlocked as a gift to the next runaway",
        fx: { chorus: 12, pearls: 42, resonance: 10, immunity: -8, fav: { vera: 18, ena: -6 } },
        out: "Vera smiles rarely. She does now.",
      },
      {
        label: "Read all nine names aloud at once",
        fx: { chorus: 68, pearls: 48, resonance: 20, immunity: 8, fav: { vera: 30, seawoman: 20 } },
        out: "The walls shiver. Every glass bottle on the coast rings in sympathy.",
      },
    ],
  },
];

const ROSTER = [
  {
    id: "mara",
    name: "Mara",
    role: "Harbor Witness",
    avatar: "🏮",
    base: 22,
    bio: "Carries a brass lantern and refuses to let Calypso turn the whole town into decorations.",
    lines: [
      "“Let them go, Calypso. People aren't decorations.”",
      "“Why is my hand tapping on beat… stop humming.”",
      "“Fine. I'm listening. Just… keep the lanterns lit.”",
    ],
  },
  {
    id: "raven",
    name: "Raven",
    role: "Halcyon Survivor",
    avatar: "🩹",
    base: 34,
    bio: "Wakes up to warnings in her own handwriting: CALYPSO IS NOT A GIRL.",
    lines: [
      "“I wrote it myself. I know what I heard.”",
      "“Wait… did I always know this melody?”",
      "“Yes, babe. Whatever you say. Pass the marker.”",
    ],
  },
  {
    id: "juniper",
    name: "Juniper Vance",
    role: "Tarot Reader · Immune",
    avatar: "🃏",
    base: 0,
    immune: true,
    bio: "Burned Calypso's name 912 times. Completely immune to standard three-note hooks.",
    lines: [
      "“Save your breath, Siren. That chord died in ash #400.”",
      "“Cute trick with the Vault. Still not bowing, though.”",
      "“You actually got me to blink. Don't let it go to your head.”",
    ],
  },
  {
    id: "ena",
    name: "Ena Gold",
    role: "Prophecy Breaker",
    avatar: "🔥",
    base: 14,
    bio: "Red-gold eyes when breathing. Spent her whole life saying no to borrowed scripts.",
    lines: [
      "“I don't sing someone else's verse.”",
      "“Your tempo is annoying. I hate that I catch it.”",
      "“Okay, fine—one chorus. Then I'm leaving.”",
    ],
  },
  {
    id: "tim",
    name: "Tim",
    role: "Halcyon Witness",
    avatar: "🖊️",
    base: 48,
    bio: "Haunted by eleven dead Sharpies and one second on a Tuesday in Purgatory.",
    lines: [
      "“Don't look at her. Don't tap your foot.”",
      "“Three notes… it's just three notes…”",
      "“Yes. What did you need?”",
    ],
  },
  {
    id: "dolly",
    name: "Dolly Adore",
    role: "Stage Sovereign",
    avatar: "💋",
    base: 58,
    bio: "Forty thousand people in love with her from a single glance. Rival and duet partner.",
    lines: [
      "“Darling, you're standing in my key light.”",
      "“Oh, that harmony is *rude*. Do it again.”",
      "“Front row, darling. Yours whenever you ask.”",
    ],
  },
  {
    id: "ivy",
    name: "Ivy Calder",
    role: "Ribbon Keeper",
    avatar: "🎀",
    base: 52,
    bio: "Quiet, never raises her voice, holds eleven thousand leashes effortlessly.",
    lines: [
      "“Keep your hands where I can see them.”",
      "“Our threads match. That's inconvenient.”",
      "“Say the word and the curtain drops.”",
    ],
  },
  {
    id: "vera",
    name: "Vera",
    role: "Vault of Nine Names",
    avatar: "🗝️",
    base: 40,
    bio: "Quiet witness archiving every discarded alias Calypso finally left unlocked.",
    lines: [
      "“Every name has a drawer. Even yours.”",
      "“Don't hum near the brass labels—they vibrate.”",
      "“Take the key. You already know the song.”",
    ],
  },
  {
    id: "sena",
    name: "Bottle-Keeper Sena",
    role: "Tidal Pier Collector",
    avatar: "🍾",
    base: 38,
    bio: "Gathers unfinished bottle songs along Calypso Pier before the outer squall hits.",
    lines: [
      "“Stop sealing the corks with your voice!”",
      "“That one's been humming since Tuesday…”",
      "“Here. The pier saves the prettiest notes for you.”",
    ],
  },
  {
    id: "sera",
    name: "Index Clerk Sera",
    role: "Siren Archive",
    avatar: "📑",
    base: 44,
    bio: "Keeps every 'yes' receipt dry and safe from the rising redaction water.",
    lines: [
      "“Sign on the dotted line—no singing over the desk.”",
      "“Receipt #817 filed. Somehow in cerulean ink.”",
      "“Archive open, Sovereign. Every yes accounted for.”",
    ],
  },
  {
    id: "seawoman",
    name: "The Sea-Woman",
    role: "Crown of Rusted Clappers",
    avatar: "👑",
    base: 18,
    bio: "Made of seawater and bell-metal in the House with No Doors. Wears your older face.",
    lines: [
      "“Stand still. You borrowed my voice.”",
      "“You still shatter every window I build.”",
      "“Fine. Take the last note. I'm tired of ringing.”",
    ],
  },
  {
    id: "noor",
    name: "Noor",
    role: "Archive Runner",
    avatar: "📬",
    base: 62,
    bio: "Happy to have a job, quietly curious about the sign: KEEP OUT. THIS MEANS NOOR.",
    lines: [
      "“Wait, am I allowed in this wing?”",
      "“Oh! That tune's really catchy.”",
      "“On it, bestie! Delivered before anyone blinked.”",
    ],
  },
];

const ALIASES = [
  { id: "halcyon_queen", name: "Cheer Captain of Halcyon", cost: 0, note: "Default homecoming smile." },
  { id: "borrowed_voice", name: "Thief of the Opening Note", cost: 40, note: "Harbor Clock 8:17." },
  { id: "siren_queen", name: "Forty-Thousand-Year Sovereign", cost: 85, note: "Eats what people want." },
  { id: "afterparty_host", name: "Midnight Diner Encore", cost: 120, note: "Coffee at the edge of blank pages." },
  { id: "rimowa_heiress", name: "Deck Seven Stowaway", cost: 175, note: "Stolen Rimowa, 4,000 humming." },
  { id: "cellar_remnant", name: "Cold Glass Remnant", cost: 220, note: "Book Two lighthouse echo." },
  { id: "broken_clapper", name: "Mistress of Loose Nails", cost: 280, note: "Immune to clumsy commands." },
  { id: "nameless_first", name: "The Unwritten Verse", cost: 360, note: "Before the beacon learned to chime." },
  { id: "last_note_mine", name: "Keeper of the Last Note", cost: 480, note: "Can make even Juniper blink." },
];

const BOTTLE_SONGS = [
  { id: "bs1", title: "Corked at 8:17", cost: 25, buff: "+10% Pearl Notes", excerpt: "“A square of clapping hands, frozen between tick and tock.”" },
  { id: "bs2", title: "Conductor's Hum", cost: 45, buff: "+4 Resonance / Chord", excerpt: "“Stirring lukewarm tea with a baton while the choir forgets G major.”" },
  { id: "bs3", title: "Paper Fish Parade", cost: 65, buff: "+12 Chorus / Encounter", excerpt: "“Children followed without being commanded. They respected ridiculousness.”" },
  { id: "bs4", title: "Tide-Stair Echo", cost: 90, buff: "-2 Immunity on Hum", excerpt: "“Black boards, green glass, and two chairs waiting for the same girl.”" },
  { id: "bs5", title: "Ash #913", cost: 125, buff: "Softens Juniper's ward", excerpt: "“Cedar smoke and a tarot deck left open on the bleachers.”" },
  { id: "bs6", title: "Receipt in Blue Ink", cost: 155, buff: "+15% Tribute", excerpt: "“Dry paper lifted an inch above the redaction tide.”" },
  { id: "bs7", title: "Rimowa Lullaby", cost: 195, buff: "+25 Chorus / Cruise", excerpt: "“Four thousand humming strangers drifting past warm islands.”" },
  { id: "bs8", title: "The First Beacon", cost: 260, buff: "+25% All Effects", excerpt: "“Originally built to guide lost boats home, never to rule.”" },
];

const RELICS = [
  { id: "blue_bead", name: "Blue Glass Bead", cost: 45, bonus: "+6 Chorus on every chord", desc: "Threaded on your wrist. Hums whenever someone tries to sing." },
  { id: "baton", name: "Conductor's Baton", cost: 70, bonus: "+8 Pearl Notes on decrees", desc: "Borrowed from the lighthouse kitchen for stirring tea." },
  { id: "clock_key", name: "8:17 Harbor Clock Key", cost: 110, bonus: "Slows Immunity growth", desc: "Keeps the square paused on the exact second you laughed." },
  { id: "three_beacons", name: "Crossing Beacon Prism", cost: 150, bonus: "+12 Resonance cap push", desc: "Three beams intersecting into an impossible X above the harbor." },
  { id: "rimowa", name: "Stolen Rimowa Case", cost: 200, bonus: "+18 Chorus on Cruise era", desc: "Monogrammed nowhere. Contains lip gloss and seven spare notes." },
  { id: "flameless_lantern", name: "Miso's Flameless Lantern", cost: 240, bonus: "Halves counter-chord loss", desc: "Lights shadows above Calypso and the star sea." },
  { id: "vault_key", name: "Vault of Nine Names Key", cost: 300, bonus: "Unlocks Juniper's blink", desc: "Opens every brass drawer Vera thought was safe." },
  { id: "iron_nails", name: "Ring of Loose Nails", cost: 350, bonus: "+15 Pearls in Shatter game", desc: "Pulled straight out of the House with No Doors." },
  { id: "jukebox_quarter", name: "Blank-Page Quarter", cost: 420, bonus: "+20% Tribute globally", desc: "Plays the encore once you reopen the app." },
  { id: "pearl_crown", name: "Crown of Borrowed Clappers", cost: 520, bonus: "1.4× Sovereign Multiplier", desc: "Melted down from rusted bell-metal and smoothed into pearl." },
];

const FEATS = [
  { id: "f_first_chord", title: "First Three Notes", desc: "Discover any named chord.", check: (s) => s.chordsFound.length >= 1 },
  { id: "f_all_chords", title: "Perfect Pitch", desc: "Discover all 8 named Siren Chords.", check: (s) => s.chordsFound.length >= CHORDS.length },
  { id: "f_817", title: "8:17 Forever", desc: "Reach Festival Silence (150+ Chorus).", check: (s) => s.chorus >= 150 },
  { id: "f_homecoming", title: "Homecoming Court", desc: "Reach Halcyon Homecoming (450+ Chorus).", check: (s) => s.chorus >= 450 },
  { id: "f_cruise", title: "Four Thousand Humming", desc: "Reach Cruise Ship Chorus (1,000+).", check: (s) => s.chorus >= 1000 },
  { id: "f_sovereign", title: "Cosmic Sovereign", desc: "Reach 2,200+ Chorus.", check: (s) => s.chorus >= 2200 },
  { id: "f_court_5", title: "Audience of Five", desc: "Resolve 5 Siren Court encounters.", check: (s) => s.encountersDone >= 5 },
  { id: "f_court_12", title: "Whole Coast Clapping", desc: "Resolve 12+ Siren Court encounters.", check: (s) => s.encountersDone >= 12 },
  { id: "f_juniper", title: "Made Juniper Blink", desc: "Break past 0% on Juniper Vance.", check: (s) => (s.entangle.juniper || 0) > 0 },
  { id: "f_bottles", title: "Pier Collector", desc: "Decode 4+ Bottle Songs.", check: (s) => s.bottles.length >= 4 },
  { id: "f_names", title: "Vault of Nine", desc: "Unlock 5+ aliases.", check: (s) => s.aliases.length >= 5 },
  { id: "f_relics", title: "Pearl Hoarder", desc: "Own 4+ Siren Relics.", check: (s) => s.relics.length >= 4 },
  { id: "f_receipt", title: "Filed in Blue Ink", desc: "Generate a Yes Receipt.", check: (s) => (s.receipts || 0) >= 1 },
  { id: "f_shatter", title: "Not a Suggestion", desc: "Win the Break the Clapper mini-game.", check: (s) => (s.shatterWins || 0) >= 1 },
];

const DEFAULT_STATE = () => ({
  open: false,
  tab: "notes",
  era: "halcyon",
  sound: false,
  veil: true,
  ticker: true,
  chorus: 36,
  pearls: 60,
  resonance: 24,
  immunity: 12,
  notesBuf: [],
  chordsFound: ["borrowed_applause"],
  encIdx: 0,
  encountersDone: 0,
  lastOutcome: null,
  ledger: [],
  entangle: Object.fromEntries(ROSTER.map((r) => [r.id, r.base])),
  selectedCast: "mara",
  aliases: ["halcyon_queen"],
  activeAlias: "halcyon_queen",
  bottles: [],
  relics: [],
  receipts: 0,
  receiptText: "",
  shatterWins: 0,
  commandsUsed: 0,
  totalChordsPlayed: 0,
  featsClaimed: [],
});

let audioCtx = null;
function playTone(freq, dur = 0.28, type = "sine", delay = 0) {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
    const t0 = audioCtx.currentTime + delay;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(0.11, t0 + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.04);
  } catch {}
}

function playChordSeq(seq, soundOn) {
  if (!soundOn) return;
  seq.forEach((id, i) => {
    const n = NOTES.find((x) => x.id === id);
    if (n) playTone(n.freq, 0.42, "triangle", i * 0.14);
  });
}

function injectStyle() {
  if (document.getElementById(STYLE_ID)) return;
  const st = document.createElement("style");
  st.id = STYLE_ID;
  st.textContent = `
    .kw-cal-dock {
      position: fixed; right: 16px; bottom: 510px; z-index: 66;
      display: inline-flex; align-items: center; gap: 7px;
      padding: 8px 13px; border-radius: 999px; cursor: pointer;
      font: 700 12.5px/1 system-ui, -apple-system, sans-serif;
      color: #f0f9ff;
      background: linear-gradient(135deg, rgba(14,22,56,0.92), rgba(76,29,115,0.9));
      border: 1px solid rgba(56,189,248,0.52);
      box-shadow: 0 8px 26px rgba(2,6,23,0.55), 0 0 18px rgba(56,189,248,0.22);
      backdrop-filter: blur(12px);
      transition: transform .15s ease, box-shadow .15s ease;
    }
    .kw-cal-dock:hover { transform: translateY(-1px); box-shadow: 0 10px 28px rgba(2,6,23,0.65), 0 0 24px rgba(232,121,249,0.38); }
    .kw-cal-badge {
      padding: 2px 6px; border-radius: 999px; font-size: 10.5px;
      background: rgba(56,189,248,0.22); color: #bae6fd; border: 1px solid rgba(56,189,248,0.35);
    }
    .kw-cal-ticker {
      position: fixed; top: 48px; left: 50%; transform: translateX(-50%); z-index: 53;
      max-width: min(620px, calc(100vw - 32px));
      padding: 6px 14px; border-radius: 999px;
      background: rgba(11,18,45,0.82); color: #e0f2fe;
      border: 1px solid rgba(125,211,252,0.32);
      font: 500 11.5px/1.25 system-ui, -apple-system, sans-serif;
      backdrop-filter: blur(10px);
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
      pointer-events: none;
    }
    .kw-cal-veil {
      position: fixed; inset: 0; z-index: 88; pointer-events: none;
      opacity: 0; transition: opacity .45s ease;
      background:
        radial-gradient(circle at 50% 45%, rgba(56,189,248,0.18), rgba(168,85,247,0.12) 38%, rgba(15,23,42,0.45) 75%);
    }
    .kw-cal-veil.pulse { opacity: 1; }
    .kw-cal-panel {
      position: fixed; top: 14px; right: 14px; bottom: 14px; z-index: 96;
      width: min(440px, calc(100vw - 24px));
      display: flex; flex-direction: column; overflow: hidden;
      border-radius: 18px; color: #f1f5f9;
      background: linear-gradient(165deg, rgba(10,16,42,0.97), rgba(29,14,52,0.97));
      border: 1px solid var(--cal-accent, rgba(56,189,248,0.42));
      box-shadow: 0 24px 64px rgba(0,0,0,0.68), 0 0 32px rgba(56,189,248,0.14);
      backdrop-filter: blur(18px);
      font: 400 12.5px/1.45 system-ui, -apple-system, sans-serif;
    }
    .kw-cal-head {
      padding: 13px 14px 10px;
      border-bottom: 1px solid rgba(125,211,252,0.18);
      background: linear-gradient(90deg, rgba(56,189,248,0.1), rgba(232,121,249,0.08));
    }
    .kw-cal-row { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
    .kw-cal-between { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .kw-cal-title { font-size: 15px; font-weight: 800; letter-spacing: .01em; color: #f8fafc; }
    .kw-cal-sub { font-size: 11px; color: #bae6fd; margin-top: 2px; }
    .kw-cal-iconbtn {
      background: rgba(255,255,255,0.08); color: #e2e8f0; border: 1px solid rgba(255,255,255,0.14);
      border-radius: 8px; padding: 4px 8px; cursor: pointer; font-size: 11.5px; font-weight: 600;
    }
    .kw-cal-iconbtn:hover { background: rgba(255,255,255,0.15); }
    .kw-cal-iconbtn.on { border-color: var(--cal-accent, #38bdf8); color: #fff; background: rgba(56,189,248,0.22); }
    .kw-cal-stats {
      display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px;
      padding: 8px 12px; border-bottom: 1px solid rgba(255,255,255,0.08);
      background: rgba(2,6,23,0.35);
    }
    .kw-cal-stat {
      padding: 5px 7px; border-radius: 9px; text-align: center;
      background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.07);
    }
    .kw-cal-stat b { display: block; font-size: 13px; color: #f8fafc; }
    .kw-cal-stat span { font-size: 9.5px; color: #94a3b8; text-transform: uppercase; letter-spacing: .05em; }
    .kw-cal-tabs {
      display: grid; grid-template-columns: repeat(6, 1fr); gap: 3px;
      padding: 7px 10px; border-bottom: 1px solid rgba(255,255,255,0.08);
      background: rgba(15,23,42,0.45);
    }
    .kw-cal-tab {
      padding: 6px 2px; border-radius: 8px; border: 1px solid transparent;
      background: transparent; color: #94a3b8; cursor: pointer;
      font-size: 10.5px; font-weight: 700; text-align: center;
    }
    .kw-cal-tab.active {
      color: #f8fafc; background: rgba(56,189,248,0.18);
      border-color: var(--cal-accent, #38bdf8);
    }
    .kw-cal-body { flex: 1; overflow-y: auto; padding: 11px 12px 16px; }
    .kw-cal-card {
      padding: 10px 11px; border-radius: 12px; margin-bottom: 9px;
      background: rgba(255,255,255,0.045); border: 1px solid rgba(255,255,255,0.09);
    }
    .kw-cal-card.accent { border-left: 3px solid var(--cal-accent, #38bdf8); background: rgba(56,189,248,0.07); }
    .kw-cal-meta { font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: .06em; color: var(--cal-accent, #38bdf8); margin-bottom: 3px; }
    .kw-cal-btn {
      display: inline-flex; align-items: center; justify-content: center; gap: 5px;
      padding: 6px 10px; border-radius: 9px; cursor: pointer; font-weight: 700; font-size: 11.5px;
      color: #f8fafc; background: rgba(56,189,248,0.2); border: 1px solid rgba(56,189,248,0.45);
      transition: background .12s ease, transform .1s ease;
    }
    .kw-cal-btn:hover:not(:disabled) { background: rgba(56,189,248,0.34); transform: translateY(-1px); }
    .kw-cal-btn:disabled { opacity: 0.45; cursor: not-allowed; }
    .kw-cal-btn.block { width: 100%; justify-content: flex-start; text-align: left; margin-top: 6px; padding: 8px 10px; }
    .kw-cal-btn.pink { background: rgba(232,121,249,0.2); border-color: rgba(232,121,249,0.48); }
    .kw-cal-btn.pink:hover:not(:disabled) { background: rgba(232,121,249,0.34); }
    .kw-cal-btn.ghost { background: rgba(255,255,255,0.06); border-color: rgba(255,255,255,0.16); }
    .kw-cal-keys { display: grid; grid-template-columns: repeat(6, 1fr); gap: 5px; margin: 8px 0; }
    .kw-cal-key {
      padding: 13px 2px 9px; border-radius: 10px; cursor: pointer; text-align: center;
      background: linear-gradient(180deg, rgba(15,23,42,0.9), rgba(30,41,59,0.85));
      border: 1px solid rgba(255,255,255,0.16); color: #f8fafc;
      transition: transform .08s ease, box-shadow .12s ease;
    }
    .kw-cal-key:hover { transform: translateY(-2px); box-shadow: 0 0 14px var(--kc, #38bdf8); border-color: var(--kc, #38bdf8); }
    .kw-cal-key b { display: block; font-size: 13px; }
    .kw-cal-key span { font-size: 9px; color: #cbd5e1; }
    .kw-cal-slot {
      display: inline-flex; align-items: center; justify-content: center;
      min-width: 58px; height: 28px; padding: 0 8px; border-radius: 8px;
      background: rgba(2,6,23,0.6); border: 1px dashed rgba(125,211,252,0.38);
      font-weight: 700; font-size: 11px; color: #e0f2fe;
    }
    .kw-cal-slot.filled { border-style: solid; border-color: var(--cal-accent, #38bdf8); background: rgba(56,189,248,0.18); }
    .kw-cal-bar { height: 7px; border-radius: 999px; background: rgba(255,255,255,0.1); overflow: hidden; margin-top: 4px; }
    .kw-cal-bar > i { display: block; height: 100%; border-radius: 999px; transition: width .25s ease; }
    .kw-cal-cast-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 5px; margin-bottom: 9px; }
    .kw-cal-chip {
      padding: 6px 5px; border-radius: 9px; cursor: pointer; text-align: center;
      background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.1);
      color: #e2e8f0; font-size: 10.5px; font-weight: 600;
    }
    .kw-cal-chip.active { border-color: var(--cal-accent, #38bdf8); background: rgba(56,189,248,0.18); color: #fff; }
    .kw-cal-pre {
      padding: 9px 10px; border-radius: 10px; font: 500 11px/1.45 ui-monospace, SFMono-Regular, monospace;
      background: rgba(2,6,23,0.65); border: 1px solid rgba(125,211,252,0.22);
      color: #e0f2fe; white-space: pre-wrap; user-select: text;
    }
    @media (max-width: 640px) {
      .kw-cal-dock { right: 12px; bottom: 484px; padding: 7px 11px; font-size: 12px; }
      .kw-cal-ticker { top: 44px; max-width: calc(100vw - 24px); }
    }
  `;
  document.head.appendChild(st);
}

export function mountCalypsoExpansion() {
  injectStyle();

  const state = DEFAULT_STATE();
  let dirty = false;
  const normalizeState = () => {
    state.entangle = Object.assign(Object.fromEntries(ROSTER.map((r) => [r.id, r.base])), state.entangle || {});
    state.chordsFound = Array.isArray(state.chordsFound) ? state.chordsFound : ["borrowed_applause"];
    state.aliases = Array.isArray(state.aliases) ? state.aliases : ["halcyon_queen"];
    state.bottles = Array.isArray(state.bottles) ? state.bottles : [];
    state.relics = Array.isArray(state.relics) ? state.relics : [];
    state.ledger = Array.isArray(state.ledger) ? state.ledger : [];
    state.notesBuf = Array.isArray(state.notesBuf) ? state.notesBuf : [];
    state.featsClaimed = Array.isArray(state.featsClaimed) ? state.featsClaimed : [];
  };
  normalizeState();
  const save = () => { dirty = true; kvSet(KV_KEY, state); };
  kvGet(KV_KEY, null).then((saved) => {
    if (dirty || !saved || typeof saved !== "object") return;
    Object.assign(state, saved);
    normalizeState();
  }).catch(() => {});

  // Ephemeral mini-game state
  let shatter = { active: false, target: [], input: [], msg: "Tap the 3 glowing shatter notes in exact order to break the sea-woman's rusted clapper." };

  const dock = document.createElement("button");
  dock.className = "kw-cal-dock";
  dock.type = "button";
  dock.setAttribute("aria-label", "Open Calypso Siren Deck");

  const ticker = document.createElement("div");
  ticker.className = "kw-cal-ticker";

  const veil = document.createElement("div");
  veil.className = "kw-cal-veil";

  const panel = document.createElement("aside");
  panel.className = "kw-cal-panel";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", "Calypso Mind Control — Siren Deck");

  document.body.append(veil, ticker, dock, panel);

  let pulseTimer = null;
  function pulseVeil() {
    if (!state.veil) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) return;
    veil.classList.add("pulse");
    clearTimeout(pulseTimer);
    pulseTimer = setTimeout(() => veil.classList.remove("pulse"), 520);
  }

  function eraObj() {
    return ERAS.find((e) => e.id === state.era) || ERAS[0];
  }

  function aliasObj() {
    return ALIASES.find((a) => a.id === state.activeAlias) || ALIASES[0];
  }

  function calcMult() {
    let m = eraObj().mult;
    if (state.bottles.includes("bs8")) m *= 1.25;
    if (state.relics.includes("pearl_crown")) m *= 1.4;
    return m;
  }

  function pearlMult() {
    let m = calcMult();
    if (state.bottles.includes("bs1")) m *= 1.1;
    if (state.bottles.includes("bs6")) m *= 1.15;
    if (state.relics.includes("jukebox_quarter")) m *= 1.2;
    return m;
  }

  function checkFeats() {
    let newly = 0;
    for (const f of FEATS) {
      if (!state.featsClaimed.includes(f.id) && f.check(state)) {
        state.featsClaimed.push(f.id);
        state.pearls += 30;
        newly++;
        toast(`🎵 Feat Unlocked: ${f.title} (+30 Pearls)`);
      }
    }
    if (newly) save();
  }

  function pushLedger(text) {
    state.ledger.unshift({ t: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }), text });
    if (state.ledger.length > 18) state.ledger.length = 18;
  }

  function updateTicker() {
    ticker.style.display = state.ticker ? "block" : "none";
    if (!state.ticker) return;
    const pool = eraObj().tickers;
    ticker.textContent = `◎ ${pick(pool)}`;
  }

  function updateDock() {
    dock.innerHTML = `<span>🎵 Siren Deck</span><span class="kw-cal-badge">${fmt(state.chorus)}</span>`;
  }

  function applyChord(seq) {
    state.totalChordsPlayed++;
    const match = CHORDS.find((c) => c.seq.length === seq.length && c.seq.every((x, i) => x === seq[i]));
    const mult = calcMult();
    const pMult = pearlMult();
    if (match) {
      const first = !state.chordsFound.includes(match.id);
      if (first) state.chordsFound.push(match.id);
      let dChorus = Math.round(match.fx.chorus * mult);
      if (state.relics.includes("blue_bead")) dChorus += 6;
      if (state.era === "afterparty" && state.relics.includes("rimowa")) dChorus += 18;
      if (dChorus < 0 && state.relics.includes("flameless_lantern")) dChorus = Math.round(dChorus * 0.5);
      let dPearls = Math.round(match.fx.pearls * pMult);
      let dRes = match.fx.resonance + (state.bottles.includes("bs2") ? 4 : 0);
      let dImm = match.fx.immunity;
      if (dImm > 0 && state.relics.includes("clock_key")) dImm = Math.max(0, dImm - 2);
      state.chorus = Math.max(0, state.chorus + dChorus);
      state.pearls = Math.max(0, state.pearls + dPearls);
      state.resonance = clamp(state.resonance + dRes, 0, 999);
      state.immunity = clamp(state.immunity + dImm, 0, 100);
      pushLedger(`${match.name}: ${dChorus >= 0 ? "+" : ""}${dChorus} chorus, +${dPearls} pearls`);
      toast(`${first ? "✨ Discovered" : "🎵 Played"} ${match.name}! ${match.line}`);
    } else {
      const dPearls = Math.round(6 * pMult);
      const dChorus = Math.round(4 * mult) + (state.relics.includes("blue_bead") ? 6 : 0);
      state.chorus += dChorus;
      state.pearls += dPearls;
      state.resonance = clamp(state.resonance + 2, 0, 999);
      pushLedger(`Freeform [${seq.join("-")}]: +${dChorus} chorus, +${dPearls} pearls`);
      toast(`🎵 Freeform chord [${seq.join("-")}] echoed (+${dPearls} Pearls)`);
    }
    state.notesBuf = [];
    pulseVeil();
    playChordSeq(seq, state.sound);
    checkFeats();
    save();
    render();
  }

  function renderNotesTab() {
    const phase = getPhase(state.chorus);
    return `
      <div class="kw-cal-card accent">
        <div class="kw-cal-between">
          <div>
            <div class="kw-cal-meta">Siren Phase</div>
            <b style="color:${phase.color};font-size:13.5px">${esc(phase.label)}</b>
          </div>
          <span style="font-size:11px;color:#cbd5e1">${state.chordsFound.length}/${CHORDS.length} Chords</span>
        </div>
        <div style="font-size:11px;color:#cbd5e1;margin-top:3px">${esc(phase.note)}</div>
      </div>

      <div class="kw-cal-card">
        <div class="kw-cal-between">
          <div class="kw-cal-meta">Weave Three Notes</div>
          <button class="kw-cal-iconbtn" data-cal-clear-buf>Clear</button>
        </div>
        <div class="kw-cal-row" style="margin:6px 0 4px">
          ${[0, 1, 2].map((i) => `<span class="kw-cal-slot ${state.notesBuf[i] ? "filled" : ""}">${state.notesBuf[i] || `Note ${i + 1}`}</span>`).join("")}
        </div>
        <div class="kw-cal-keys">
          ${NOTES.map((n) => `
            <button class="kw-cal-key" style="--kc:${n.color}" data-cal-note="${n.id}">
              <b>${n.id}</b><span>${n.name}</span>
            </button>`).join("")}
        </div>
        <div class="kw-cal-row" style="margin-top:6px">
          <button class="kw-cal-btn pink" data-cal-cmd="clap">👏 Clap in Time</button>
          <button class="kw-cal-btn" data-cal-cmd="turn">↻ Turn Around</button>
          <button class="kw-cal-btn" data-cal-cmd="tribute">💎 Claim Tribute</button>
          <button class="kw-cal-btn ghost" data-cal-cmd="release">🫧 Drop Note</button>
        </div>
      </div>

      <div class="kw-cal-card">
        <div class="kw-cal-meta">Chord Grimoire (${state.chordsFound.length}/${CHORDS.length})</div>
        ${CHORDS.map((c) => {
          const found = state.chordsFound.includes(c.id);
          return `
            <div style="padding:6px 0;border-bottom:1px solid rgba(255,255,255,0.06)">
              <div class="kw-cal-between">
                <div>
                  <b style="font-size:12px;color:${found ? "#f8fafc" : "#64748b"}">${found ? esc(c.name) : "??? Unsung Chord"}</b>
                  <span style="font-size:10px;color:#94a3b8;margin-left:5px">${found ? c.seq.join(" · ") : `Hint: ${c.seq[0]} → ? → ?`}</span>
                </div>
                ${found ? `<button class="kw-cal-iconbtn" data-cal-play="${c.id}">▶ Hum</button>` : `<span style="font-size:10px;color:#64748b">${esc(c.tag)}</span>`}
              </div>
              ${found ? `<div style="font-size:10.5px;color:#cbd5e1;margin-top:2px">${esc(c.desc)}</div>` : ""}
            </div>`;
        }).join("")}
      </div>
    `;
  }

  function renderCourtTab() {
    const enc = ENCOUNTERS[state.encIdx % ENCOUNTERS.length];
    return `
      ${state.lastOutcome ? `
        <div class="kw-cal-card accent">
          <div class="kw-cal-meta">Last Decree</div>
          <div style="font-size:12px;color:#f8fafc">${esc(state.lastOutcome.out)}</div>
          <div style="font-size:10.5px;color:#bae6fd;margin-top:4px">${esc(state.lastOutcome.delta)}</div>
        </div>` : ""}
      <div class="kw-cal-card">
        <div class="kw-cal-between">
          <div class="kw-cal-meta">${esc(enc.area)}</div>
          <span style="font-size:10.5px;color:#94a3b8">Decree #${state.encountersDone + 1}</span>
        </div>
        <div style="font-size:14px;font-weight:800;color:#fff;margin-bottom:4px">${esc(enc.title)}</div>
        <div style="font-size:12px;color:#e2e8f0;margin-bottom:8px">${esc(enc.body)}</div>
        ${enc.choices.map((ch, idx) => `
          <button class="kw-cal-btn block ${idx === 0 ? "pink" : ""}" data-cal-choice="${idx}">
            ${esc(ch.label)}
          </button>`).join("")}
        <div class="kw-cal-between" style="margin-top:8px">
          <button class="kw-cal-iconbtn" data-cal-skip-enc>Skip Scene →</button>
          <span style="font-size:10.5px;color:#94a3b8">${ENCOUNTERS.length} canon scenes</span>
        </div>
      </div>
      <div class="kw-cal-card">
        <div class="kw-cal-meta">Recent Ledger</div>
        ${state.ledger.length
          ? state.ledger.slice(0, 6).map((l) => `<div style="font-size:11px;padding:3px 0;border-bottom:1px solid rgba(255,255,255,0.05)"><span style="color:#7dd3fc">${esc(l.t)}</span> · ${esc(l.text)}</div>`).join("")
          : `<div style="font-size:11px;color:#94a3b8">No decrees filed yet. Play a chord or rule a scene.</div>`}
      </div>
    `;
  }

  function renderRosterTab() {
    const r = ROSTER.find((x) => x.id === state.selectedCast) || ROSTER[0];
    const pct = clamp(state.entangle[r.id] || 0, 0, 100);
    const tier = pct >= 70 ? 2 : pct >= 30 ? 1 : 0;
    const statusLabel = r.immune && pct === 0 ? "Immune (912 burnings)" : pct >= 70 ? "Humming on Key" : pct >= 30 ? "Catching the Hook" : "Resisting";
    const barColor = r.immune && pct === 0 ? "#fb7185" : pct >= 70 ? "#e879f9" : pct >= 30 ? "#38bdf8" : "#94a3b8";
    return `
      <div class="kw-cal-cast-grid">
        ${ROSTER.map((c) => `
          <button class="kw-cal-chip ${c.id === r.id ? "active" : ""}" data-cal-cast="${c.id}">
            ${c.avatar} ${esc(c.name.split(" ")[0])}
          </button>`).join("")}
      </div>
      <div class="kw-cal-card accent">
        <div class="kw-cal-between">
          <div>
            <b style="font-size:14px">${r.avatar} ${esc(r.name)}</b>
            <div style="font-size:10.5px;color:#bae6fd">${esc(r.role)}</div>
          </div>
          <span style="font-size:11px;font-weight:700;color:${barColor}">${pct}%</span>
        </div>
        <div style="font-size:11.5px;color:#cbd5e1;margin:6px 0">${esc(r.bio)}</div>
        <div class="kw-cal-meta" style="margin-top:6px">Status: ${esc(statusLabel)}</div>
        <div class="kw-cal-bar"><i style="width:${pct}%;background:${barColor}"></i></div>
        <div class="kw-cal-pre" style="margin-top:8px">${esc(r.lines[tier])}</div>
        <div class="kw-cal-row" style="margin-top:9px">
          <button class="kw-cal-btn pink" data-cal-cast-act="hum">🎵 Hum Three Notes</button>
          <button class="kw-cal-btn" data-cal-cast-act="tribute">💎 Offer Pearl (15)</button>
          <button class="kw-cal-btn ghost" data-cal-cast-act="release">🫧 Release</button>
        </div>
      </div>
    `;
  }

  function renderArchiveTab() {
    return `
      <div class="kw-cal-card accent">
        <div class="kw-cal-between">
          <div>
            <div class="kw-cal-meta">Vault of Nine Names</div>
            <div style="font-size:11.5px;color:#e2e8f0">Active alias: <b>${esc(aliasObj().name)}</b></div>
          </div>
          <span style="font-size:11px;color:#bae6fd">${state.aliases.length}/${ALIASES.length}</span>
        </div>
        <div style="margin-top:7px">
          ${ALIASES.map((a) => {
            const owned = state.aliases.includes(a.id);
            const active = state.activeAlias === a.id;
            return `
              <div class="kw-cal-between" style="padding:5px 0;border-bottom:1px solid rgba(255,255,255,0.06)">
                <div>
                  <b style="font-size:11.5px;color:${active ? "#f0abfc" : "#f8fafc"}">${esc(a.name)}</b>
                  <div style="font-size:10px;color:#94a3b8">${esc(a.note)}</div>
                </div>
                ${owned
                  ? `<button class="kw-cal-iconbtn ${active ? "on" : ""}" data-cal-equip-alias="${a.id}">${active ? "Active" : "Equip"}</button>`
                  : `<button class="kw-cal-btn" data-cal-buy-alias="${a.id}" ${state.pearls < a.cost ? "disabled" : ""}>${a.cost}💎</button>`}
              </div>`;
          }).join("")}
        </div>
      </div>

      <div class="kw-cal-card">
        <div class="kw-cal-between">
          <div class="kw-cal-meta">Bottle Songs (${state.bottles.length}/${BOTTLE_SONGS.length})</div>
        </div>
        ${BOTTLE_SONGS.map((b) => {
          const owned = state.bottles.includes(b.id);
          return `
            <div class="kw-cal-between" style="padding:5px 0;border-bottom:1px solid rgba(255,255,255,0.06)">
              <div style="padding-right:6px">
                <b style="font-size:11.5px">${esc(b.title)}</b> <span style="font-size:10px;color:#7dd3fc">${esc(b.buff)}</span>
                ${owned ? `<div style="font-size:10.5px;color:#cbd5e1;font-style:italic">${esc(b.excerpt)}</div>` : ""}
              </div>
              ${owned
                ? `<span style="font-size:10.5px;color:#86efac;font-weight:700">✓</span>`
                : `<button class="kw-cal-btn" data-cal-buy-bottle="${b.id}" ${state.pearls < b.cost ? "disabled" : ""}>${b.cost}💎</button>`}
            </div>`;
        }).join("")}
      </div>

      <div class="kw-cal-card">
        <div class="kw-cal-meta">Index Clerk Sera — Yes Receipt Generator</div>
        <div class="kw-cal-row" style="margin:5px 0">
          <button class="kw-cal-btn pink" data-cal-receipt>🧾 Stamp Yes Receipt</button>
          ${state.receiptText ? `<button class="kw-cal-iconbtn" data-cal-copy-receipt>Copy</button>` : ""}
        </div>
        ${state.receiptText ? `<div class="kw-cal-pre">${esc(state.receiptText)}</div>` : `<div style="font-size:11px;color:#94a3b8">Generates a stamped Siren Archive receipt from your live stats.</div>`}
      </div>
    `;
  }

  function renderErasTab() {
    return `
      <div class="kw-cal-card">
        <div class="kw-cal-meta">Switch Calypso Era</div>
        ${ERAS.map((e) => {
          const active = state.era === e.id;
          return `
            <div class="kw-cal-card ${active ? "accent" : ""}" style="margin:6px 0;padding:8px 10px">
              <div class="kw-cal-between">
                <div>
                  <b style="color:${e.accent};font-size:12.5px">${esc(e.name)}</b>
                  <span style="font-size:10px;color:#cbd5e1;margin-left:5px">${e.mult}×</span>
                </div>
                <button class="kw-cal-iconbtn ${active ? "on" : ""}" data-cal-era="${e.id}">${active ? "Active" : "Enter"}</button>
              </div>
              <div style="font-size:11px;color:#cbd5e1;margin-top:3px">${esc(e.desc)}</div>
            </div>`;
        }).join("")}
      </div>

      <div class="kw-cal-card">
        <div class="kw-cal-meta">Siren Relics (${state.relics.length}/${RELICS.length})</div>
        ${RELICS.map((r) => {
          const owned = state.relics.includes(r.id);
          return `
            <div class="kw-cal-between" style="padding:6px 0;border-bottom:1px solid rgba(255,255,255,0.06)">
              <div style="padding-right:6px">
                <b style="font-size:11.5px">${esc(r.name)}</b>
                <div style="font-size:10px;color:#7dd3fc">${esc(r.bonus)}</div>
                <div style="font-size:10px;color:#94a3b8">${esc(r.desc)}</div>
              </div>
              ${owned
                ? `<span style="font-size:10.5px;color:#86efac;font-weight:700">Owned</span>`
                : `<button class="kw-cal-btn" data-cal-buy-relic="${r.id}" ${state.pearls < r.cost ? "disabled" : ""}>${r.cost}💎</button>`}
            </div>`;
        }).join("")}
      </div>
    `;
  }

  function renderFeatsTab() {
    return `
      <div class="kw-cal-card accent">
        <div class="kw-cal-between">
          <div class="kw-cal-meta">Break the Clapper (Mini-Game)</div>
          <span style="font-size:10.5px;color:#bae6fd">Wins: ${state.shatterWins || 0}</span>
        </div>
        <div style="font-size:11.5px;color:#e2e8f0;margin:4px 0 7px">${esc(shatter.msg)}</div>
        ${shatter.active
          ? `
            <div class="kw-cal-row" style="margin-bottom:7px">
              ${shatter.target.map((id, i) => `<span class="kw-cal-slot ${shatter.input[i] === id ? "filled" : ""}">${shatter.input[i] ? shatter.input[i] : id}</span>`).join("")}
            </div>
            <div class="kw-cal-keys">
              ${NOTES.map((n) => `<button class="kw-cal-key" style="--kc:${n.color}" data-cal-shatter="${n.id}"><b>${n.id}</b><span>${n.name}</span></button>`).join("")}
            </div>`
          : `<button class="kw-cal-btn pink" data-cal-start-shatter>⚡ Shatter the Hold</button>`}
      </div>

      <div class="kw-cal-card">
        <div class="kw-cal-meta">Feats (${state.featsClaimed.length}/${FEATS.length})</div>
        ${FEATS.map((f) => {
          const ok = state.featsClaimed.includes(f.id);
          return `
            <div style="padding:5px 0;border-bottom:1px solid rgba(255,255,255,0.06);opacity:${ok ? 1 : 0.55}">
              <b style="font-size:11.5px;color:${ok ? "#fde68a" : "#e2e8f0"}">${ok ? "★" : "☆"} ${esc(f.title)}</b>
              <div style="font-size:10.5px;color:#cbd5e1">${esc(f.desc)}</div>
            </div>`;
        }).join("")}
      </div>

      <div class="kw-cal-card">
        <div class="kw-cal-between">
          <span style="font-size:11px;color:#94a3b8">Chords played: ${state.totalChordsPlayed} · Commands: ${state.commandsUsed}</span>
          <button class="kw-cal-iconbtn" data-cal-reset>Reset Deck</button>
        </div>
      </div>
    `;
  }

  function render() {
    const era = eraObj();
    panel.style.setProperty("--cal-accent", era.accent);
    panel.style.display = state.open ? "flex" : "none";
    updateDock();
    if (!state.open) return;

    const tabs = [
      ["notes", "Notes"],
      ["court", "Court"],
      ["roster", "Chorus"],
      ["archive", "Archive"],
      ["eras", "Eras"],
      ["feats", "Feats"],
    ];

    const bodyHtml =
      state.tab === "notes" ? renderNotesTab()
        : state.tab === "court" ? renderCourtTab()
          : state.tab === "roster" ? renderRosterTab()
            : state.tab === "archive" ? renderArchiveTab()
              : state.tab === "eras" ? renderErasTab()
                : renderFeatsTab();

    panel.innerHTML = `
      <div class="kw-cal-head">
        <div class="kw-cal-between">
          <div>
            <div class="kw-cal-title">🎵 Calypso · Siren Deck</div>
            <div class="kw-cal-sub">${esc(aliasObj().name)} · ${esc(era.name)}</div>
          </div>
          <div class="kw-cal-row">
            <button class="kw-cal-iconbtn ${state.sound ? "on" : ""}" data-cal-toggle="sound" title="Toggle Web Audio tones">${state.sound ? "🔊" : "🔇"}</button>
            <button class="kw-cal-iconbtn ${state.veil ? "on" : ""}" data-cal-toggle="veil" title="Toggle visual ripple pulse">✨</button>
            <button class="kw-cal-iconbtn ${state.ticker ? "on" : ""}" data-cal-toggle="ticker" title="Toggle ticker">◎</button>
            <button class="kw-cal-iconbtn" data-cal-close aria-label="Close">✕</button>
          </div>
        </div>
      </div>
      <div class="kw-cal-stats">
        <div class="kw-cal-stat"><b>${fmt(state.chorus)}</b><span>Chorus</span></div>
        <div class="kw-cal-stat"><b>${fmt(state.pearls)}</b><span>Pearls</span></div>
        <div class="kw-cal-stat"><b>${fmt(state.resonance)}</b><span>Resonance</span></div>
        <div class="kw-cal-stat"><b>${state.immunity}%</b><span>Immunity</span></div>
      </div>
      <div class="kw-cal-tabs">
        ${tabs.map(([id, label]) => `<button class="kw-cal-tab ${state.tab === id ? "active" : ""}" data-cal-tab="${id}">${label}</button>`).join("")}
      </div>
      <div class="kw-cal-body">${bodyHtml}</div>
    `;
  }

  function onDockClick() {
    state.open = !state.open;
    save();
    render();
  }

  function onPanelClick(e) {
    const t = e.target.closest("button");
    if (!t) return;

    if (t.dataset.calClose !== undefined) {
      state.open = false;
      save();
      render();
      return;
    }
    if (t.dataset.calToggle) {
      const k = t.dataset.calToggle;
      state[k] = !state[k];
      if (k === "ticker") updateTicker();
      save();
      render();
      return;
    }
    if (t.dataset.calTab) {
      state.tab = t.dataset.calTab;
      save();
      render();
      return;
    }
    if (t.dataset.calClearBuf !== undefined) {
      state.notesBuf = [];
      save();
      render();
      return;
    }
    if (t.dataset.calNote) {
      const n = NOTES.find((x) => x.id === t.dataset.calNote);
      if (n && state.sound) playTone(n.freq, 0.25, "triangle", 0);
      state.notesBuf.push(t.dataset.calNote);
      if (state.notesBuf.length >= 3) applyChord(state.notesBuf.slice(0, 3));
      else render();
      return;
    }
    if (t.dataset.calPlay) {
      const ch = CHORDS.find((x) => x.id === t.dataset.calPlay);
      if (ch) applyChord(ch.seq);
      return;
    }
    if (t.dataset.calCmd) {
      state.commandsUsed++;
      const cmd = t.dataset.calCmd;
      const m = calcMult();
      if (cmd === "clap") {
        const d = Math.round(14 * m);
        state.chorus += d;
        state.immunity = clamp(state.immunity + 2, 0, 100);
        pushLedger(`Command 'Clap in time': +${d} chorus`);
        toast(`👏 The whole square strikes 8:17 together (+${d} Chorus)`);
      } else if (cmd === "turn") {
        const d = Math.round(20 * m);
        state.chorus += d;
        state.resonance = clamp(state.resonance + 4, 0, 999);
        pushLedger(`Command 'Turn around': +${d} chorus`);
        toast(`↻ Rows pivot cleanly in a slow wave (+${d} Chorus)`);
      } else if (cmd === "tribute") {
        const p = Math.round((16 + Math.min(24, state.chorus / 40)) * pearlMult());
        state.pearls += p;
        state.immunity = clamp(state.immunity + 3, 0, 100);
        pushLedger(`Tribute collected: +${p} pearls`);
        toast(`💎 Collected ${p} Pearl Notes without raising your voice`);
      } else if (cmd === "release") {
        state.immunity = clamp(state.immunity - 10, 0, 100);
        state.pearls += 10;
        pushLedger("Dropped the note: -10% immunity, +10 pearls");
        toast("🫧 You let the song fall silent. Everyone blinks (-10% Immunity)");
      }
      pulseVeil();
      checkFeats();
      save();
      render();
      return;
    }
    if (t.dataset.calSkipEnc !== undefined) {
      state.encIdx = (state.encIdx + 1) % ENCOUNTERS.length;
      save();
      render();
      return;
    }
    if (t.dataset.calChoice !== undefined) {
      const enc = ENCOUNTERS[state.encIdx % ENCOUNTERS.length];
      const ch = enc.choices[Number(t.dataset.calChoice)];
      if (!ch) return;
      const fx = ch.fx;
      const bonusChorus = state.bottles.includes("bs3") ? 12 : 0;
      const bonusPearls = state.relics.includes("baton") ? 8 : 0;
      const dChorus = Math.round((fx.chorus + (fx.chorus > 0 ? bonusChorus : 0)) * calcMult());
      const dPearls = Math.round((fx.pearls + bonusPearls) * pearlMult());
      state.chorus = Math.max(0, state.chorus + dChorus);
      state.pearls = Math.max(0, state.pearls + dPearls);
      state.resonance = clamp(state.resonance + fx.resonance, 0, 999);
      state.immunity = clamp(state.immunity + fx.immunity, 0, 100);
      if (fx.fav) {
        for (const [id, delta] of Object.entries(fx.fav)) {
          if (id === "juniper" && delta > 0 && !state.relics.includes("vault_key") && !state.bottles.includes("bs5") && state.activeAlias !== "last_note_mine") continue;
          state.entangle[id] = clamp((state.entangle[id] || 0) + delta, 0, 100);
        }
      }
      state.encountersDone++;
      state.encIdx = (state.encIdx + 1) % ENCOUNTERS.length;
      const deltaStr = `${dChorus >= 0 ? "+" : ""}${dChorus} Chorus · +${dPearls} Pearls · ${fx.immunity >= 0 ? "+" : ""}${fx.immunity}% Immunity`;
      state.lastOutcome = { out: ch.out, delta: deltaStr };
      pushLedger(`${enc.title} → ${deltaStr}`);
      pulseVeil();
      checkFeats();
      save();
      render();
      return;
    }
    if (t.dataset.calCast) {
      state.selectedCast = t.dataset.calCast;
      save();
      render();
      return;
    }
    if (t.dataset.calCastAct) {
      const r = ROSTER.find((x) => x.id === state.selectedCast);
      if (!r) return;
      const act = t.dataset.calCastAct;
      if (act === "hum") {
        if (r.immune && !state.relics.includes("vault_key") && !state.bottles.includes("bs5") && state.activeAlias !== "last_note_mine") {
          toast("🃏 Juniper Vance is immune! Unlock the Vault Key, Ash #913 bottle song, or Keeper of the Last Note alias.");
          return;
        }
        const gain = r.immune ? 10 : 18;
        state.entangle[r.id] = clamp((state.entangle[r.id] || 0) + gain, 0, 100);
        state.chorus += r.immune ? 15 : 10;
        if (!state.bottles.includes("bs4")) state.immunity = clamp(state.immunity + 2, 0, 100);
        pulseVeil();
        playChordSeq(["C", "E", "G"], state.sound);
        toast(`🎵 Hummed to ${r.name} (+${gain}% entanglement)`);
      } else if (act === "tribute") {
        if (state.pearls < 15) {
          toast("Need 15 Pearl Notes.");
          return;
        }
        state.pearls -= 15;
        state.entangle[r.id] = clamp((state.entangle[r.id] || 0) + 14, 0, 100);
        state.resonance = clamp(state.resonance + 5, 0, 999);
        toast(`💎 Offered a blue glass bead to ${r.name} (+14%)`);
      } else if (act === "release") {
        state.entangle[r.id] = clamp((state.entangle[r.id] || 0) - 20, 0, 100);
        state.immunity = clamp(state.immunity - 6, 0, 100);
        state.pearls += 12;
        toast(`🫧 Released ${r.name} (-6% Immunity, +12 Pearls)`);
      }
      checkFeats();
      save();
      render();
      return;
    }
    if (t.dataset.calBuyAlias) {
      const a = ALIASES.find((x) => x.id === t.dataset.calBuyAlias);
      if (!a || state.pearls < a.cost) return;
      state.pearls -= a.cost;
      state.aliases.push(a.id);
      state.activeAlias = a.id;
      toast(`🗝️ Unlocked & equipped: ${a.name}`);
      checkFeats();
      save();
      render();
      return;
    }
    if (t.dataset.calEquipAlias) {
      state.activeAlias = t.dataset.calEquipAlias;
      save();
      render();
      return;
    }
    if (t.dataset.calBuyBottle) {
      const b = BOTTLE_SONGS.find((x) => x.id === t.dataset.calBuyBottle);
      if (!b || state.pearls < b.cost) return;
      state.pearls -= b.cost;
      state.bottles.push(b.id);
      toast(`🍾 Decoded Bottle Song: ${b.title}`);
      checkFeats();
      save();
      render();
      return;
    }
    if (t.dataset.calReceipt !== undefined) {
      state.receipts = (state.receipts || 0) + 1;
      const phase = getPhase(state.chorus);
      state.receiptText = [
        "══════════════════════════════════",
        "   SIREN ARCHIVE · YES RECEIPT",
        `   Clock: 8:17   |   Ref #${100 + state.receipts}`,
        "══════════════════════════════════",
        `Alias   : ${aliasObj().name}`,
        `Era     : ${eraObj().name}`,
        `Phase   : ${phase.label}`,
        `Chorus  : ${fmt(state.chorus)} humming`,
        `Pearls  : ${fmt(state.pearls)} banked`,
        `Chords  : ${state.chordsFound.length}/${CHORDS.length} discovered`,
        `Relics  : ${state.relics.length}/${RELICS.length} claimed`,
        "──────────────────────────────────",
        "Status  : FILED IN BLUE INK",
        "Clerk   : Index Clerk Sera",
        "“I just eat the part that says no.”",
      ].join("\n");
      checkFeats();
      save();
      render();
      return;
    }
    if (t.dataset.calCopyReceipt !== undefined) {
      navigator.clipboard?.writeText(state.receiptText).then(
        () => toast("Copied Yes Receipt to clipboard!"),
        () => toast("Select text to copy."),
      );
      return;
    }
    if (t.dataset.calEra) {
      state.era = t.dataset.calEra;
      updateTicker();
      toast(`Entered era: ${eraObj().name}`);
      save();
      render();
      return;
    }
    if (t.dataset.calBuyRelic) {
      const r = RELICS.find((x) => x.id === t.dataset.calBuyRelic);
      if (!r || state.pearls < r.cost) return;
      state.pearls -= r.cost;
      state.relics.push(r.id);
      toast(`✨ Claimed relic: ${r.name}`);
      checkFeats();
      save();
      render();
      return;
    }
    if (t.dataset.calStartShatter !== undefined) {
      const seq = [pick(NOTES).id, pick(NOTES).id, pick(NOTES).id];
      shatter = {
        active: true,
        target: seq,
        input: [],
        msg: `Repeat the 3-note shatter sequence: ${seq.join(" → ")}`,
      };
      playChordSeq(seq, state.sound);
      render();
      return;
    }
    if (t.dataset.calShatter) {
      const picked = t.dataset.calShatter;
      const n = NOTES.find((x) => x.id === picked);
      if (n && state.sound) playTone(n.freq, 0.24, "triangle", 0);
      const idx = shatter.input.length;
      if (picked === shatter.target[idx]) {
        shatter.input.push(picked);
        if (shatter.input.length === shatter.target.length) {
          const prize = 45 + (state.relics.includes("iron_nails") ? 15 : 0);
          state.shatterWins = (state.shatterWins || 0) + 1;
          state.pearls += prize;
          state.immunity = clamp(state.immunity - 10, 0, 100);
          shatter = { active: false, target: [], input: [], msg: `Window shattered! +${prize} Pearl Notes & -10% Immunity.` };
          pulseVeil();
          checkFeats();
          save();
        }
      } else {
        shatter = { active: false, target: [], input: [], msg: "The rusted clapper rang out first. Try again!" };
      }
      render();
      return;
    }
    if (t.dataset.calReset !== undefined) {
      Object.assign(state, DEFAULT_STATE(), { open: true, tab: "notes" });
      save();
      updateTicker();
      render();
      toast("Calypso Siren Deck reset.");
    }
  }

  dock.addEventListener("click", onDockClick);
  panel.addEventListener("click", onPanelClick);
  const tickerTimer = setInterval(updateTicker, 11000);

  updateTicker();
  render();

  return () => {
    clearInterval(tickerTimer);
    clearTimeout(pulseTimer);
    dock.removeEventListener("click", onDockClick);
    panel.removeEventListener("click", onPanelClick);
    dock.remove();
    ticker.remove();
    veil.remove();
    panel.remove();
  };
}
