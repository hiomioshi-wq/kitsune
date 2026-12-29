// ACT II: SYNDICATION BLOCK (3:11 AM)
// Deep branching character routes: SASHA (Purple Haze), VELVETTE (Redline Roof), LUX (Spiral Corridor)

export const STORY_ACT2 = {
  act2_split: {
    act: 'ACT II',
    ep: 'EP 04 · SYNDICATION BLOCK',
    bg: 'corridor',
    mood: 'static',
    stage: [
      { id: 'sasha', pos: 'left', expr: 'default' },
      { id: 'velvette', pos: 'center', expr: 'default' },
      { id: 'lux', pos: 'right', expr: 'default' },
    ],
    lines: [
      'The walls of North Hall fold outward like cheap stage flats. Three distinct corridors open simultaneously—each smelling of a completely different nightmare.',
      'To the left, cyan static and violet smoke billow from the Tape Archive. Sasha waits with her gloved hand resting on the heavy door.',
      'Straight ahead, a wet iron staircase rises into neon rain. Velvette lounges against the rail, amber eyes bright, tapping a manila folder against her lip.',
      'To the right, purple velvet drapes swallow the fluorescent light. Lux doesn’t wave—she just tilts her head, daring you to walk toward the silence.',
      'Which wing of the broadcast do you enter first? (Your route shapes your Trust, Clues, and unlocked Endings.)',
    ],
    choices: [
      {
        label: 'Follow SASHA into the Dead-Band Tape Archive',
        sub: 'Sasha Route · +Purple Haze Clue',
        to: 'sasha_1',
        fx: { trust: { sasha: 2 }, signal: -6 },
      },
      {
        label: 'Climb to the Roof with VELVETTE',
        sub: 'Velvette Route · +1998 Memo Clue',
        to: 'velvette_1',
        fx: { trust: { velvette: 2 } },
      },
      {
        label: 'Enter the Velvet Corridor with LUX',
        sub: 'Lux Route · Hypnosis Warning · +Spiral Clue',
        to: 'lux_1',
        fx: { trust: { lux: 2 }, lucidity: -6, signal: 6 },
      },
      {
        label: 'Intercept SASHA & VELVETTE arguing over the 1998 reel',
        sub: 'Crossover Standoff · Huge Trust & Alliance Choice',
        to: 'standoff_sasha_velvette',
      },
      {
        label: 'Slip behind the curtain to catch LUX & MADISON fighting',
        sub: 'Crossover · Quiet vs. Applause · Hypno reveal',
        to: 'standoff_lux_madison',
      },
    ],
  },

  // ===================== SASHA ROUTE =====================
  sasha_1: {
    act: 'ACT II · SASHA',
    ep: 'EP 05A · PURPLE HAZE',
    bg: 'archive',
    mood: 'static',
    stage: [{ id: 'sasha', pos: 'center', expr: 'default', fx: 'enter' }],
    lines: [
      'The Tape Archive is flooded up to the bottom racks of shelving with icy rainwater—the first genuinely cold thing you’ve felt since you pushed through Floor 2.',
      'Sasha slams the steel door behind you and exhales. Violet smoke spills past her knuckles, wrapping the room in a crackling veil that muffles the distant sitcom brass.',
      { s: 'sasha', t: 'Four point two seconds. That’s how long my haze keeps Madison’s auto-captioning out of a room before it re-syncs.' },
      'She pulls a rusted metal reel canister off the top shelf and tosses it into your arms. The label is smeared with pink wax.',
      { s: 'sasha', t: 'Label says PILOT — 1998. Back before you were born, the station ran a live test on UHF 413. Nobody remembers who the host was. Except the tape never stopped spinning.' },
      'Her glowing cyan eyes narrow slightly toward the door.',
      { s: 'sasha', t: 'I used to be a sophomore on Floor 3. Then one Tuesday my dorm fridge turned into a prop, my roommate forgot my last name, and I woke up tasting copper smoke. I’m not letting her rewrite me into a comic-relief neighbor.' },
    ],
    choices: [
      {
        label: '“We sync my Marantz recorder to your smoke and log the real frequency.”',
        sub: '+Clue · Violet Smoke Transcript · +Sasha Trust',
        to: 'sasha_2',
        fx: { clue: 'purpleResidue', trust: { sasha: 2 }, lucidity: 6 },
      },
      {
        label: '“How do we kill Madison directly? No running.”',
        sub: '+Sasha Trust · -5 Lucidity · +Signal',
        to: 'sasha_2_aggressive',
        fx: { clue: 'purpleResidue', trust: { sasha: 1 }, lucidity: -5, signal: 8 },
      },
    ],
  },

  sasha_2: {
    act: 'ACT II · SASHA',
    ep: 'EP 05A · PURPLE HAZE',
    bg: 'archive',
    mood: 'calm',
    clue: 'purpleResidue',
    stage: [{ id: 'sasha', pos: 'center', expr: 'default' }],
    lines: [
      'You clip your shotgun mic to the edge of the reel canister. Sasha holds her gloved palm six inches beneath the magnetic tape and lets the violet mist curl straight through the oxide ribbon.',
      'Instantly, your headphones clear. No brass. No teeth clicking. Just the crisp, lonely hiss of an empty studio and a woman’s trembling voice reading a warning from 1998:',
      { s: 'system', t: '“IF THE SUN IS PAINTED, DO NOT USE STAIRS A. THE KILL SWITCH LIES UNDER STUDIO 13. TURN IT WITH COPPER.”' },
      'Sasha’s shoulders drop half an inch—the first time you’ve seen her look less like a weapon and more like a tired college kid trying to stay real.',
      { s: 'sasha', t: 'Under Studio 13. My booth. It’s been under our feet this whole night.' },
      'Suddenly, the fluorescent bulb above the stacks snaps bright pink.',
      { s: 'madison', t: 'Aww, look! Sasha’s playing detective without inviting me~', sfx: 'string', fx: 'glitch' },
    ],
    next: 'sasha_3',
  },

  sasha_2_aggressive: {
    act: 'ACT II · SASHA',
    ep: 'EP 05A · PURPLE HAZE',
    bg: 'archive',
    mood: 'dread',
    clue: 'purpleResidue',
    stage: [{ id: 'sasha', pos: 'center', expr: 'default' }],
    lines: [
      'Sasha lets out a dry, humorless laugh that rattles the tin cans.',
      { s: 'sasha', t: 'You can’t punch a carrier wave, engineer. You break the antenna—or you burn the transmitter with copper.' },
      'She kicks open a floor grate tucked beneath the racks. Cold air smells of rain and earth. Right beneath the rust gleams the shape of a thin copper key caught in dried pink frosting.',
      { s: 'sasha', t: 'Grab it before she writes it out of the room.' },
      'The second your fingers brush the metal, it burns dry-ice cold against your skin.',
    ],
    next: 'sasha_3',
  },

  sasha_3: {
    act: 'ACT II · SASHA',
    ep: 'EP 05A · PURPLE HAZE',
    bg: 'train',
    mood: 'static',
    fx: 'static-burst',
    stage: [
      { id: 'sasha', pos: 'left', expr: 'default' },
      { id: 'madison', pos: 'right', expr: 'default', fx: 'enter' },
    ],
    lines: [
      'The archive wall rips cleanly open into a rattling twilight subway tunnel—an impossible dead-band corridor lined with flickering CRT monitors.',
      'Pink filaments whip through the doorway like lash lines, wrapping around the iron shelves and pulling them silently upward into nothingness.',
      { s: 'madison', t: 'Sasha, bestie, you’re literally ruining the pacing! Viewers HATE bottle episodes!' },
      { s: 'sasha', t: 'Good! Let them change the channel!' },
      'Sasha throws both hands wide. A tidal wave of violet smoke slams into the pink strings, showering the tunnel in cyan sparks. She grabs your jacket sleeve.',
      { s: 'sasha', t: 'Samira—listen to me. When we hit the Writers’ Room, I’m holding the door open for you. Don’t eat the cupcake. Don’t forget my name. If you forget it, I turn into a statue.' },
    ],
    choices: [
      {
        label: 'Follow Sasha down the Flooded Maintenance Stair',
        sub: 'Extended Sasha Route · 90 BPM pipes & backstory',
        to: 'sasha_tower_1',
        fx: { trust: { sasha: 1 }, lucidity: 4 },
      },
      {
        label: 'Cross-route → Confront Velvette on the Roof',
        sub: 'Meet Velvette before Act III',
        to: 'velvette_1',
        fx: { trust: { sasha: 1 } },
      },
      {
        label: 'Push straight through to Madison’s Writers’ Room',
        sub: 'Advance to Act III',
        to: 'act3_start',
        fx: { trust: { sasha: 2 }, clue: 'copperKey' },
      },
    ],
  },

  // ===================== VELVETTE ROUTE =====================
  velvette_1: {
    act: 'ACT II · VELVETTE',
    ep: 'EP 05B · REDLINE ROOF',
    bg: 'roof',
    mood: 'velvette',
    stage: [{ id: 'velvette', pos: 'center', expr: 'default', fx: 'enter' }],
    lines: [
      'Freezing rain slashes sideways across the North Hall roof. The city beyond the campus ridge glows like bruised amber behind smeared cloud.',
      'Velvette sits on the concrete parapet, completely dry despite the storm. She taps a crisp red-stamped manila envelope against her knee and flashes you a razor-sharp smile.',
      { s: 'velvette', t: 'Welcome to the only square foot of Blackwood with decent lighting and zero laugh track.' },
      { s: 'samira', t: 'Why isn’t the rain touching you?' },
      { s: 'velvette', t: 'Perks of reading the fine print before signing the pilot waiver. You want the truth about North Hall, engineer? Or do you want to keep pretending Madison just popped out of a toaster?' },
      'She slides off the railing and steps smoothly into your personal space. Those amber cat-slit eyes don’t blink once.',
      { s: 'velvette', t: '1998. Dean’s office ordered K-BLK scrubbed. Not because of FCC fines. Because a test broadcast on UHF 413 stayed on after somebody unplugged the building. They shredded the reels. They kept the *audience*.' },
    ],
    choices: [
      {
        label: 'Trade her a real memory from before tonight for the 1998 Memo',
        sub: '+Clue · 1998 Cancellation Memo · +Velvette Trust · -8 Lucidity',
        to: 'velvette_2_deal',
        fx: { clue: 'cancellationMemo', trust: { velvette: 2 }, lucidity: -8 },
      },
      {
        label: 'Refuse the trade—call her bluff with your Marantz recording',
        sub: '+Clue · 1998 Memo · +6 Lucidity · +Velvette Respect',
        to: 'velvette_2_bluff',
        fx: { clue: 'cancellationMemo', trust: { velvette: 1 }, lucidity: 6 },
      },
    ],
  },

  velvette_2_deal: {
    act: 'ACT II · VELVETTE',
    ep: 'EP 05B · REDLINE ROOF',
    bg: 'roof',
    mood: 'velvette',
    clue: 'cancellationMemo',
    stage: [{ id: 'velvette', pos: 'center', expr: 'default' }],
    lines: [
      'You tell her something tiny and sharp—the smell of your grandmother’s cardamom tea on a snow day—and the second the sentence leaves your mouth, you forget the name of the street her house stood on.',
      'Velvette’s eyes gleam warm honey-gold. She tucks her tongue briefly behind her teeth and presses the damp manila envelope into your palm.',
      { s: 'velvette', t: 'Delicious. Genuine analog nostalgia. Way cleaner than Madison’s frosting garbage.' },
      'Inside the envelope sits a yellowed memo stamped DO NOT SYNDICATE, paperclipped to a bent brass tag marked CH 412 / 413 / 414.',
      { s: 'velvette', t: 'Read the last line, darling. "If the host offers you a renewal contract, you have exactly one chance to counter-offer."' },
    ],
    next: 'velvette_3',
  },

  velvette_2_bluff: {
    act: 'ACT II · VELVETTE',
    ep: 'EP 05B · REDLINE ROOF',
    bg: 'roof',
    mood: 'velvette',
    clue: 'cancellationMemo',
    stage: [{ id: 'velvette', pos: 'center', expr: 'default' }],
    lines: [
      'You lift the Marantz recorder and hit play. Faint through the rain comes the wet clicking of molars and the hiss of K-BLK’s dead carrier.',
      'For the first time, Velvette’s smirk actually shifts into genuine delight. She claps once—slow, crisp.',
      { s: 'velvette', t: 'Oh, you *are* fun. Keeping raw master tapes behind Madison’s back? Take the damn memo for free. I like backing the dark horse.' },
      'She slips the yellowed cancellation order into your coat pocket, brushing your collarbone with fingertips cold as quarters.',
      { s: 'velvette', t: 'Just remember who handed you the scissors when the pink strings come down.' },
    ],
    next: 'velvette_3',
  },

  velvette_3: {
    act: 'ACT II · VELVETTE',
    ep: 'EP 05B · REDLINE ROOF',
    bg: 'roof',
    mood: 'dread',
    stage: [
      { id: 'velvette', pos: 'left', expr: 'default' },
      { id: 'lux', pos: 'right', expr: 'default', fx: 'enter' },
    ],
    lines: [
      'The rooftop hatch bangs open. Violet light spills across the puddles. Lux steps out into the rain—unbothered, silent, watching Velvette with flat disdain.',
      { s: 'lux', t: 'Madison wants the memo back, Red.' },
      { s: 'velvette', t: 'Tell Madison she can sue me in small claims court, sweetheart.' },
      'Velvette leans in close to your ear, shielding her lips from Lux’s gaze.',
      { s: 'velvette', t: 'Two doors down from here is the Writers’ Room. Want to meet Lux first and learn how to dodge the spiral—or drop straight into the premiere?' },
    ],
    choices: [
      {
        label: 'Follow Velvette into her 16mm Cutting Floor',
        sub: 'Extended Velvette Route · Deleted cold open reel',
        to: 'velvette_cut_1',
        fx: { trust: { velvette: 1 } },
      },
      {
        label: 'Follow Lux into the Velvet Corridor (Cross-route)',
        sub: 'Experience Lux’s hypnosis sequence before Act III',
        to: 'lux_1',
        fx: { trust: { lux: 1 } },
      },
      {
        label: 'Take Velvette’s shortcut straight into Act III',
        sub: 'Advance to Madison’s Writers’ Room',
        to: 'act3_start',
        fx: { trust: { velvette: 2 }, clue: 'copperKey' },
      },
    ],
  },

  // ===================== LUX ROUTE =====================
  lux_1: {
    act: 'ACT II · LUX',
    ep: 'EP 05C · QUIET HOUR',
    bg: 'hall',
    mood: 'hypno',
    stage: [{ id: 'lux', pos: 'center', expr: 'default', fx: 'enter' }],
    lines: [
      'The moment the purple drapes fall closed behind you, every sound in Blackwood drops into a velvety vacuum. No rain. No brass. No sixty-cycle hum.',
      'Only footsteps. Yours, echoing slightly too late.',
      'Lux walks three paces ahead down a vaulted emerald-and-violet hall lined with tall mirrors. In the glass, her reflection is smiling a full second before she is.',
      { s: 'lux', t: 'Madison thinks she owns this place because she shouts the loudest. Pink lights. Cupcakes. Applause tracks. So tacky.' },
      'She stops beside an antique doorway and leans her shoulder against the frame, crossing her arms.',
      { s: 'lux', t: 'Real broadcast control is *quiet*. One glance. One breath. Nobody even remembers being told to stay.' },
    ],
    choices: [
      {
        label: 'Keep your eyes pinned to her shoulder and count your breaths',
        sub: '+Clue · Metronome Count · +5 Lucidity',
        to: 'lux_2_resist',
        fx: { clue: 'spiralAnchor', lucidity: 5, trust: { lux: 1 } },
      },
      {
        label: 'Look directly into her eyes to see what she’s hiding',
        sub: 'HIGH RISK · Hypnosis Sequence · +2 Lux Trust · -14 Lucidity',
        to: 'lux_2_hypno',
        fx: { clue: 'spiralAnchor', lucidity: -14, signal: 12, trust: { lux: 2 } },
      },
    ],
  },

  lux_2_resist: {
    act: 'ACT II · LUX',
    ep: 'EP 05C · QUIET HOUR',
    bg: 'hall',
    mood: 'hypno',
    clue: 'spiralAnchor',
    stage: [{ id: 'lux', pos: 'center', expr: 'default' }],
    lines: [
      'You stare rigidly at the silver studs on her collar and tap your thumb silently against your thigh: one, two, three—blink.',
      'It’s ninety beats a minute. Exact same tempo as the hum in the basement. Exact same rhythm as the invisible pressure behind your temples.',
      'Lux tilts her head, faintly amused.',
      { s: 'lux', t: 'Oh, clever little engineer. Someone taught you to count bars.' },
      'She snaps her fingers once—and for half a breath, the corridor tilts sideways like a dropped boom mic.',
    ],
    next: 'lux_2_hypno',
  },

  lux_2_hypno: {
    act: 'ACT II · LUX',
    ep: 'EP 05C · QUIET HOUR',
    bg: 'hall',
    mood: 'hypno',
    fx: 'hypno',
    sfx: 'sting',
    stage: [{ id: 'lux', pos: 'closeup', expr: 'hypno', fx: 'lunge' }],
    lines: [
      'Her face fills your entire vision before you can step back.',
      'Gone are the flat violet headlights. In their place spin twin lavender spirals—clean, hypnotic, impossibly deep, rotating inward like silk ribbons pulled down a bright drain.',
      'A black fingerless glove rises slowly. One manicured pink nail comes to rest softly against the center of her lips.',
      { s: 'lux', t: 'Shh.' },
      { s: 'lux', t: 'Don’t blink on beat three, Samira. Just watch the middle. Feel how light your shoulders get when you stop holding the recorder?' },
      'Your fingers begin to loosen on the Marantz strap. Everything feels warm, simple, pink-violet, wonderfully silent—',
      'Then your own thumb twitch hits the hard metal record button. *Click.* The tiny red LED reflects inside the spiral of her left eye.',
      { s: 'system', t: 'SIGNAL LOCK: 74% — RESIST OR SURRENDER?' },
    ],
    choices: [
      {
        label: 'Slam your eyes shut on beat 3 and yank backward',
        sub: 'Break the lock · +10 Lucidity · Continue to Act III',
        to: 'lux_3_break',
        fx: { lucidity: 10, signal: -8 },
      },
      {
        label: 'Stop fighting. Keep looking into the spirals.',
        sub: 'END 05 · Lux Hypnosis Ending',
        to: 'end_lux',
        fx: { flag: 'luxTrance' },
      },
    ],
  },

  lux_3_break: {
    act: 'ACT II · LUX',
    ep: 'EP 05C · QUIET HOUR',
    bg: 'hall',
    mood: 'corridor',
    stage: [{ id: 'lux', pos: 'center', expr: 'default' }],
    lines: [
      'You slam your eyes shut right on the third thump of your pulse and slam your elbow back into the velvet wall.',
      'When you open them, the spirals are gone. Lux stands ten feet away again, smoothing her studded lapel like nothing happened—though her smile looks fractionally thinner.',
      { s: 'lux', t: 'Fine. Spoilsport. Take the back door—Madison’s throwing a fit in the Writers’ Room anyway.' },
      'Something small and metallic clinks at your feet: a sub-zero copper key dusted with faint violet frost.',
      { s: 'lux', t: 'Try not to drop it when she smiles at you. She hates competition.' },
    ],
    choices: [
      {
        label: 'Enter Lux’s Hall of Mirrors (Metronome Puzzle)',
        sub: 'Extended Lux Route · Beat-3 challenge & shard clue',
        to: 'lux_mirrors_1',
        fx: { trust: { lux: 1 } },
      },
      {
        label: 'Step through the back door into Madison’s Writers’ Room',
        sub: 'Advance to Act III',
        to: 'act3_start',
      },
    ],
  },
};
