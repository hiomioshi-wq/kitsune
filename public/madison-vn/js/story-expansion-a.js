// EXPANSION A: Deep Basement, Floor 2 Rooms & Extended Sasha Route

export const STORY_EXP_A = {
  // ---- BASEMENT EXPANSION ----
  booth_intercom: {
    act: 'ACT I',
    ep: 'EP 01 · TABLE READ',
    bg: 'booth',
    mood: 'basement',
    sfx: 'snap',
    clue: 'intercomStatic',
    stage: [],
    lines: [
      'Before leaving the booth, you step over to the beige wall intercom beside the fire door. Its little amber light is pulsing slowly—like a sleeping dog’s chest.',
      'You press the plastic TALK paddle and hold it down.',
      { s: 'samira', t: 'Hello? Floor 2? Leo, is that you?' },
      'For three full seconds there is only wet hiss. Then, razor clear, close enough to fog the speaker grille, comes your own voice answering back:',
      { s: 'samira', t: '“Don’t come up here, Samira. The door stopped having a backside.”' },
      'You yank your thumb off the button. The intercom keeps humming softly in the exact pitch of a refrigerator right before the motor burns out.',
      'Tucked behind the metal plate hangs a sticky yellow Post-it curled with damp. The handwriting isn’t yours, though the loop on the S looks eerily familiar:',
      { s: 'system', t: 'NOTE: IF LEO KNOCKS, COUNT HIS KEYS. IF THERE ARE ONLY TWO, DO NOT OPEN.' },
    ],
    choices: [
      {
        label: 'Check the Tascam reel-to-reel before heading up',
        sub: '+Clue · Spliced Leader Tape · +4 Lucidity',
        to: 'booth_tascam',
        fx: { clue: 'splicedTape', lucidity: 4 },
      },
      {
        label: 'Force the concrete stairwell door and run to Floor 2',
        sub: 'Advance to Floor 2',
        to: 'fl2_arrival',
      },
    ],
  },

  booth_tascam: {
    act: 'ACT I',
    ep: 'EP 01 · TABLE READ',
    bg: 'booth',
    mood: 'static',
    clue: 'splicedTape',
    stage: [],
    lines: [
      'You lean over the frozen Tascam deck. Even with the power switch thrown OFF, the brown oxide ribbon is still creeping backward across the erase head—a fraction of an inch every heartbeat.',
      'Wait. There is a bright pink strip of splicing tape pinched right between the reels.',
      'You peel back two inches under the amber VU lamp. Somebody wrote a title on the leader in fine silver sharpie:',
      { s: 'system', t: 'PILOT SEASON — EP 01: “TABLE READ” (DO NOT REWIND PAST 2:04)' },
      'The second your fingernail brushes the pink tape, your headphones scream with a single burst of cheerful xylophone music, followed by someone whispering a polite little apology directly behind your left shoulder.',
      'You spin around. The booth is empty. Only your own reflection stares back from the dark Trinitron glass—and it takes half a second too long to blink.',
    ],
    next: 'fl2_arrival',
  },

  // ---- FLOOR 2 DEEP ROOM EXPLORATION ----
  fl2_room204: {
    act: 'ACT I',
    ep: 'EP 02 · ROOM 204',
    bg: 'corridor',
    mood: 'corridor',
    clue: 'priyaNote',
    stage: [],
    lines: [
      'The brass number on the avocado-green door reads 204. Normally Priya’s room—organic chemistry flashcards taped to the peephole, fairy lights behind the blinds.',
      'Now the peephole is painted shut with glossy pink nail polish.',
      'You push the door open two inches. Sunlight—impossible, blistering noon sunlight—pours out across the burnt-orange shag. Inside sits Priya on a plaid sofa, wearing a mustard turtleneck and holding an unplugged four-slice toaster neatly on her lap.',
      'She isn’t wearing her glasses. Her hair is lacquered into a stiff 1974 flip.',
      { s: 'system', t: '“WELL, GOLLY, SAMIRA! LOOKS LIKE THE MORNING RUSH IS REALLY HEATING UP!”' },
      'Her voice sounds like it’s coming out of a tin speaker inside her chest. Her eyes stay locked wide and wet, blinking only when the invisible ceiling camera pans left.',
      'Right beside the doorframe, taped out of sight of the camera, lies a torn textbook corner scrawled in frantic pencil:',
      { s: 'system', t: '“DO NOT ANSWER WHEN SHE OFFERS TOAST. SHE’S COUNTING OUR MOLARS.”' },
    ],
    choices: [
      {
        label: 'Whisper Priya’s real name and shut the door quietly',
        sub: '+Lucidity · Leave gently',
        to: 'fl2_hub',
        fx: { lucidity: 6, signal: -3 },
      },
      {
        label: 'Record the room tone on your Marantz for ten seconds',
        sub: '-6 Lucidity · +8 Signal · +Clue check',
        to: 'fl2_hub',
        fx: { lucidity: -6, signal: 8, clue: 'toothClick' },
      },
    ],
  },

  fl2_elevator: {
    act: 'ACT I',
    ep: 'EP 02 · ELEVATOR ALCOVE',
    bg: 'corridor',
    mood: 'dread',
    sfx: 'sting',
    stage: [],
    lines: [
      'The stainless-steel elevator doors are propped ajar with a single damp pink cupcake box.',
      'There is no floor indicator above the frame anymore. Just a plastic dial hand-painted with UHF numbers:',
      { s: 'system', t: 'B2 · 1 · 2 · 412 · 413 · 414 · [ROOF?]' },
      'You peek cautiously through the gap. Instead of a shaft, cables, or concrete pit, there is a vertical wall of harvest-gold wallpaper descending forever into warm amber fog.',
      'And pinned neatly to the red metal call button is a campus flyer for an event you don’t remember happening: “NORTH HALL FOREVER — LIVE STUDIO AUDIENCE! FREE FROSTING! NO EXITS NEEDED!”',
      'As you step back, the elevator chime dings—cheerful, bright, horribly familiar—and the pink cupcake box trembles once on its own.',
    ],
    choices: [
      {
        label: 'Kick the box aside and return to Floor 2 Hub',
        sub: 'Avoid temptation · +4 Lucidity',
        to: 'fl2_hub',
        fx: { lucidity: 4 },
      },
      {
        label: 'Peek inside the box before leaving',
        sub: '-10 Lucidity · +10 Signal · Unsettling vision',
        to: 'fl2_box_peek',
        fx: { lucidity: -10, signal: 10 },
      },
    ],
  },

  fl2_box_peek: {
    act: 'ACT I',
    ep: 'EP 02 · ELEVATOR ALCOVE',
    bg: 'bakery',
    mood: 'madison',
    fx: 'pulse-pink',
    stage: [{ id: 'madison', pos: 'closeup', expr: 'default', fx: 'lunge' }],
    lines: [
      'There is no cupcake inside.',
      'There is only a compact mirror dusted in pink glitter. And staring back at you out of the glass—grinning wide, pigtails framed by burning green VU lights—is Madison.',
      { s: 'madison', t: 'Peek-a-boo! You’re snooping before Act Two, Samira! I literally love a girl who checks the props.' },
      'You drop the lid. When it hits the shag, it lands completely empty, smelling faintly of burnt sugar and ozone.',
    ],
    next: 'fl2_hub',
  },

  fl2_bulletin: {
    act: 'ACT I',
    ep: 'EP 02 · BULLETIN BOARD',
    bg: 'corridor',
    mood: 'corridor',
    clue: 'rewrittenRoster',
    stage: [],
    lines: [
      'Leo’s cork bulletin board usually holds safe-sex pamphlets, tutoring ads, and a crooked meme about midterm sleep deprivation.',
      'Tonight every single pin holds an identical black-and-white cast headshot. You scan down the neat rows.',
      'PRIYA NAIR — “THE NEIGHBOR.” MARCUS BELL — “THE TOASTER GUY.” CHLOE VANCE — “BEST FRIEND #3.”',
      'At the very bottom right corner, still wet from an invisible inkjet printer, hangs your own K-BLK ID photo—except somebody pasted a bright yellow sticker across your forehead:',
      { s: 'system', t: 'SAMIRA PATEL — SOUND DEPT. (RECURRING — PENDING RENEWAL)' },
      'Below your name, in tiny pale-pink marker, someone added four extra lines: SASHA (UNCOOPERATIVE), VELVETTE (HOSTILE / LICENSED), LUX (CONTRACTED — QUIET HOURS), MADISON (EXECUTIVE CREATOR).',
    ],
    next: 'fl2_hub',
  },

  // ---- EXTENDED SASHA ROUTE (ACT 2.5) ----
  sasha_tower_1: {
    act: 'ACT II · SASHA',
    ep: 'EP 05D · THE FLOODED STAIR',
    bg: 'archive',
    mood: 'static',
    stage: [{ id: 'sasha', pos: 'center', expr: 'default', fx: 'enter' }],
    lines: [
      'Past the Archive’s rusting reel stacks lies a narrow maintenance ladder plunging straight down into ankle-deep black water.',
      'Sasha drops in first without flinching. The cyan reflection of her eyes dances across the ripples like live circuit traces.',
      { s: 'sasha', t: 'Listen to the pipes. Hear that rhythmic thumping? That’s not water pressure.' },
      'You press one headphone cup close to the sweating iron conduit. *Lub-dub. Lub-dub. Lub-dub.*',
      'Ninety beats a minute. The entire plumbing system of North Hall is pulsing like a warm pink vein.',
      { s: 'sasha', t: 'Madison’s tower doesn’t need electricity. It runs on *attention*. Every second somebody looks at her, smiles at her, remembers her—it pumps harder.' },
      'She stops beside a steel junction box bolted to the concrete wall and wraps her gloved fingers around a sparking coaxial cable.',
      { s: 'sasha', t: 'Hold the lantern steady. I’m going to burn a blind spot in her feed.' },
    ],
    choices: [
      {
        label: 'Hold the light and ask Sasha why she really stayed behind',
        sub: '+2 Sasha Trust · Deep Backstory',
        to: 'sasha_tower_heart',
        fx: { trust: { sasha: 2 }, lucidity: 6 },
      },
      {
        label: 'Warn her the cable is live—splice through your Marantz instead',
        sub: '+1 Sasha Trust · +Clue · Dead-Band Splice',
        to: 'sasha_tower_splice',
        fx: { trust: { sasha: 1 }, clue: 'deadBandSplice', signal: -8 },
      },
    ],
  },

  sasha_tower_heart: {
    act: 'ACT II · SASHA',
    ep: 'EP 05D · THE FLOODED STAIR',
    bg: 'archive',
    mood: 'calm',
    stage: [{ id: 'sasha', pos: 'center', expr: 'default' }],
    lines: [
      'Violet sparks rain off her knuckles into the dark water, hissing softly as they vanish.',
      'For a long second Sasha doesn’t answer. Her cyan eyes drop slightly—watching her own distorted reflection break apart in the ripples.',
      { s: 'sasha', t: 'Because my younger brother watches late-night reruns when he can’t sleep. If Channel 413 breaks out of Blackwood, it’s not going to stop at North Hall.' },
      { s: 'sasha', t: 'Last Tuesday I heard a Zenith down on Route 9 turn on with the plug cut off. Madison doesn’t want a dorm. She wants the whole dial.' },
      'She straightens up, brushing wet teal hair back behind her ear, and looks straight at you.',
      { s: 'sasha', t: 'Stick close, engineer. You’re the only person down here who still sounds like yourself.' },
    ],
    next: 'sasha_tower_end',
  },

  sasha_tower_splice: {
    act: 'ACT II · SASHA',
    ep: 'EP 05D · THE FLOODED STAIR',
    bg: 'archive',
    mood: 'static',
    clue: 'deadBandSplice',
    stage: [{ id: 'sasha', pos: 'center', expr: 'default' }],
    lines: [
      'You clip the Marantz patch cord straight across the bare copper shielding. Instantly, the signal meter on the side of your field recorder plunges from 92% down to a shivering 14%.',
      'Sasha stares at the tiny needle, then actually lets out a bright, astonished laugh.',
      { s: 'sasha', t: 'Okay, damn. Remind me never to unplug your basement again.' },
      'She hands you a small coil of violet-charred copper wire wrapped around a dead fuse.',
      { s: 'sasha', t: 'Save that. If Madison pins you on the live stage, ground her filament against your recorder chassis. It’ll fry her cue track for three whole seconds.' },
    ],
    next: 'sasha_tower_end',
  },

  sasha_tower_end: {
    act: 'ACT II · SASHA',
    ep: 'EP 05D · THE FLOODED STAIR',
    bg: 'train',
    mood: 'static',
    stage: [{ id: 'sasha', pos: 'center', expr: 'default' }],
    lines: [
      'A heavy steel hatch cracks open behind the junction box, breathing warm pink fog and the muffled sound of studio brass.',
      { s: 'sasha', t: 'That’s the service shaft up to Madison’s Writers’ Room. Want to scout Velvette or Lux first—or hit the main event?' },
    ],
    choices: [
      {
        label: 'Visit Velvette’s Screening Room before Act III',
        sub: 'Cross-route · +Velvette lore & clues',
        to: 'velvette_cut_1',
        fx: { trust: { velvette: 1 } },
      },
      {
        label: 'Head straight into Madison’s Writers’ Room',
        sub: 'Advance to Act III',
        to: 'act3_start',
      },
    ],
  },
};
