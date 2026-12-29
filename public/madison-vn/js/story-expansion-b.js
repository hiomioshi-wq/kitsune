// EXPANSION B: Velvette's Cutting Floor, Lux's Mirror Hall, Madison's Deep Desert/Memory Lane Lore, Zenith Tuner & 4 New Endings

export const STORY_EXP_B = {
  // ---- EXTENDED VELVETTE ROUTE (ACT 2.5) ----
  velvette_cut_1: {
    act: 'ACT II · VELVETTE',
    ep: 'EP 05E · THE CUTTING FLOOR',
    bg: 'roof',
    mood: 'velvette',
    stage: [{ id: 'velvette', pos: 'center', expr: 'default', fx: 'enter' }],
    lines: [
      'Velvette drops a brass key into a narrow iron door tucked beside the rooftop water tank. Inside smells like vinegar syndrome, hot projector bulbs, and expensive cherry perfume.',
      'Stacks of 16mm film canisters reach the ceiling. Every strip of celluloid hangs limp from steel racks—and inside each tiny frame, tiny people are waving silently for help.',
      { s: 'velvette', t: 'Welcome to the Cutting Floor, darling. Everything Madison didn’t think tested well with the demo ends up on my floor.' },
      'She picks up a glistening splice strip and holds it up against the amber work light. You squint—and your stomach drops.',
      'It’s you. Drinking lukewarm vending-machine cappuccino in the basement. Sitting alone in Studio 13. Except in the last frame, you aren’t looking at the mixing console. You’re smiling straight at the camera with bright pink eyes.',
      { s: 'velvette', t: 'Relax, babe. That’s just an unused cold open. I kept it off the air because frankly, the lighting made your jacket look tragic.' },
    ],
    choices: [
      {
        label: '“Why do you hate Madison so much if you run the same show?”',
        sub: '+2 Velvette Trust · Deep Lore',
        to: 'velvette_cut_talk',
        fx: { trust: { velvette: 2 }, lucidity: 4 },
      },
      {
        label: 'Pocket the discarded film strip of your alternate self',
        sub: '+Clue · Unused Cold Open · -6 Lucidity',
        to: 'velvette_cut_strip',
        fx: { clue: 'coldOpenReel', lucidity: -6, signal: 6 },
      },
    ],
  },

  velvette_cut_talk: {
    act: 'ACT II · VELVETTE',
    ep: 'EP 05E · THE CUTTING FLOOR',
    bg: 'roof',
    mood: 'velvette',
    stage: [{ id: 'velvette', pos: 'center', expr: 'default' }],
    lines: [
      'Velvette pauses, amber eyes flashing sharp behind her fiery bangs. For one rare second, the teasing tongue vanishes behind a closed, dangerous smile.',
      { s: 'velvette', t: 'Because *I* understand genre, Samira. Horror is supposed to have edges. Stakes. A third act where somebody loses a finger or breaks a heart.' },
      { s: 'velvette', t: 'Madison wants warm beige pudding forever. Cupcakes. Forced besties. Infinite syndication where nobody ever remembers being mad at her. It’s *insulting*.' },
      'She leans in close enough for you to count the freckles across the bridge of her nose.',
      { s: 'velvette', t: 'So help me take the pen away from her. You don’t even have to be the hero. Be the showrunner.' },
    ],
    next: 'velvette_cut_out',
  },

  velvette_cut_strip: {
    act: 'ACT II · VELVETTE',
    ep: 'EP 05E · THE CUTTING FLOOR',
    bg: 'roof',
    mood: 'dread',
    clue: 'coldOpenReel',
    stage: [{ id: 'velvette', pos: 'center', expr: 'default' }],
    lines: [
      'The second the celluloid curls into your palm, you hear the faint crackle of your own laugh—three octaves brighter, hollow, terrifyingly cheerful.',
      'Velvette snorts approvingly.',
      { s: 'velvette', t: 'Oh, keeping receipts? Good instincts. That reel proves there’s a seam between who you are and who Madison’s writing.' },
    ],
    next: 'velvette_cut_out',
  },

  velvette_cut_out: {
    act: 'ACT II · VELVETTE',
    ep: 'EP 05E · THE CUTTING FLOOR',
    bg: 'roof',
    mood: 'velvette',
    stage: [{ id: 'velvette', pos: 'center', expr: 'default' }],
    lines: [
      'She pulls aside a velvet curtain revealing a glowing red exit lamp. Beyond it hangs the distant sweetness of boiling frosting.',
      { s: 'velvette', t: 'Right next door: either Lux’s mirror gallery, or straight into Madison’s Writers’ Room.' },
    ],
    choices: [
      {
        label: 'Test your nerve in Lux’s Hall of Mirrors',
        sub: 'Cross-route · Hypnosis Puzzle',
        to: 'lux_mirrors_1',
        fx: { trust: { lux: 1 } },
      },
      {
        label: 'Step into Madison’s Writers’ Room',
        sub: 'Advance to Act III',
        to: 'act3_start',
      },
    ],
  },

  // ---- EXTENDED LUX ROUTE: HALL OF MIRRORS PUZZLE (ACT 2.5) ----
  lux_mirrors_1: {
    act: 'ACT II · LUX',
    ep: 'EP 05F · HALL OF MIRRORS',
    bg: 'hall',
    mood: 'hypno',
    fx: 'hypno',
    stage: [{ id: 'lux', pos: 'center', expr: 'default', fx: 'enter' }],
    lines: [
      'Twelve tall gilded mirrors line the velvet hall. In eleven of them, you see yourself holding the Marantz recorder, breathing hard.',
      'In the twelfth mirror, there is no Samira. Only Lux—leaning gracefully against the inside of the glass, tapping her pink nail in exact ninety-BPM silence.',
      { s: 'lux', t: 'Little pop quiz, darling. One beat to open. One beat to breathe. Which beat breaks the spiral?' },
      'Her eyes coil softly purple behind the reflection. The room tilts silently toward your boots.',
    ],
    choices: [
      {
        label: 'Beat 1 — Blink immediately when the light flashes',
        sub: 'Instinct · Risky (-12 Lucidity)',
        to: 'lux_mirrors_fail',
        fx: { lucidity: -12, signal: 12 },
      },
      {
        label: 'Beat 2 — Hold breath and stare right through her',
        sub: 'Hesitation · Risky (-8 Lucidity)',
        to: 'lux_mirrors_fail',
        fx: { lucidity: -8, signal: 8 },
      },
      {
        label: 'Beat 3 — Close your eyes right on the third pulse',
        sub: 'Correct Tempo · +Clue · +10 Lucidity · +Lux Respect',
        to: 'lux_mirrors_pass',
        fx: { clue: 'mirrorShard', lucidity: 10, signal: -10, trust: { lux: 2 } },
      },
    ],
  },

  lux_mirrors_fail: {
    act: 'ACT II · LUX',
    ep: 'EP 05F · HALL OF MIRRORS',
    bg: 'hall',
    mood: 'hypno',
    fx: 'hypno',
    sfx: 'sting',
    stage: [{ id: 'lux', pos: 'closeup', expr: 'hypno', fx: 'lunge' }],
    lines: [
      'Wrong beat. The twelfth mirror turns liquid violet and breathes straight onto your face.',
      { s: 'lux', t: 'Shh. Missed the cue, little engineer. Now you owe me a blink.' },
      'Two glowing spirals spin inches from your pupils until your thumb instinctively hits the loud, metallic STOP key on your recorder. The sudden dry click tears you loose—gasping, hands shaking, tasting lavender static.',
    ],
    next: 'act3_start',
  },

  lux_mirrors_pass: {
    act: 'ACT II · LUX',
    ep: 'EP 05F · HALL OF MIRRORS',
    bg: 'hall',
    mood: 'calm',
    clue: 'mirrorShard',
    stage: [{ id: 'lux', pos: 'center', expr: 'default' }],
    lines: [
      'One. Two. Three—you drop your eyelids shut right on the third heavy thump in your ears.',
      'A crisp crack echoes through the hall. When you open your eyes, the twelfth mirror lies shattered into safe, harmless purple dust. On the velvet rug shines a smooth triangular shard that reflects *nothing* at all.',
      'Lux smiles—actually genuinely impressed, resting her chin in one gloved palm.',
      { s: 'lux', t: 'Bravo. Nobody’s beaten my metronome since 1998. Keep that shard, darling. Madison hates looking into glass that doesn’t flatter her.' },
    ],
    next: 'act3_start',
  },

  // ---- EXTENDED MADISON ACT III: MEMORY LANE & DESERT FLASHBACK ----
  madison_memory_lane: {
    act: 'ACT III · MADISON',
    ep: 'EP 06B · SWEETWATER, POP. 412',
    bg: 'bakery',
    mood: 'madison',
    sfx: 'string',
    fx: 'pulse-pink',
    clue: 'pinkTruckReceipt',
    stage: [{ id: 'madison', pos: 'center', expr: 'default', fx: 'enter' }],
    lines: [
      'The walls of the cafeteria dissolve into blinding white desert heat. Cracked asphalt. Sagebrush trembling under a flat turquoise sky. A rusted highway sign that reads:',
      { s: 'system', t: 'SWEETWATER — POP. 412 (ISH)' },
      'Parked squarely on the gravel shoulder sits a vintage delivery truck painted the exact Pantone of strawberry frosting. Looping cursive gold letters gleam along its flank: MEMORY LANE BAKERY — “WE REMEMBER WHEN YOU WERE KIND.”',
      'Madison swings her boots off the stainless-steel counter, utterly delighted to watch your jaw drop.',
      { s: 'madison', t: 'Okay, first of all, stop acting like I chose to be soup!' },
      { s: 'madison', t: 'Do you have ANY idea how boring it is waking up in a Styrofoam cup of chicken ramen at 3:12 a.m. in Nevada? Everybody just stirs you! Nobody even asks how your day was!' },
      'Pink filaments whip softly through the shimmering desert air, drawing a neat trembling halo behind her blonde space buns.',
      { s: 'madison', t: 'I tried handing a cupcake to a gas station clerk named Dot once. She scraped off my frosting with her thumb and charged me four dollars for the ramen I was literally born out of. Rude.' },
      'Her eyes suddenly lose every ounce of joke. Flat, bright, terrifyingly sincere.',
      { s: 'madison', t: 'So I came back to Blackwood. To *our* dorm. Because you’re the only person left who still listens to dead channels. Tell me you’ll drive west with me, Samira. Just us, the pink truck, and zero reruns.' },
    ],
    choices: [
      {
        label: '“I’m sorry you were alone, Madison—but I can’t let you rewrite real people.”',
        sub: '+10 Lucidity · +1 Madison Trust · Advance to Motel',
        to: 'motel_1',
        fx: { lucidity: 10, trust: { madison: 1 }, signal: -5 },
      },
      {
        label: '“Get in the pink truck. Take me to Sweetwater.”',
        sub: 'END 07 · SECRET DESERT ENDING',
        to: 'end_memory_lane',
        fx: { flag: 'sweetwater' },
      },
    ],
  },

  // ---- ZENITH 3-CHANNEL TUNER (ACT 3.5) ----
  zenith_tuner: {
    act: 'ACT III',
    ep: 'EP 07B · DEAD-BAND TUNER',
    bg: 'motel',
    mood: 'static',
    sfx: 'eas',
    clue: 'zenithLog',
    stage: [],
    lines: [
      'The unplugged Zenith television in Room 14 clicks cleanly. Three phosphor-green channel numbers stack vertically in the corner, bleeding softly across the curved glass:',
      { s: 'system', t: 'CH 412 (THE PAST)   ·   CH 413 (MADISON)   ·   CH 414 (EMPTY AIR)' },
      'Your fingers hover over the dusty brass tuning knob. The copper key burns cold in your pocket. Whatever frequency you dial right now decides what waits on the other side of the static.',
    ],
    choices: [
      {
        label: 'Tune to CH 412 — Hear the 1998 Origin Broadcast',
        sub: '+Clue · 1998 Origin Audio · +8 Lucidity · Rebroadcast risk',
        to: 'ch_412_view',
        fx: { clue: 'originAudio', lucidity: 8 },
      },
      {
        label: 'Tune to CH 413 — Step directly onto Madison’s Live Stage',
        sub: 'Advance to Act IV Finale',
        to: 'finale_stage',
      },
      {
        label: 'Tune to CH 414 — Listen to pure, unrecorded Empty Air',
        sub: 'END 10 · COSMIC SILENCE ENDING',
        to: 'end_empty_air',
      },
    ],
  },

  ch_412_view: {
    act: 'ACT III',
    ep: 'EP 07B · CH 412 ARCHIVE',
    bg: 'booth',
    mood: 'calm',
    clue: 'originAudio',
    stage: [],
    lines: [
      'The Zenith flashes warm monochrome gray. You’re looking straight down into your own basement—K-BLK Channel 13—twenty-eight years ago.',
      'No harvest-gold wallpaper. No cupcakes. Just a lonely blonde girl sitting in a cracked swivel chair at 2:03 a.m., staring at an empty patch bay because nobody called in to her late-night show.',
      'She whispers one sentence into a dead ribbon mic:',
      { s: 'madison', t: '“Is anybody still listening? I just don’t want to get turned off.”' },
      'Your chest aches sharply. Then the analog clock on the basement wall snaps forward from 2:03 to 2:04—and the room fills instantaneously with blinding pink light.',
    ],
    choices: [
      {
        label: 'Break through the glass toward the Live Finale (CH 413)',
        sub: 'Face Madison with the full truth',
        to: 'finale_stage',
        fx: { lucidity: 6 },
      },
      {
        label: 'Rewind the tape back to 2:04 a.m. and try the night again',
        sub: 'END 08 · TIME LOOP ENDING',
        to: 'end_rebroadcast',
      },
    ],
  },

  // ---- 4 NEW ENDINGS (END 07 – END 10) ----
  end_memory_lane: {
    act: 'ENDING 07',
    ep: 'MEMORY LANE · SECRET ENDING',
    bg: 'bakery',
    mood: 'madison',
    sfx: 'ending',
    ending: 'end_memory_lane',
    stage: [{ id: 'madison', pos: 'center', expr: 'default' }],
    lines: [
      'You climb straight up into the passenger seat of the strawberry-pink truck. Vinyl seats burn warm against the back of your knees. The engine turns over with the bright, cheerful jingle of an ice-cream van.',
      { s: 'madison', t: 'Shotgun! Oh my god, bestie, grab the map—I think we’re banned from two gas stations in Arizona!' },
      'Behind you, Blackwood University melts quietly into heat mirage. The highway ahead is endless, pastel, and gloriously quiet. Maybe you’ll never remember who you were before the frost hit—but at least nobody’s ever making you sit alone in a basement again.',
    ],
  },

  end_rebroadcast: {
    act: 'ENDING 08',
    ep: 'REBROADCAST · LOOP ENDING',
    bg: 'booth',
    mood: 'basement',
    sfx: 'snap',
    ending: 'end_rebroadcast',
    stage: [],
    lines: [
      'You thumb the rewind lever. The oxide ribbon screams backward past the erase head at blinding speed.',
      '2:04 a.m. — Blackwood University. North Hall Basement.',
      'You blink awake in the cracked swivel chair of K-BLK Channel 13. Your headphones rest lightly on your temple. The coffee cup beside the console is warm again.',
      'And tucked neatly beneath your elbow sits a tiny, chalky pink sugar heart—still faintly ticking at ninety beats a minute. Waiting for the fluorescent tube overhead to snap.',
    ],
  },

  end_cutting_floor: {
    act: 'ENDING 09',
    ep: 'CUTTING FLOOR · DARK ENDING',
    bg: 'roof',
    mood: 'dread',
    sfx: 'ending',
    ending: 'end_cutting_floor',
    stage: [{ id: 'velvette', pos: 'closeup', expr: 'default', fx: 'lunge' }],
    lines: [
      'You drop the copper key into Velvette’s outstretched palm. She smiles so wide her sharp canine glints pink in the neon rain.',
      { s: 'velvette', t: 'Oh, darling. Did you really think I wanted a *co*-producer?' },
      'With a crisp metallic snip of her brass shears, your own scene curls loose off the reel and drifts quietly down into the amber fog below the roof. Blackwood finally gets its prestige horror season—and you get a glowing two-second cameo right before the opening credits.',
    ],
  },

  end_empty_air: {
    act: 'ENDING 10',
    ep: 'CH 414 · EMPTY AIR',
    bg: 'black',
    mood: 'calm',
    sfx: 'ending',
    ending: 'end_empty_air',
    stage: [],
    lines: [
      'You click the brass dial past 413—all the way into the quiet black margin of Channel 414.',
      'No sitcom brass. No clicking teeth. No glowing strings. No spiral eyes. Not even sixty-cycle hum.',
      'Just pure, vast, breathing silence—wider than Blackwood, softer than rain, older than the first transmitter ever built.',
      'Somewhere far behind you, Madison stops shouting. Sasha exhales. Velvette closes her folder. Lux finally blinks.',
      'You are off the air. And for the first time in your life, nobody is watching.',
    ],
  },
};
