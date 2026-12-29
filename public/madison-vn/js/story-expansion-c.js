// EXPANSION C: Room 202/211, Cast Standoffs, Interactive Table Read, Route 9 Payphone & 2 New Endings (Total: 12)

export const STORY_EXP_C = {
  // ---- FLOOR 2 EXTRA ROOMS ----
  fl2_room202: {
    act: 'ACT I',
    ep: 'EP 02 · THE GIRLS’ SUITE',
    bg: 'corridor',
    mood: 'madison',
    sfx: 'string',
    clue: 'suiteKeycard',
    stage: [],
    lines: [
      'A heavy brass plaque screwed crookedly into the avocado-green door reads: THE GIRLS’ SUITE.',
      'You slide your student ID edge against the latch—it isn’t even bolted. Inside smells like warm vanilla candles, hairspray, and damp plaster.',
      'Three neatly made beds sit beneath string lights. On the vanity mirror, pink lipstick spells out three names in neat cursive: SASHA · VELVETTE · LUX. Beside them, a fourth spot is scraped raw down to bare silver glass—with a tiny masking-tape tag reading YOUR NAME HERE.',
      'On the center pillow rests a bent silver keycard stamped SUITE 202 — ALL-ACCESS STAGE PASS.',
    ],
    choices: [
      {
        label: 'Take the Suite 202 Keycard and slip back into the hall',
        sub: '+Clue · Suite 202 Pass · +4 Lucidity',
        to: 'fl2_hub',
        fx: { clue: 'suiteKeycard', lucidity: 4 },
      },
      {
        label: 'Wipe the lipstick off the mirror before leaving',
        sub: '-6 Lucidity · +10 Signal · Unnerving response',
        to: 'fl2_room202_wipe',
        fx: { lucidity: -6, signal: 10 },
      },
    ],
  },

  fl2_room202_wipe: {
    act: 'ACT I',
    ep: 'EP 02 · THE GIRLS’ SUITE',
    bg: 'corridor',
    mood: 'dread',
    fx: 'glitch',
    stage: [],
    lines: [
      'The second your sleeve smears across the letter V, the bathroom light snaps on behind you.',
      'Nobody is standing in the tub. Yet the mirror fogs rapidly from the inside, spelling two dripping words in reverse:',
      { s: 'madison', t: '“DON’T ERASE.”', sfx: 'sting' },
      'You step straight back out into the corridor and pull the green door shut until the brass plaque stops rattling.',
    ],
    next: 'fl2_hub',
  },

  fl2_room211: {
    act: 'ACT I',
    ep: 'EP 02 · ROOM 211',
    bg: 'corridor',
    mood: 'corridor',
    clue: 'marcusScript',
    stage: [],
    lines: [
      'Through the crack beneath Room 211 drifts the sharp smell of burnt sourdough and hot wiring.',
      'Inside, Marcus sits rigidly on a plastic milk crate wearing a maroon cardigan over his pajama pants. Every four seconds, he pushes down the lever on a gleaming silver two-slice toaster. It isn’t plugged in. It still clicks back up with a crisp metallic *DING.*',
      'He doesn’t turn his head as you enter. His movements have the slight jerky cadence of a marionette whose strings are pulled a fraction of an inch too high.',
      { s: 'system', t: '“WELL, FOLKS! LOOKS LIKE SOMEBODY FORGOT TO BUTTER THE PLOT!”' },
      'Behind his elbow sits a three-hole-punched script binder opened to Page 14. One line is highlighted in screaming yellow: *MARCUS SMILES UNTIL THE STUDIO CALLS CUT.*',
    ],
    next: 'fl2_hub',
  },

  // ---- ACT II CROSSOVER: SASHA VS VELVETTE ----
  standoff_sasha_velvette: {
    act: 'ACT II · STANDOFF',
    ep: 'EP 05G · STATIC VS. REDLINE',
    bg: 'archive',
    mood: 'dread',
    sfx: 'snap',
    stage: [
      { id: 'sasha', pos: 'left', expr: 'default', fx: 'enter' },
      { id: 'velvette', pos: 'right', expr: 'default', fx: 'enter' },
    ],
    lines: [
      'You catch them halfway down the concrete gallery between the Tape Archive and the roof stairs—violet smoke boiling straight into red-hot glare.',
      'Sasha holds the heavy 1998 metal reel canister crushed against her leather jacket. Velvette stands ten feet opposite, her fountain pen spinning effortlessly between two fingers.',
      { s: 'sasha', t: 'I’m burning the reel, Red. If nobody owns it, nobody can broadcast it.' },
      { s: 'velvette', t: 'Oh, how adorably sophomore-year. Burn the reel and Madison just re-records it on your forehead, sweetie. Hand it over—I’ll bury it under a legal injunction.' },
      'Both pairs of eyes—electric cyan and molten amber—snap simultaneously onto you.',
      { s: 'sasha', t: 'Samira. Tell her. You’re the engineer—you know what tape does when you leave it in the machine.' },
      { s: 'velvette', t: 'Or listen to the grown-up in the blazer, darling. Who do you actually trust to cut the tape?' },
    ],
    choices: [
      {
        label: 'Back SASHA — shield the reel in violet smoke',
        sub: '+3 Sasha Trust · -1 Velvette Trust · +6 Lucidity',
        to: 'act3_start',
        fx: { trust: { sasha: 3, velvette: -1 }, lucidity: 6, signal: -6 },
      },
      {
        label: 'Back VELVETTE — seal the reel in her redline folder',
        sub: '+3 Velvette Trust · -1 Sasha Trust',
        to: 'act3_start',
        fx: { trust: { velvette: 3, sasha: -1 } },
      },
      {
        label: 'Refuse both — hold the reel yourself with your Marantz as proof',
        sub: '+1 Sasha · +1 Velvette · +1 Lux · True Alliance Path',
        to: 'standoff_truce',
        fx: { trust: { sasha: 1, velvette: 1, lux: 1 }, lucidity: 8, clue: 'masterReelSeal' },
      },
    ],
  },

  standoff_truce: {
    act: 'ACT II · TRUCE',
    ep: 'EP 05G · STATIC VS. REDLINE',
    bg: 'archive',
    mood: 'calm',
    clue: 'masterReelSeal',
    stage: [
      { id: 'sasha', pos: 'left', expr: 'default' },
      { id: 'velvette', pos: 'right', expr: 'default' },
    ],
    lines: [
      'You step right between them and lay your palms flat over the rusted tin lid.',
      { s: 'samira', t: 'Nobody burns it. Nobody sells it. Tonight we stop letting Madison decide who gets a microphone.' },
      'Silence stretches for three heavy heartbeats. Then Velvette clicks her tongue and slides her pen away. Sasha exhales a long thin ribbon of violet smoke, finally lowering her guard.',
      { s: 'velvette', t: 'Ugh. Competent protagonists are so inconvenient. Fine—we hit Madison together.' },
      { s: 'sasha', t: 'Don’t make me regret this, Red.' },
    ],
    next: 'standoff_lux_madison',
  },

  // ---- ACT II CROSSOVER: LUX VS MADISON ----
  standoff_lux_madison: {
    act: 'ACT II · QUIET WAR',
    ep: 'EP 05H · QUIET VS. APPLAUSE',
    bg: 'hall',
    mood: 'hypno',
    fx: 'pulse-pink',
    stage: [
      { id: 'lux', pos: 'left', expr: 'hypno', fx: 'enter' },
      { id: 'madison', pos: 'right', expr: 'default', fx: 'enter' },
    ],
    lines: [
      'Before you even reach the Writers’ Room doors, the purple velvet drapes tremble with static.',
      'Behind them, Lux and Madison stand six inches apart—two completely different nightmares colliding in dead air. Lux’s lavender spirals spin furiously. Pink filament snaps tight like violin wire across Madison’s wrists.',
      { s: 'madison', t: 'STOP putting my audience to sleep, Lux! They’re supposed to be *cheering*!' },
      { s: 'lux', t: 'They’re exhausted, Madison. You’ve been playing the same joke since 1998. Give them one night of quiet.' },
      'Both whip around when your boots squeak on the marble. Lux raises one gloved finger toward her lips—silent, pleading, terrifying. Madison flashes a dazzling grin that doesn’t touch her eyes.',
    ],
    choices: [
      {
        label: 'Step forward and promise Lux her quiet if she helps break the stage',
        sub: '+2 Lux Trust · +8 Lucidity · Unlock Alliance Route',
        to: 'act3_start',
        fx: { trust: { lux: 2 }, lucidity: 8, flag: 'luxAllied' },
      },
      {
        label: 'Slip past both of them straight into the Writers’ Room',
        sub: 'Advance to Act III',
        to: 'act3_start',
      },
    ],
  },

  // ---- ACT III: INTERACTIVE LIVE TABLE READ ----
  madison_table_read: {
    act: 'ACT III · MADISON',
    ep: 'EP 06C · LIVE TABLE READ',
    bg: 'bakery',
    mood: 'madison',
    sfx: 'snap',
    fx: 'pulse-pink',
    clue: 'pinkCueCard',
    stage: [{ id: 'madison', pos: 'center', expr: 'default', fx: 'enter' }],
    lines: [
      'Before you can bolt toward the motel door, a pink spotlight slams down on your boots. A heavy three-ring script drops straight into your hands.',
      'Madison bounces behind the boom camera, beaming through glowing green VU lights.',
      { s: 'madison', t: 'Oh my god, quick cold-read! Page forty-two! I’ll read the host, you read the bestie! Action!' },
      'The glowing red ON AIR sign blazes to life. Fifty unseen voices hush expectantly in the dark.',
      { s: 'madison', t: '“Samira! Why are you packing your bags? It’s still raining out on the painted sky!”' },
      'Your line blinks in shimmering pink ink across the page. You have to say *something* before the laugh track swallows your silence.',
    ],
    choices: [
      {
        label: 'Read the scripted line (“Because I love living here forever!”)',
        sub: 'Play along · +2 Madison Trust · -12 Lucidity · +16 Signal',
        to: 'madison_memory_lane',
        fx: { trust: { madison: 2 }, lucidity: -12, signal: 16 },
      },
      {
        label: 'Ad-lib pure truth (“Because nobody here is real, Madison.”)',
        sub: 'Break the scene · +12 Lucidity · +10 Signal · Glitch FX',
        to: 'table_read_break',
        fx: { lucidity: 12, signal: 10, trust: { madison: -2 } },
      },
      {
        label: 'Unplug your own lapel mic and throw the script on the floor',
        sub: 'Defy the show · +10 Lucidity · +Clue',
        to: 'madison_memory_lane',
        fx: { lucidity: 10, clue: 'pinkCueCard', signal: -6 },
      },
    ],
  },

  table_read_break: {
    act: 'ACT III · MADISON',
    ep: 'EP 06C · SCENE BREAK',
    bg: 'bakery',
    mood: 'dread',
    fx: 'glitch',
    sfx: 'glitch',
    stage: [{ id: 'madison', pos: 'closeup', expr: 'default', fx: 'lunge' }],
    lines: [
      'Your sentence hits the empty bleachers like dropped glass.',
      'For the first time since 2:04 a.m., the studio audience stops laughing. Not a gasp. Not a cough. Just total, stunned analog silence.',
      'Madison’s glossy grin cracks right down the middle. Pink static trembles along the edge of her pigtails.',
      { s: 'madison', t: '…Stop. Don’t say that on a live mic. You’re going to make them turn away.' },
      'Then the cameras blink hard—and the desert heat of Sweetwater swallows the studio.',
    ],
    next: 'madison_memory_lane',
  },

  // ---- ACT III: ROUTE 9 PAYPHONE ----
  route9_payphone: {
    act: 'ACT III',
    ep: 'EP 07C · ROUTE 9 PAYPHONE',
    bg: 'motel',
    mood: 'dread',
    sfx: 'eas',
    clue: 'payphoneQuarter',
    stage: [],
    lines: [
      'You push open the Room 14 motel door into sleeting pitch darkness. Across the icy parking lot, beneath a dead neon awning, a glass payphone booth glows faintly phosphor green.',
      'It starts ringing. Sharp. Old-fashioned brass bells rattling straight through the ice storm.',
      'Inside the booth, frozen condensation beads on the aluminum handset. No dial tone should exist out here—the power grid dropped ten miles back.',
    ],
    choices: [
      {
        label: 'Lift the frozen handset and listen to who’s calling',
        sub: 'END 12 · SECRET PAYPHONE ENDING',
        to: 'end_payphone',
        fx: { clue: 'payphoneQuarter' },
      },
      {
        label: 'Leave it ringing and step back inside to the Zenith Tuner',
        sub: 'Continue to CH 412 / 413 / 414',
        to: 'zenith_tuner',
        fx: { lucidity: 6 },
      },
    ],
  },

  // ---- 2 NEW ENDINGS (END 11 & END 12) ----
  end_alliance: {
    act: 'ENDING 11',
    ep: 'FOUR-WAY SPLIT · TRUE ALLIANCE',
    bg: 'forest',
    mood: 'calm',
    sfx: 'ending',
    ending: 'end_alliance',
    stage: [
      { id: 'sasha', pos: 'left', expr: 'default' },
      { id: 'velvette', pos: 'center', expr: 'default' },
      { id: 'lux', pos: 'right', expr: 'default' },
    ],
    lines: [
      'You don’t fight Madison alone. You tap the copper coil straight onto your Marantz chassis—and signal all three.',
      'Sasha throws a wall of electric cyan and violet smoke across the camera lenses. Velvette slices the master pink filament with gleaming brass shears. Lux locks her gaze onto the studio monitors and drops the entire soundstage into absolute, blessed quiet.',
      { s: 'madison', t: 'Wait—you guys are literally ganging up on me!! That’s not even fair!' },
      'With a soft, trembling click, the neon pink drains away. No violence. Just one lonely ghost of a pilot season finally allowed to sign off.',
      'Outside on the rain-soaked ridge at 5:12 a.m., four unlikely survivors breathe real October air together. No laugh track. No contracts. No spirals.',
      { s: 'sasha', t: 'Not bad, engineer.' },
      { s: 'velvette', t: 'Ugh. Fine. Best season finale Blackwood’s ever aired.' },
      { s: 'lux', t: 'Shh. Just listen to the rain.' },
    ],
  },

  end_payphone: {
    act: 'ENDING 12',
    ep: 'DEAD PAYPHONE · SECRET ENDING',
    bg: 'motel',
    mood: 'static',
    sfx: 'ending',
    ending: 'end_payphone',
    stage: [],
    lines: [
      'You lift the ice-cold receiver and press it to your ear. Static—then a steady breathing that matches your own pulse beat for beat.',
      { s: 'samira', t: 'Hello? Who is this?' },
      'A gentle, tired voice answers from twenty-eight years away—your own voice, older, softer, finally free of sixty-cycle hum:',
      { s: 'samira', t: '“You made it out, Samira. Don’t look at the Zenith. Just keep walking south down Route 9 until the rain stops sounding like applause.”' },
      'The phone clicks dead. A single warm silver quarter drops out of the coin return into your palm. When you look up, dawn is already breaking clean and silver over the pines.',
    ],
  },
};
