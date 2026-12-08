// Draws original short manga using the same SVG page format as Kitsu Delivers.
import { mkdirSync, writeFileSync } from "node:fs";

const ink = "#20213a";
const cream = "#fff4da";
const escape = (value) => String(value ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;");
const lettering = (x, y, size, value, color = ink) =>
  `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-family="Trebuchet MS, sans-serif" font-weight="bold">${escape(value)}</text>`;

const stories = [
  {
    slug: "kitsu-delivers-4", title: "Kitsu Delivers", subtitle: "04 / The House That Walked",
    sky: "#444674", ground: "#7776a0", coat: "#e38043",
    pages: [
      [
        ["house", "At dawn the last house on the hill", "was halfway down the hill.", "A house on wooden legs strides through dawn mist."],
        ["courier", "Kitsu: Wait! Your mail!", "House: Forward it.", "Kitsu races downhill holding an envelope."],
      ],
      [
        ["letter", "The envelope said: To the kitchen", "where I learned to whistle.", "An envelope sits open under a yellow pool of light."],
        ["house", "House: The kitchen’s still here.", "I’m taking it somewhere warmer.", "The house pauses and a light comes on in its kitchen."],
      ],
      [
        ["bridge", "Kitsu: The bridge won’t hold.", "House: I’ve been avoiding that thought.", "A wooden bridge sags over a steep ravine."],
        ["courier", "Kitsu opened the envelope.", "Inside was a tune drawn in blue ink.", "Kitsu unfolds the letter beside the bridge."],
      ],
      [
        ["notes", "She whistled it twice.", "The far bank whistled it back.", "Blue notes rise above the ravine in an arch."],
        ["bridge", "The house stepped on the echo.", "It held long enough for all four feet.", "The house crosses an arch made of glowing music."],
      ],
      [
        ["house", "By evening it had found the coast.", "The kitchen window faced west.", "The house settles on a bluff above the coast."],
        ["courier", "Kitsu stayed for soup.", "The kettle knew the second verse.", "Kitsu sits near the house with a bowl of soup."],
      ],
    ],
  },
  {
    slug: "cloud-laundromat", title: "Cloud Laundromat", subtitle: "A Kitsune one-shot",
    sky: "#315763", ground: "#548787", coat: "#bba5dc",
    pages: [
      [
        ["laundry", "At the Cloud Laundromat,", "thunder went in the small machines.", "An empty laundromat glows in green twilight."],
        ["cloud", "Mina found a cloud spinning", "with a red sock stuck inside it.", "A storm cloud churns around a little red sock."],
      ],
      [
        ["courier", "Mina: Whose sock is that?", "The cloud rumbled three times.", "Mina leans toward the cloud with one ear raised."],
        ["letter", "On the tag someone had sewn", "a street number and a tiny star.", "A red sock lies flat, showing its stitched label."],
      ],
      [
        ["house", "Number three was an empty lot.", "A garden hose lay curled in the dust.", "A vacant garden sits behind an old fence."],
        ["cloud", "Mina wrung out the sock.", "The cloud let go of a summer’s rain.", "A downpour turns the dry lot silver."],
      ],
      [
        ["garden", "Something tapped her boot.", "A pea shoot had found the sun.", "A bright green shoot curls out of a wet garden bed."],
        ["courier", "Mina stretched the sock on a stick.", "The peas climbed it by closing time.", "Mina plants a sock on a stake at the edge of the bed."],
      ],
      [
        ["garden", "A week later, the neighbors", "set two chairs beside the peas.", "Two little chairs face a row of climbing plants."],
        ["laundry", "Mina moved the lost-and-found", "to the windowsill, beside the seeds.", "Seed packets sit below the illuminated laundry windows."],
      ],
    ],
  },
  {
    slug: "last-light-arcade", title: "Last Light Arcade", subtitle: "01 / One Credit Left",
    sky: "#392851", ground: "#675086", coat: "#84cabe",
    pages: [
      [
        ["arcade", "Nori pulled the plug at midnight.", "Cabinet seven kept asking for a coin.", "The seventh cabinet still glows in a dark arcade."],
        ["courier", "Nori: We’re closed.", "The screen typed: I KNOW.", "Nori stops beside the cabinet and turns to read it."],
      ],
      [
        ["letter", "Under the glass was a photograph", "of a girl holding a paper crown.", "A yellowed photograph shows a girl in a crown."],
        ["arcade", "The screen typed: SHE LEFT", "BEFORE I COULD GIVE HER THIS.", "The cabinet displays the outline of a crown."],
      ],
      [
        ["courier", "Nori recognized the coat.", "Her mother still wore it to work.", "Nori peers at the photograph, holding it up to the light."],
        ["notes", "She sent a picture of the screen.", "Her mother called before it finished sending.", "Light spills from a phone as it rings in Nori’s hands."],
      ],
      [
        ["arcade", "Mum: Press left, left, then start.", "I used to do it with my eyes shut.", "Nori reaches for the joystick as the screen brightens."],
        ["notes", "The cabinet played a fanfare.", "A paper crown fell into the coin tray.", "A gold crown drops into the cabinet’s tray."],
      ],
      [
        ["courier", "At breakfast, Nori put the crown", "beside her mother’s tea.", "Nori puts a crown on a table beside a cup."],
        ["arcade", "The next night, cabinet eight said:", "WHILE WE’RE ASKING FAVORS…", "The eighth cabinet lights up in the dark."],
      ],
    ],
  },
  {
    slug: "last-light-arcade-2", title: "Last Light Arcade", subtitle: "02 / The Extra Life",
    sky: "#263557", ground: "#56648b", coat: "#84cabe",
    pages: [
      [
        ["arcade", "Cabinet eight wanted a rematch.", "Its opponent was the man who swept up.", "A cabinet lights up across the empty arcade."],
        ["courier", "Nori: Mr. Vale retired in April.", "The cabinet printed his last score.", "Nori picks up a pale slip from the cabinet."],
      ],
      [
        ["letter", "Beside his initials he’d written:", "Next time, leave me the blue ship.", "A score slip lies open under the light."],
        ["arcade", "Player two had been blinking", "since the night he went home.", "The cabinet waits with its screen lit."],
      ],
      [
        ["courier", "Nori found Vale at the bus stop.", "He still carried the arcade keys.", "Nori catches the last bus out of town."],
        ["notes", "Vale: I thought you’d wiped it.", "Nori put a quarter in his palm.", "A quarter catches the light between them."],
      ],
      [
        ["arcade", "Vale picked the blue ship.", "Cabinet eight took the little red one.", "The game starts under the cabinet glass."],
        ["courier", "At the last asteroid, Vale laughed.", "Nobody had ever seen him miss before.", "Vale leans away from the controls."],
      ],
      [
        ["notes", "An extra life blinked between them.", "Vale slid the joystick toward Nori.", "Blue light washes across the controls."],
        ["arcade", "She left both names on the board.", "On Fridays, Vale still comes to play.", "The cabinet lights up at the end of the week."],
      ],
    ],
  },
  {
    slug: "the-tide-garden", title: "The Tide Garden", subtitle: "A Kitsune one-shot",
    sky: "#3d405c", ground: "#697c92", coat: "#d99c68",
    pages: [
      [
        ["garden", "On the lowest tide of the year,", "Jun planted a row of salt peas.", "Green shoots curl between tide pools."],
        ["courier", "His sister left him a note:", "Save me something that grows back.", "Jun holds a folded note above the wet sand."],
      ],
      [
        ["cloud", "Rain took the path home.", "The tide took everything else.", "Rain falls in long lines over the garden."],
        ["garden", "By morning, one vine remained.", "It had tied itself to the pier.", "A vine bends around an old pier post."],
      ],
      [
        ["bridge", "Jun followed it under the boards.", "There was another garden down there.", "An arch opens underneath the dark pier."],
        ["garden", "Someone had planted in old teacups.", "Each cup had a name scratched in.", "Leaves open over a row of small cups."],
      ],
      [
        ["letter", "In a cup marked JUN sat a seed.", "The note beneath it read: Try this one.", "A pale seed rests on a handwritten note."],
        ["courier", "His sister was due back on Sunday.", "Jun carried the seed above the tide line.", "Jun walks uphill with the seed in his hand."],
      ],
      [
        ["garden", "On Sunday, they planted it together.", "By dusk it had climbed the fence.", "The new vine curls high along a garden fence."],
        ["house", "It grew one pea pod on each side.", "The neighbors picked theirs first.", "The house overlooks the garden at dusk."],
      ],
    ],
  },
  {
    slug: "blackwood-sasha-velvette", title: "Blackwood", subtitle: "Sasha & Velvette / The Missing Hour",
    sky: "#30283d", ground: "#66556d", coat: "#d2a7e3",
    pages: [
      [["arcade", "The Blackwood clock struck thirteen.", "Every hallway lost an hour.", "A tall gothic clock glows over a quiet campus."], ["courier", "Sasha: Nobody leaves this room.", "Velvette: I was about to say that.", "Sasha and Velvette face each other in a candlelit room."]],
      [["letter", "The clock’s guest book was open.", "One name had been crossed out.", "An old ledger rests open under a pool of light."], ["notes", "Velvette knew the handwriting.", "She had written it last Tuesday.", "Velvette studies a page, her expression turning serious."]],
      [["house", "They found the lost hour", "folded inside the east stairwell.", "A narrow staircase bends into a glowing doorway."], ["courier", "Sasha held the door.", "Velvette stepped through first.", "Sasha holds a heavy door as Velvette enters the light."]],
      [["bridge", "The hour was full of voices.", "None of them belonged to ghosts.", "A long shadowed corridor is filled with tiny lights."], ["notes", "It was every promise they’d postponed.", "They chose one and carried it out.", "Two figures walk together as the corridor brightens."]],
      [["arcade", "At fourteen past midnight,", "the clock finally went quiet.", "The clock rests above the campus courtyard."], ["courier", "Velvette: Next Tuesday, then?", "Sasha: Put it in writing.", "Sasha and Velvette leave together beneath the clock."]]
    ]
  },
  {
    slug: "blackwood-sasha-velvette-2", title: "Blackwood", subtitle: "Sasha & Velvette / The Quiet Floor",
    sky: "#29293f", ground: "#68647c", coat: "#d7a8e6",
    pages: [
      [["house", "The west wing had a floor", "that appeared only during exams.", "A shadowy school corridor ends at a door."], ["courier", "Sasha: We have ten minutes.", "Velvette: To find the exit?", "Sasha and Velvette stand before the door."]],
      [["letter", "The sign read QUIET FLOOR.", "Someone had added: PLEASE KNOCK.", "A sign hangs crookedly on a classroom door."], ["arcade", "Inside, every desk was occupied.", "Every student was holding their breath.", "Rows of empty desks sit in a silent classroom."]],
      [["notes", "Velvette: They’re waiting for a cue.", "Sasha: Then give them one.", "Velvette looks toward Sasha in the doorway."], ["courier", "Sasha tapped the desk twice.", "A hundred pencils tapped back.", "Two hands tap a wooden desk as the room stirs."]],
      [["bridge", "The floor began to shake.", "The silence had been holding it up.", "A hallway tilts as doors swing open."], ["courier", "They passed notes down each row.", "One by one, the students stood.", "Sasha and Velvette guide students toward the exit."]],
      [["house", "The west wing vanished at dawn.", "The attendance sheet stayed behind.", "Sunrise falls across the empty corridor."], ["notes", "Velvette: We should skip the exam.", "Sasha: I already found the answer.", "They share a quiet laugh outside the school."]]
    ]
  },
  {
    slug: "the-fox-and-the-comet", title: "The Fox and the Comet", subtitle: "A Kitsune one-shot",
    sky: "#23294c", ground: "#4d6380", coat: "#df8052",
    pages: [
      [["courier", "Every year, Aki watched the comet", "from the roof of the post office.", "A fox sits on a rooftop beneath a bright comet."], ["notes", "This year it dropped something.", "A small blue spark in the snow.", "A glowing speck lands in the snow."]],
      [["letter", "The spark unfolded into a map.", "It showed a place beyond the hill.", "A folded map glows in Aki’s paws."], ["bridge", "Aki crossed the frozen river", "where the map’s ink ran silver.", "A fox crosses a frozen river beneath the stars."]],
      [["house", "Beyond the hill sat a cottage.", "Its chimney had been dark for years.", "A small snow covered cottage stands alone."], ["courier", "Aki knocked once.", "The blue spark slipped inside.", "A fox knocks at the cottage door as it glows."]],
      [["notes", "Warm light filled every window.", "Someone inside began to sing.", "The cottage windows shine against the night."], ["letter", "On the doorstep waited a letter.", "For whoever found the way here.", "A sealed letter rests in the new snow."]],
      [["courier", "At dawn, Aki carried it downhill.", "The comet was already gone.", "A fox walks home at sunrise with a letter."], ["house", "But every winter after that,", "one cottage light stayed on.", "A warm cottage glows beneath a clear sky."]]
    ]
  },
  {
    slug: "blackwood-sasha-velvette-3", title: "Blackwood", subtitle: "Sasha & Velvette / The Last Encore",
    sky: "#30233d", ground: "#62516e", coat: "#d4a4e8",
    pages: [
      [["house", "The auditorium lights came on.", "Three days after the final curtain.", "The place waits beneath the moonlight."], ["courier", "Velvette: That wasn’t on the schedule.", "Sasha: It is now.", "The friends look toward the next part of their journey."]],
      [["courier", "Velvette: That wasn’t on the schedule.", "Sasha: It is now.", "Two unlikely companions meet beneath the night sky."], ["courier", "Velvette: That wasn’t on the schedule.", "Sasha: It is now.", "The friends look toward the next part of their journey."]],
      [["letter", "A note waited beneath the stage.", "ONE MORE SONG. NO AUDIENCE.", "A curious discovery changes the course of the evening."], ["courier", "Velvette: That wasn’t on the schedule.", "Sasha: It is now.", "The friends look toward the next part of their journey."]],
      [["bridge", "They followed the music backstage.", "The empty wings hummed along.", "The friends find a way through the dark."], ["courier", "Velvette: That wasn’t on the schedule.", "Sasha: It is now.", "The friends look toward the next part of their journey."]],
      [["notes", "They sang the last verse together.", "The house lights came up by themselves.", "Morning arrives with one small promise kept."], ["courier", "Velvette: That wasn’t on the schedule.", "Sasha: It is now.", "The friends look toward the next part of their journey."]],
    ],
  },
  {
    slug: "moon-repair-club", title: "Moon Repair Club", subtitle: "01 / A Stitch in the Sky",
    sky: "#253751", ground: "#586b8b", coat: "#a3d9ce",
    pages: [
      [["house", "The moon had a loose silver thread.", "Lio spotted it from the roof.", "The place waits beneath the moonlight."], ["courier", "Lio: I know someone who sews.", "The moon blinked once.", "The friends look toward the next part of their journey."]],
      [["courier", "Lio: I know someone who sews.", "The moon blinked once.", "Two unlikely companions meet beneath the night sky."], ["courier", "Lio: I know someone who sews.", "The moon blinked once.", "The friends look toward the next part of their journey."]],
      [["letter", "A spool rolled out of a crater.", "Its label read: RETURN TO EARTH.", "A curious discovery changes the course of the evening."], ["courier", "Lio: I know someone who sews.", "The moon blinked once.", "The friends look toward the next part of their journey."]],
      [["bridge", "They climbed a ladder of moonbeams.", "The thread stopped unraveling.", "The friends find a way through the dark."], ["courier", "Lio: I know someone who sews.", "The moon blinked once.", "The friends look toward the next part of their journey."]],
      [["notes", "By dawn, the moon was whole.", "A silver stitch remained for luck.", "Morning arrives with one small promise kept."], ["courier", "Lio: I know someone who sews.", "The moon blinked once.", "The friends look toward the next part of their journey."]],
    ],
  },
  {
    slug: "mosslight-station", title: "Mosslight Station", subtitle: "A Kitsune one-shot",
    sky: "#315047", ground: "#71856d", coat: "#d48f61",
    pages: [
      [["house", "The last train stopped at Mosslight.", "No station appeared on the map.", "The place waits beneath the moonlight."], ["courier", "A conductor offered a lantern.", "It smelled faintly of rain.", "The friends look toward the next part of their journey."]],
      [["courier", "A conductor offered a lantern.", "It smelled faintly of rain.", "Two unlikely companions meet beneath the night sky."], ["courier", "A conductor offered a lantern.", "It smelled faintly of rain.", "The friends look toward the next part of their journey."]],
      [["letter", "The platform was covered in moss.", "Tiny windows glowed below.", "A curious discovery changes the course of the evening."], ["courier", "A conductor offered a lantern.", "It smelled faintly of rain.", "The friends look toward the next part of their journey."]],
      [["bridge", "A village lived beneath the tracks.", "They needed one lost seed.", "The friends find a way through the dark."], ["courier", "A conductor offered a lantern.", "It smelled faintly of rain.", "The friends look toward the next part of their journey."]],
      [["notes", "The train left at sunrise.", "A green light waved it goodbye.", "Morning arrives with one small promise kept."], ["courier", "A conductor offered a lantern.", "It smelled faintly of rain.", "The friends look toward the next part of their journey."]],
    ],
  },
  {
    slug: "paper-dragon-post", title: "Paper Dragon Post", subtitle: "01 / The Unfolding",
    sky: "#594451", ground: "#867180", coat: "#dd9e58",
    pages: [
      [["house", "A paper dragon applied for work.", "It could only fly when read aloud.", "The place waits beneath the moonlight."], ["courier", "Mei hired it as a courier.", "The first parcel was addressed to rain.", "The friends look toward the next part of their journey."]],
      [["courier", "Mei hired it as a courier.", "The first parcel was addressed to rain.", "Two unlikely companions meet beneath the night sky."], ["courier", "Mei hired it as a courier.", "The first parcel was addressed to rain.", "The friends look toward the next part of their journey."]],
      [["letter", "The rain had forgotten to fall.", "The dragon carried the note skyward.", "A curious discovery changes the course of the evening."], ["courier", "Mei hired it as a courier.", "The first parcel was addressed to rain.", "The friends look toward the next part of their journey."]],
      [["bridge", "Clouds unfolded across the valley.", "The first drops tapped the roof.", "The friends find a way through the dark."], ["courier", "Mei hired it as a courier.", "The first parcel was addressed to rain.", "The friends look toward the next part of their journey."]],
      [["notes", "The dragon kept the empty envelope.", "It was big enough to sleep in.", "Morning arrives with one small promise kept."], ["courier", "Mei hired it as a courier.", "The first parcel was addressed to rain.", "The friends look toward the next part of their journey."]],
    ],
  },
  {
    slug: "saltwind-kitchen", title: "Saltwind Kitchen", subtitle: "A Kitsune one-shot",
    sky: "#304c5a", ground: "#6c8790", coat: "#d68a63",
    pages: [
      [["house", "The inn served soup to passing ships.", "Tonight, no ships came home.", "The place waits beneath the moonlight."], ["courier", "Rin set one bowl by the window.", "The tide turned toward it.", "The friends look toward the next part of their journey."]],
      [["courier", "Rin set one bowl by the window.", "The tide turned toward it.", "Two unlikely companions meet beneath the night sky."], ["courier", "Rin set one bowl by the window.", "The tide turned toward it.", "The friends look toward the next part of their journey."]],
      [["letter", "A bottle knocked against the door.", "Inside was a recipe and a map.", "A curious discovery changes the course of the evening."], ["courier", "Rin set one bowl by the window.", "The tide turned toward it.", "The friends look toward the next part of their journey."]],
      [["bridge", "Rin cooked for the empty harbor.", "One by one, lanterns returned.", "The friends find a way through the dark."], ["courier", "Rin set one bowl by the window.", "The tide turned toward it.", "The friends look toward the next part of their journey."]],
      [["notes", "At dawn the kitchen was full.", "Nobody asked who had been missing.", "Morning arrives with one small promise kept."], ["courier", "Rin set one bowl by the window.", "The tide turned toward it.", "The friends look toward the next part of their journey."]],
    ],
  },
  {
    slug: "blackwood-sasha-velvette-4", title: "Blackwood", subtitle: "Sasha & Velvette / The Borrowed Shadow",
    sky: "#33243d", ground: "#72526c", coat: "#d7a0e2",
    pages: [
      [["house", "At Blackwood’s winter ball,", "every guest cast two shadows.", "A scene from Blackwood: At Blackwood’s winter ball, every guest cast two shadows."], ["courier", "At Blackwood’s winter ball,", "every guest cast two shadows.", "A scene from Blackwood: At Blackwood’s winter ball, every guest cast two shadows."]],
      [["courier", "Sasha: Yours is moving.", "Velvette: It has better timing.", "A scene from Blackwood: Sasha: Yours is moving. Velvette: It has better timing."], ["courier", "Sasha: Yours is moving.", "Velvette: It has better timing.", "A scene from Blackwood: Sasha: Yours is moving. Velvette: It has better timing."]],
      [["letter", "The second shadow left a note.", "MEET ME IN THE MIRROR HALL.", "A scene from Blackwood: The second shadow left a note. MEET ME IN THE MIRROR HALL."], ["courier", "The second shadow left a note.", "MEET ME IN THE MIRROR HALL.", "A scene from Blackwood: The second shadow left a note. MEET ME IN THE MIRROR HALL."]],
      [["bridge", "They danced through the reflections.", "The shadows changed partners.", "A scene from Blackwood: They danced through the reflections. The shadows changed partners."], ["courier", "They danced through the reflections.", "The shadows changed partners.", "A scene from Blackwood: They danced through the reflections. The shadows changed partners."]],
      [["notes", "At midnight they bowed together.", "The ballroom kept one extra waltz.", "A scene from Blackwood: At midnight they bowed together. The ballroom kept one extra waltz."], ["courier", "At midnight they bowed together.", "The ballroom kept one extra waltz.", "A scene from Blackwood: At midnight they bowed together. The ballroom kept one extra waltz."]],
    ],
  },
  {
    slug: "moon-repair-club-2", title: "Moon Repair Club", subtitle: "02 / The Crater Choir",
    sky: "#253751", ground: "#586b8b", coat: "#a3d9ce",
    pages: [
      [["notes", "The patched moon began to hum.", "Nobody on Earth could sleep.", "A scene from Moon Repair Club: The patched moon began to hum. Nobody on Earth could sleep."], ["courier", "The patched moon began to hum.", "Nobody on Earth could sleep.", "A scene from Moon Repair Club: The patched moon began to hum. Nobody on Earth could sleep."]],
      [["courier", "Lio climbed the rooftop ladder.", "The melody followed the thread.", "A scene from Moon Repair Club: Lio climbed the rooftop ladder. The melody followed the thread."], ["courier", "Lio climbed the rooftop ladder.", "The melody followed the thread.", "A scene from Moon Repair Club: Lio climbed the rooftop ladder. The melody followed the thread."]],
      [["cloud", "A choir of tiny craters sang", "one note too low.", "A scene from Moon Repair Club: A choir of tiny craters sang one note too low."], ["courier", "A choir of tiny craters sang", "one note too low.", "A scene from Moon Repair Club: A choir of tiny craters sang one note too low."]],
      [["bridge", "They tuned the moon with starlight.", "The night softened around them.", "A scene from Moon Repair Club: They tuned the moon with starlight. The night softened around them."], ["courier", "They tuned the moon with starlight.", "The night softened around them.", "A scene from Moon Repair Club: They tuned the moon with starlight. The night softened around them."]],
      [["house", "The city slept beneath a glow.", "The moon hummed lullabies all week.", "A scene from Moon Repair Club: The city slept beneath a glow. The moon hummed lullabies all week."], ["courier", "The city slept beneath a glow.", "The moon hummed lullabies all week.", "A scene from Moon Repair Club: The city slept beneath a glow. The moon hummed lullabies all week."]],
    ],
  },
  {
    slug: "mosslight-station-2", title: "Mosslight Station", subtitle: "02 / The Lantern Keeper",
    sky: "#315047", ground: "#71856d", coat: "#d48f61",
    pages: [
      [["house", "The village lantern had gone out.", "The train was due before dawn.", "A scene from Mosslight Station: The village lantern had gone out. The train was due before dawn."], ["courier", "The village lantern had gone out.", "The train was due before dawn.", "A scene from Mosslight Station: The village lantern had gone out. The train was due before dawn."]],
      [["courier", "Tavi borrowed a firefly jar.", "It blinked in careful Morse.", "A scene from Mosslight Station: Tavi borrowed a firefly jar. It blinked in careful Morse."], ["courier", "Tavi borrowed a firefly jar.", "It blinked in careful Morse.", "A scene from Mosslight Station: Tavi borrowed a firefly jar. It blinked in careful Morse."]],
      [["letter", "The old map showed a root tunnel.", "Someone had drawn a tiny door.", "A scene from Mosslight Station: The old map showed a root tunnel. Someone had drawn a tiny door."], ["courier", "The old map showed a root tunnel.", "Someone had drawn a tiny door.", "A scene from Mosslight Station: The old map showed a root tunnel. Someone had drawn a tiny door."]],
      [["bridge", "They followed the roots underground.", "A warm wind carried a spark.", "A scene from Mosslight Station: They followed the roots underground. A warm wind carried a spark."], ["courier", "They followed the roots underground.", "A warm wind carried a spark.", "A scene from Mosslight Station: They followed the roots underground. A warm wind carried a spark."]],
      [["notes", "The lantern shone through the moss.", "The morning train stopped to look.", "A scene from Mosslight Station: The lantern shone through the moss. The morning train stopped to look."], ["courier", "The lantern shone through the moss.", "The morning train stopped to look.", "A scene from Mosslight Station: The lantern shone through the moss. The morning train stopped to look."]],
    ],
  },
  {
    slug: "paper-dragon-post-2", title: "Paper Dragon Post", subtitle: "02 / Address Unknown",
    sky: "#594451", ground: "#867180", coat: "#dd9e58",
    pages: [
      [["letter", "The parcel had no address.", "The paper dragon heard it rustle.", "A scene from Paper Dragon Post: The parcel had no address. The paper dragon heard it rustle."], ["courier", "The parcel had no address.", "The paper dragon heard it rustle.", "A scene from Paper Dragon Post: The parcel had no address. The paper dragon heard it rustle."]],
      [["courier", "Mei: Can you read the stamp?", "Dragon: It says somewhere.", "A scene from Paper Dragon Post: Mei: Can you read the stamp? Dragon: It says somewhere."], ["courier", "Mei: Can you read the stamp?", "Dragon: It says somewhere.", "A scene from Paper Dragon Post: Mei: Can you read the stamp? Dragon: It says somewhere."]],
      [["bridge", "They flew above the cloud line.", "The parcel pointed toward a star.", "A scene from Paper Dragon Post: They flew above the cloud line. The parcel pointed toward a star."], ["courier", "They flew above the cloud line.", "The parcel pointed toward a star.", "A scene from Paper Dragon Post: They flew above the cloud line. The parcel pointed toward a star."]],
      [["notes", "A lonely star opened its shutters.", "Inside, the parcel began to sing.", "A scene from Paper Dragon Post: A lonely star opened its shutters. Inside, the parcel began to sing."], ["courier", "A lonely star opened its shutters.", "Inside, the parcel began to sing.", "A scene from Paper Dragon Post: A lonely star opened its shutters. Inside, the parcel began to sing."]],
      [["house", "The return address was the sky.", "The dragon kept the stamp.", "A scene from Paper Dragon Post: The return address was the sky. The dragon kept the stamp."], ["courier", "The return address was the sky.", "The dragon kept the stamp.", "A scene from Paper Dragon Post: The return address was the sky. The dragon kept the stamp."]],
    ],
  },
  {
    slug: "saltwind-kitchen-2", title: "Saltwind Kitchen", subtitle: "02 / The Table for Two",
    sky: "#304c5a", ground: "#6c8790", coat: "#d68a63",
    pages: [
      [["house", "A second chair appeared overnight.", "Nobody remembered bringing it in.", "A scene from Saltwind Kitchen: A second chair appeared overnight. Nobody remembered bringing it in."], ["courier", "A second chair appeared overnight.", "Nobody remembered bringing it in.", "A scene from Saltwind Kitchen: A second chair appeared overnight. Nobody remembered bringing it in."]],
      [["letter", "A menu slipped beneath the door.", "One meal. No name. No price.", "A scene from Saltwind Kitchen: A menu slipped beneath the door. One meal. No name. No price."], ["courier", "A menu slipped beneath the door.", "One meal. No name. No price.", "A scene from Saltwind Kitchen: A menu slipped beneath the door. One meal. No name. No price."]],
      [["courier", "Rin cooked the harbor stew.", "The empty chair pulled itself out.", "A scene from Saltwind Kitchen: Rin cooked the harbor stew. The empty chair pulled itself out."], ["courier", "Rin cooked the harbor stew.", "The empty chair pulled itself out.", "A scene from Saltwind Kitchen: Rin cooked the harbor stew. The empty chair pulled itself out."]],
      [["cloud", "Rain tapped the window twice.", "A wet coat hung by the fire.", "A scene from Saltwind Kitchen: Rain tapped the window twice. A wet coat hung by the fire."], ["courier", "Rain tapped the window twice.", "A wet coat hung by the fire.", "A scene from Saltwind Kitchen: Rain tapped the window twice. A wet coat hung by the fire."]],
      [["notes", "At breakfast, two bowls were clean.", "The chair stayed by the window.", "A scene from Saltwind Kitchen: At breakfast, two bowls were clean. The chair stayed by the window."], ["courier", "At breakfast, two bowls were clean.", "The chair stayed by the window.", "A scene from Saltwind Kitchen: At breakfast, two bowls were clean. The chair stayed by the window."]],
    ],
  },
  {
    slug: "glass-garden", title: "The Glass Garden", subtitle: "A Kitsune one-shot",
    sky: "#3d354c", ground: "#716579", coat: "#a7d18b",
    pages: [
      [["garden", "A greenhouse grew glass flowers.", "They chimed whenever it rained.", "A scene from The Glass Garden: A greenhouse grew glass flowers. They chimed whenever it rained."], ["courier", "A greenhouse grew glass flowers.", "They chimed whenever it rained.", "A scene from The Glass Garden: A greenhouse grew glass flowers. They chimed whenever it rained."]],
      [["courier", "Nell watered them with a song.", "One clear petal turned blue.", "A scene from The Glass Garden: Nell watered them with a song. One clear petal turned blue."], ["courier", "Nell watered them with a song.", "One clear petal turned blue.", "A scene from The Glass Garden: Nell watered them with a song. One clear petal turned blue."]],
      [["letter", "A name appeared inside it.", "The gardener’s, written backwards.", "A scene from The Glass Garden: A name appeared inside it. The gardener’s, written backwards."], ["courier", "A name appeared inside it.", "The gardener’s, written backwards.", "A scene from The Glass Garden: A name appeared inside it. The gardener’s, written backwards."]],
      [["bridge", "They held it to the sunset.", "The greenhouse showed another spring.", "A scene from The Glass Garden: They held it to the sunset. The greenhouse showed another spring."], ["courier", "They held it to the sunset.", "The greenhouse showed another spring.", "A scene from The Glass Garden: They held it to the sunset. The greenhouse showed another spring."]],
      [["notes", "Nell planted the petal outside.", "A real green shoot came up.", "A scene from The Glass Garden: Nell planted the petal outside. A real green shoot came up."], ["courier", "Nell planted the petal outside.", "A real green shoot came up.", "A scene from The Glass Garden: Nell planted the petal outside. A real green shoot came up."]],
    ],
  },
  {
    slug: "river-of-small-lights", title: "River of Small Lights", subtitle: "A Kitsune one-shot",
    sky: "#26374c", ground: "#557182", coat: "#e29b65",
    pages: [
      [["bridge", "Every lantern drifted upstream.", "The river had forgotten the sea.", "A scene from River of Small Lights: Every lantern drifted upstream. The river had forgotten the sea."], ["courier", "Every lantern drifted upstream.", "The river had forgotten the sea.", "A scene from River of Small Lights: Every lantern drifted upstream. The river had forgotten the sea."]],
      [["courier", "Bo rowed out with a paper map.", "It had been drawn by a child.", "A scene from River of Small Lights: Bo rowed out with a paper map. It had been drawn by a child."], ["courier", "Bo rowed out with a paper map.", "It had been drawn by a child.", "A scene from River of Small Lights: Bo rowed out with a paper map. It had been drawn by a child."]],
      [["letter", "The map showed a tiny blue door", "under the oldest bridge.", "A scene from River of Small Lights: The map showed a tiny blue door under the oldest bridge."], ["courier", "The map showed a tiny blue door", "under the oldest bridge.", "A scene from River of Small Lights: The map showed a tiny blue door under the oldest bridge."]],
      [["house", "Behind it, the river kept", "all the wishes nobody sent.", "A scene from River of Small Lights: Behind it, the river kept all the wishes nobody sent."], ["courier", "Behind it, the river kept", "all the wishes nobody sent.", "A scene from River of Small Lights: Behind it, the river kept all the wishes nobody sent."]],
      [["notes", "Bo opened the gate at sunrise.", "The lights found their way home.", "A scene from River of Small Lights: Bo opened the gate at sunrise. The lights found their way home."], ["courier", "Bo opened the gate at sunrise.", "The lights found their way home.", "A scene from River of Small Lights: Bo opened the gate at sunrise. The lights found their way home."]],
    ],
  },
  {
    slug: "midnight-bakery", title: "Midnight Bakery", subtitle: "01 / The Missing Recipe",
    sky: "#50394a", ground: "#806173", coat: "#e3ae71",
    pages: [
      [["house", "At twelve, the bakery’s oven", "started baking empty trays.", "A scene from Midnight Bakery: At twelve, the bakery’s oven started baking empty trays."], ["courier", "At twelve, the bakery’s oven", "started baking empty trays.", "A scene from Midnight Bakery: At twelve, the bakery’s oven started baking empty trays."]],
      [["courier", "Ivo found flour on the ceiling.", "The recipe book was missing.", "A scene from Midnight Bakery: Ivo found flour on the ceiling. The recipe book was missing."], ["courier", "Ivo found flour on the ceiling.", "The recipe book was missing.", "A scene from Midnight Bakery: Ivo found flour on the ceiling. The recipe book was missing."]],
      [["letter", "A crumb trail led downstairs.", "The cellar door was warm.", "A scene from Midnight Bakery: A crumb trail led downstairs. The cellar door was warm."], ["courier", "A crumb trail led downstairs.", "The cellar door was warm.", "A scene from Midnight Bakery: A crumb trail led downstairs. The cellar door was warm."]],
      [["bridge", "A small ghost guarded the page.", "It had forgotten the last line.", "A scene from Midnight Bakery: A small ghost guarded the page. It had forgotten the last line."], ["courier", "A small ghost guarded the page.", "It had forgotten the last line.", "A scene from Midnight Bakery: A small ghost guarded the page. It had forgotten the last line."]],
      [["notes", "They guessed cinnamon together.", "The oven baked a second loaf.", "A scene from Midnight Bakery: They guessed cinnamon together. The oven baked a second loaf."], ["courier", "They guessed cinnamon together.", "The oven baked a second loaf.", "A scene from Midnight Bakery: They guessed cinnamon together. The oven baked a second loaf."]],
    ],
  },
  {
    slug: "blackwood-sasha-velvette-5", title: "Blackwood", subtitle: "Sasha & Velvette / The Unsent Invitation",
    sky: "#33243d", ground: "#72526c", coat: "#d7a0e2",
    pages: [
      [["letter", "A sealed invitation arrived", "addressed to the Blackwood itself.", "A sealed invitation arrived addressed to the Blackwood itself."], ["courier", "A sealed invitation arrived", "addressed to the Blackwood itself.", "The friends continue their adventure beneath the night sky."]],
      [["courier", "Sasha: It’s been waiting years.", "Velvette: Then we’re fashionably late.", "Sasha: It’s been waiting years. Velvette: Then we’re fashionably late."], ["courier", "Sasha: It’s been waiting years.", "Velvette: Then we’re fashionably late.", "The friends continue their adventure beneath the night sky."]],
      [["house", "The ballroom doors opened inward.", "No footprints crossed the dust.", "The ballroom doors opened inward. No footprints crossed the dust."], ["courier", "The ballroom doors opened inward.", "No footprints crossed the dust.", "The friends continue their adventure beneath the night sky."]],
      [["notes", "They read the invitation aloud.", "The chandeliers lit one by one.", "They read the invitation aloud. The chandeliers lit one by one."], ["courier", "They read the invitation aloud.", "The chandeliers lit one by one.", "The friends continue their adventure beneath the night sky."]],
      [["bridge", "At dawn, the doors shut softly.", "Two names appeared on the guest list.", "At dawn, the doors shut softly. Two names appeared on the guest list."], ["courier", "At dawn, the doors shut softly.", "Two names appeared on the guest list.", "The friends continue their adventure beneath the night sky."]],
    ],
  },
  {
    slug: "moon-repair-club-3", title: "Moon Repair Club", subtitle: "03 / The Shadow Seam",
    sky: "#253751", ground: "#586b8b", coat: "#a3d9ce",
    pages: [
      [["cloud", "The moon’s shadow had a tear.", "It stretched across three towns.", "The moon’s shadow had a tear. It stretched across three towns."], ["courier", "The moon’s shadow had a tear.", "It stretched across three towns.", "The friends continue their adventure beneath the night sky."]],
      [["courier", "Lio brought the silver thread.", "The needle pointed underground.", "Lio brought the silver thread. The needle pointed underground."], ["courier", "Lio brought the silver thread.", "The needle pointed underground.", "The friends continue their adventure beneath the night sky."]],
      [["bridge", "A tunnel opened beneath the observatory.", "The shadow curled around the stairs.", "A tunnel opened beneath the observatory. The shadow curled around the stairs."], ["courier", "A tunnel opened beneath the observatory.", "The shadow curled around the stairs.", "The friends continue their adventure beneath the night sky."]],
      [["letter", "At the seam, they found a note:", "MEND GENTLY. THIS IS SOMEONE’S HOME.", "At the seam, they found a note: MEND GENTLY. THIS IS SOMEONE’S HOME."], ["courier", "At the seam, they found a note:", "MEND GENTLY. THIS IS SOMEONE’S HOME.", "The friends continue their adventure beneath the night sky."]],
      [["notes", "They stitched in a strip of dawn.", "The shadow fit the moon again.", "They stitched in a strip of dawn. The shadow fit the moon again."], ["courier", "They stitched in a strip of dawn.", "The shadow fit the moon again.", "The friends continue their adventure beneath the night sky."]],
    ],
  },
  {
    slug: "mosslight-station-3", title: "Mosslight Station", subtitle: "03 / The Train That Waited",
    sky: "#315047", ground: "#71856d", coat: "#d48f61",
    pages: [
      [["arcade", "The midnight train did not leave.", "Its headlamp blinked in a pattern.", "The midnight train did not leave. Its headlamp blinked in a pattern."], ["courier", "The midnight train did not leave.", "Its headlamp blinked in a pattern.", "The friends continue their adventure beneath the night sky."]],
      [["courier", "Tavi translated: ONE MORE PASSENGER.", "A small suitcase sat on the platform.", "Tavi translated: ONE MORE PASSENGER. A small suitcase sat on the platform."], ["courier", "Tavi translated: ONE MORE PASSENGER.", "A small suitcase sat on the platform.", "The friends continue their adventure beneath the night sky."]],
      [["letter", "Inside was a ticket home.", "The destination had been erased.", "Inside was a ticket home. The destination had been erased."], ["courier", "Inside was a ticket home.", "The destination had been erased.", "The friends continue their adventure beneath the night sky."]],
      [["house", "The lantern keeper stepped aboard.", "Every village window waved.", "The lantern keeper stepped aboard. Every village window waved."], ["courier", "The lantern keeper stepped aboard.", "Every village window waved.", "The friends continue their adventure beneath the night sky."]],
      [["notes", "The train moved at sunrise.", "This time, it carried everyone.", "The train moved at sunrise. This time, it carried everyone."], ["courier", "The train moved at sunrise.", "This time, it carried everyone.", "The friends continue their adventure beneath the night sky."]],
    ],
  },
  {
    slug: "paper-dragon-post-3", title: "Paper Dragon Post", subtitle: "03 / The Rain Letter",
    sky: "#594451", ground: "#867180", coat: "#dd9e58",
    pages: [
      [["cloud", "A letter arrived soaked and blank.", "The paper dragon refused to dry it.", "A letter arrived soaked and blank. The paper dragon refused to dry it."], ["courier", "A letter arrived soaked and blank.", "The paper dragon refused to dry it.", "The friends continue their adventure beneath the night sky."]],
      [["courier", "Mei held it to the window.", "Rain wrote across the page.", "Mei held it to the window. Rain wrote across the page."], ["courier", "Mei held it to the window.", "Rain wrote across the page.", "The friends continue their adventure beneath the night sky."]],
      [["letter", "The message was a weather report", "from a cloud afraid to break.", "The message was a weather report from a cloud afraid to break."], ["courier", "The message was a weather report", "from a cloud afraid to break.", "The friends continue their adventure beneath the night sky."]],
      [["bridge", "They flew through the storm together.", "The cloud learned to let go.", "They flew through the storm together. The cloud learned to let go."], ["courier", "They flew through the storm together.", "The cloud learned to let go.", "The friends continue their adventure beneath the night sky."]],
      [["notes", "The letter dried in the sun.", "A rainbow signed the envelope.", "The letter dried in the sun. A rainbow signed the envelope."], ["courier", "The letter dried in the sun.", "A rainbow signed the envelope.", "The friends continue their adventure beneath the night sky."]],
    ],
  },
  {
    slug: "saltwind-kitchen-3", title: "Saltwind Kitchen", subtitle: "03 / The Lighthouse Lunch",
    sky: "#304c5a", ground: "#6c8790", coat: "#d68a63",
    pages: [
      [["house", "The lighthouse keeper missed lunch.", "The fog had covered the path.", "The lighthouse keeper missed lunch. The fog had covered the path."], ["courier", "The lighthouse keeper missed lunch.", "The fog had covered the path.", "The friends continue their adventure beneath the night sky."]],
      [["courier", "Rin packed soup in a thermos.", "The harbor bell answered.", "Rin packed soup in a thermos. The harbor bell answered."], ["courier", "Rin packed soup in a thermos.", "The harbor bell answered.", "The friends continue their adventure beneath the night sky."]],
      [["bridge", "She followed the sound along the rocks.", "A second bell rang from the fog.", "She followed the sound along the rocks. A second bell rang from the fog."], ["courier", "She followed the sound along the rocks.", "A second bell rang from the fog.", "The friends continue their adventure beneath the night sky."]],
      [["cloud", "A lost fishing boat found the light.", "The keeper waved from the shore.", "A lost fishing boat found the light. The keeper waved from the shore."], ["courier", "A lost fishing boat found the light.", "The keeper waved from the shore.", "The friends continue their adventure beneath the night sky."]],
      [["notes", "They shared lunch at the door.", "The thermos came back full of tea.", "They shared lunch at the door. The thermos came back full of tea."], ["courier", "They shared lunch at the door.", "The thermos came back full of tea.", "The friends continue their adventure beneath the night sky."]],
    ],
  },
  {
    slug: "midnight-bakery-2", title: "Midnight Bakery", subtitle: "02 / The Window Loaf",
    sky: "#50394a", ground: "#806173", coat: "#e3ae71",
    pages: [
      [["house", "A loaf appeared in the window", "before the ovens were lit.", "A loaf appeared in the window before the ovens were lit."], ["courier", "A loaf appeared in the window", "before the ovens were lit.", "The friends continue their adventure beneath the night sky."]],
      [["courier", "Ivo found a note in the flour:", "FOR THE HOUSE WITH NO DOOR.", "Ivo found a note in the flour: FOR THE HOUSE WITH NO DOOR."], ["courier", "Ivo found a note in the flour:", "FOR THE HOUSE WITH NO DOOR.", "The friends continue their adventure beneath the night sky."]],
      [["bridge", "The alley ended at a brick wall.", "Warm bread smell came through.", "The alley ended at a brick wall. Warm bread smell came through."], ["courier", "The alley ended at a brick wall.", "Warm bread smell came through.", "The friends continue their adventure beneath the night sky."]],
      [["letter", "They left the loaf on the sill.", "Someone left a drawing in return.", "They left the loaf on the sill. Someone left a drawing in return."], ["courier", "They left the loaf on the sill.", "Someone left a drawing in return.", "The friends continue their adventure beneath the night sky."]],
      [["notes", "The wall had a tiny new door.", "The bakery added a smaller tray.", "The wall had a tiny new door. The bakery added a smaller tray."], ["courier", "The wall had a tiny new door.", "The bakery added a smaller tray.", "The friends continue their adventure beneath the night sky."]],
    ],
  },
  {
    slug: "amber-umbrella-club", title: "Amber Umbrella Club", subtitle: "A Kitsune one-shot",
    sky: "#4d3d4a", ground: "#8a6675", coat: "#e5bd63",
    pages: [
      [["cloud", "It rained only on the old square.", "Every drop was warm and gold.", "It rained only on the old square. Every drop was warm and gold."], ["courier", "It rained only on the old square.", "Every drop was warm and gold.", "The friends continue their adventure beneath the night sky."]],
      [["courier", "Mara opened a yellow umbrella.", "Three strangers stepped beneath it.", "Mara opened a yellow umbrella. Three strangers stepped beneath it."], ["courier", "Mara opened a yellow umbrella.", "Three strangers stepped beneath it.", "The friends continue their adventure beneath the night sky."]],
      [["letter", "They each carried one dry seed.", "None knew what it would grow.", "They each carried one dry seed. None knew what it would grow."], ["courier", "They each carried one dry seed.", "None knew what it would grow.", "The friends continue their adventure beneath the night sky."]],
      [["garden", "They planted them by the fountain.", "A sapling rose before the rain stopped.", "They planted them by the fountain. A sapling rose before the rain stopped."], ["courier", "They planted them by the fountain.", "A sapling rose before the rain stopped.", "The friends continue their adventure beneath the night sky."]],
      [["notes", "The rain returned each autumn.", "The club saved one umbrella for it.", "The rain returned each autumn. The club saved one umbrella for it."], ["courier", "The rain returned each autumn.", "The club saved one umbrella for it.", "The friends continue their adventure beneath the night sky."]],
    ],
  },
  {
    slug: "library-of-lost-maps", title: "Library of Lost Maps", subtitle: "01 / The Folded Coast",
    sky: "#293b4e", ground: "#637b86", coat: "#cfa66e",
    pages: [
      [["letter", "A map folded itself into a boat.", "It sailed across the library floor.", "A map folded itself into a boat. It sailed across the library floor."], ["courier", "A map folded itself into a boat.", "It sailed across the library floor.", "The friends continue their adventure beneath the night sky."]],
      [["courier", "Eli followed between the shelves.", "The labels changed behind him.", "Eli followed between the shelves. The labels changed behind him."], ["courier", "Eli followed between the shelves.", "The labels changed behind him.", "The friends continue their adventure beneath the night sky."]],
      [["bridge", "The map led to a coastline", "drawn in the margin of a book.", "The map led to a coastline drawn in the margin of a book."], ["courier", "The map led to a coastline", "drawn in the margin of a book.", "The friends continue their adventure beneath the night sky."]],
      [["house", "A lighthouse keeper waved from it.", "She had been waiting for a reader.", "A lighthouse keeper waved from it. She had been waiting for a reader."], ["courier", "A lighthouse keeper waved from it.", "She had been waiting for a reader.", "The friends continue their adventure beneath the night sky."]],
      [["notes", "Eli brought back the map.", "The coastline moved one shelf nearer.", "Eli brought back the map. The coastline moved one shelf nearer."], ["courier", "Eli brought back the map.", "The coastline moved one shelf nearer.", "The friends continue their adventure beneath the night sky."]],
    ],
  },
  {
    slug: "tin-can-constellation", title: "Tin Can Constellation", subtitle: "A Kitsune one-shot",
    sky: "#252e52", ground: "#556a8a", coat: "#d88d5d",
    pages: [
      [["notes", "Jo built a telescope from cans.", "It showed stars no one had named.", "Jo built a telescope from cans. It showed stars no one had named."], ["courier", "Jo built a telescope from cans.", "It showed stars no one had named.", "The friends continue their adventure beneath the night sky."]],
      [["courier", "A fox from next door arrived", "with a chart of empty spaces.", "A fox from next door arrived with a chart of empty spaces."], ["courier", "A fox from next door arrived", "with a chart of empty spaces.", "The friends continue their adventure beneath the night sky."]],
      [["letter", "Each blank space held a sound.", "A kettle, a train, a laugh.", "Each blank space held a sound. A kettle, a train, a laugh."], ["courier", "Each blank space held a sound.", "A kettle, a train, a laugh.", "The friends continue their adventure beneath the night sky."]],
      [["bridge", "They listened through the night.", "The sounds joined into a pattern.", "They listened through the night. The sounds joined into a pattern."], ["courier", "They listened through the night.", "The sounds joined into a pattern.", "The friends continue their adventure beneath the night sky."]],
      [["house", "At dawn they named the stars", "after everyone who had stayed.", "At dawn they named the stars after everyone who had stayed."], ["courier", "At dawn they named the stars", "after everyone who had stayed.", "The friends continue their adventure beneath the night sky."]],
    ],
  },
  {
    slug: "harbor-of-sleeping-boats", title: "Harbor of Sleeping Boats", subtitle: "01 / The Night Watch",
    sky: "#314d5a", ground: "#68818a", coat: "#d5a56c",
    pages: [
      [["house", "The boats slept with their sails tied.", "One small skiff kept dreaming.", "The boats slept with their sails tied. One small skiff kept dreaming."], ["courier", "The boats slept with their sails tied.", "One small skiff kept dreaming.", "The friends continue their adventure beneath the night sky."]],
      [["courier", "Nessa heard it calling softly", "from the end of the harbor.", "Nessa heard it calling softly from the end of the harbor."], ["courier", "Nessa heard it calling softly", "from the end of the harbor.", "The friends continue their adventure beneath the night sky."]],
      [["bridge", "Its dream was a faraway island.", "The tide had forgotten the route.", "Its dream was a faraway island. The tide had forgotten the route."], ["courier", "Its dream was a faraway island.", "The tide had forgotten the route.", "The friends continue their adventure beneath the night sky."]],
      [["letter", "Nessa drew a new channel", "on the harbor master’s old chart.", "Nessa drew a new channel on the harbor master’s old chart."], ["courier", "Nessa drew a new channel", "on the harbor master’s old chart.", "The friends continue their adventure beneath the night sky."]],
      [["notes", "The boats woke at first light.", "The skiff dreamed of coming back.", "The boats woke at first light. The skiff dreamed of coming back."], ["courier", "The boats woke at first light.", "The skiff dreamed of coming back.", "The friends continue their adventure beneath the night sky."]],
    ],
  },
  {
    slug: "blackwood-sasha-velvette-6", title: "Blackwood", subtitle: "Sasha & Velvette / The Winter Garden",
    sky: "#33243d", ground: "#72526c", coat: "#d7a0e2",
    pages: [
      [["garden", "Snow fell inside the glasshouse.", "Nothing outside had been touched.", "Snow fell inside the glasshouse. Nothing outside had been touched."], ["courier", "Snow fell inside the glasshouse.", "Nothing outside had been touched.", "The companions continue their journey."]],
      [["courier", "Sasha found footprints in the snow.", "They circled a flowerpot.", "Sasha found footprints in the snow. They circled a flowerpot."], ["courier", "Sasha found footprints in the snow.", "They circled a flowerpot.", "The companions continue their journey."]],
      [["letter", "A seed packet read: PLANT IN SPRING.", "The date on it was tomorrow.", "A seed packet read: PLANT IN SPRING. The date on it was tomorrow."], ["courier", "A seed packet read: PLANT IN SPRING.", "The date on it was tomorrow.", "The companions continue their journey."]],
      [["bridge", "Velvette warmed the soil with a song.", "The frost loosened its hold.", "Velvette warmed the soil with a song. The frost loosened its hold."], ["courier", "Velvette warmed the soil with a song.", "The frost loosened its hold.", "The companions continue their journey."]],
      [["notes", "One green shoot broke the surface.", "Blackwood’s clocks turned forward.", "One green shoot broke the surface. Blackwood’s clocks turned forward."], ["courier", "One green shoot broke the surface.", "Blackwood’s clocks turned forward.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "moon-repair-club-4", title: "Moon Repair Club", subtitle: "04 / The Borrowed Tide",
    sky: "#253751", ground: "#586b8b", coat: "#a3d9ce",
    pages: [
      [["cloud", "The moon pulled the sea too far.", "Boats rested on the harbor floor.", "The moon pulled the sea too far. Boats rested on the harbor floor."], ["courier", "The moon pulled the sea too far.", "Boats rested on the harbor floor.", "The companions continue their journey."]],
      [["courier", "Lio climbed the lighthouse stairs.", "The moon waited above the glass.", "Lio climbed the lighthouse stairs. The moon waited above the glass."], ["courier", "Lio climbed the lighthouse stairs.", "The moon waited above the glass.", "The companions continue their journey."]],
      [["letter", "A note was tucked in the lens:", "ASK THE TIDE WHAT IT NEEDS.", "A note was tucked in the lens: ASK THE TIDE WHAT IT NEEDS."], ["courier", "A note was tucked in the lens:", "ASK THE TIDE WHAT IT NEEDS.", "The companions continue their journey."]],
      [["bridge", "They gave the water a path home.", "Silver waves climbed the shore.", "They gave the water a path home. Silver waves climbed the shore."], ["courier", "They gave the water a path home.", "Silver waves climbed the shore.", "The companions continue their journey."]],
      [["notes", "The tide returned by morning.", "The moon kept the lighthouse beam.", "The tide returned by morning. The moon kept the lighthouse beam."], ["courier", "The tide returned by morning.", "The moon kept the lighthouse beam.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "mosslight-station-4", title: "Mosslight Station", subtitle: "04 / A Platform for Rain",
    sky: "#315047", ground: "#71856d", coat: "#d48f61",
    pages: [
      [["cloud", "Rain stopped above the village.", "The clouds had lost their station.", "Rain stopped above the village. The clouds had lost their station."], ["courier", "Rain stopped above the village.", "The clouds had lost their station.", "The companions continue their journey."]],
      [["courier", "Tavi found their timetable", "pressed into the moss.", "Tavi found their timetable pressed into the moss."], ["courier", "Tavi found their timetable", "pressed into the moss.", "The companions continue their journey."]],
      [["letter", "The next stop was underground.", "The train had never been there.", "The next stop was underground. The train had never been there."], ["courier", "The next stop was underground.", "The train had never been there.", "The companions continue their journey."]],
      [["bridge", "They laid a track of lanterns.", "The clouds followed its glow.", "They laid a track of lanterns. The clouds followed its glow."], ["courier", "They laid a track of lanterns.", "The clouds followed its glow.", "The companions continue their journey."]],
      [["notes", "Rain tapped every roof at dawn.", "The platform grew a little greener.", "Rain tapped every roof at dawn. The platform grew a little greener."], ["courier", "Rain tapped every roof at dawn.", "The platform grew a little greener.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "paper-dragon-post-4", title: "Paper Dragon Post", subtitle: "04 / The Folded Mountain",
    sky: "#594451", ground: "#867180", coat: "#dd9e58",
    pages: [
      [["house", "A mountain folded itself flat.", "The village road ended at its crease.", "A mountain folded itself flat. The village road ended at its crease."], ["courier", "A mountain folded itself flat.", "The village road ended at its crease.", "The companions continue their journey."]],
      [["courier", "Mei’s dragon slipped into the fold.", "It returned with a tiny postcard.", "Mei’s dragon slipped into the fold. It returned with a tiny postcard."], ["courier", "Mei’s dragon slipped into the fold.", "It returned with a tiny postcard.", "The companions continue their journey."]],
      [["letter", "The message said: WE ARE HERE.", "The stamp showed a paper sun.", "The message said: WE ARE HERE. The stamp showed a paper sun."], ["courier", "The message said: WE ARE HERE.", "The stamp showed a paper sun.", "The companions continue their journey."]],
      [["bridge", "They unfolded the mountain slowly.", "A valley appeared between the pages.", "They unfolded the mountain slowly. A valley appeared between the pages."], ["courier", "They unfolded the mountain slowly.", "A valley appeared between the pages.", "The companions continue their journey."]],
      [["notes", "The village sent its first letter.", "The dragon knew the way by heart.", "The village sent its first letter. The dragon knew the way by heart."], ["courier", "The village sent its first letter.", "The dragon knew the way by heart.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "saltwind-kitchen-4", title: "Saltwind Kitchen", subtitle: "04 / The Recipe at Low Tide",
    sky: "#304c5a", ground: "#6c8790", coat: "#d68a63",
    pages: [
      [["bridge", "At low tide, stairs appeared", "beneath the old fish market.", "At low tide, stairs appeared beneath the old fish market."], ["courier", "At low tide, stairs appeared", "beneath the old fish market.", "The companions continue their journey."]],
      [["courier", "Rin carried a lantern and a pot.", "The harbor bell rang once.", "Rin carried a lantern and a pot. The harbor bell rang once."], ["courier", "Rin carried a lantern and a pot.", "The harbor bell rang once.", "The companions continue their journey."]],
      [["letter", "A recipe was carved into stone:", "FEED THE ONE WHO WAITS.", "A recipe was carved into stone: FEED THE ONE WHO WAITS."], ["courier", "A recipe was carved into stone:", "FEED THE ONE WHO WAITS.", "The companions continue their journey."]],
      [["house", "A seal pup watched from a cave.", "Its family was lost in the fog.", "A seal pup watched from a cave. Its family was lost in the fog."], ["courier", "A seal pup watched from a cave.", "Its family was lost in the fog.", "The companions continue their journey."]],
      [["notes", "The soup warmed every traveler.", "The tide brought the seals home.", "The soup warmed every traveler. The tide brought the seals home."], ["courier", "The soup warmed every traveler.", "The tide brought the seals home.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "midnight-bakery-3", title: "Midnight Bakery", subtitle: "03 / The Flour Moon",
    sky: "#50394a", ground: "#806173", coat: "#e3ae71",
    pages: [
      [["cloud", "The full moon looked dusted white.", "Ivo found flour on the roof.", "The full moon looked dusted white. Ivo found flour on the roof."], ["courier", "The full moon looked dusted white.", "Ivo found flour on the roof.", "The companions continue their journey."]],
      [["courier", "A floury trail led upward.", "The bakery ladder kept climbing.", "A floury trail led upward. The bakery ladder kept climbing."], ["courier", "A floury trail led upward.", "The bakery ladder kept climbing.", "The companions continue their journey."]],
      [["letter", "At the top, a tiny baker sighed.", "The moon had run out of dough.", "At the top, a tiny baker sighed. The moon had run out of dough."], ["courier", "At the top, a tiny baker sighed.", "The moon had run out of dough.", "The companions continue their journey."]],
      [["bridge", "Ivo shared the starter jar.", "They kneaded until first light.", "Ivo shared the starter jar. They kneaded until first light."], ["courier", "Ivo shared the starter jar.", "They kneaded until first light.", "The companions continue their journey."]],
      [["notes", "A crescent loaf cooled by dawn.", "The moon left crumbs like stars.", "A crescent loaf cooled by dawn. The moon left crumbs like stars."], ["courier", "A crescent loaf cooled by dawn.", "The moon left crumbs like stars.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "library-of-lost-maps-2", title: "Library of Lost Maps", subtitle: "02 / The Inland Sea",
    sky: "#293b4e", ground: "#637b86", coat: "#cfa66e",
    pages: [
      [["letter", "A map was missing its blue.", "The blank space felt like rain.", "A map was missing its blue. The blank space felt like rain."], ["courier", "A map was missing its blue.", "The blank space felt like rain.", "The companions continue their journey."]],
      [["courier", "Eli found a bottle on a shelf.", "A wave rolled inside it.", "Eli found a bottle on a shelf. A wave rolled inside it."], ["courier", "Eli found a bottle on a shelf.", "A wave rolled inside it.", "The companions continue their journey."]],
      [["bridge", "The wave showed a sea inland.", "A paper boat sailed between the stacks.", "The wave showed a sea inland. A paper boat sailed between the stacks."], ["courier", "The wave showed a sea inland.", "A paper boat sailed between the stacks.", "The companions continue their journey."]],
      [["house", "They returned the blue to the map.", "The library floor became a shore.", "They returned the blue to the map. The library floor became a shore."], ["courier", "They returned the blue to the map.", "The library floor became a shore.", "The companions continue their journey."]],
      [["notes", "By closing time, the sea was gone.", "One seashell stayed in Eli’s pocket.", "By closing time, the sea was gone. One seashell stayed in Eli’s pocket."], ["courier", "By closing time, the sea was gone.", "One seashell stayed in Eli’s pocket.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "harbor-of-sleeping-boats-2", title: "Harbor of Sleeping Boats", subtitle: "02 / The Boat with No Name",
    sky: "#314d5a", ground: "#68818a", coat: "#d5a56c",
    pages: [
      [["house", "A boat drifted into the harbor.", "Its nameplate had been polished blank.", "A boat drifted into the harbor. Its nameplate had been polished blank."], ["courier", "A boat drifted into the harbor.", "Its nameplate had been polished blank.", "The companions continue their journey."]],
      [["courier", "Nessa asked every dockworker.", "Nobody remembered seeing it.", "Nessa asked every dockworker. Nobody remembered seeing it."], ["courier", "Nessa asked every dockworker.", "Nobody remembered seeing it.", "The companions continue their journey."]],
      [["letter", "A child left a paper boat inside.", "Its name was written in crayon.", "A child left a paper boat inside. Its name was written in crayon."], ["courier", "A child left a paper boat inside.", "Its name was written in crayon.", "The companions continue their journey."]],
      [["bridge", "They carried the name to the bow.", "The hull creaked like a sigh.", "They carried the name to the bow. The hull creaked like a sigh."], ["courier", "They carried the name to the bow.", "The hull creaked like a sigh.", "The companions continue their journey."]],
      [["notes", "The boat chose its own way home.", "The child waved from the pier.", "The boat chose its own way home. The child waved from the pier."], ["courier", "The boat chose its own way home.", "The child waved from the pier.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "little-weather-office", title: "Little Weather Office", subtitle: "01 / Cloud on Loan",
    sky: "#34455b", ground: "#6c8294", coat: "#e0b267",
    pages: [
      [["cloud", "A tiny cloud checked in at noon.", "It asked for a room with a view.", "A tiny cloud checked in at noon. It asked for a room with a view."], ["courier", "A tiny cloud checked in at noon.", "It asked for a room with a view.", "The companions continue their journey."]],
      [["courier", "Mira gave it the attic window.", "The rain stayed politely inside.", "Mira gave it the attic window. The rain stayed politely inside."], ["courier", "Mira gave it the attic window.", "The rain stayed politely inside.", "The companions continue their journey."]],
      [["letter", "The cloud’s form asked for sunshine.", "It had never seen a rainbow.", "The cloud’s form asked for sunshine. It had never seen a rainbow."], ["courier", "The cloud’s form asked for sunshine.", "It had never seen a rainbow.", "The companions continue their journey."]],
      [["bridge", "Mira opened the roof hatch.", "The cloud met the afternoon sky.", "Mira opened the roof hatch. The cloud met the afternoon sky."], ["courier", "Mira opened the roof hatch.", "The cloud met the afternoon sky.", "The companions continue their journey."]],
      [["notes", "It returned each Tuesday.", "Sometimes with a little thunder.", "It returned each Tuesday. Sometimes with a little thunder."], ["courier", "It returned each Tuesday.", "Sometimes with a little thunder.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "cedar-and-crow", title: "Cedar and Crow", subtitle: "A Kitsune one-shot",
    sky: "#343b32", ground: "#6f795e", coat: "#c77d55",
    pages: [
      [["house", "A crow nested in a cedar stump.", "A fox lived under its roots.", "A crow nested in a cedar stump. A fox lived under its roots."], ["courier", "A crow nested in a cedar stump.", "A fox lived under its roots.", "The companions continue their journey."]],
      [["courier", "They argued about the acorns.", "Neither had planted them.", "They argued about the acorns. Neither had planted them."], ["courier", "They argued about the acorns.", "Neither had planted them.", "The companions continue their journey."]],
      [["letter", "A squirrel’s note explained:", "THE FOREST NEEDS MORE TREES.", "A squirrel’s note explained: THE FOREST NEEDS MORE TREES."], ["courier", "A squirrel’s note explained:", "THE FOREST NEEDS MORE TREES.", "The companions continue their journey."]],
      [["garden", "They buried every acorn together.", "The crow kept count from above.", "They buried every acorn together. The crow kept count from above."], ["courier", "They buried every acorn together.", "The crow kept count from above.", "The companions continue their journey."]],
      [["notes", "Years later, the stump was gone.", "A cedar shaded both their doors.", "Years later, the stump was gone. A cedar shaded both their doors."], ["courier", "Years later, the stump was gone.", "A cedar shaded both their doors.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "blue-hour-observatory", title: "Blue Hour Observatory", subtitle: "01 / The Star That Missed",
    sky: "#29334f", ground: "#5f6688", coat: "#d39a69",
    pages: [
      [["notes", "One star appeared before sunset.", "It was in the wrong place.", "One star appeared before sunset. It was in the wrong place."], ["courier", "One star appeared before sunset.", "It was in the wrong place.", "The companions continue their journey."]],
      [["courier", "Ari aimed the old telescope.", "The star blinked a signal.", "Ari aimed the old telescope. The star blinked a signal."], ["courier", "Ari aimed the old telescope.", "The star blinked a signal.", "The companions continue their journey."]],
      [["letter", "Its chart had a blank square.", "Someone had erased the way home.", "Its chart had a blank square. Someone had erased the way home."], ["courier", "Its chart had a blank square.", "Someone had erased the way home.", "The companions continue their journey."]],
      [["bridge", "Ari traced the missing constellation.", "The star slid into its place.", "Ari traced the missing constellation. The star slid into its place."], ["courier", "Ari traced the missing constellation.", "The star slid into its place.", "The companions continue their journey."]],
      [["house", "The observatory kept the chart.", "A new star marked Ari’s roof.", "The observatory kept the chart. A new star marked Ari’s roof."], ["courier", "The observatory kept the chart.", "A new star marked Ari’s roof.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "teacup-foxes", title: "Teacup Foxes", subtitle: "A Kitsune one-shot",
    sky: "#51414b", ground: "#85707b", coat: "#d99163",
    pages: [
      [["house", "Three foxes moved into teacups.", "They paid rent in lost buttons.", "Three foxes moved into teacups. They paid rent in lost buttons."], ["courier", "Three foxes moved into teacups.", "They paid rent in lost buttons.", "The companions continue their journey."]],
      [["courier", "Niko found a fourth cup", "warming under the kitchen tap.", "Niko found a fourth cup warming under the kitchen tap."], ["courier", "Niko found a fourth cup", "warming under the kitchen tap.", "The companions continue their journey."]],
      [["letter", "Inside was a tiny invitation:", "PLEASE BRING ONE BUTTON.", "Inside was a tiny invitation: PLEASE BRING ONE BUTTON."], ["courier", "Inside was a tiny invitation:", "PLEASE BRING ONE BUTTON.", "The companions continue their journey."]],
      [["bridge", "The foxes built a bridge of thread.", "The buttons became lanterns.", "The foxes built a bridge of thread. The buttons became lanterns."], ["courier", "The foxes built a bridge of thread.", "The buttons became lanterns.", "The companions continue their journey."]],
      [["notes", "Niko set out one more cup.", "A small tail curled around it.", "Niko set out one more cup. A small tail curled around it."], ["courier", "Niko set out one more cup.", "A small tail curled around it.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "stationery-sea", title: "Stationery Sea", subtitle: "01 / The Blue Envelope",
    sky: "#394553", ground: "#73808b", coat: "#d29b70",
    pages: [
      [["letter", "A blue envelope washed ashore.", "It was addressed to tomorrow.", "A blue envelope washed ashore. It was addressed to tomorrow."], ["courier", "A blue envelope washed ashore.", "It was addressed to tomorrow.", "The companions continue their journey."]],
      [["courier", "Pip tucked it in a notebook.", "The ink began to ripple.", "Pip tucked it in a notebook. The ink began to ripple."], ["courier", "Pip tucked it in a notebook.", "The ink began to ripple.", "The companions continue their journey."]],
      [["bridge", "Each page became a little wave.", "The envelope sailed between them.", "Each page became a little wave. The envelope sailed between them."], ["courier", "Each page became a little wave.", "The envelope sailed between them.", "The companions continue their journey."]],
      [["house", "Tomorrow wrote back at sunset.", "The letter smelled of rain.", "Tomorrow wrote back at sunset. The letter smelled of rain."], ["courier", "Tomorrow wrote back at sunset.", "The letter smelled of rain.", "The companions continue their journey."]],
      [["notes", "Pip kept the empty envelope.", "It stayed blue through every season.", "Pip kept the empty envelope. It stayed blue through every season."], ["courier", "Pip kept the empty envelope.", "It stayed blue through every season.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "garden-of-small-doors", title: "Garden of Small Doors", subtitle: "01 / The Door in the Peony",
    sky: "#3f4938", ground: "#778264", coat: "#d99168",
    pages: [
      [["garden", "A door appeared in the peony.", "It was barely mouse-sized.", "A door appeared in the peony. It was barely mouse-sized."], ["courier", "A door appeared in the peony.", "It was barely mouse-sized.", "The companions continue their journey."]],
      [["courier", "Lena knocked with a thimble.", "A tiny gardener opened it.", "Lena knocked with a thimble. A tiny gardener opened it."], ["courier", "Lena knocked with a thimble.", "A tiny gardener opened it.", "The companions continue their journey."]],
      [["letter", "The little gardener had lost", "the key to the rain barrel.", "The little gardener had lost the key to the rain barrel."], ["courier", "The little gardener had lost", "the key to the rain barrel.", "The companions continue their journey."]],
      [["bridge", "Lena made a key from a thorn.", "The garden clouds began to gather.", "Lena made a key from a thorn. The garden clouds began to gather."], ["courier", "Lena made a key from a thorn.", "The garden clouds began to gather.", "The companions continue their journey."]],
      [["notes", "The peony bloomed all summer.", "A second door appeared in the rose.", "The peony bloomed all summer. A second door appeared in the rose."], ["courier", "The peony bloomed all summer.", "A second door appeared in the rose.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "blackwood-sasha-velvette-7", title: "Blackwood", subtitle: "Sasha & Velvette / The Unfinished Portrait",
    sky: "#33243d", ground: "#72526c", coat: "#d7a0e2",
    pages: [
      [["house", "A portrait hung in the old stairwell.", "Its face changed every hour.", "A portrait hung in the old stairwell. Its face changed every hour."], ["courier", "A portrait hung in the old stairwell.", "Its face changed every hour.", "The companions continue their journey beneath the night sky."]],
      [["courier", "Sasha found Velvette in the frame.", "Velvette: I look taller in oils.", "Sasha found Velvette in the frame. Velvette: I look taller in oils."], ["courier", "Sasha found Velvette in the frame.", "Velvette: I look taller in oils.", "The companions continue their journey beneath the night sky."]],
      [["letter", "The painter had left a note:", "FINISH WHAT YOU STARTED.", "The painter had left a note: FINISH WHAT YOU STARTED."], ["courier", "The painter had left a note:", "FINISH WHAT YOU STARTED.", "The companions continue their journey beneath the night sky."]],
      [["bridge", "They painted in the missing background.", "The portrait made room for two.", "They painted in the missing background. The portrait made room for two."], ["courier", "They painted in the missing background.", "The portrait made room for two.", "The companions continue their journey beneath the night sky."]],
      [["notes", "By morning, the canvas was blank.", "A sketch remained in Sasha’s book.", "By morning, the canvas was blank. A sketch remained in Sasha’s book."], ["courier", "By morning, the canvas was blank.", "A sketch remained in Sasha’s book.", "The companions continue their journey beneath the night sky."]],
    ],
  },
  {
    slug: "moon-repair-club-5", title: "Moon Repair Club", subtitle: "05 / The Daylight Patch",
    sky: "#253751", ground: "#586b8b", coat: "#a3d9ce",
    pages: [
      [["cloud", "A bright patch appeared on the moon.", "It was daylight leaking through.", "A bright patch appeared on the moon. It was daylight leaking through."], ["courier", "A bright patch appeared on the moon.", "It was daylight leaking through.", "The companions continue their journey beneath the night sky."]],
      [["courier", "Lio borrowed the observatory ladder.", "The sun left a thread behind.", "Lio borrowed the observatory ladder. The sun left a thread behind."], ["courier", "Lio borrowed the observatory ladder.", "The sun left a thread behind.", "The companions continue their journey beneath the night sky."]],
      [["letter", "The patch came with instructions:", "WAIT FOR THE BLUE HOUR.", "The patch came with instructions: WAIT FOR THE BLUE HOUR."], ["courier", "The patch came with instructions:", "WAIT FOR THE BLUE HOUR.", "The companions continue their journey beneath the night sky."]],
      [["bridge", "They stitched as the sky turned.", "The seam glowed like a horizon.", "They stitched as the sky turned. The seam glowed like a horizon."], ["courier", "They stitched as the sky turned.", "The seam glowed like a horizon.", "The companions continue their journey beneath the night sky."]],
      [["notes", "Night returned right on time.", "Lio kept one sunlit stitch.", "Night returned right on time. Lio kept one sunlit stitch."], ["courier", "Night returned right on time.", "Lio kept one sunlit stitch.", "The companions continue their journey beneath the night sky."]],
    ],
  },
  {
    slug: "mosslight-station-5", title: "Mosslight Station", subtitle: "05 / The Unlisted Stop",
    sky: "#315047", ground: "#71856d", coat: "#d48f61",
    pages: [
      [["arcade", "The timetable showed a blank stop.", "The train slowed there anyway.", "The timetable showed a blank stop. The train slowed there anyway."], ["courier", "The timetable showed a blank stop.", "The train slowed there anyway.", "The companions continue their journey beneath the night sky."]],
      [["courier", "Tavi stepped onto a platform", "grown from a single root.", "Tavi stepped onto a platform grown from a single root."], ["courier", "Tavi stepped onto a platform", "grown from a single root.", "The companions continue their journey beneath the night sky."]],
      [["letter", "A sign read: FORGOTTEN THINGS.", "The station clock ticked backward.", "A sign read: FORGOTTEN THINGS. The station clock ticked backward."], ["courier", "A sign read: FORGOTTEN THINGS.", "The station clock ticked backward.", "The companions continue their journey beneath the night sky."]],
      [["house", "They found a lost red mitten.", "It had been waiting since winter.", "They found a lost red mitten. It had been waiting since winter."], ["courier", "They found a lost red mitten.", "It had been waiting since winter.", "The companions continue their journey beneath the night sky."]],
      [["notes", "The train carried it home.", "The blank stop stayed on the map.", "The train carried it home. The blank stop stayed on the map."], ["courier", "The train carried it home.", "The blank stop stayed on the map.", "The companions continue their journey beneath the night sky."]],
    ],
  },
  {
    slug: "paper-dragon-post-5", title: "Paper Dragon Post", subtitle: "05 / The Ink Orchard",
    sky: "#594451", ground: "#867180", coat: "#dd9e58",
    pages: [
      [["garden", "A letter fell into wet ink.", "An orchard sprouted from the page.", "A letter fell into wet ink. An orchard sprouted from the page."], ["courier", "A letter fell into wet ink.", "An orchard sprouted from the page.", "The companions continue their journey beneath the night sky."]],
      [["courier", "Mei and the dragon climbed", "between branches of handwriting.", "Mei and the dragon climbed between branches of handwriting."], ["courier", "Mei and the dragon climbed", "between branches of handwriting.", "The companions continue their journey beneath the night sky."]],
      [["letter", "Every fruit held a message.", "One was addressed to the dragon.", "Every fruit held a message. One was addressed to the dragon."], ["courier", "Every fruit held a message.", "One was addressed to the dragon.", "The companions continue their journey beneath the night sky."]],
      [["bridge", "It read: YOU MAY REST HERE.", "The dragon folded its wings.", "It read: YOU MAY REST HERE. The dragon folded its wings."], ["courier", "It read: YOU MAY REST HERE.", "The dragon folded its wings.", "The companions continue their journey beneath the night sky."]],
      [["notes", "The orchard grew by morning.", "Mei wrote back on a leaf.", "The orchard grew by morning. Mei wrote back on a leaf."], ["courier", "The orchard grew by morning.", "Mei wrote back on a leaf.", "The companions continue their journey beneath the night sky."]],
    ],
  },
  {
    slug: "saltwind-kitchen-5", title: "Saltwind Kitchen", subtitle: "05 / The Bell Buoy",
    sky: "#304c5a", ground: "#6c8790", coat: "#d68a63",
    pages: [
      [["bridge", "The bell buoy stopped ringing.", "Fog closed around the harbor.", "The bell buoy stopped ringing. Fog closed around the harbor."], ["courier", "The bell buoy stopped ringing.", "Fog closed around the harbor.", "The companions continue their journey beneath the night sky."]],
      [["courier", "Rin took a kettle out by boat.", "The waves tasted of rain.", "Rin took a kettle out by boat. The waves tasted of rain."], ["courier", "Rin took a kettle out by boat.", "The waves tasted of rain.", "The companions continue their journey beneath the night sky."]],
      [["letter", "A message was tied to the rope:", "THE BELL IS LONELY.", "A message was tied to the rope: THE BELL IS LONELY."], ["courier", "A message was tied to the rope:", "THE BELL IS LONELY.", "The companions continue their journey beneath the night sky."]],
      [["cloud", "They sang into the fog together.", "A second bell answered far off.", "They sang into the fog together. A second bell answered far off."], ["courier", "They sang into the fog together.", "A second bell answered far off.", "The companions continue their journey beneath the night sky."]],
      [["notes", "The buoy rang all night.", "The harbor slept between notes.", "The buoy rang all night. The harbor slept between notes."], ["courier", "The buoy rang all night.", "The harbor slept between notes.", "The companions continue their journey beneath the night sky."]],
    ],
  },
  {
    slug: "midnight-bakery-4", title: "Midnight Bakery", subtitle: "04 / The Crumb Trail",
    sky: "#50394a", ground: "#806173", coat: "#e3ae71",
    pages: [
      [["house", "Crumbs led out of the bakery.", "They glowed beneath the moon.", "Crumbs led out of the bakery. They glowed beneath the moon."], ["courier", "Crumbs led out of the bakery.", "They glowed beneath the moon.", "The companions continue their journey beneath the night sky."]],
      [["courier", "Ivo followed them to the square.", "A pigeon carried a rolling pin.", "Ivo followed them to the square. A pigeon carried a rolling pin."], ["courier", "Ivo followed them to the square.", "A pigeon carried a rolling pin.", "The companions continue their journey beneath the night sky."]],
      [["letter", "The pin had a tiny engraving:", "PLEASE HELP WITH BREAKFAST.", "The pin had a tiny engraving: PLEASE HELP WITH BREAKFAST."], ["courier", "The pin had a tiny engraving:", "PLEASE HELP WITH BREAKFAST.", "The companions continue their journey beneath the night sky."]],
      [["bridge", "They baked for the waking town.", "The pigeon supervised every loaf.", "They baked for the waking town. The pigeon supervised every loaf."], ["courier", "They baked for the waking town.", "The pigeon supervised every loaf.", "The companions continue their journey beneath the night sky."]],
      [["notes", "By sunrise, the tray was empty.", "One crumb stayed for tomorrow.", "By sunrise, the tray was empty. One crumb stayed for tomorrow."], ["courier", "By sunrise, the tray was empty.", "One crumb stayed for tomorrow.", "The companions continue their journey beneath the night sky."]],
    ],
  },
  {
    slug: "library-of-lost-maps-3", title: "Library of Lost Maps", subtitle: "03 / The Unfolding Room",
    sky: "#293b4e", ground: "#637b86", coat: "#cfa66e",
    pages: [
      [["letter", "A map refused to lie flat.", "Its folds hid an entire room.", "A map refused to lie flat. Its folds hid an entire room."], ["courier", "A map refused to lie flat.", "Its folds hid an entire room.", "The companions continue their journey beneath the night sky."]],
      [["courier", "Eli followed a pencil path", "between two drawn mountain ranges.", "Eli followed a pencil path between two drawn mountain ranges."], ["courier", "Eli followed a pencil path", "between two drawn mountain ranges.", "The companions continue their journey beneath the night sky."]],
      [["house", "The room held unfinished maps.", "Their makers had all gone home.", "The room held unfinished maps. Their makers had all gone home."], ["courier", "The room held unfinished maps.", "Their makers had all gone home.", "The companions continue their journey beneath the night sky."]],
      [["bridge", "Eli drew a door in the margin.", "The paper opened like a curtain.", "Eli drew a door in the margin. The paper opened like a curtain."], ["courier", "Eli drew a door in the margin.", "The paper opened like a curtain.", "The companions continue their journey beneath the night sky."]],
      [["notes", "The room gained a window.", "A new map began outside it.", "The room gained a window. A new map began outside it."], ["courier", "The room gained a window.", "A new map began outside it.", "The companions continue their journey beneath the night sky."]],
    ],
  },
  {
    slug: "harbor-of-sleeping-boats-3", title: "Harbor of Sleeping Boats", subtitle: "03 / The Quiet Buoy",
    sky: "#314d5a", ground: "#68818a", coat: "#d5a56c",
    pages: [
      [["bridge", "A buoy rang without a wave.", "The boats woke one by one.", "A buoy rang without a wave. The boats woke one by one."], ["courier", "A buoy rang without a wave.", "The boats woke one by one.", "The companions continue their journey beneath the night sky."]],
      [["courier", "Nessa rowed out before sunrise.", "The bell had lost its clapper.", "Nessa rowed out before sunrise. The bell had lost its clapper."], ["courier", "Nessa rowed out before sunrise.", "The bell had lost its clapper.", "The companions continue their journey beneath the night sky."]],
      [["letter", "A small crab held it close.", "It thought the clapper was a pearl.", "A small crab held it close. It thought the clapper was a pearl."], ["courier", "A small crab held it close.", "It thought the clapper was a pearl.", "The companions continue their journey beneath the night sky."]],
      [["house", "Nessa traded a shell for it.", "The crab kept the shine.", "Nessa traded a shell for it. The crab kept the shine."], ["courier", "Nessa traded a shell for it.", "The crab kept the shine.", "The companions continue their journey beneath the night sky."]],
      [["notes", "The buoy rang once, softly.", "Every boat drifted back to sleep.", "The buoy rang once, softly. Every boat drifted back to sleep."], ["courier", "The buoy rang once, softly.", "Every boat drifted back to sleep.", "The companions continue their journey beneath the night sky."]],
    ],
  },
  {
    slug: "little-weather-office-2", title: "Little Weather Office", subtitle: "02 / The Borrowed Breeze",
    sky: "#34455b", ground: "#6c8294", coat: "#e0b267",
    pages: [
      [["cloud", "No wind moved through town.", "The office window wouldn’t open.", "No wind moved through town. The office window wouldn’t open."], ["courier", "No wind moved through town.", "The office window wouldn’t open.", "The companions continue their journey beneath the night sky."]],
      [["courier", "Mira found a breeze in a jar.", "It was practicing its signature.", "Mira found a breeze in a jar. It was practicing its signature."], ["courier", "Mira found a breeze in a jar.", "It was practicing its signature.", "The companions continue their journey beneath the night sky."]],
      [["letter", "The label said: RETURN TO THE HILL.", "The breeze nudged the latch.", "The label said: RETURN TO THE HILL. The breeze nudged the latch."], ["courier", "The label said: RETURN TO THE HILL.", "The breeze nudged the latch.", "The companions continue their journey beneath the night sky."]],
      [["bridge", "They opened every shutter together.", "The breeze found its way home.", "They opened every shutter together. The breeze found its way home."], ["courier", "They opened every shutter together.", "The breeze found its way home.", "The companions continue their journey beneath the night sky."]],
      [["notes", "Laundry danced across the square.", "The jar kept one gentle gust.", "Laundry danced across the square. The jar kept one gentle gust."], ["courier", "Laundry danced across the square.", "The jar kept one gentle gust.", "The companions continue their journey beneath the night sky."]],
    ],
  },
  {
    slug: "blue-hour-observatory-2", title: "Blue Hour Observatory", subtitle: "02 / The Listening Lens",
    sky: "#29334f", ground: "#5f6688", coat: "#d39a69",
    pages: [
      [["notes", "The telescope heard a faint tapping.", "It came from beyond the clouds.", "The telescope heard a faint tapping. It came from beyond the clouds."], ["courier", "The telescope heard a faint tapping.", "It came from beyond the clouds.", "The companions continue their journey beneath the night sky."]],
      [["courier", "Ari turned the lens toward dawn.", "The tapping turned into a tune.", "Ari turned the lens toward dawn. The tapping turned into a tune."], ["courier", "Ari turned the lens toward dawn.", "The tapping turned into a tune.", "The companions continue their journey beneath the night sky."]],
      [["letter", "A radio star was sending home", "the song of a faraway planet.", "A radio star was sending home the song of a faraway planet."], ["courier", "A radio star was sending home", "the song of a faraway planet.", "The companions continue their journey beneath the night sky."]],
      [["bridge", "They tuned the old receiver slowly.", "The whole roof began to hum.", "They tuned the old receiver slowly. The whole roof began to hum."], ["courier", "They tuned the old receiver slowly.", "The whole roof began to hum.", "The companions continue their journey beneath the night sky."]],
      [["house", "Ari wrote down every note.", "The star tapped out a thank you.", "Ari wrote down every note. The star tapped out a thank you."], ["courier", "Ari wrote down every note.", "The star tapped out a thank you.", "The companions continue their journey beneath the night sky."]],
    ],
  },
  {
    slug: "stationery-sea-2", title: "Stationery Sea", subtitle: "02 / Postmark from the Deep",
    sky: "#394553", ground: "#73808b", coat: "#d29b70",
    pages: [
      [["letter", "A postmark appeared under water.", "It showed a date from tomorrow.", "A postmark appeared under water. It showed a date from tomorrow."], ["courier", "A postmark appeared under water.", "It showed a date from tomorrow.", "The companions continue their journey beneath the night sky."]],
      [["courier", "Pip dove with a glass-bottom boat.", "The envelope circled below.", "Pip dove with a glass-bottom boat. The envelope circled below."], ["courier", "Pip dove with a glass-bottom boat.", "The envelope circled below.", "The companions continue their journey beneath the night sky."]],
      [["bridge", "A school of fish carried it", "through the kelp like a parade.", "A school of fish carried it through the kelp like a parade."], ["courier", "A school of fish carried it", "through the kelp like a parade.", "The companions continue their journey beneath the night sky."]],
      [["house", "The letter reached an old mailbox.", "A pearl sat inside in reply.", "The letter reached an old mailbox. A pearl sat inside in reply."], ["courier", "The letter reached an old mailbox.", "A pearl sat inside in reply.", "The companions continue their journey beneath the night sky."]],
      [["notes", "Pip sent a postcard back.", "The sea stamped it with a wave.", "Pip sent a postcard back. The sea stamped it with a wave."], ["courier", "Pip sent a postcard back.", "The sea stamped it with a wave.", "The companions continue their journey beneath the night sky."]],
    ],
  },
  {
    slug: "garden-of-small-doors-2", title: "Garden of Small Doors", subtitle: "02 / The Acorn Key",
    sky: "#3f4938", ground: "#778264", coat: "#d99168",
    pages: [
      [["garden", "A tiny door had lost its key.", "The peony gardener needed help.", "A tiny door had lost its key. The peony gardener needed help."], ["courier", "A tiny door had lost its key.", "The peony gardener needed help.", "The companions continue their journey beneath the night sky."]],
      [["courier", "Lena searched beneath the leaves.", "A squirrel guard shook its head.", "Lena searched beneath the leaves. A squirrel guard shook its head."], ["courier", "Lena searched beneath the leaves.", "A squirrel guard shook its head.", "The companions continue their journey beneath the night sky."]],
      [["letter", "An acorn fit the lock halfway.", "It had a tiny silver notch.", "An acorn fit the lock halfway. It had a tiny silver notch."], ["courier", "An acorn fit the lock halfway.", "It had a tiny silver notch.", "The companions continue their journey beneath the night sky."]],
      [["bridge", "They carved a key together.", "The little door swung open.", "They carved a key together. The little door swung open."], ["courier", "They carved a key together.", "The little door swung open.", "The companions continue their journey beneath the night sky."]],
      [["notes", "A root staircase glowed below.", "The gardener invited Lena in.", "A root staircase glowed below. The gardener invited Lena in."], ["courier", "A root staircase glowed below.", "The gardener invited Lena in.", "The companions continue their journey beneath the night sky."]],
    ],
  },
  {
    slug: "lantern-postcats", title: "Lantern Postcats", subtitle: "01 / The Midnight Route",
    sky: "#343650", ground: "#77708b", coat: "#d99569",
    pages: [
      [["courier", "At midnight, the postcats woke.", "Each carried a lantern on its tail.", "At midnight, the postcats woke. Each carried a lantern on its tail."], ["courier", "At midnight, the postcats woke.", "Each carried a lantern on its tail.", "The companions continue their journey beneath the night sky."]],
      [["letter", "Miso had one final letter.", "The address was only a drawing.", "Miso had one final letter. The address was only a drawing."], ["courier", "Miso had one final letter.", "The address was only a drawing.", "The companions continue their journey beneath the night sky."]],
      [["bridge", "They followed rooftops and chimneys.", "The drawing looked like a cloud.", "They followed rooftops and chimneys. The drawing looked like a cloud."], ["courier", "They followed rooftops and chimneys.", "The drawing looked like a cloud.", "The companions continue their journey beneath the night sky."]],
      [["house", "A cloud lowered to the street.", "A sleeping child had drawn it.", "A cloud lowered to the street. A sleeping child had drawn it."], ["courier", "A cloud lowered to the street.", "A sleeping child had drawn it.", "The companions continue their journey beneath the night sky."]],
      [["notes", "The letter said: KEEP DREAMING.", "Miso’s lantern glowed until dawn.", "The letter said: KEEP DREAMING. Miso’s lantern glowed until dawn."], ["courier", "The letter said: KEEP DREAMING.", "Miso’s lantern glowed until dawn.", "The companions continue their journey beneath the night sky."]],
    ],
  },
  {
    slug: "mountain-tea-line", title: "Mountain Tea Line", subtitle: "01 / The Last Carriage",
    sky: "#4b3d40", ground: "#826d62", coat: "#d6a566",
    pages: [
      [["house", "The tea train had one carriage left.", "It only stopped for quiet guests.", "The tea train had one carriage left. It only stopped for quiet guests."], ["courier", "The tea train had one carriage left.", "It only stopped for quiet guests.", "The companions continue their journey beneath the night sky."]],
      [["courier", "Hana brought a cracked teapot.", "It whistled whenever it was lonely.", "Hana brought a cracked teapot. It whistled whenever it was lonely."], ["courier", "Hana brought a cracked teapot.", "It whistled whenever it was lonely.", "The companions continue their journey beneath the night sky."]],
      [["letter", "A ticket named a station", "that disappeared in the snow.", "A ticket named a station that disappeared in the snow."], ["courier", "A ticket named a station", "that disappeared in the snow.", "The companions continue their journey beneath the night sky."]],
      [["bridge", "They poured tea into the cold.", "A platform emerged between pines.", "They poured tea into the cold. A platform emerged between pines."], ["courier", "They poured tea into the cold.", "A platform emerged between pines.", "The companions continue their journey beneath the night sky."]],
      [["notes", "The carriage waited until morning.", "Hana’s teapot stopped whistling.", "The carriage waited until morning. Hana’s teapot stopped whistling."], ["courier", "The carriage waited until morning.", "Hana’s teapot stopped whistling.", "The companions continue their journey beneath the night sky."]],
    ],
  },
  {
    slug: "pocket-sized-palace", title: "Pocket Sized Palace", subtitle: "A Kitsune one-shot",
    sky: "#44394f", ground: "#796780", coat: "#e0b273",
    pages: [
      [["house", "A palace fit inside a thimble.", "Its queen had misplaced the stairs.", "A palace fit inside a thimble. Its queen had misplaced the stairs."], ["courier", "A palace fit inside a thimble.", "Its queen had misplaced the stairs.", "The companions continue their journey beneath the night sky."]],
      [["courier", "Toma offered a spool of thread.", "The guards saluted the needle.", "Toma offered a spool of thread. The guards saluted the needle."], ["courier", "Toma offered a spool of thread.", "The guards saluted the needle.", "The companions continue their journey beneath the night sky."]],
      [["bridge", "They stitched a staircase upward.", "It reached the thimble’s crown.", "They stitched a staircase upward. It reached the thimble’s crown."], ["courier", "They stitched a staircase upward.", "It reached the thimble’s crown.", "The companions continue their journey beneath the night sky."]],
      [["letter", "The queen invited Toma to tea.", "The cup was a blue bead.", "The queen invited Toma to tea. The cup was a blue bead."], ["courier", "The queen invited Toma to tea.", "The cup was a blue bead.", "The companions continue their journey beneath the night sky."]],
      [["notes", "Toma kept the royal napkin.", "It covered half a desk.", "Toma kept the royal napkin. It covered half a desk."], ["courier", "Toma kept the royal napkin.", "It covered half a desk.", "The companions continue their journey beneath the night sky."]],
    ],
  },
  {
    slug: "blackwood-sasha-velvette-8", title: "Blackwood", subtitle: "Sasha & Velvette / The House Rules",
    sky: "#33243d", ground: "#72526c", coat: "#d7a0e2",
    pages: [
      [["house", "A new door appeared in Blackwood.", "It had a list of rules.", "A new door appeared in Blackwood. It had a list of rules."], ["courier", "A new door appeared in Blackwood.", "It had a list of rules.", "The companions continue their journey."]],
      [["courier", "Sasha read the first aloud.", "Velvette crossed out the second.", "Sasha read the first aloud. Velvette crossed out the second."], ["courier", "Sasha read the first aloud.", "Velvette crossed out the second.", "The companions continue their journey."]],
      [["letter", "RULE THREE: NEVER OPEN THE ATTIC.", "Something knocked from above.", "RULE THREE: NEVER OPEN THE ATTIC. Something knocked from above."], ["courier", "RULE THREE: NEVER OPEN THE ATTIC.", "Something knocked from above.", "The companions continue their journey."]],
      [["bridge", "The stairs went up and down.", "They climbed the one in between.", "The stairs went up and down. They climbed the one in between."], ["courier", "The stairs went up and down.", "They climbed the one in between.", "The companions continue their journey."]],
      [["notes", "The attic held a spare sunrise.", "They left the door unlocked.", "The attic held a spare sunrise. They left the door unlocked."], ["courier", "The attic held a spare sunrise.", "They left the door unlocked.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "moon-repair-club-6", title: "Moon Repair Club", subtitle: "06 / The Smallest Moon",
    sky: "#253751", ground: "#586b8b", coat: "#a3d9ce",
    pages: [
      [["cloud", "A moon appeared in a puddle.", "It wanted a sky of its own.", "A moon appeared in a puddle. It wanted a sky of its own."], ["courier", "A moon appeared in a puddle.", "It wanted a sky of its own.", "The companions continue their journey."]],
      [["courier", "Lio carried the puddle uphill.", "The water never spilled.", "Lio carried the puddle uphill. The water never spilled."], ["courier", "Lio carried the puddle uphill.", "The water never spilled.", "The companions continue their journey."]],
      [["letter", "A note floated on its surface:", "PLEASE FIND ME A PLACE.", "A note floated on its surface: PLEASE FIND ME A PLACE."], ["courier", "A note floated on its surface:", "PLEASE FIND ME A PLACE.", "The companions continue their journey."]],
      [["bridge", "They poured it into the observatory lens.", "The little moon rose into glass.", "They poured it into the observatory lens. The little moon rose into glass."], ["courier", "They poured it into the observatory lens.", "The little moon rose into glass.", "The companions continue their journey."]],
      [["notes", "It circled the big moon nightly.", "The puddle kept a silver reflection.", "It circled the big moon nightly. The puddle kept a silver reflection."], ["courier", "It circled the big moon nightly.", "The puddle kept a silver reflection.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "mosslight-station-6", title: "Mosslight Station", subtitle: "06 / The Station Clock",
    sky: "#315047", ground: "#71856d", coat: "#d48f61",
    pages: [
      [["arcade", "The station clock ran backward.", "Tavi arrived before leaving home.", "The station clock ran backward. Tavi arrived before leaving home."], ["courier", "The station clock ran backward.", "Tavi arrived before leaving home.", "The companions continue their journey."]],
      [["courier", "The lantern keeper checked the gears.", "A seed was wedged between them.", "The lantern keeper checked the gears. A seed was wedged between them."], ["courier", "The lantern keeper checked the gears.", "A seed was wedged between them.", "The companions continue their journey."]],
      [["letter", "Its tag read: PLANT AFTER THE LAST TRAIN.", "The ink was centuries old.", "Its tag read: PLANT AFTER THE LAST TRAIN. The ink was centuries old."], ["courier", "Its tag read: PLANT AFTER THE LAST TRAIN.", "The ink was centuries old.", "The companions continue their journey."]],
      [["garden", "They planted it beside the platform.", "Roots wound around the clock tower.", "They planted it beside the platform. Roots wound around the clock tower."], ["courier", "They planted it beside the platform.", "Roots wound around the clock tower.", "The companions continue their journey."]],
      [["notes", "The clock ticked forward again.", "A tiny leaf marked every minute.", "The clock ticked forward again. A tiny leaf marked every minute."], ["courier", "The clock ticked forward again.", "A tiny leaf marked every minute.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "paper-dragon-post-6", title: "Paper Dragon Post", subtitle: "06 / The Unfolded Sky",
    sky: "#594451", ground: "#867180", coat: "#dd9e58",
    pages: [
      [["cloud", "The sky folded shut at sunset.", "The dragon could not find the seam.", "The sky folded shut at sunset. The dragon could not find the seam."], ["courier", "The sky folded shut at sunset.", "The dragon could not find the seam.", "The companions continue their journey."]],
      [["courier", "Mei traced the cloud’s crease.", "A paper edge ran over the hills.", "Mei traced the cloud’s crease. A paper edge ran over the hills."], ["courier", "Mei traced the cloud’s crease.", "A paper edge ran over the hills.", "The companions continue their journey."]],
      [["letter", "The missing corner was a star.", "It had fallen into a mailbox.", "The missing corner was a star. It had fallen into a mailbox."], ["courier", "The missing corner was a star.", "It had fallen into a mailbox.", "The companions continue their journey."]],
      [["bridge", "The dragon carried it upward.", "The sky opened like a letter.", "The dragon carried it upward. The sky opened like a letter."], ["courier", "The dragon carried it upward.", "The sky opened like a letter.", "The companions continue their journey."]],
      [["notes", "The stars came out one by one.", "Mei mailed the night a thank you.", "The stars came out one by one. Mei mailed the night a thank you."], ["courier", "The stars came out one by one.", "Mei mailed the night a thank you.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "saltwind-kitchen-6", title: "Saltwind Kitchen", subtitle: "06 / The Last Table",
    sky: "#304c5a", ground: "#6c8790", coat: "#d68a63",
    pages: [
      [["house", "The inn’s last table was reserved.", "No one knew for whom.", "The inn’s last table was reserved. No one knew for whom."], ["courier", "The inn’s last table was reserved.", "No one knew for whom.", "The companions continue their journey."]],
      [["courier", "Rin set out bread and broth.", "The harbor stayed quiet.", "Rin set out bread and broth. The harbor stayed quiet."], ["courier", "Rin set out bread and broth.", "The harbor stayed quiet.", "The companions continue their journey."]],
      [["letter", "A tide chart slid under the door.", "One boat was returning at dawn.", "A tide chart slid under the door. One boat was returning at dawn."], ["courier", "A tide chart slid under the door.", "One boat was returning at dawn.", "The companions continue their journey."]],
      [["bridge", "Neighbors brought chairs from home.", "The table grew down the street.", "Neighbors brought chairs from home. The table grew down the street."], ["courier", "Neighbors brought chairs from home.", "The table grew down the street.", "The companions continue their journey."]],
      [["notes", "The boat arrived with the sunrise.", "There was room for everyone.", "The boat arrived with the sunrise. There was room for everyone."], ["courier", "The boat arrived with the sunrise.", "There was room for everyone.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "midnight-bakery-5", title: "Midnight Bakery", subtitle: "05 / The Bread That Waited",
    sky: "#50394a", ground: "#806173", coat: "#e3ae71",
    pages: [
      [["house", "One loaf refused to be sliced.", "It kept leaning toward the door.", "One loaf refused to be sliced. It kept leaning toward the door."], ["courier", "One loaf refused to be sliced.", "It kept leaning toward the door.", "The companions continue their journey."]],
      [["courier", "Ivo carried it down the lane.", "The loaf grew warm in his hands.", "Ivo carried it down the lane. The loaf grew warm in his hands."], ["courier", "Ivo carried it down the lane.", "The loaf grew warm in his hands.", "The companions continue their journey."]],
      [["letter", "Its crust held a tiny address.", "A house beyond the old orchard.", "Its crust held a tiny address. A house beyond the old orchard."], ["courier", "Its crust held a tiny address.", "A house beyond the old orchard.", "The companions continue their journey."]],
      [["bridge", "A traveler opened the door.", "The bread stopped trembling.", "A traveler opened the door. The bread stopped trembling."], ["courier", "A traveler opened the door.", "The bread stopped trembling.", "The companions continue their journey."]],
      [["notes", "Ivo returned with an empty basket.", "The bakery left the oven on.", "Ivo returned with an empty basket. The bakery left the oven on."], ["courier", "Ivo returned with an empty basket.", "The bakery left the oven on.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "library-of-lost-maps-4", title: "Library of Lost Maps", subtitle: "04 / The Mapmaker’s Window",
    sky: "#293b4e", ground: "#637b86", coat: "#cfa66e",
    pages: [
      [["letter", "A window appeared on a map.", "It showed the library from outside.", "A window appeared on a map. It showed the library from outside."], ["courier", "A window appeared on a map.", "It showed the library from outside.", "The companions continue their journey."]],
      [["courier", "Eli looked through the paper.", "A mapmaker waved from the street.", "Eli looked through the paper. A mapmaker waved from the street."], ["courier", "Eli looked through the paper.", "A mapmaker waved from the street.", "The companions continue their journey."]],
      [["house", "The mapmaker had never left.", "They had drawn the world from memory.", "The mapmaker had never left. They had drawn the world from memory."], ["courier", "The mapmaker had never left.", "They had drawn the world from memory.", "The companions continue their journey."]],
      [["bridge", "Eli drew a door beside the window.", "The mapmaker stepped across.", "Eli drew a door beside the window. The mapmaker stepped across."], ["courier", "Eli drew a door beside the window.", "The mapmaker stepped across.", "The companions continue their journey."]],
      [["notes", "The maps grew more colorful.", "A new chair appeared by the desk.", "The maps grew more colorful. A new chair appeared by the desk."], ["courier", "The maps grew more colorful.", "A new chair appeared by the desk.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "harbor-of-sleeping-boats-4", title: "Harbor of Sleeping Boats", subtitle: "04 / The Lantern Wake",
    sky: "#314d5a", ground: "#68818a", coat: "#d5a56c",
    pages: [
      [["cloud", "A lantern drifted out with the tide.", "The boats woke to follow it.", "A lantern drifted out with the tide. The boats woke to follow it."], ["courier", "A lantern drifted out with the tide.", "The boats woke to follow it.", "The companions continue their journey."]],
      [["courier", "Nessa rowed after the glow.", "It moved against the current.", "Nessa rowed after the glow. It moved against the current."], ["courier", "Nessa rowed after the glow.", "It moved against the current.", "The companions continue their journey."]],
      [["letter", "A gull carried a ribbon below.", "The lantern was looking for its mast.", "A gull carried a ribbon below. The lantern was looking for its mast."], ["courier", "A gull carried a ribbon below.", "The lantern was looking for its mast.", "The companions continue their journey."]],
      [["bridge", "They tied it above the harbor.", "Its light reached every berth.", "They tied it above the harbor. Its light reached every berth."], ["courier", "They tied it above the harbor.", "Its light reached every berth.", "The companions continue their journey."]],
      [["notes", "The boats fell asleep smiling.", "The gull kept the ribbon.", "The boats fell asleep smiling. The gull kept the ribbon."], ["courier", "The boats fell asleep smiling.", "The gull kept the ribbon.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "lantern-postcats-2", title: "Lantern Postcats", subtitle: "02 / The Rooftop Bell",
    sky: "#343650", ground: "#77708b", coat: "#d99569",
    pages: [
      [["house", "The rooftop bell rang at noon.", "The postcats only worked at night.", "The rooftop bell rang at noon. The postcats only worked at night."], ["courier", "The rooftop bell rang at noon.", "The postcats only worked at night.", "The companions continue their journey."]],
      [["courier", "Miso found a note inside:", "PLEASE DELIVER THE SOUND.", "Miso found a note inside: PLEASE DELIVER THE SOUND."], ["courier", "Miso found a note inside:", "PLEASE DELIVER THE SOUND.", "The companions continue their journey."]],
      [["bridge", "They carried its echo across town.", "It bounced from every chimney.", "They carried its echo across town. It bounced from every chimney."], ["courier", "They carried its echo across town.", "It bounced from every chimney.", "The companions continue their journey."]],
      [["letter", "An old clockmaker recognized it.", "It was his wedding bell.", "An old clockmaker recognized it. It was his wedding bell."], ["courier", "An old clockmaker recognized it.", "It was his wedding bell.", "The companions continue their journey."]],
      [["notes", "He rang it once at sunset.", "The postcats purred in reply.", "He rang it once at sunset. The postcats purred in reply."], ["courier", "He rang it once at sunset.", "The postcats purred in reply.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "mountain-tea-line-2", title: "Mountain Tea Line", subtitle: "02 / A Seat for Snow",
    sky: "#4b3d40", ground: "#826d62", coat: "#d6a566",
    pages: [
      [["cloud", "Snow sat alone in the last carriage.", "It had missed its mountain.", "Snow sat alone in the last carriage. It had missed its mountain."], ["courier", "Snow sat alone in the last carriage.", "It had missed its mountain.", "The companions continue their journey."]],
      [["courier", "Hana set down her warm teapot.", "The flakes leaned close.", "Hana set down her warm teapot. The flakes leaned close."], ["courier", "Hana set down her warm teapot.", "The flakes leaned close.", "The companions continue their journey."]],
      [["letter", "A ticket melted in the cup.", "The station name came clear.", "A ticket melted in the cup. The station name came clear."], ["courier", "A ticket melted in the cup.", "The station name came clear.", "The companions continue their journey."]],
      [["bridge", "The train climbed through white pines.", "Snow filled the fields again.", "The train climbed through white pines. Snow filled the fields again."], ["courier", "The train climbed through white pines.", "Snow filled the fields again.", "The companions continue their journey."]],
      [["notes", "The carriage arrived before dawn.", "Hana’s teapot whistled softly.", "The carriage arrived before dawn. Hana’s teapot whistled softly."], ["courier", "The carriage arrived before dawn.", "Hana’s teapot whistled softly.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "blue-hour-observatory-3", title: "Blue Hour Observatory", subtitle: "03 / The Constellation Keeper",
    sky: "#29334f", ground: "#5f6688", coat: "#d39a69",
    pages: [
      [["notes", "A constellation disappeared.", "Only its outline remained.", "A constellation disappeared. Only its outline remained."], ["courier", "A constellation disappeared.", "Only its outline remained.", "The companions continue their journey."]],
      [["courier", "Ari checked the observatory log.", "One star had gone visiting.", "Ari checked the observatory log. One star had gone visiting."], ["courier", "Ari checked the observatory log.", "One star had gone visiting.", "The companions continue their journey."]],
      [["letter", "A message crossed the lens:", "I WANTED TO SEE THE SEA.", "A message crossed the lens: I WANTED TO SEE THE SEA."], ["courier", "A message crossed the lens:", "I WANTED TO SEE THE SEA.", "The companions continue their journey."]],
      [["bridge", "They showed it the ocean at night.", "Every wave held a reflection.", "They showed it the ocean at night. Every wave held a reflection."], ["courier", "They showed it the ocean at night.", "Every wave held a reflection.", "The companions continue their journey."]],
      [["house", "The star returned at blue hour.", "A new point joined the pattern.", "The star returned at blue hour. A new point joined the pattern."], ["courier", "The star returned at blue hour.", "A new point joined the pattern.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "garden-of-small-doors-3", title: "Garden of Small Doors", subtitle: "03 / The Teaspoon Bridge",
    sky: "#3f4938", ground: "#778264", coat: "#d99168",
    pages: [
      [["garden", "The little gardener’s bridge broke.", "The stream was one spoon wide.", "The little gardener’s bridge broke. The stream was one spoon wide."], ["courier", "The little gardener’s bridge broke.", "The stream was one spoon wide.", "The companions continue their journey."]],
      [["courier", "Lena found a bent teaspoon.", "Its handle made a perfect span.", "Lena found a bent teaspoon. Its handle made a perfect span."], ["courier", "Lena found a bent teaspoon.", "Its handle made a perfect span.", "The companions continue their journey."]],
      [["letter", "A pebble sign read: SLOW CROSSING.", "The ants queued politely.", "A pebble sign read: SLOW CROSSING. The ants queued politely."], ["courier", "A pebble sign read: SLOW CROSSING.", "The ants queued politely.", "The companions continue their journey."]],
      [["bridge", "They carried one grain at a time.", "The garden stores filled up.", "They carried one grain at a time. The garden stores filled up."], ["courier", "They carried one grain at a time.", "The garden stores filled up.", "The companions continue their journey."]],
      [["notes", "The spoon became a footbridge.", "Lena left a sugar cube toll.", "The spoon became a footbridge. Lena left a sugar cube toll."], ["courier", "The spoon became a footbridge.", "Lena left a sugar cube toll.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "lantern-postcats-3", title: "Lantern Postcats", subtitle: "03 / The Lost Shadow",
    sky: "#343650", ground: "#77708b", coat: "#d99569",
    pages: [
      [["courier", "Miso’s shadow missed the route.", "It slipped under a locked door.", "Miso’s shadow missed the route. It slipped under a locked door."], ["courier", "Miso’s shadow missed the route.", "It slipped under a locked door.", "The companions continue their journey."]],
      [["house", "The room belonged to a child", "afraid of the dark.", "The room belonged to a child afraid of the dark."], ["courier", "The room belonged to a child", "afraid of the dark.", "The companions continue their journey."]],
      [["letter", "The shadow left a tiny note:", "I CAN STAY UNTIL MORNING.", "The shadow left a tiny note: I CAN STAY UNTIL MORNING."], ["courier", "The shadow left a tiny note:", "I CAN STAY UNTIL MORNING.", "The companions continue their journey."]],
      [["bridge", "Miso sat outside and purred.", "The lantern made a softer light.", "Miso sat outside and purred. The lantern made a softer light."], ["courier", "Miso sat outside and purred.", "The lantern made a softer light.", "The companions continue their journey."]],
      [["notes", "At sunrise, the shadow came back.", "It knew the way now.", "At sunrise, the shadow came back. It knew the way now."], ["courier", "At sunrise, the shadow came back.", "It knew the way now.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "mountain-tea-line-3", title: "Mountain Tea Line", subtitle: "03 / The Kettle Stop",
    sky: "#4b3d40", ground: "#826d62", coat: "#d6a566",
    pages: [
      [["house", "The train stopped beside a spring.", "Steam rose in the shape of a cat.", "The train stopped beside a spring. Steam rose in the shape of a cat."], ["courier", "The train stopped beside a spring.", "Steam rose in the shape of a cat.", "The companions continue their journey."]],
      [["courier", "Hana filled the tea kettle.", "The spring bubbled a question.", "Hana filled the tea kettle. The spring bubbled a question."], ["courier", "Hana filled the tea kettle.", "The spring bubbled a question.", "The companions continue their journey."]],
      [["letter", "The water asked for a story.", "Hana told it about the sea.", "The water asked for a story. Hana told it about the sea."], ["courier", "The water asked for a story.", "Hana told it about the sea.", "The companions continue their journey."]],
      [["bridge", "Steam curled above the pines.", "The mountain listened all night.", "Steam curled above the pines. The mountain listened all night."], ["courier", "Steam curled above the pines.", "The mountain listened all night.", "The companions continue their journey."]],
      [["notes", "The train left with warm windows.", "The spring remembered every word.", "The train left with warm windows. The spring remembered every word."], ["courier", "The train left with warm windows.", "The spring remembered every word.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "petal-clockmakers", title: "Petal Clockmakers", subtitle: "A Kitsune one-shot",
    sky: "#434451", ground: "#7c806d", coat: "#d59a69",
    pages: [
      [["house", "A clock grew inside a tulip.", "Its hands pointed toward spring.", "A clock grew inside a tulip. Its hands pointed toward spring."], ["courier", "A clock grew inside a tulip.", "Its hands pointed toward spring.", "The companions continue their journey."]],
      [["courier", "Mika wound it with sunlight.", "The petals opened one minute.", "Mika wound it with sunlight. The petals opened one minute."], ["courier", "Mika wound it with sunlight.", "The petals opened one minute.", "The companions continue their journey."]],
      [["letter", "A gardener’s note said:", "TIME RUNS DIFFERENT UNDER HERE.", "A gardener’s note said: TIME RUNS DIFFERENT UNDER HERE."], ["courier", "A gardener’s note said:", "TIME RUNS DIFFERENT UNDER HERE.", "The companions continue their journey."]],
      [["garden", "Mika followed the roots below.", "A workshop ticked beneath the soil.", "Mika followed the roots below. A workshop ticked beneath the soil."], ["courier", "Mika followed the roots below.", "A workshop ticked beneath the soil.", "The companions continue their journey."]],
      [["notes", "They repaired the season together.", "The tulip kept one extra hour.", "They repaired the season together. The tulip kept one extra hour."], ["courier", "They repaired the season together.", "The tulip kept one extra hour.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "ink-and-embers", title: "Ink and Embers", subtitle: "01 / The Matchbook Map",
    sky: "#463b43", ground: "#81686c", coat: "#df9d62",
    pages: [
      [["letter", "A matchbook held a tiny map.", "Its lines glowed when closed.", "A matchbook held a tiny map. Its lines glowed when closed."], ["courier", "A matchbook held a tiny map.", "Its lines glowed when closed.", "The companions continue their journey."]],
      [["courier", "Rae lit no matches at all.", "The map was warm enough.", "Rae lit no matches at all. The map was warm enough."], ["courier", "Rae lit no matches at all.", "The map was warm enough.", "The companions continue their journey."]],
      [["bridge", "It led through the old print shop.", "Letters smoked above the press.", "It led through the old print shop. Letters smoked above the press."], ["courier", "It led through the old print shop.", "Letters smoked above the press.", "The companions continue their journey."]],
      [["house", "A forgotten story waited there.", "Its last page was blank.", "A forgotten story waited there. Its last page was blank."], ["courier", "A forgotten story waited there.", "Its last page was blank.", "The companions continue their journey."]],
      [["notes", "Rae wrote a quiet ending.", "The matchbook cooled in her pocket.", "Rae wrote a quiet ending. The matchbook cooled in her pocket."], ["courier", "Rae wrote a quiet ending.", "The matchbook cooled in her pocket.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "seven-window-hotel", title: "Seven Window Hotel", subtitle: "01 / Room for the Moon",
    sky: "#39354a", ground: "#706580", coat: "#d6ad73",
    pages: [
      [["house", "Every room had one window.", "Room seven had two moons.", "Every room had one window. Room seven had two moons."], ["courier", "Every room had one window.", "Room seven had two moons.", "The companions continue their journey."]],
      [["courier", "The bellhop polished the glass.", "One moon looked back.", "The bellhop polished the glass. One moon looked back."], ["courier", "The bellhop polished the glass.", "One moon looked back.", "The companions continue their journey."]],
      [["letter", "A key tag read: PLEASE RETURN", "the moon before checkout.", "A key tag read: PLEASE RETURN the moon before checkout."], ["courier", "A key tag read: PLEASE RETURN", "the moon before checkout.", "The companions continue their journey."]],
      [["bridge", "They opened the second window.", "The moon slipped through gently.", "They opened the second window. The moon slipped through gently."], ["courier", "They opened the second window.", "The moon slipped through gently.", "The companions continue their journey."]],
      [["notes", "Room seven kept its view.", "The bellhop added a curtain.", "Room seven kept its view. The bellhop added a curtain."], ["courier", "Room seven kept its view.", "The bellhop added a curtain.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "calypso-1", title: "Calypso", subtitle: "01 / The Island That Hummed",
    sky: "#173f58", ground: "#397d83", coat: "#ee9b62",
    pages: [
      [["bridge", "The island hummed at low tide.", "Mara heard it from the ferry.", "The island hummed at low tide. Mara heard it from the ferry."], ["courier", "She carried a tuning fork ashore.", "The sand rang beneath her shoes.", "She carried a tuning fork ashore. The sand rang beneath her shoes."]],
      [["house", "No houses stood on the beach.", "Only doors, set upright in the dunes.", "No houses stood on the beach. Only doors, set upright in the dunes."], ["letter", "Each door held a different note.", "One sounded like her mother’s laugh.", "Each door held a different note. One sounded like her mother’s laugh."]],
      [["courier", "Mara followed the melody inland.", "The island shifted with every step.", "Mara followed the melody inland. The island shifted with every step."], ["garden", "A grove of silver reeds swayed.", "No breeze crossed the quiet cove.", "A grove of silver reeds swayed. No breeze crossed the quiet cove."]],
      [["bridge", "The hum rose into a song.", "The ferry answered from the bay.", "The hum rose into a song. The ferry answered from the bay."], ["notes", "Mara tapped the tuning fork twice.", "A hidden path appeared in the tide.", "Mara tapped the tuning fork twice. A hidden path appeared in the tide."]],
      [["house", "At its end, a lighthouse glowed.", "Its keeper had been waiting years.", "At its end, a lighthouse glowed. Its keeper had been waiting years."], ["courier", "Mara stayed to learn the song.", "The island hummed her name.", "Mara stayed to learn the song. The island hummed her name."]]
    ]
  },
  {
    slug: "calypso-2", title: "Calypso", subtitle: "02 / The Bell Below",
    sky: "#173f58", ground: "#397d83", coat: "#ee9b62",
    pages: [
      [["bridge", "The lighthouse bell rang underwater.", "Mara heard it through the rocks.", "The lighthouse bell rang underwater. Mara heard it through the rocks."], ["courier", "The lighthouse bell rang underwater.", "Mara heard it through the rocks.", "The companions continue their journey."]],
      [["courier", "She brought the tuning fork back.", "The island hummed a lower note.", "She brought the tuning fork back. The island hummed a lower note."], ["courier", "She brought the tuning fork back.", "The island hummed a lower note.", "The companions continue their journey."]],
      [["house", "A stairway appeared in the tidepool.", "It spiraled below the reef.", "A stairway appeared in the tidepool. It spiraled below the reef."], ["courier", "A stairway appeared in the tidepool.", "It spiraled below the reef.", "The companions continue their journey."]],
      [["letter", "The bell keeper had left a message:", "RING ONLY WHEN THE SEA IS READY.", "The bell keeper had left a message: RING ONLY WHEN THE SEA IS READY."], ["courier", "The bell keeper had left a message:", "RING ONLY WHEN THE SEA IS READY.", "The companions continue their journey."]],
      [["notes", "Mara waited for the tide to turn.", "The bell answered the moon.", "Mara waited for the tide to turn. The bell answered the moon."], ["courier", "Mara waited for the tide to turn.", "The bell answered the moon.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "calypso-3", title: "Calypso", subtitle: "03 / The Song in the Bottle",
    sky: "#173f58", ground: "#397d83", coat: "#ee9b62",
    pages: [
      [["letter", "A bottle washed onto the shore.", "Inside, a song had no ending.", "A bottle washed onto the shore. Inside, a song had no ending."], ["courier", "A bottle washed onto the shore.", "Inside, a song had no ending.", "The companions continue their journey."]],
      [["courier", "Mara played it on the tuning fork.", "The island shifted beneath her feet.", "Mara played it on the tuning fork. The island shifted beneath her feet."], ["courier", "Mara played it on the tuning fork.", "The island shifted beneath her feet.", "The companions continue their journey."]],
      [["bridge", "A path led through the silver reeds.", "The notes grew warm in her hands.", "A path led through the silver reeds. The notes grew warm in her hands."], ["courier", "A path led through the silver reeds.", "The notes grew warm in her hands.", "The companions continue their journey."]],
      [["house", "The lighthouse keeper knew the tune.", "It belonged to a ship that never arrived.", "The lighthouse keeper knew the tune. It belonged to a ship that never arrived."], ["courier", "The lighthouse keeper knew the tune.", "It belonged to a ship that never arrived.", "The companions continue their journey."]],
      [["notes", "Mara added a final note.", "Far out at sea, a lantern blinked.", "Mara added a final note. Far out at sea, a lantern blinked."], ["courier", "Mara added a final note.", "Far out at sea, a lantern blinked.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "calypso-4", title: "Calypso", subtitle: "04 / The Lantern Ship",
    sky: "#173f58", ground: "#397d83", coat: "#ee9b62",
    pages: [
      [["cloud", "A lantern ship appeared at dusk.", "Its sails were filled with stars.", "A lantern ship appeared at dusk. Its sails were filled with stars."], ["courier", "A lantern ship appeared at dusk.", "Its sails were filled with stars.", "The companions continue their journey."]],
      [["courier", "Mara stood at the waterline.", "The island hummed a welcome.", "Mara stood at the waterline. The island hummed a welcome."], ["courier", "Mara stood at the waterline.", "The island hummed a welcome.", "The companions continue their journey."]],
      [["bridge", "The ship could not cross the reef.", "Its bell had gone silent.", "The ship could not cross the reef. Its bell had gone silent."], ["courier", "The ship could not cross the reef.", "Its bell had gone silent.", "The companions continue their journey."]],
      [["letter", "Mara gave the crew her song.", "The lighthouse answered in blue.", "Mara gave the crew her song. The lighthouse answered in blue."], ["courier", "Mara gave the crew her song.", "The lighthouse answered in blue.", "The companions continue their journey."]],
      [["notes", "The ship passed safely through.", "One star stayed in her pocket.", "The ship passed safely through. One star stayed in her pocket."], ["courier", "The ship passed safely through.", "One star stayed in her pocket.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "calypso-5", title: "Calypso", subtitle: "05 / The Island’s Name",
    sky: "#173f58", ground: "#397d83", coat: "#ee9b62",
    pages: [
      [["house", "The lighthouse keeper fell asleep.", "The island stopped humming.", "The lighthouse keeper fell asleep. The island stopped humming."], ["courier", "The lighthouse keeper fell asleep.", "The island stopped humming.", "The companions continue their journey."]],
      [["courier", "Mara searched the old logbooks.", "Every page had been washed clean.", "Mara searched the old logbooks. Every page had been washed clean."], ["courier", "Mara searched the old logbooks.", "Every page had been washed clean.", "The companions continue their journey."]],
      [["letter", "A name appeared in the tide.", "It vanished before she could read.", "A name appeared in the tide. It vanished before she could read."], ["courier", "A name appeared in the tide.", "It vanished before she could read.", "The companions continue their journey."]],
      [["bridge", "She sang every note she knew.", "The island joined on the last one.", "She sang every note she knew. The island joined on the last one."], ["courier", "She sang every note she knew.", "The island joined on the last one.", "The companions continue their journey."]],
      [["notes", "The song sounded like Calypso.", "The island hummed its name again.", "The song sounded like Calypso. The island hummed its name again."], ["courier", "The song sounded like Calypso.", "The island hummed its name again.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "calypso-6", title: "Calypso", subtitle: "06 / The Far Shore",
    sky: "#173f58", ground: "#397d83", coat: "#ee9b62",
    pages: [
      [["cloud", "A second island answered the song.", "It lay beyond the storm line.", "A second island answered the song. It lay beyond the storm line."], ["courier", "A second island answered the song.", "It lay beyond the storm line.", "The companions continue their journey."]],
      [["courier", "Mara packed the tuning fork.", "The lighthouse lent her its lantern.", "Mara packed the tuning fork. The lighthouse lent her its lantern."], ["courier", "Mara packed the tuning fork.", "The lighthouse lent her its lantern.", "The companions continue their journey."]],
      [["bridge", "The sea opened a silver path.", "Waves held still beneath her boat.", "The sea opened a silver path. Waves held still beneath her boat."], ["courier", "The sea opened a silver path.", "Waves held still beneath her boat.", "The companions continue their journey."]],
      [["house", "A distant keeper raised a light.", "The other island was listening.", "A distant keeper raised a light. The other island was listening."], ["courier", "A distant keeper raised a light.", "The other island was listening.", "The companions continue their journey."]],
      [["notes", "Mara sang the first note back.", "Two islands hummed beneath the dawn.", "Mara sang the first note back. Two islands hummed beneath the dawn."], ["courier", "Mara sang the first note back.", "Two islands hummed beneath the dawn.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "thimble-moon", title: "Thimble Moon", subtitle: "01 / A Pocket for Starlight",
    sky: "#353958", ground: "#666b91", coat: "#e6ad6f",
    pages: [
      [["notes", "A star fell into Pippa’s thimble.", "It fit as neatly as a pearl.", "A star fell into Pippa’s thimble. It fit as neatly as a pearl."], ["courier", "A star fell into Pippa’s thimble.", "It fit as neatly as a pearl.", "The companions continue their journey."]],
      [["courier", "She climbed the attic stairs.", "The sky had left the window open.", "She climbed the attic stairs. The sky had left the window open."], ["courier", "She climbed the attic stairs.", "The sky had left the window open.", "The companions continue their journey."]],
      [["letter", "A note said: PLEASE RETURN BY DAWN.", "The ink glimmered like frost.", "A note said: PLEASE RETURN BY DAWN. The ink glimmered like frost."], ["courier", "A note said: PLEASE RETURN BY DAWN.", "The ink glimmered like frost.", "The companions continue their journey."]],
      [["bridge", "Pippa stitched a pocket in the dark.", "The star warmed the silver thread.", "Pippa stitched a pocket in the dark. The star warmed the silver thread."], ["courier", "Pippa stitched a pocket in the dark.", "The star warmed the silver thread.", "The companions continue their journey."]],
      [["house", "At dawn it flew back outside.", "The thimble kept one spark.", "At dawn it flew back outside. The thimble kept one spark."], ["courier", "At dawn it flew back outside.", "The thimble kept one spark.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "foxglove-ferry", title: "Foxglove Ferry", subtitle: "01 / The Passenger in Row Four",
    sky: "#35473f", ground: "#72856b", coat: "#d58a60",
    pages: [
      [["bridge", "The ferry stopped at a flower.", "A passenger climbed aboard.", "The ferry stopped at a flower. A passenger climbed aboard."], ["courier", "The ferry stopped at a flower.", "A passenger climbed aboard.", "The companions continue their journey."]],
      [["courier", "Toma checked the ticket.", "It was printed on a leaf.", "Toma checked the ticket. It was printed on a leaf."], ["courier", "Toma checked the ticket.", "It was printed on a leaf.", "The companions continue their journey."]],
      [["letter", "The destination read: ONE GOODBYE.", "The passenger looked at the river.", "The destination read: ONE GOODBYE. The passenger looked at the river."], ["courier", "The destination read: ONE GOODBYE.", "The passenger looked at the river.", "The companions continue their journey."]],
      [["house", "They crossed in complete silence.", "The foxgloves bowed on both banks.", "They crossed in complete silence. The foxgloves bowed on both banks."], ["courier", "They crossed in complete silence.", "The foxgloves bowed on both banks.", "The companions continue their journey."]],
      [["notes", "At shore, the passenger smiled.", "Toma kept the leaf ticket.", "At shore, the passenger smiled. Toma kept the leaf ticket."], ["courier", "At shore, the passenger smiled.", "Toma kept the leaf ticket.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "little-weather-office-3", title: "Little Weather Office", subtitle: "03 / Snow for the Orchard",
    sky: "#34455b", ground: "#6c8294", coat: "#e0b267",
    pages: [
      [["cloud", "The orchard asked for snow.", "Its blossoms needed a quiet rest.", "The orchard asked for snow. Its blossoms needed a quiet rest."], ["courier", "The orchard asked for snow.", "Its blossoms needed a quiet rest.", "The companions continue their journey."]],
      [["courier", "Mira sent a request upstairs.", "The clouds replied with a question mark.", "Mira sent a request upstairs. The clouds replied with a question mark."], ["courier", "Mira sent a request upstairs.", "The clouds replied with a question mark.", "The companions continue their journey."]],
      [["letter", "The office ledger said:", "WEATHER MUST BE SHARED.", "The office ledger said: WEATHER MUST BE SHARED."], ["courier", "The office ledger said:", "WEATHER MUST BE SHARED.", "The companions continue their journey."]],
      [["bridge", "The hill sent a soft white breeze.", "The orchard sent back its scent.", "The hill sent a soft white breeze. The orchard sent back its scent."], ["courier", "The hill sent a soft white breeze.", "The orchard sent back its scent.", "The companions continue their journey."]],
      [["notes", "Snow fell only on the trees.", "Spring waited beneath each branch.", "Snow fell only on the trees. Spring waited beneath each branch."], ["courier", "Snow fell only on the trees.", "Spring waited beneath each branch.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "paper-dragon-post-7", title: "Paper Dragon Post", subtitle: "07 / The Letter That Floated",
    sky: "#594451", ground: "#867180", coat: "#dd9e58",
    pages: [
      [["letter", "One letter floated against gravity.", "The dragon could not catch it.", "One letter floated against gravity. The dragon could not catch it."], ["courier", "One letter floated against gravity.", "The dragon could not catch it.", "The companions continue their journey."]],
      [["courier", "Mei followed it to the rooftop.", "It bobbed above the chimney.", "Mei followed it to the rooftop. It bobbed above the chimney."], ["courier", "Mei followed it to the rooftop.", "It bobbed above the chimney.", "The companions continue their journey."]],
      [["cloud", "The letter wanted to reach", "a cloud that had lost its rain.", "The letter wanted to reach a cloud that had lost its rain."], ["courier", "The letter wanted to reach", "a cloud that had lost its rain.", "The companions continue their journey."]],
      [["bridge", "They tied it to a kite string.", "The cloud read every word.", "They tied it to a kite string. The cloud read every word."], ["courier", "They tied it to a kite string.", "The cloud read every word.", "The companions continue their journey."]],
      [["notes", "Rain filled the dry riverbed.", "The letter drifted home at last.", "Rain filled the dry riverbed. The letter drifted home at last."], ["courier", "Rain filled the dry riverbed.", "The letter drifted home at last.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "saltwind-kitchen-7", title: "Saltwind Kitchen", subtitle: "07 / A Menu for the Moon",
    sky: "#304c5a", ground: "#6c8790", coat: "#d68a63",
    pages: [
      [["house", "The moon appeared over the kitchen.", "It looked unusually hungry.", "The moon appeared over the kitchen. It looked unusually hungry."], ["courier", "The moon appeared over the kitchen.", "It looked unusually hungry.", "The companions continue their journey."]],
      [["courier", "Rin wrote a menu in chalk.", "The tide brought fresh sea greens.", "Rin wrote a menu in chalk. The tide brought fresh sea greens."], ["courier", "Rin wrote a menu in chalk.", "The tide brought fresh sea greens.", "The companions continue their journey."]],
      [["letter", "The moon chose the lantern soup.", "Its light warmed the whole room.", "The moon chose the lantern soup. Its light warmed the whole room."], ["courier", "The moon chose the lantern soup.", "Its light warmed the whole room.", "The companions continue their journey."]],
      [["bridge", "The harbor gathered on the pier.", "Everyone brought one ingredient.", "The harbor gathered on the pier. Everyone brought one ingredient."], ["courier", "The harbor gathered on the pier.", "Everyone brought one ingredient.", "The companions continue their journey."]],
      [["notes", "The moon left a silver spoon.", "Rin hung it above the door.", "The moon left a silver spoon. Rin hung it above the door."], ["courier", "The moon left a silver spoon.", "Rin hung it above the door.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "midnight-bakery-6", title: "Midnight Bakery", subtitle: "06 / The Sugar Snow",
    sky: "#50394a", ground: "#806173", coat: "#e3ae71",
    pages: [
      [["cloud", "Sugar snow fell over the bakery.", "It melted into tiny stars.", "Sugar snow fell over the bakery. It melted into tiny stars."], ["courier", "Sugar snow fell over the bakery.", "It melted into tiny stars.", "The companions continue their journey."]],
      [["courier", "Ivo swept it into a bowl.", "The bowl began to hum.", "Ivo swept it into a bowl. The bowl began to hum."], ["courier", "Ivo swept it into a bowl.", "The bowl began to hum.", "The companions continue their journey."]],
      [["letter", "A recipe appeared in sugar:", "BAKE A CAKE FOR WINTER.", "A recipe appeared in sugar: BAKE A CAKE FOR WINTER."], ["courier", "A recipe appeared in sugar:", "BAKE A CAKE FOR WINTER.", "The companions continue their journey."]],
      [["bridge", "The ovens glowed like lanterns.", "The town gathered with warm mittens.", "The ovens glowed like lanterns. The town gathered with warm mittens."], ["courier", "The ovens glowed like lanterns.", "The town gathered with warm mittens.", "The companions continue their journey."]],
      [["notes", "They shared the winter cake.", "Snow returned, soft and ordinary.", "They shared the winter cake. Snow returned, soft and ordinary."], ["courier", "They shared the winter cake.", "Snow returned, soft and ordinary.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "garden-of-small-doors-4", title: "Garden of Small Doors", subtitle: "04 / The Moonseed Door",
    sky: "#3f4938", ground: "#778264", coat: "#d99168",
    pages: [
      [["garden", "A moonseed sprouted a doorway.", "It opened only after dark.", "A moonseed sprouted a doorway. It opened only after dark."], ["courier", "A moonseed sprouted a doorway.", "It opened only after dark.", "The companions continue their journey."]],
      [["courier", "Lena brought a thimble of water.", "The tiny gardener brought a map.", "Lena brought a thimble of water. The tiny gardener brought a map."], ["courier", "Lena brought a thimble of water.", "The tiny gardener brought a map.", "The companions continue their journey."]],
      [["letter", "The map showed the moon’s garden.", "One bed had been left empty.", "The map showed the moon’s garden. One bed had been left empty."], ["courier", "The map showed the moon’s garden.", "One bed had been left empty.", "The companions continue their journey."]],
      [["bridge", "They planted a seed together.", "Its roots glowed through the soil.", "They planted a seed together. Its roots glowed through the soil."], ["courier", "They planted a seed together.", "Its roots glowed through the soil.", "The companions continue their journey."]],
      [["notes", "A silver flower opened at dawn.", "The little door stayed ajar.", "A silver flower opened at dawn. The little door stayed ajar."], ["courier", "A silver flower opened at dawn.", "The little door stayed ajar.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "stationery-sea-3", title: "Stationery Sea", subtitle: "03 / The Postcard Whale",
    sky: "#394553", ground: "#73808b", coat: "#d29b70",
    pages: [
      [["bridge", "A whale surfaced beneath the pier.", "Postcards covered its back.", "A whale surfaced beneath the pier. Postcards covered its back."], ["courier", "A whale surfaced beneath the pier.", "Postcards covered its back.", "The companions continue their journey."]],
      [["courier", "Pip read the nearest one aloud.", "The whale turned toward the sound.", "Pip read the nearest one aloud. The whale turned toward the sound."], ["courier", "Pip read the nearest one aloud.", "The whale turned toward the sound.", "The companions continue their journey."]],
      [["letter", "Each card described a faraway place.", "The whale had never traveled.", "Each card described a faraway place. The whale had never traveled."], ["courier", "Each card described a faraway place.", "The whale had never traveled.", "The companions continue their journey."]],
      [["cloud", "Pip drew a map on its fin.", "The whale sang a thank you.", "Pip drew a map on its fin. The whale sang a thank you."], ["courier", "Pip drew a map on its fin.", "The whale sang a thank you.", "The companions continue their journey."]],
      [["notes", "It carried the postcards onward.", "The sea kept the melody.", "It carried the postcards onward. The sea kept the melody."], ["courier", "It carried the postcards onward.", "The sea kept the melody.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "mountain-tea-line-4", title: "Mountain Tea Line", subtitle: "04 / The Warm Snowman",
    sky: "#4b3d40", ground: "#826d62", coat: "#d6a566",
    pages: [
      [["cloud", "A snowman boarded the tea train.", "He carried a hot water bottle.", "A snowman boarded the tea train. He carried a hot water bottle."], ["courier", "A snowman boarded the tea train.", "He carried a hot water bottle.", "The companions continue their journey."]],
      [["courier", "Hana found him a shaded seat.", "The kettle offered a tiny cup.", "Hana found him a shaded seat. The kettle offered a tiny cup."], ["courier", "Hana found him a shaded seat.", "The kettle offered a tiny cup.", "The companions continue their journey."]],
      [["letter", "His ticket read: SUMMER VALLEY.", "He had never seen a flower.", "His ticket read: SUMMER VALLEY. He had never seen a flower."], ["courier", "His ticket read: SUMMER VALLEY.", "He had never seen a flower.", "The companions continue their journey."]],
      [["bridge", "They crossed the mountain pass.", "Spring scents slipped through the window.", "They crossed the mountain pass. Spring scents slipped through the window."], ["courier", "They crossed the mountain pass.", "Spring scents slipped through the window.", "The companions continue their journey."]],
      [["notes", "The snowman stepped off smiling.", "A snowflake melted in his pocket.", "The snowman stepped off smiling. A snowflake melted in his pocket."], ["courier", "The snowman stepped off smiling.", "A snowflake melted in his pocket.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "blue-hour-observatory-4", title: "Blue Hour Observatory", subtitle: "04 / The Sky’s Back Room",
    sky: "#29334f", ground: "#5f6688", coat: "#d39a69",
    pages: [
      [["notes", "Ari found a door in the star chart.", "It opened behind the night sky.", "Ari found a door in the star chart. It opened behind the night sky."], ["courier", "Ari found a door in the star chart.", "It opened behind the night sky.", "The companions continue their journey."]],
      [["courier", "The observatory clock paused.", "Ari stepped carefully through.", "The observatory clock paused. Ari stepped carefully through."], ["courier", "The observatory clock paused.", "Ari stepped carefully through.", "The companions continue their journey."]],
      [["house", "The stars were hanging lanterns.", "Someone had swept the dark floor.", "The stars were hanging lanterns. Someone had swept the dark floor."], ["courier", "The stars were hanging lanterns.", "Someone had swept the dark floor.", "The companions continue their journey."]],
      [["letter", "A note read: TAKE ONE CONSTELLATION.", "Ari chose the smallest.", "A note read: TAKE ONE CONSTELLATION. Ari chose the smallest."], ["courier", "A note read: TAKE ONE CONSTELLATION.", "Ari chose the smallest.", "The companions continue their journey."]],
      [["bridge", "Back home, the stars looked brighter.", "The sky’s door clicked shut.", "Back home, the stars looked brighter. The sky’s door clicked shut."], ["courier", "Back home, the stars looked brighter.", "The sky’s door clicked shut.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "calypso-7", title: "Calypso", subtitle: "07 / The Storm Archive",
    sky: "#173f58", ground: "#397d83", coat: "#ee9b62",
    pages: [
      [["cloud", "The storm carried old voices.", "The lighthouse windows trembled.", "The storm carried old voices. The lighthouse windows trembled."], ["courier", "The storm carried old voices.", "The lighthouse windows trembled.", "The companions continue their journey."]],
      [["courier", "Mara climbed to the archive.", "Her lantern dimmed with each step.", "Mara climbed to the archive. Her lantern dimmed with each step."], ["courier", "Mara climbed to the archive.", "Her lantern dimmed with each step.", "The companions continue their journey."]],
      [["letter", "A logbook named every storm.", "One page had been torn away.", "A logbook named every storm. One page had been torn away."], ["courier", "A logbook named every storm.", "One page had been torn away.", "The companions continue their journey."]],
      [["bridge", "She sang into the open book.", "The missing page returned as rain.", "She sang into the open book. The missing page returned as rain."], ["courier", "She sang into the open book.", "The missing page returned as rain.", "The companions continue their journey."]],
      [["notes", "The storm passed before dawn.", "Its last rumble sounded like thanks.", "The storm passed before dawn. Its last rumble sounded like thanks."], ["courier", "The storm passed before dawn.", "Its last rumble sounded like thanks.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "calypso-8", title: "Calypso", subtitle: "08 / The Keeper’s Key",
    sky: "#173f58", ground: "#397d83", coat: "#ee9b62",
    pages: [
      [["house", "The lighthouse keeper left a key.", "It fit no lock on the island.", "The lighthouse keeper left a key. It fit no lock on the island."], ["courier", "The lighthouse keeper left a key.", "It fit no lock on the island.", "The companions continue their journey."]],
      [["courier", "Mara followed its warmth inland.", "The silver reeds parted.", "Mara followed its warmth inland. The silver reeds parted."], ["courier", "Mara followed its warmth inland.", "The silver reeds parted.", "The companions continue their journey."]],
      [["letter", "A door stood beneath a hill.", "The key began to sing.", "A door stood beneath a hill. The key began to sing."], ["courier", "A door stood beneath a hill.", "The key began to sing.", "The companions continue their journey."]],
      [["bridge", "Behind it, an empty lantern room", "looked out upon a second sea.", "Behind it, an empty lantern room looked out upon a second sea."], ["courier", "Behind it, an empty lantern room", "looked out upon a second sea.", "The companions continue their journey."]],
      [["notes", "The keeper told her the truth.", "The island had a twin.", "The keeper told her the truth. The island had a twin."], ["courier", "The keeper told her the truth.", "The island had a twin.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "calypso-9", title: "Calypso", subtitle: "09 / Across the Second Sea",
    sky: "#173f58", ground: "#397d83", coat: "#ee9b62",
    pages: [
      [["bridge", "Mara launched the little boat.", "Two islands hummed in answer.", "Mara launched the little boat. Two islands hummed in answer."], ["courier", "Mara launched the little boat.", "Two islands hummed in answer.", "The companions continue their journey."]],
      [["courier", "The storm line opened briefly.", "She rowed toward the far light.", "The storm line opened briefly. She rowed toward the far light."], ["courier", "The storm line opened briefly.", "She rowed toward the far light.", "The companions continue their journey."]],
      [["house", "A second lighthouse stood dark.", "Its keeper’s chair was still warm.", "A second lighthouse stood dark. Its keeper’s chair was still warm."], ["courier", "A second lighthouse stood dark.", "Its keeper’s chair was still warm.", "The companions continue their journey."]],
      [["letter", "A note lay beside the lamp:", "WE HEARD YOU SING.", "A note lay beside the lamp: WE HEARD YOU SING."], ["courier", "A note lay beside the lamp:", "WE HEARD YOU SING.", "The companions continue their journey."]],
      [["notes", "Mara lit the beacon again.", "Both shores glowed together.", "Mara lit the beacon again. Both shores glowed together."], ["courier", "Mara lit the beacon again.", "Both shores glowed together.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "calypso-10", title: "Calypso", subtitle: "10 / The Tide Between Us",
    sky: "#173f58", ground: "#397d83", coat: "#ee9b62",
    pages: [
      [["cloud", "The sea rose between the islands.", "No boat could cross the tide.", "The sea rose between the islands. No boat could cross the tide."], ["courier", "The sea rose between the islands.", "No boat could cross the tide.", "The companions continue their journey."]],
      [["courier", "Mara tuned the old bell.", "The note shook the lighthouse glass.", "Mara tuned the old bell. The note shook the lighthouse glass."], ["courier", "Mara tuned the old bell.", "The note shook the lighthouse glass.", "The companions continue their journey."]],
      [["bridge", "Across the water, a light replied.", "The tide began to turn.", "Across the water, a light replied. The tide began to turn."], ["courier", "Across the water, a light replied.", "The tide began to turn.", "The companions continue their journey."]],
      [["letter", "The other keeper sent a message:", "SING THE LAST VERSE.", "The other keeper sent a message: SING THE LAST VERSE."], ["courier", "The other keeper sent a message:", "SING THE LAST VERSE.", "The companions continue their journey."]],
      [["notes", "Mara sang toward the horizon.", "A path appeared beneath the waves.", "Mara sang toward the horizon. A path appeared beneath the waves."], ["courier", "Mara sang toward the horizon.", "A path appeared beneath the waves.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "foxglove-ferry-2", title: "Foxglove Ferry", subtitle: "02 / The River That Forgot",
    sky: "#35473f", ground: "#72856b", coat: "#d58a60",
    pages: [
      [["bridge", "The river forgot which way to flow.", "Toma’s ferry drifted in circles.", "The river forgot which way to flow. Toma’s ferry drifted in circles."], ["courier", "The river forgot which way to flow.", "Toma’s ferry drifted in circles.", "The companions continue their journey."]],
      [["courier", "A passenger brought a compass.", "Its needle pointed to a willow.", "A passenger brought a compass. Its needle pointed to a willow."], ["courier", "A passenger brought a compass.", "Its needle pointed to a willow.", "The companions continue their journey."]],
      [["letter", "In its roots, a small stream slept.", "It needed the sound of rain.", "In its roots, a small stream slept. It needed the sound of rain."], ["courier", "In its roots, a small stream slept.", "It needed the sound of rain.", "The companions continue their journey."]],
      [["cloud", "Toma tapped the ferry roof.", "The clouds gathered overhead.", "Toma tapped the ferry roof. The clouds gathered overhead."], ["courier", "Toma tapped the ferry roof.", "The clouds gathered overhead.", "The companions continue their journey."]],
      [["notes", "The river found its way again.", "Foxgloves nodded along the bank.", "The river found its way again. Foxgloves nodded along the bank."], ["courier", "The river found its way again.", "Foxgloves nodded along the bank.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "thimble-moon-2", title: "Thimble Moon", subtitle: "02 / The Silver Thread",
    sky: "#353958", ground: "#666b91", coat: "#e6ad6f",
    pages: [
      [["notes", "The spark in Pippa’s thimble", "began pulling a silver thread.", "The spark in Pippa’s thimble began pulling a silver thread."], ["courier", "The spark in Pippa’s thimble", "began pulling a silver thread.", "The companions continue their journey."]],
      [["courier", "She followed it past the attic.", "It led to an old sewing box.", "She followed it past the attic. It led to an old sewing box."], ["courier", "She followed it past the attic.", "It led to an old sewing box.", "The companions continue their journey."]],
      [["letter", "A star had dropped its constellation.", "The thread marked the empty place.", "A star had dropped its constellation. The thread marked the empty place."], ["courier", "A star had dropped its constellation.", "The thread marked the empty place.", "The companions continue their journey."]],
      [["bridge", "Pippa stitched the pattern in sky.", "The stars leaned close to watch.", "Pippa stitched the pattern in sky. The stars leaned close to watch."], ["courier", "Pippa stitched the pattern in sky.", "The stars leaned close to watch.", "The companions continue their journey."]],
      [["house", "The spark returned to its friends.", "Her thimble glimmered at night.", "The spark returned to its friends. Her thimble glimmered at night."], ["courier", "The spark returned to its friends.", "Her thimble glimmered at night.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "petal-clockmakers-2", title: "Petal Clockmakers", subtitle: "02 / The Late Blossom",
    sky: "#434451", ground: "#7c806d", coat: "#d59a69",
    pages: [
      [["garden", "The tulip clock ran three days late.", "Spring waited at the garden gate.", "The tulip clock ran three days late. Spring waited at the garden gate."], ["courier", "The tulip clock ran three days late.", "Spring waited at the garden gate.", "The companions continue their journey."]],
      [["courier", "Mika found pollen in its gears.", "A bee had built a tiny nest.", "Mika found pollen in its gears. A bee had built a tiny nest."], ["courier", "Mika found pollen in its gears.", "A bee had built a tiny nest.", "The companions continue their journey."]],
      [["letter", "The bee’s note read: PLEASE WAIT.", "The blossom was not ready.", "The bee’s note read: PLEASE WAIT. The blossom was not ready."], ["courier", "The bee’s note read: PLEASE WAIT.", "The blossom was not ready.", "The companions continue their journey."]],
      [["bridge", "They slowed the clock together.", "The petals opened on their own.", "They slowed the clock together. The petals opened on their own."], ["courier", "They slowed the clock together.", "The petals opened on their own.", "The companions continue their journey."]],
      [["notes", "Spring entered at its own pace.", "The tulip kept good time afterward.", "Spring entered at its own pace. The tulip kept good time afterward."], ["courier", "Spring entered at its own pace.", "The tulip kept good time afterward.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "ink-and-embers-2", title: "Ink and Embers", subtitle: "02 / The Typewriter Bird",
    sky: "#463b43", ground: "#81686c", coat: "#df9d62",
    pages: [
      [["letter", "A typewriter pecked out one word.", "The ink bird had gone missing.", "A typewriter pecked out one word. The ink bird had gone missing."], ["courier", "A typewriter pecked out one word.", "The ink bird had gone missing.", "The companions continue their journey."]],
      [["courier", "Rae followed black footprints", "through the quiet print shop.", "Rae followed black footprints through the quiet print shop."], ["courier", "Rae followed black footprints", "through the quiet print shop.", "The companions continue their journey."]],
      [["house", "A bird nested in the press.", "Its nest was made of old drafts.", "A bird nested in the press. Its nest was made of old drafts."], ["courier", "A bird nested in the press.", "Its nest was made of old drafts.", "The companions continue their journey."]],
      [["bridge", "They printed a page of sky.", "The ink bird flew through it.", "They printed a page of sky. The ink bird flew through it."], ["courier", "They printed a page of sky.", "The ink bird flew through it.", "The companions continue their journey."]],
      [["notes", "The typewriter typed GOODBYE.", "Rae saved the draft in a drawer.", "The typewriter typed GOODBYE. Rae saved the draft in a drawer."], ["courier", "The typewriter typed GOODBYE.", "Rae saved the draft in a drawer.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "seven-window-hotel-2", title: "Seven Window Hotel", subtitle: "02 / The Room That Moved",
    sky: "#39354a", ground: "#706580", coat: "#d6ad73",
    pages: [
      [["house", "Room four moved down the hall.", "The guests were still asleep.", "Room four moved down the hall. The guests were still asleep."], ["courier", "Room four moved down the hall.", "The guests were still asleep.", "The companions continue their journey."]],
      [["courier", "The bellhop followed its window.", "It showed a different season.", "The bellhop followed its window. It showed a different season."], ["courier", "The bellhop followed its window.", "It showed a different season.", "The companions continue their journey."]],
      [["letter", "A note beneath the door read:", "I MISS THE MOUNTAINS.", "A note beneath the door read: I MISS THE MOUNTAINS."], ["courier", "A note beneath the door read:", "I MISS THE MOUNTAINS.", "The companions continue their journey."]],
      [["bridge", "They rolled the room toward the hills.", "The carpet rippled like a road.", "They rolled the room toward the hills. The carpet rippled like a road."], ["courier", "They rolled the room toward the hills.", "The carpet rippled like a road.", "The companions continue their journey."]],
      [["notes", "Room four settled at the view.", "The guests woke to fresh snow.", "Room four settled at the view. The guests woke to fresh snow."], ["courier", "Room four settled at the view.", "The guests woke to fresh snow.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "river-of-small-lights-2", title: "River of Small Lights", subtitle: "02 / The Lantern Keeper",
    sky: "#26374c", ground: "#557182", coat: "#e29b65",
    pages: [
      [["cloud", "The little river lights went dark.", "Bo’s map had no stars.", "The little river lights went dark. Bo’s map had no stars."], ["courier", "The little river lights went dark.", "Bo’s map had no stars.", "The companions continue their journey."]],
      [["courier", "A child offered a paper lantern.", "It held one glowing word.", "A child offered a paper lantern. It held one glowing word."], ["courier", "A child offered a paper lantern.", "It held one glowing word.", "The companions continue their journey."]],
      [["letter", "The word was REMEMBER.", "Bo read it to the water.", "The word was REMEMBER. Bo read it to the water."], ["courier", "The word was REMEMBER.", "Bo read it to the water.", "The companions continue their journey."]],
      [["bridge", "Lights woke beneath the bridge.", "They followed the river downstream.", "Lights woke beneath the bridge. They followed the river downstream."], ["courier", "Lights woke beneath the bridge.", "They followed the river downstream.", "The companions continue their journey."]],
      [["notes", "The sea welcomed each one.", "Bo drew stars on the map.", "The sea welcomed each one. Bo drew stars on the map."], ["courier", "The sea welcomed each one.", "Bo drew stars on the map.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "amber-umbrella-club-2", title: "Amber Umbrella Club", subtitle: "02 / The Dry Afternoon",
    sky: "#4d3d4a", ground: "#8a6675", coat: "#e5bd63",
    pages: [
      [["cloud", "The autumn rain did not come.", "The old square cracked with heat.", "The autumn rain did not come. The old square cracked with heat."], ["courier", "The autumn rain did not come.", "The old square cracked with heat.", "The companions continue their journey."]],
      [["courier", "Mara opened the yellow umbrella.", "A small shade gathered beneath.", "Mara opened the yellow umbrella. A small shade gathered beneath."], ["courier", "Mara opened the yellow umbrella.", "A small shade gathered beneath.", "The companions continue their journey."]],
      [["letter", "The seed packets whispered:", "WE NEED A LITTLE WEATHER.", "The seed packets whispered: WE NEED A LITTLE WEATHER."], ["courier", "The seed packets whispered:", "WE NEED A LITTLE WEATHER.", "The companions continue their journey."]],
      [["garden", "The club carried water together.", "The fountain began to sing.", "The club carried water together. The fountain began to sing."], ["courier", "The club carried water together.", "The fountain began to sing.", "The companions continue their journey."]],
      [["notes", "A soft shower crossed the square.", "The umbrella stayed open anyway.", "A soft shower crossed the square. The umbrella stayed open anyway."], ["courier", "A soft shower crossed the square.", "The umbrella stayed open anyway.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "teacup-foxes-2", title: "Teacup Foxes", subtitle: "02 / The Sugar-Cube Stair",
    sky: "#51414b", ground: "#85707b", coat: "#d99163",
    pages: [
      [["house", "The foxes’ teacup had no stairs.", "The button rent was overdue.", "The foxes’ teacup had no stairs. The button rent was overdue."], ["courier", "The foxes’ teacup had no stairs.", "The button rent was overdue.", "The companions continue their journey."]],
      [["courier", "Niko stacked sugar cubes carefully.", "A fox tested the first step.", "Niko stacked sugar cubes carefully. A fox tested the first step."], ["courier", "Niko stacked sugar cubes carefully.", "A fox tested the first step.", "The companions continue their journey."]],
      [["letter", "A tiny note said: TOO SWEET.", "The foxes wanted something sturdier.", "A tiny note said: TOO SWEET. The foxes wanted something sturdier."], ["courier", "A tiny note said: TOO SWEET.", "The foxes wanted something sturdier.", "The companions continue their journey."]],
      [["bridge", "They built with old matchsticks.", "Niko tied each joint with thread.", "They built with old matchsticks. Niko tied each joint with thread."], ["courier", "They built with old matchsticks.", "Niko tied each joint with thread.", "The companions continue their journey."]],
      [["notes", "The stair reached the cupboard.", "The foxes paid in blue buttons.", "The stair reached the cupboard. The foxes paid in blue buttons."], ["courier", "The stair reached the cupboard.", "The foxes paid in blue buttons.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "cedar-and-crow-2", title: "Cedar and Crow", subtitle: "02 / The Acorn Winter",
    sky: "#343b32", ground: "#6f795e", coat: "#c77d55",
    pages: [
      [["cloud", "Winter came before the acorns grew.", "The crow hid the last one.", "Winter came before the acorns grew. The crow hid the last one."], ["courier", "Winter came before the acorns grew.", "The crow hid the last one.", "The companions continue their journey."]],
      [["courier", "The fox searched beneath the roots.", "A mouse had borrowed it.", "The fox searched beneath the roots. A mouse had borrowed it."], ["courier", "The fox searched beneath the roots.", "A mouse had borrowed it.", "The companions continue their journey."]],
      [["letter", "The mouse left a map in return.", "It showed a sunny hillside.", "The mouse left a map in return. It showed a sunny hillside."], ["courier", "The mouse left a map in return.", "It showed a sunny hillside.", "The companions continue their journey."]],
      [["garden", "They planted the acorn together.", "The snow made room around it.", "They planted the acorn together. The snow made room around it."], ["courier", "They planted the acorn together.", "The snow made room around it.", "The companions continue their journey."]],
      [["notes", "Spring found the tiny shoot.", "The crow watched from its branch.", "Spring found the tiny shoot. The crow watched from its branch."], ["courier", "Spring found the tiny shoot.", "The crow watched from its branch.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "pocket-sized-palace-2", title: "Pocket Sized Palace", subtitle: "02 / The Royal Napkin",
    sky: "#44394f", ground: "#796780", coat: "#e0b273",
    pages: [
      [["letter", "The royal napkin blew away.", "It covered half the courtyard.", "The royal napkin blew away. It covered half the courtyard."], ["courier", "The royal napkin blew away.", "It covered half the courtyard.", "The companions continue their journey."]],
      [["courier", "Toma followed the blue hem.", "It caught on a desk corner.", "Toma followed the blue hem. It caught on a desk corner."], ["courier", "Toma followed the blue hem.", "It caught on a desk corner.", "The companions continue their journey."]],
      [["bridge", "The cloth had become a sail.", "The palace guards climbed aboard.", "The cloth had become a sail. The palace guards climbed aboard."], ["courier", "The cloth had become a sail.", "The palace guards climbed aboard.", "The companions continue their journey."]],
      [["house", "A breeze carried them home.", "The queen pinned it with a bead.", "A breeze carried them home. The queen pinned it with a bead."], ["courier", "A breeze carried them home.", "The queen pinned it with a bead.", "The companions continue their journey."]],
      [["notes", "The napkin stayed at the table.", "The palace gained a tiny mast.", "The napkin stayed at the table. The palace gained a tiny mast."], ["courier", "The napkin stayed at the table.", "The palace gained a tiny mast.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "mountain-tea-line-5", title: "Mountain Tea Line", subtitle: "05 / The Echo Cup",
    sky: "#4b3d40", ground: "#826d62", coat: "#d6a566",
    pages: [
      [["house", "A cup echoed each passenger’s wish.", "Hana heard one from the empty seat.", "A cup echoed each passenger’s wish. Hana heard one from the empty seat."], ["courier", "A cup echoed each passenger’s wish.", "Hana heard one from the empty seat.", "The companions continue their journey."]],
      [["courier", "She poured tea for the echo.", "The steam formed a little map.", "She poured tea for the echo. The steam formed a little map."], ["courier", "She poured tea for the echo.", "The steam formed a little map.", "The companions continue their journey."]],
      [["letter", "It led to a cabin in the pines.", "A kettle waited by the door.", "It led to a cabin in the pines. A kettle waited by the door."], ["courier", "It led to a cabin in the pines.", "A kettle waited by the door.", "The companions continue their journey."]],
      [["bridge", "The owner returned at twilight.", "The echo became a greeting.", "The owner returned at twilight. The echo became a greeting."], ["courier", "The owner returned at twilight.", "The echo became a greeting.", "The companions continue their journey."]],
      [["notes", "The train left two cups behind.", "Both stayed warm until morning.", "The train left two cups behind. Both stayed warm until morning."], ["courier", "The train left two cups behind.", "Both stayed warm until morning.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "little-weather-office-4", title: "Little Weather Office", subtitle: "04 / The Rain Check",
    sky: "#34455b", ground: "#6c8294", coat: "#e0b267",
    pages: [
      [["cloud", "A cloud filed a rain check.", "The desert had not seen rain in years.", "A cloud filed a rain check. The desert had not seen rain in years."], ["courier", "A cloud filed a rain check.", "The desert had not seen rain in years.", "The companions continue their journey."]],
      [["courier", "Mira carried the form south.", "The cloud rode in her satchel.", "Mira carried the form south. The cloud rode in her satchel."], ["courier", "Mira carried the form south.", "The cloud rode in her satchel.", "The companions continue their journey."]],
      [["letter", "The desert replied with a drawing", "of a garden beneath the dunes.", "The desert replied with a drawing of a garden beneath the dunes."], ["courier", "The desert replied with a drawing", "of a garden beneath the dunes.", "The companions continue their journey."]],
      [["bridge", "They opened the sky together.", "Rain found the buried seeds.", "They opened the sky together. Rain found the buried seeds."], ["courier", "They opened the sky together.", "Rain found the buried seeds.", "The companions continue their journey."]],
      [["notes", "A green path crossed the sand.", "The office stamped the request DONE.", "A green path crossed the sand. The office stamped the request DONE."], ["courier", "A green path crossed the sand.", "The office stamped the request DONE.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "harbor-of-sleeping-boats-5", title: "Harbor of Sleeping Boats", subtitle: "05 / The Morning Sail",
    sky: "#314d5a", ground: "#68818a", coat: "#d5a56c",
    pages: [
      [["bridge", "Every boat dreamed of the same shore.", "Nessa checked the old charts.", "Every boat dreamed of the same shore. Nessa checked the old charts."], ["courier", "Every boat dreamed of the same shore.", "Nessa checked the old charts.", "The companions continue their journey."]],
      [["courier", "The harbor was ready to sail.", "Only one anchor held them.", "The harbor was ready to sail. Only one anchor held them."], ["courier", "The harbor was ready to sail.", "Only one anchor held them.", "The companions continue their journey."]],
      [["letter", "A note was tied to its chain:", "LET THE MORNING CHOOSE.", "A note was tied to its chain: LET THE MORNING CHOOSE."], ["courier", "A note was tied to its chain:", "LET THE MORNING CHOOSE.", "The companions continue their journey."]],
      [["cloud", "Dawn wind lifted every sail.", "The boats drifted as one.", "Dawn wind lifted every sail. The boats drifted as one."], ["courier", "Dawn wind lifted every sail.", "The boats drifted as one.", "The companions continue their journey."]],
      [["notes", "They reached a quiet cove.", "The harbor dreamed of home.", "They reached a quiet cove. The harbor dreamed of home."], ["courier", "They reached a quiet cove.", "The harbor dreamed of home.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "calypso-11", title: "Calypso", subtitle: "11 / The Path of Blue Glass",
    sky: "#173f58", ground: "#397d83", coat: "#ee9b62",
    pages: [
      [["bridge", "The tide path hardened to glass.", "Mara saw stars beneath her feet.", "The tide path hardened to glass. Mara saw stars beneath her feet."], ["courier", "The tide path hardened to glass.", "Mara saw stars beneath her feet.", "The companions continue their journey."]],
      [["courier", "She crossed with the lighthouse keeper.", "Their lanterns made twin reflections.", "She crossed with the lighthouse keeper. Their lanterns made twin reflections."], ["courier", "She crossed with the lighthouse keeper.", "Their lanterns made twin reflections.", "The companions continue their journey."]],
      [["letter", "At midspan, a message appeared:", "THE SONG IS OLDER THAN THE ISLAND.", "At midspan, a message appeared: THE SONG IS OLDER THAN THE ISLAND."], ["courier", "At midspan, a message appeared:", "THE SONG IS OLDER THAN THE ISLAND.", "The companions continue their journey."]],
      [["house", "A shell door opened in the reef.", "Inside, the first note still rang.", "A shell door opened in the reef. Inside, the first note still rang."], ["courier", "A shell door opened in the reef.", "Inside, the first note still rang.", "The companions continue their journey."]],
      [["notes", "Mara carried it back to shore.", "The island answered in harmony.", "Mara carried it back to shore. The island answered in harmony."], ["courier", "Mara carried it back to shore.", "The island answered in harmony.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "calypso-12", title: "Calypso", subtitle: "12 / The First Singer",
    sky: "#173f58", ground: "#397d83", coat: "#ee9b62",
    pages: [
      [["house", "The shell room held a portrait.", "The first keeper had Mara’s eyes.", "The shell room held a portrait. The first keeper had Mara’s eyes."], ["courier", "The shell room held a portrait.", "The first keeper had Mara’s eyes.", "The companions continue their journey."]],
      [["courier", "The lighthouse keeper found a journal.", "Its pages were written in song.", "The lighthouse keeper found a journal. Its pages were written in song."], ["courier", "The lighthouse keeper found a journal.", "Its pages were written in song.", "The companions continue their journey."]],
      [["letter", "The final line read:", "A SONG LIVES WHEN IT IS SHARED.", "The final line read: A SONG LIVES WHEN IT IS SHARED."], ["courier", "The final line read:", "A SONG LIVES WHEN IT IS SHARED.", "The companions continue their journey."]],
      [["bridge", "Mara sang beside the old portrait.", "The two islands joined the chorus.", "Mara sang beside the old portrait. The two islands joined the chorus."], ["courier", "Mara sang beside the old portrait.", "The two islands joined the chorus.", "The companions continue their journey."]],
      [["notes", "Across the sea, a new light woke.", "The song found another listener.", "Across the sea, a new light woke. The song found another listener."], ["courier", "Across the sea, a new light woke.", "The song found another listener.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "calypso-13", title: "Calypso", subtitle: "13 / The Third Light",
    sky: "#173f58", ground: "#397d83", coat: "#ee9b62",
    pages: [
      [["cloud", "A third light blinked beyond the storm.", "Neither island knew its shore.", "A third light blinked beyond the storm. Neither island knew its shore."], ["courier", "A third light blinked beyond the storm.", "Neither island knew its shore.", "The companions continue their journey."]],
      [["courier", "Mara packed the old tuning fork.", "The keeper brought the journal.", "Mara packed the old tuning fork. The keeper brought the journal."], ["courier", "Mara packed the old tuning fork.", "The keeper brought the journal.", "The companions continue their journey."]],
      [["bridge", "The sea opened a narrow channel.", "A lantern bobbed toward them.", "The sea opened a narrow channel. A lantern bobbed toward them."], ["courier", "The sea opened a narrow channel.", "A lantern bobbed toward them.", "The companions continue their journey."]],
      [["letter", "A stranger called from the boat:", "I FOLLOWED YOUR SONG.", "A stranger called from the boat: I FOLLOWED YOUR SONG."], ["courier", "A stranger called from the boat:", "I FOLLOWED YOUR SONG.", "The companions continue their journey."]],
      [["notes", "Mara welcomed them ashore.", "Calypso made room for one more.", "Mara welcomed them ashore. Calypso made room for one more."], ["courier", "Mara welcomed them ashore.", "Calypso made room for one more.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "calypso-14", title: "Calypso", subtitle: "14 / The Shared Beacon",
    sky: "#173f58", ground: "#397d83", coat: "#ee9b62",
    pages: [
      [["house", "The stranger carried a dark lantern.", "Its flame had gone missing.", "The stranger carried a dark lantern. Its flame had gone missing."], ["courier", "The stranger carried a dark lantern.", "Its flame had gone missing.", "The companions continue their journey."]],
      [["courier", "Mara tuned the bell to its glass.", "The island hummed a steady note.", "Mara tuned the bell to its glass. The island hummed a steady note."], ["courier", "Mara tuned the bell to its glass.", "The island hummed a steady note.", "The companions continue their journey."]],
      [["bridge", "Both keepers answered from across the sea.", "Three lights rose over the water.", "Both keepers answered from across the sea. Three lights rose over the water."], ["courier", "Both keepers answered from across the sea.", "Three lights rose over the water.", "The companions continue their journey."]],
      [["letter", "The stranger’s map showed more shores.", "Each marked with a little star.", "The stranger’s map showed more shores. Each marked with a little star."], ["courier", "The stranger’s map showed more shores.", "Each marked with a little star.", "The companions continue their journey."]],
      [["notes", "They set a course together.", "The beacon shone for every coast.", "They set a course together. The beacon shone for every coast."], ["courier", "They set a course together.", "The beacon shone for every coast.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "foxglove-ferry-3", title: "Foxglove Ferry", subtitle: "03 / The Ferry Bell",
    sky: "#35473f", ground: "#72856b", coat: "#d58a60",
    pages: [
      [["bridge", "The ferry bell rang on its own.", "Toma checked the empty deck.", "The ferry bell rang on its own. Toma checked the empty deck."], ["courier", "The ferry bell rang on its own.", "Toma checked the empty deck.", "The companions continue their journey."]],
      [["courier", "A foxglove petal clung to the rope.", "It pointed upriver.", "A foxglove petal clung to the rope. It pointed upriver."], ["courier", "A foxglove petal clung to the rope.", "It pointed upriver.", "The companions continue their journey."]],
      [["letter", "The note tied beneath it said:", "THE LAST FERRY IS STILL COMING.", "The note tied beneath it said: THE LAST FERRY IS STILL COMING."], ["courier", "The note tied beneath it said:", "THE LAST FERRY IS STILL COMING.", "The companions continue their journey."]],
      [["cloud", "A small boat emerged from the mist.", "Its lantern held a familiar glow.", "A small boat emerged from the mist. Its lantern held a familiar glow."], ["courier", "A small boat emerged from the mist.", "Its lantern held a familiar glow.", "The companions continue their journey."]],
      [["notes", "Toma rang the bell once back.", "The river carried both boats home.", "Toma rang the bell once back. The river carried both boats home."], ["courier", "Toma rang the bell once back.", "The river carried both boats home.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "thimble-moon-3", title: "Thimble Moon", subtitle: "03 / The Attic Observatory",
    sky: "#353958", ground: "#666b91", coat: "#e6ad6f",
    pages: [
      [["notes", "Pippa found a star map in a hem.", "It led to the roof’s old hatch.", "Pippa found a star map in a hem. It led to the roof’s old hatch."], ["courier", "Pippa found a star map in a hem.", "It led to the roof’s old hatch.", "The companions continue their journey."]],
      [["courier", "The attic held a brass telescope.", "Its eyepiece fit her thimble.", "The attic held a brass telescope. Its eyepiece fit her thimble."], ["courier", "The attic held a brass telescope.", "Its eyepiece fit her thimble.", "The companions continue their journey."]],
      [["letter", "A star had left a tiny note:", "LOOK FOR THE SPACE BETWEEN US.", "A star had left a tiny note: LOOK FOR THE SPACE BETWEEN US."], ["courier", "A star had left a tiny note:", "LOOK FOR THE SPACE BETWEEN US.", "The companions continue their journey."]],
      [["bridge", "Pippa focused on the dark gap.", "A whole little moon appeared.", "Pippa focused on the dark gap. A whole little moon appeared."], ["courier", "Pippa focused on the dark gap.", "A whole little moon appeared.", "The companions continue their journey."]],
      [["house", "She named it Button Moon.", "It shone through the attic glass.", "She named it Button Moon. It shone through the attic glass."], ["courier", "She named it Button Moon.", "It shone through the attic glass.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "little-weather-office-5", title: "Little Weather Office", subtitle: "05 / The Wind Archive",
    sky: "#34455b", ground: "#6c8294", coat: "#e0b267",
    pages: [
      [["house", "A drawer in the office whispered.", "Every stored wind had a name.", "A drawer in the office whispered. Every stored wind had a name."], ["courier", "A drawer in the office whispered.", "Every stored wind had a name.", "The companions continue their journey."]],
      [["courier", "Mira opened the oldest envelope.", "A breeze lifted dust from the ledger.", "Mira opened the oldest envelope. A breeze lifted dust from the ledger."], ["courier", "Mira opened the oldest envelope.", "A breeze lifted dust from the ledger.", "The companions continue their journey."]],
      [["letter", "The wind had been saved for", "a town that no longer existed.", "The wind had been saved for a town that no longer existed."], ["courier", "The wind had been saved for", "a town that no longer existed.", "The companions continue their journey."]],
      [["bridge", "Mira followed its direction west.", "Ruins bloomed with wildflowers.", "Mira followed its direction west. Ruins bloomed with wildflowers."], ["courier", "Mira followed its direction west.", "Ruins bloomed with wildflowers.", "The companions continue their journey."]],
      [["notes", "She let the wind go free.", "The archive made room for spring.", "She let the wind go free. The archive made room for spring."], ["courier", "She let the wind go free.", "The archive made room for spring.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "lantern-postcats-4", title: "Lantern Postcats", subtitle: "04 / The Dawn Delivery",
    sky: "#343650", ground: "#77708b", coat: "#d99569",
    pages: [
      [["courier", "Miso had a letter due at sunrise.", "The lantern tail was almost out.", "Miso had a letter due at sunrise. The lantern tail was almost out."], ["courier", "Miso had a letter due at sunrise.", "The lantern tail was almost out.", "The companions continue their journey."]],
      [["letter", "The address was the first rooftop", "where the postcats ever gathered.", "The address was the first rooftop where the postcats ever gathered."], ["courier", "The address was the first rooftop", "where the postcats ever gathered.", "The companions continue their journey."]],
      [["bridge", "Every cat lit a little spark.", "The old route shone bright again.", "Every cat lit a little spark. The old route shone bright again."], ["courier", "Every cat lit a little spark.", "The old route shone bright again.", "The companions continue their journey."]],
      [["house", "An empty basket waited there.", "It was made for the next courier.", "An empty basket waited there. It was made for the next courier."], ["courier", "An empty basket waited there.", "It was made for the next courier.", "The companions continue their journey."]],
      [["notes", "Miso left the letter inside.", "A new lantern flickered awake.", "Miso left the letter inside. A new lantern flickered awake."], ["courier", "Miso left the letter inside.", "A new lantern flickered awake.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "paper-dragon-post-8", title: "Paper Dragon Post", subtitle: "08 / The Unwritten Stamp",
    sky: "#594451", ground: "#867180", coat: "#dd9e58",
    pages: [
      [["letter", "A letter arrived without a stamp.", "The dragon could not lift it.", "A letter arrived without a stamp. The dragon could not lift it."], ["courier", "A letter arrived without a stamp.", "The dragon could not lift it.", "The companions continue their journey."]],
      [["courier", "Mei found a blank square", "where a picture should have been.", "Mei found a blank square where a picture should have been."], ["courier", "Mei found a blank square", "where a picture should have been.", "The companions continue their journey."]],
      [["cloud", "They asked the mountain for ink.", "The peak offered a drop of rain.", "They asked the mountain for ink. The peak offered a drop of rain."], ["courier", "They asked the mountain for ink.", "The peak offered a drop of rain.", "The companions continue their journey."]],
      [["bridge", "Mei drew a tiny open door.", "The letter grew light enough to fly.", "Mei drew a tiny open door. The letter grew light enough to fly."], ["courier", "Mei drew a tiny open door.", "The letter grew light enough to fly.", "The companions continue their journey."]],
      [["notes", "The stamp showed their route.", "The dragon saved the first copy.", "The stamp showed their route. The dragon saved the first copy."], ["courier", "The stamp showed their route.", "The dragon saved the first copy.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "saltwind-kitchen-8", title: "Saltwind Kitchen", subtitle: "08 / The Kelp Lanterns",
    sky: "#304c5a", ground: "#6c8790", coat: "#d68a63",
    pages: [
      [["cloud", "Green lights drifted below the pier.", "The harbor thought they were stars.", "Green lights drifted below the pier. The harbor thought they were stars."], ["courier", "Green lights drifted below the pier.", "The harbor thought they were stars.", "The companions continue their journey."]],
      [["courier", "Rin took soup out in a skiff.", "The lights gathered at the bow.", "Rin took soup out in a skiff. The lights gathered at the bow."], ["courier", "Rin took soup out in a skiff.", "The lights gathered at the bow.", "The companions continue their journey."]],
      [["letter", "A diver surfaced with a message:", "THE UNDERWATER GARDEN IS LOST.", "A diver surfaced with a message: THE UNDERWATER GARDEN IS LOST."], ["courier", "A diver surfaced with a message:", "THE UNDERWATER GARDEN IS LOST.", "The companions continue their journey."]],
      [["bridge", "They followed the kelp glow downward.", "The garden’s gate was buried in sand.", "They followed the kelp glow downward. The garden’s gate was buried in sand."], ["courier", "They followed the kelp glow downward.", "The garden’s gate was buried in sand.", "The companions continue their journey."]],
      [["notes", "The harbor lit the route home.", "Rin added sea greens to the menu.", "The harbor lit the route home. Rin added sea greens to the menu."], ["courier", "The harbor lit the route home.", "Rin added sea greens to the menu.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "midnight-bakery-7", title: "Midnight Bakery", subtitle: "07 / The Oven with Two Doors",
    sky: "#50394a", ground: "#806173", coat: "#e3ae71",
    pages: [
      [["house", "The old oven grew a second door.", "Warm air smelled of cedar.", "The old oven grew a second door. Warm air smelled of cedar."], ["courier", "The old oven grew a second door.", "Warm air smelled of cedar.", "The companions continue their journey."]],
      [["courier", "Ivo opened it just a little.", "A forest path waited inside.", "Ivo opened it just a little. A forest path waited inside."], ["courier", "Ivo opened it just a little.", "A forest path waited inside.", "The companions continue their journey."]],
      [["letter", "A sign read: ONE LOAF, PLEASE.", "The trees were covered in frost.", "A sign read: ONE LOAF, PLEASE. The trees were covered in frost."], ["courier", "A sign read: ONE LOAF, PLEASE.", "The trees were covered in frost.", "The companions continue their journey."]],
      [["bridge", "The bakery shared its starter.", "The forest gave them winter berries.", "The bakery shared its starter. The forest gave them winter berries."], ["courier", "The bakery shared its starter.", "The forest gave them winter berries.", "The companions continue their journey."]],
      [["notes", "The oven closed before sunrise.", "A pine needle stayed on the sill.", "The oven closed before sunrise. A pine needle stayed on the sill."], ["courier", "The oven closed before sunrise.", "A pine needle stayed on the sill.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "moon-repair-club-7", title: "Moon Repair Club", subtitle: "07 / The Quiet Side",
    sky: "#253751", ground: "#586b8b", coat: "#a3d9ce",
    pages: [
      [["cloud", "The moon had a side with no sound.", "Even the craters held their breath.", "The moon had a side with no sound. Even the craters held their breath."], ["courier", "The moon had a side with no sound.", "Even the craters held their breath.", "The companions continue their journey."]],
      [["courier", "Lio brought the smallest bell.", "It made no noise on Earth either.", "Lio brought the smallest bell. It made no noise on Earth either."], ["courier", "Lio brought the smallest bell.", "It made no noise on Earth either.", "The companions continue their journey."]],
      [["letter", "A note was etched inside it:", "SOME QUIET IS MEANT TO STAY.", "A note was etched inside it: SOME QUIET IS MEANT TO STAY."], ["courier", "A note was etched inside it:", "SOME QUIET IS MEANT TO STAY.", "The companions continue their journey."]],
      [["bridge", "They hung it without ringing.", "The moon’s shadow softened.", "They hung it without ringing. The moon’s shadow softened."], ["courier", "They hung it without ringing.", "The moon’s shadow softened.", "The companions continue their journey."]],
      [["notes", "The quiet side kept its peace.", "Lio watched from the rooftop.", "The quiet side kept its peace. Lio watched from the rooftop."], ["courier", "The quiet side kept its peace.", "Lio watched from the rooftop.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "stationery-sea-4", title: "Stationery Sea", subtitle: "04 / The Envelope Lighthouse",
    sky: "#394553", ground: "#73808b", coat: "#d29b70",
    pages: [
      [["house", "A lighthouse appeared on an envelope.", "Its paper beam swept the shore.", "A lighthouse appeared on an envelope. Its paper beam swept the shore."], ["courier", "A lighthouse appeared on an envelope.", "Its paper beam swept the shore.", "The companions continue their journey."]],
      [["courier", "Pip followed the folded coast.", "Waves turned each page.", "Pip followed the folded coast. Waves turned each page."], ["courier", "Pip followed the folded coast.", "Waves turned each page.", "The companions continue their journey."]],
      [["letter", "The keeper had one request:", "SEND A LETTER TO THE MAINLAND.", "The keeper had one request: SEND A LETTER TO THE MAINLAND."], ["courier", "The keeper had one request:", "SEND A LETTER TO THE MAINLAND.", "The companions continue their journey."]],
      [["bridge", "Pip wrote what the sea remembered.", "The lighthouse folded into a boat.", "Pip wrote what the sea remembered. The lighthouse folded into a boat."], ["courier", "Pip wrote what the sea remembered.", "The lighthouse folded into a boat.", "The companions continue their journey."]],
      [["notes", "The message reached the harbor.", "A reply came back in blue ink.", "The message reached the harbor. A reply came back in blue ink."], ["courier", "The message reached the harbor.", "A reply came back in blue ink.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "mountain-tea-line-6", title: "Mountain Tea Line", subtitle: "06 / The Quiet Car",
    sky: "#4b3d40", ground: "#826d62", coat: "#d6a566",
    pages: [
      [["house", "A new carriage joined the train.", "No wheels made a sound.", "A new carriage joined the train. No wheels made a sound."], ["courier", "A new carriage joined the train.", "No wheels made a sound.", "The companions continue their journey."]],
      [["courier", "Hana served tea to its guests.", "Each passenger carried a small worry.", "Hana served tea to its guests. Each passenger carried a small worry."], ["courier", "Hana served tea to its guests.", "Each passenger carried a small worry.", "The companions continue their journey."]],
      [["letter", "The menu offered just one thing:", "A PLACE TO SIT AND BREATHE.", "The menu offered just one thing: A PLACE TO SIT AND BREATHE."], ["courier", "The menu offered just one thing:", "A PLACE TO SIT AND BREATHE.", "The companions continue their journey."]],
      [["bridge", "The train crossed the snowy pass.", "The worries grew lighter in the steam.", "The train crossed the snowy pass. The worries grew lighter in the steam."], ["courier", "The train crossed the snowy pass.", "The worries grew lighter in the steam.", "The companions continue their journey."]],
      [["notes", "At the station, they stepped down.", "The quiet car kept rolling on.", "At the station, they stepped down. The quiet car kept rolling on."], ["courier", "At the station, they stepped down.", "The quiet car kept rolling on.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "blue-hour-observatory-5", title: "Blue Hour Observatory", subtitle: "05 / The Star Almanac",
    sky: "#29334f", ground: "#5f6688", coat: "#d39a69",
    pages: [
      [["notes", "Ari found next year’s star almanac.", "One page was still moving.", "Ari found next year’s star almanac. One page was still moving."], ["courier", "Ari found next year’s star almanac.", "One page was still moving.", "The companions continue their journey."]],
      [["courier", "A comet had drawn a route", "through dates not yet arrived.", "A comet had drawn a route through dates not yet arrived."], ["courier", "A comet had drawn a route", "through dates not yet arrived.", "The companions continue their journey."]],
      [["letter", "At the end, a note appeared:", "SAVE A PLACE FOR THE UNSEEN.", "At the end, a note appeared: SAVE A PLACE FOR THE UNSEEN."], ["courier", "At the end, a note appeared:", "SAVE A PLACE FOR THE UNSEEN.", "The companions continue their journey."]],
      [["bridge", "Ari left one space on the chart.", "The comet curved around it.", "Ari left one space on the chart. The comet curved around it."], ["courier", "Ari left one space on the chart.", "The comet curved around it.", "The companions continue their journey."]],
      [["house", "The observatory clock struck blue.", "Ari began a fresh page.", "The observatory clock struck blue. Ari began a fresh page."], ["courier", "The observatory clock struck blue.", "Ari began a fresh page.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "foxglove-ferry-4", title: "Foxglove Ferry", subtitle: "04 / The River Promise",
    sky: "#35473f", ground: "#72856b", coat: "#d58a60",
    pages: [
      [["letter", "A promise was carved on the dock.", "The river had worn it smooth.", "A promise was carved on the dock. The river had worn it smooth."], ["courier", "A promise was carved on the dock.", "The river had worn it smooth.", "The companions continue their journey."]],
      [["courier", "Toma traced the letters gently.", "The ferry lamp grew brighter.", "Toma traced the letters gently. The ferry lamp grew brighter."], ["courier", "Toma traced the letters gently.", "The ferry lamp grew brighter.", "The companions continue their journey."]],
      [["bridge", "The passenger from row four returned.", "They carried a small foxglove plant.", "The passenger from row four returned. They carried a small foxglove plant."], ["courier", "The passenger from row four returned.", "They carried a small foxglove plant.", "The companions continue their journey."]],
      [["house", "They replanted it by the bank.", "The river slowed to listen.", "They replanted it by the bank. The river slowed to listen."], ["courier", "They replanted it by the bank.", "The river slowed to listen.", "The companions continue their journey."]],
      [["notes", "The promise became a new sign.", "The ferry kept crossing at dusk.", "The promise became a new sign. The ferry kept crossing at dusk."], ["courier", "The promise became a new sign.", "The ferry kept crossing at dusk.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "calypso-15", title: "Calypso", subtitle: "15 / The Map of Returning Songs",
    sky: "#173f58", ground: "#397d83", coat: "#ee9b62",
    pages: [
      [["letter", "The new map showed no roads.", "Only notes traveling across the sea.", "The new map showed no roads. Only notes traveling across the sea."], ["courier", "The new map showed no roads.", "Only notes traveling across the sea.", "The companions continue their journey."]],
      [["courier", "Mara traced the melody west.", "The tuning fork warmed in her hand.", "Mara traced the melody west. The tuning fork warmed in her hand."], ["courier", "Mara traced the melody west.", "The tuning fork warmed in her hand.", "The companions continue their journey."]],
      [["bridge", "Each island added a verse.", "The map unfolded beyond the horizon.", "Each island added a verse. The map unfolded beyond the horizon."], ["courier", "Each island added a verse.", "The map unfolded beyond the horizon.", "The companions continue their journey."]],
      [["house", "One blank shore had no light.", "Its silence felt familiar.", "One blank shore had no light. Its silence felt familiar."], ["courier", "One blank shore had no light.", "Its silence felt familiar.", "The companions continue their journey."]],
      [["notes", "Mara marked it with a star.", "The song had somewhere left to go.", "Mara marked it with a star. The song had somewhere left to go."], ["courier", "Mara marked it with a star.", "The song had somewhere left to go.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "calypso-16", title: "Calypso", subtitle: "16 / The Quiet Island",
    sky: "#173f58", ground: "#397d83", coat: "#ee9b62",
    pages: [
      [["house", "The blank shore was an island.", "No bell or lantern answered.", "The blank shore was an island. No bell or lantern answered."], ["courier", "The blank shore was an island.", "No bell or lantern answered.", "The companions continue their journey."]],
      [["courier", "Mara stepped onto the beach.", "The sand swallowed every sound.", "Mara stepped onto the beach. The sand swallowed every sound."], ["courier", "Mara stepped onto the beach.", "The sand swallowed every sound.", "The companions continue their journey."]],
      [["letter", "A shell held a single line:", "WE FORGOT HOW TO LISTEN.", "A shell held a single line: WE FORGOT HOW TO LISTEN."], ["courier", "A shell held a single line:", "WE FORGOT HOW TO LISTEN.", "The companions continue their journey."]],
      [["bridge", "Mara set down the tuning fork.", "She waited without singing.", "Mara set down the tuning fork. She waited without singing."], ["courier", "Mara set down the tuning fork.", "She waited without singing.", "The companions continue their journey."]],
      [["notes", "A soft hum rose beneath her feet.", "The island had heard her stay.", "A soft hum rose beneath her feet. The island had heard her stay."], ["courier", "A soft hum rose beneath her feet.", "The island had heard her stay.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "calypso-17", title: "Calypso", subtitle: "17 / A Song for Silence",
    sky: "#173f58", ground: "#397d83", coat: "#ee9b62",
    pages: [
      [["cloud", "The quiet island feared the storm.", "Its people had sealed every window.", "The quiet island feared the storm. Its people had sealed every window."], ["courier", "The quiet island feared the storm.", "Its people had sealed every window.", "The companions continue their journey."]],
      [["courier", "Mara carried a lantern inland.", "The flame made no sound at all.", "Mara carried a lantern inland. The flame made no sound at all."], ["courier", "Mara carried a lantern inland.", "The flame made no sound at all.", "The companions continue their journey."]],
      [["letter", "A child offered her a seashell.", "It held the island’s old lullaby.", "A child offered her a seashell. It held the island’s old lullaby."], ["courier", "A child offered her a seashell.", "It held the island’s old lullaby.", "The companions continue their journey."]],
      [["bridge", "They hummed softly together.", "The shutters opened one by one.", "They hummed softly together. The shutters opened one by one."], ["courier", "They hummed softly together.", "The shutters opened one by one.", "The companions continue their journey."]],
      [["notes", "The storm passed without thunder.", "The island sang at sunrise.", "The storm passed without thunder. The island sang at sunrise."], ["courier", "The storm passed without thunder.", "The island sang at sunrise.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "calypso-18", title: "Calypso", subtitle: "18 / Three Shores, One Tide",
    sky: "#173f58", ground: "#397d83", coat: "#ee9b62",
    pages: [
      [["bridge", "The three islands shared a tide.", "Their shores rose and fell as one.", "The three islands shared a tide. Their shores rose and fell as one."], ["courier", "The three islands shared a tide.", "Their shores rose and fell as one.", "The companions continue their journey."]],
      [["courier", "Mara gathered all the keepers.", "Each brought a different verse.", "Mara gathered all the keepers. Each brought a different verse."], ["courier", "Mara gathered all the keepers.", "Each brought a different verse.", "The companions continue their journey."]],
      [["letter", "The old journal revealed its final page:", "THE BEACON NEEDS THREE FLAMES.", "The old journal revealed its final page: THE BEACON NEEDS THREE FLAMES."], ["courier", "The old journal revealed its final page:", "THE BEACON NEEDS THREE FLAMES.", "The companions continue their journey."]],
      [["house", "They lit the towers together.", "A bright line crossed the sea.", "They lit the towers together. A bright line crossed the sea."], ["courier", "They lit the towers together.", "A bright line crossed the sea.", "The companions continue their journey."]],
      [["notes", "No shore was left in darkness.", "The song carried farther still.", "No shore was left in darkness. The song carried farther still."], ["courier", "No shore was left in darkness.", "The song carried farther still.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "foxglove-ferry-5", title: "Foxglove Ferry", subtitle: "05 / The Far Bank Garden",
    sky: "#35473f", ground: "#72856b", coat: "#d58a60",
    pages: [
      [["garden", "Foxgloves grew on the far bank.", "Toma had never stopped there.", "Foxgloves grew on the far bank. Toma had never stopped there."], ["courier", "Foxgloves grew on the far bank.", "Toma had never stopped there.", "The companions continue their journey."]],
      [["courier", "A passenger carried a paper spade.", "The ferry crossed at first light.", "A passenger carried a paper spade. The ferry crossed at first light."], ["courier", "A passenger carried a paper spade.", "The ferry crossed at first light.", "The companions continue their journey."]],
      [["letter", "A marker read: PLANT WHAT YOU CARRY.", "The passenger held an empty pot.", "A marker read: PLANT WHAT YOU CARRY. The passenger held an empty pot."], ["courier", "A marker read: PLANT WHAT YOU CARRY.", "The passenger held an empty pot.", "The companions continue their journey."]],
      [["bridge", "Toma found seeds in the boat’s seam.", "They planted them beside the dock.", "Toma found seeds in the boat’s seam. They planted them beside the dock."], ["courier", "Toma found seeds in the boat’s seam.", "They planted them beside the dock.", "The companions continue their journey."]],
      [["notes", "The garden faced both banks.", "The ferry stopped there each spring.", "The garden faced both banks. The ferry stopped there each spring."], ["courier", "The garden faced both banks.", "The ferry stopped there each spring.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "thimble-moon-4", title: "Thimble Moon", subtitle: "04 / The Needle Comet",
    sky: "#353958", ground: "#666b91", coat: "#e6ad6f",
    pages: [
      [["cloud", "A comet stitched across the sky.", "Pippa saw a loose silver thread.", "A comet stitched across the sky. Pippa saw a loose silver thread."], ["courier", "A comet stitched across the sky.", "Pippa saw a loose silver thread.", "The companions continue their journey."]],
      [["courier", "She packed the thimble and needle.", "The attic hatch opened by itself.", "She packed the thimble and needle. The attic hatch opened by itself."], ["courier", "She packed the thimble and needle.", "The attic hatch opened by itself.", "The companions continue their journey."]],
      [["letter", "The thread led to a dark star.", "Its light was coming undone.", "The thread led to a dark star. Its light was coming undone."], ["courier", "The thread led to a dark star.", "Its light was coming undone.", "The companions continue their journey."]],
      [["bridge", "Pippa made one careful stitch.", "The comet’s tail shimmered again.", "Pippa made one careful stitch. The comet’s tail shimmered again."], ["courier", "Pippa made one careful stitch.", "The comet’s tail shimmered again.", "The companions continue their journey."]],
      [["notes", "The star map gained a path.", "The needle rested until next time.", "The star map gained a path. The needle rested until next time."], ["courier", "The star map gained a path.", "The needle rested until next time.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "little-weather-office-6", title: "Little Weather Office", subtitle: "06 / The Forecast Garden",
    sky: "#34455b", ground: "#6c8294", coat: "#e0b267",
    pages: [
      [["garden", "The forecast called for one flower.", "Mira checked every garden bed.", "The forecast called for one flower. Mira checked every garden bed."], ["courier", "The forecast called for one flower.", "Mira checked every garden bed.", "The companions continue their journey."]],
      [["courier", "A seed envelope arrived by wind.", "No return address was written.", "A seed envelope arrived by wind. No return address was written."], ["courier", "A seed envelope arrived by wind.", "No return address was written.", "The companions continue their journey."]],
      [["letter", "Inside was a note:", "PLANT WHERE THE RAIN CHANGES ITS MIND.", "Inside was a note: PLANT WHERE THE RAIN CHANGES ITS MIND."], ["courier", "Inside was a note:", "PLANT WHERE THE RAIN CHANGES ITS MIND.", "The companions continue their journey."]],
      [["bridge", "They planted it by the dry fountain.", "A small cloud hovered overhead.", "They planted it by the dry fountain. A small cloud hovered overhead."], ["courier", "They planted it by the dry fountain.", "A small cloud hovered overhead.", "The companions continue their journey."]],
      [["notes", "A flower opened in the drizzle.", "The forecast left room for surprise.", "A flower opened in the drizzle. The forecast left room for surprise."], ["courier", "A flower opened in the drizzle.", "The forecast left room for surprise.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "lantern-postcats-5", title: "Lantern Postcats", subtitle: "05 / The Parcel of Purrs",
    sky: "#343650", ground: "#77708b", coat: "#d99569",
    pages: [
      [["courier", "A parcel purred in Miso’s basket.", "No label, no return address.", "A parcel purred in Miso’s basket. No label, no return address."], ["courier", "A parcel purred in Miso’s basket.", "No label, no return address.", "The companions continue their journey."]],
      [["house", "Every cat in town heard it.", "They followed the sound to the docks.", "Every cat in town heard it. They followed the sound to the docks."], ["courier", "Every cat in town heard it.", "They followed the sound to the docks.", "The companions continue their journey."]],
      [["letter", "Inside was a scarf and a note:", "FOR WHOEVER NEEDS A WARMER NIGHT.", "Inside was a scarf and a note: FOR WHOEVER NEEDS A WARMER NIGHT."], ["courier", "Inside was a scarf and a note:", "FOR WHOEVER NEEDS A WARMER NIGHT.", "The companions continue their journey."]],
      [["bridge", "The postcats passed it around.", "The purr grew louder at each stop.", "The postcats passed it around. The purr grew louder at each stop."], ["courier", "The postcats passed it around.", "The purr grew louder at each stop.", "The companions continue their journey."]],
      [["notes", "At dawn it reached the lighthouse.", "The keeper wore it through winter.", "At dawn it reached the lighthouse. The keeper wore it through winter."], ["courier", "At dawn it reached the lighthouse.", "The keeper wore it through winter.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "paper-dragon-post-9", title: "Paper Dragon Post", subtitle: "09 / The Mountain of Replies",
    sky: "#594451", ground: "#867180", coat: "#dd9e58",
    pages: [
      [["letter", "Replies began arriving in stacks.", "They formed a paper mountain.", "Replies began arriving in stacks. They formed a paper mountain."], ["courier", "Replies began arriving in stacks.", "They formed a paper mountain.", "The companions continue their journey."]],
      [["courier", "Mei and the dragon climbed it.", "Each page fluttered like a wing.", "Mei and the dragon climbed it. Each page fluttered like a wing."], ["courier", "Mei and the dragon climbed it.", "Each page fluttered like a wing.", "The companions continue their journey."]],
      [["bridge", "At the summit, one letter waited.", "It was addressed to the dragon.", "At the summit, one letter waited. It was addressed to the dragon."], ["courier", "At the summit, one letter waited.", "It was addressed to the dragon.", "The companions continue their journey."]],
      [["house", "The message said: THANK YOU FOR FLYING.", "The dragon folded its ears.", "The message said: THANK YOU FOR FLYING. The dragon folded its ears."], ["courier", "The message said: THANK YOU FOR FLYING.", "The dragon folded its ears.", "The companions continue their journey."]],
      [["notes", "They sorted every reply by hand.", "The mountain became a valley.", "They sorted every reply by hand. The mountain became a valley."], ["courier", "They sorted every reply by hand.", "The mountain became a valley.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "saltwind-kitchen-9", title: "Saltwind Kitchen", subtitle: "09 / The Sea Glass Table",
    sky: "#304c5a", ground: "#6c8790", coat: "#d68a63",
    pages: [
      [["house", "Rin found a table of sea glass.", "It had washed up in the night.", "Rin found a table of sea glass. It had washed up in the night."], ["courier", "Rin found a table of sea glass.", "It had washed up in the night.", "The companions continue their journey."]],
      [["courier", "Each pane held a harbor memory.", "The chairs were still missing.", "Each pane held a harbor memory. The chairs were still missing."], ["courier", "Each pane held a harbor memory.", "The chairs were still missing.", "The companions continue their journey."]],
      [["letter", "A note was tucked in the sand:", "INVITE THE ONES WHO LEFT.", "A note was tucked in the sand: INVITE THE ONES WHO LEFT."], ["courier", "A note was tucked in the sand:", "INVITE THE ONES WHO LEFT.", "The companions continue their journey."]],
      [["bridge", "Neighbors carried chairs downshore.", "The tide stayed gentle around them.", "Neighbors carried chairs downshore. The tide stayed gentle around them."], ["courier", "Neighbors carried chairs downshore.", "The tide stayed gentle around them.", "The companions continue their journey."]],
      [["notes", "Stories filled the glass table.", "At dusk, it glowed from within.", "Stories filled the glass table. At dusk, it glowed from within."], ["courier", "Stories filled the glass table.", "At dusk, it glowed from within.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "midnight-bakery-8", title: "Midnight Bakery", subtitle: "08 / The Quiet Crust",
    sky: "#50394a", ground: "#806173", coat: "#e3ae71",
    pages: [
      [["house", "The bakery made no sound at night.", "Even the oven had stopped humming.", "The bakery made no sound at night. Even the oven had stopped humming."], ["courier", "The bakery made no sound at night.", "Even the oven had stopped humming.", "The companions continue their journey."]],
      [["courier", "Ivo found a note in the flour:", "THE DOUGH NEEDS A REST.", "Ivo found a note in the flour: THE DOUGH NEEDS A REST."], ["courier", "Ivo found a note in the flour:", "THE DOUGH NEEDS A REST.", "The companions continue their journey."]],
      [["letter", "The starter had been working", "since the first winter.", "The starter had been working since the first winter."], ["courier", "The starter had been working", "since the first winter.", "The companions continue their journey."]],
      [["bridge", "They covered it with a warm cloth.", "The kitchen grew quiet together.", "They covered it with a warm cloth. The kitchen grew quiet together."], ["courier", "They covered it with a warm cloth.", "The kitchen grew quiet together.", "The companions continue their journey."]],
      [["notes", "At dawn the loaf rose slowly.", "Its crust crackled like applause.", "At dawn the loaf rose slowly. Its crust crackled like applause."], ["courier", "At dawn the loaf rose slowly.", "Its crust crackled like applause.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "moon-repair-club-8", title: "Moon Repair Club", subtitle: "08 / The Lunar Garden",
    sky: "#253751", ground: "#586b8b", coat: "#a3d9ce",
    pages: [
      [["garden", "Tiny flowers grew in a crater.", "Lio had never seen their color.", "Tiny flowers grew in a crater. Lio had never seen their color."], ["courier", "Tiny flowers grew in a crater.", "Lio had never seen their color.", "The companions continue their journey."]],
      [["courier", "They brought a jar of Earth soil.", "The moon smelled it like rain.", "They brought a jar of Earth soil. The moon smelled it like rain."], ["courier", "They brought a jar of Earth soil.", "The moon smelled it like rain.", "The companions continue their journey."]],
      [["letter", "A flower folded its petals shut.", "Its tag read: NEEDS DARK.", "A flower folded its petals shut. Its tag read: NEEDS DARK."], ["courier", "A flower folded its petals shut.", "Its tag read: NEEDS DARK.", "The companions continue their journey."]],
      [["bridge", "They dimmed the observatory lamps.", "The garden opened beneath the stars.", "They dimmed the observatory lamps. The garden opened beneath the stars."], ["courier", "They dimmed the observatory lamps.", "The garden opened beneath the stars.", "The companions continue their journey."]],
      [["notes", "One seed came home with Lio.", "The windowsill became a moon garden.", "One seed came home with Lio. The windowsill became a moon garden."], ["courier", "One seed came home with Lio.", "The windowsill became a moon garden.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "mountain-tea-line-7", title: "Mountain Tea Line", subtitle: "07 / The Snowbound Letter",
    sky: "#4b3d40", ground: "#826d62", coat: "#d6a566",
    pages: [
      [["letter", "A letter was buried in the snow.", "The ink stayed warm.", "A letter was buried in the snow. The ink stayed warm."], ["courier", "A letter was buried in the snow.", "The ink stayed warm.", "The companions continue their journey."]],
      [["courier", "Hana placed it beside the kettle.", "The seal showed a tiny train.", "Hana placed it beside the kettle. The seal showed a tiny train."], ["courier", "Hana placed it beside the kettle.", "The seal showed a tiny train.", "The companions continue their journey."]],
      [["bridge", "The route led past the old pass.", "A signal lamp blinked beneath the drifts.", "The route led past the old pass. A signal lamp blinked beneath the drifts."], ["courier", "The route led past the old pass.", "A signal lamp blinked beneath the drifts.", "The companions continue their journey."]],
      [["house", "A station keeper emerged smiling.", "The letter was forty winters late.", "A station keeper emerged smiling. The letter was forty winters late."], ["courier", "A station keeper emerged smiling.", "The letter was forty winters late.", "The companions continue their journey."]],
      [["notes", "They brewed tea until sunrise.", "The train carried a reply downhill.", "They brewed tea until sunrise. The train carried a reply downhill."], ["courier", "They brewed tea until sunrise.", "The train carried a reply downhill.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "blue-hour-observatory-6", title: "Blue Hour Observatory", subtitle: "06 / The Rooftop Meteor",
    sky: "#29334f", ground: "#5f6688", coat: "#d39a69",
    pages: [
      [["notes", "A meteor landed on the observatory roof.", "It left a small warm crater.", "A meteor landed on the observatory roof. It left a small warm crater."], ["courier", "A meteor landed on the observatory roof.", "It left a small warm crater.", "The companions continue their journey."]],
      [["courier", "Ari brought it inside a teacup.", "The telescope turned toward it.", "Ari brought it inside a teacup. The telescope turned toward it."], ["courier", "Ari brought it inside a teacup.", "The telescope turned toward it.", "The companions continue their journey."]],
      [["letter", "A note glowed on the stone:", "I WAS LOOKING FOR A WINDOW.", "A note glowed on the stone: I WAS LOOKING FOR A WINDOW."], ["courier", "A note glowed on the stone:", "I WAS LOOKING FOR A WINDOW.", "The companions continue their journey."]],
      [["bridge", "They opened the dome at blue hour.", "The meteor rose through the lens.", "They opened the dome at blue hour. The meteor rose through the lens."], ["courier", "They opened the dome at blue hour.", "The meteor rose through the lens.", "The companions continue their journey."]],
      [["house", "A new point appeared in the chart.", "Ari left the window unlatched.", "A new point appeared in the chart. Ari left the window unlatched."], ["courier", "A new point appeared in the chart.", "Ari left the window unlatched.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "garden-of-small-doors-5", title: "Garden of Small Doors", subtitle: "05 / The Root Cellar",
    sky: "#3f4938", ground: "#778264", coat: "#d99168",
    pages: [
      [["house", "A little door opened beneath the soil.", "Warm air smelled of apples.", "A little door opened beneath the soil. Warm air smelled of apples."], ["courier", "A little door opened beneath the soil.", "Warm air smelled of apples.", "The companions continue their journey."]],
      [["courier", "Lena followed the root staircase.", "The gardener carried a lantern seed.", "Lena followed the root staircase. The gardener carried a lantern seed."], ["courier", "Lena followed the root staircase.", "The gardener carried a lantern seed.", "The companions continue their journey."]],
      [["letter", "A sign read: KEEP WHAT YOU NEED.", "The shelves were nearly empty.", "A sign read: KEEP WHAT YOU NEED. The shelves were nearly empty."], ["courier", "A sign read: KEEP WHAT YOU NEED.", "The shelves were nearly empty.", "The companions continue their journey."]],
      [["bridge", "They shared seeds with the neighbors.", "New jars filled the cellar.", "They shared seeds with the neighbors. New jars filled the cellar."], ["courier", "They shared seeds with the neighbors.", "New jars filled the cellar.", "The companions continue their journey."]],
      [["notes", "The door stayed open all winter.", "Every visitor brought something.", "The door stayed open all winter. Every visitor brought something."], ["courier", "The door stayed open all winter.", "Every visitor brought something.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "seven-window-hotel-3", title: "Seven Window Hotel", subtitle: "03 / The Window That Waited",
    sky: "#39354a", ground: "#706580", coat: "#d6ad73",
    pages: [
      [["house", "A window appeared at the end hall.", "It showed a room not yet built.", "A window appeared at the end hall. It showed a room not yet built."], ["courier", "A window appeared at the end hall.", "It showed a room not yet built.", "The companions continue their journey."]],
      [["courier", "The bellhop brought a chair.", "Someone was expected at dusk.", "The bellhop brought a chair. Someone was expected at dusk."], ["courier", "The bellhop brought a chair.", "Someone was expected at dusk.", "The companions continue their journey."]],
      [["letter", "A postcard slid beneath the frame:", "I WILL BE HOME SOON.", "A postcard slid beneath the frame: I WILL BE HOME SOON."], ["courier", "A postcard slid beneath the frame:", "I WILL BE HOME SOON.", "The companions continue their journey."]],
      [["bridge", "They waited through changing seasons.", "The room slowly took shape.", "They waited through changing seasons. The room slowly took shape."], ["courier", "They waited through changing seasons.", "The room slowly took shape.", "The companions continue their journey."]],
      [["notes", "At dusk, a traveler stepped inside.", "The window showed only evening.", "At dusk, a traveler stepped inside. The window showed only evening."], ["courier", "At dusk, a traveler stepped inside.", "The window showed only evening.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "river-of-small-lights-3", title: "River of Small Lights", subtitle: "03 / The Upstream Lantern",
    sky: "#26374c", ground: "#557182", coat: "#e29b65",
    pages: [
      [["bridge", "One lantern drifted upstream alone.", "Bo followed along the muddy bank.", "One lantern drifted upstream alone. Bo followed along the muddy bank."], ["courier", "One lantern drifted upstream alone.", "Bo followed along the muddy bank.", "The companions continue their journey."]],
      [["courier", "A child had drawn a little boat", "on the lantern’s paper shade.", "A child had drawn a little boat on the lantern’s paper shade."], ["courier", "A child had drawn a little boat", "on the lantern’s paper shade.", "The companions continue their journey."]],
      [["letter", "The river carried a note:", "I WANT TO SEE WHERE I BEGIN.", "The river carried a note: I WANT TO SEE WHERE I BEGIN."], ["courier", "The river carried a note:", "I WANT TO SEE WHERE I BEGIN.", "The companions continue their journey."]],
      [["house", "Bo took it to the mountain spring.", "The water glowed beneath the stones.", "Bo took it to the mountain spring. The water glowed beneath the stones."], ["courier", "Bo took it to the mountain spring.", "The water glowed beneath the stones.", "The companions continue their journey."]],
      [["notes", "The lantern floated downstream again.", "It knew the whole way home.", "The lantern floated downstream again. It knew the whole way home."], ["courier", "The lantern floated downstream again.", "It knew the whole way home.", "The companions continue their journey."]],
    ],
  },
  {
    slug: "incarnate-echoes-of-the-seam", title: "Incarnate", subtitle: "Mara Venn / Echoes of the Seam",
    sky: "#392f50", ground: "#765b72", coat: "#d89b62",
    pages: [
      [["bridge", "The Seam had no horizon.", "Only a line where the world forgot itself.", "A vast dark divide cuts across a violet sky."], ["courier", "Mara carried a lantern shard.", "It remembered the old war.", "A lone traveler approaches the glowing rift."]],
      [["house", "Beyond the line, a watchtower stood.", "Its bell had never been rung.", "A ruined tower rests at the edge of the Seam."], ["letter", "The door bore a warning:", "DO NOT ANSWER THE SECOND VOICE.", "A hand reaches toward an ancient inscription."]],
      [["courier", "Mara heard her sister calling.", "The voice came from beneath the stone.", "Mara turns as faint light rises from the ground."], ["notes", "She set the shard on the floor.", "The second voice fell silent.", "A small lantern shard shines on cracked stone."]],
      [["bridge", "A name appeared in the Seam.", "Not a god’s. A village’s.", "Letters glow across the dark divide."], ["house", "Mara rang the tower bell once.", "Far below, one window lit.", "A distant window glows through the darkness."]],
      [["courier", "At dawn, she left the tower open.", "Someone might need the way back.", "Mara walks toward the first light beyond the rift."], ["notes", "The Seam kept the echo.", "The village kept the name.", "The bell hangs still beneath a brightening sky."]]
    ]
  },
  {
    slug: "incarnate-echoes-of-the-seam-2", title: "Incarnate", subtitle: "Mara Venn / The Bell Beneath",
    sky: "#392f50", ground: "#765b72", coat: "#d89b62",
    pages: [
      [["house", "The tower bell rang underground.", "Mara felt it in her teeth.", "A bell-shaped shadow appears below a cracked floor."], ["courier", "She followed the sound down.", "The lantern shard stayed dark.", "Mara descends a narrow stone stairwell."]],
      [["bridge", "The stairwell ended at a river.", "It flowed upward into the Seam.", "An underground river rises toward a glowing rift."], ["letter", "A ferryman waited without a boat.", "His token bore her family name.", "A hooded ferryman shows a small metal token."]],
      [["courier", "Mara: You knew my mother?", "Ferryman: I knew her choice.", "Mara faces the ferryman beside the water."], ["notes", "He gave her the missing bell clapper.", "It was warm as a living hand.", "A brass clapper rests in Mara’s palm."]],
      [["house", "The tower stood above them.", "Its roots reached through the rock.", "Stone roots connect the tower to the river."], ["bridge", "Mara climbed with the clapper.", "The river lowered behind her.", "Mara climbs as the water settles below."]],
      [["courier", "She rang the bell at first light.", "The sound traveled both ways.", "Mara rings the tower bell as dawn breaks."], ["notes", "Somewhere beneath the Seam,", "a second bell answered.", "A distant light answers beneath the rift."]]
    ]
  },
  {
    slug: "velvet-comet", title: "Velvet Comet", subtitle: "01 / The Last Seat",
    sky: "#332d54", ground: "#73668c", coat: "#e7a1bd",
    pages: [
      [["house", "The night bus had one seat left.", "It faced the wrong direction.", "The night bus had one seat left. It faced the wrong direction."], ["courier", "The night bus had one seat left.", "It faced the wrong direction.", "The companions begin their journey."]],
      [["courier", "Aya climbed aboard anyway.", "The driver wore a star map.", "Aya climbed aboard anyway. The driver wore a star map."], ["courier", "Aya climbed aboard anyway.", "The driver wore a star map.", "The companions begin their journey."]],
      [["letter", "A ticket read: KEEP THIS WINDOW OPEN.", "The glass showed a second sky.", "A ticket read: KEEP THIS WINDOW OPEN. The glass showed a second sky."], ["courier", "A ticket read: KEEP THIS WINDOW OPEN.", "The glass showed a second sky.", "The companions begin their journey."]],
      [["bridge", "The bus crossed a bridge of light.", "Aya saw her old street below.", "The bus crossed a bridge of light. Aya saw her old street below."], ["courier", "The bus crossed a bridge of light.", "Aya saw her old street below.", "The companions begin their journey."]],
      [["notes", "At dawn, the comet slowed.", "A new stop appeared on the ticket.", "At dawn, the comet slowed. A new stop appeared on the ticket."], ["courier", "At dawn, the comet slowed.", "A new stop appeared on the ticket.", "The companions begin their journey."]],
    ],
  },
  {
    slug: "hollow-chime", title: "Hollow Chime", subtitle: "01 / The Bellmaker’s Apprentice",
    sky: "#3e3445", ground: "#78606a", coat: "#d9a361",
    pages: [
      [["house", "The bell tower rang at noon.", "The town clock showed midnight.", "The bell tower rang at noon. The town clock showed midnight."], ["courier", "The bell tower rang at noon.", "The town clock showed midnight.", "The companions begin their journey."]],
      [["courier", "Rook carried a hammer upstairs.", "Every step changed the hour.", "Rook carried a hammer upstairs. Every step changed the hour."], ["courier", "Rook carried a hammer upstairs.", "Every step changed the hour.", "The companions begin their journey."]],
      [["letter", "The bellmaker left one instruction:", "LISTEN BEFORE YOU STRIKE.", "The bellmaker left one instruction: LISTEN BEFORE YOU STRIKE."], ["courier", "The bellmaker left one instruction:", "LISTEN BEFORE YOU STRIKE.", "The companions begin their journey."]],
      [["bridge", "Rook heard a small crack inside.", "A moth was trapped in the bronze.", "Rook heard a small crack inside. A moth was trapped in the bronze."], ["courier", "Rook heard a small crack inside.", "A moth was trapped in the bronze.", "The companions begin their journey."]],
      [["notes", "They opened the bell together.", "The town heard its own heartbeat.", "They opened the bell together. The town heard its own heartbeat."], ["courier", "They opened the bell together.", "The town heard its own heartbeat.", "The companions begin their journey."]],
    ],
  },
  {
    slug: "moonlit-market", title: "Moonlit Market", subtitle: "01 / A Stall for Lost Things",
    sky: "#3c344e", ground: "#77708a", coat: "#e8bd71",
    pages: [
      [["house", "The market appeared after closing.", "Every stall sold something misplaced.", "The market appeared after closing. Every stall sold something misplaced."], ["courier", "The market appeared after closing.", "Every stall sold something misplaced.", "The companions begin their journey."]],
      [["courier", "Jun found a glove from childhood.", "It still held a little warmth.", "Jun found a glove from childhood. It still held a little warmth."], ["courier", "Jun found a glove from childhood.", "It still held a little warmth.", "The companions begin their journey."]],
      [["letter", "The seller asked for a memory.", "Jun offered the way home.", "The seller asked for a memory. Jun offered the way home."], ["courier", "The seller asked for a memory.", "Jun offered the way home.", "The companions begin their journey."]],
      [["bridge", "Lanterns marked the familiar road.", "The market folded behind them.", "Lanterns marked the familiar road. The market folded behind them."], ["courier", "Lanterns marked the familiar road.", "The market folded behind them.", "The companions begin their journey."]],
      [["notes", "The glove fit again.", "Jun kept the route in a notebook.", "The glove fit again. Jun kept the route in a notebook."], ["courier", "The glove fit again.", "Jun kept the route in a notebook.", "The companions begin their journey."]],
    ],
  },
  {
    slug: "archive-of-rain", title: "Archive of Rain", subtitle: "01 / The Unfiled Storm",
    sky: "#2d4554", ground: "#64808a", coat: "#dca47c",
    pages: [
      [["cloud", "A storm arrived without a record.", "The archivist checked every drawer.", "A storm arrived without a record. The archivist checked every drawer."], ["courier", "A storm arrived without a record.", "The archivist checked every drawer.", "The companions begin their journey."]],
      [["courier", "Nell carried the rain in a jar.", "It tapped a pattern on the glass.", "Nell carried the rain in a jar. It tapped a pattern on the glass."], ["courier", "Nell carried the rain in a jar.", "It tapped a pattern on the glass.", "The companions begin their journey."]],
      [["letter", "The drops spelled one name.", "A village missing from all maps.", "The drops spelled one name. A village missing from all maps."], ["courier", "The drops spelled one name.", "A village missing from all maps.", "The companions begin their journey."]],
      [["bridge", "Nell followed the storm inland.", "Grass grew along its path.", "Nell followed the storm inland. Grass grew along its path."], ["courier", "Nell followed the storm inland.", "Grass grew along its path.", "The companions begin their journey."]],
      [["notes", "She filed the storm under HOME.", "The jar filled with quiet rain.", "She filed the storm under HOME. The jar filled with quiet rain."], ["courier", "She filed the storm under HOME.", "The jar filled with quiet rain.", "The companions begin their journey."]],
    ],
  },
  {
    slug: "paper-moon-divers", title: "Paper Moon Divers", subtitle: "01 / Beneath the Fold",
    sky: "#393a60", ground: "#6c7297", coat: "#e5a36d",
    pages: [
      [["bridge", "The lake had a paper surface.", "Something moved beneath the fold.", "The lake had a paper surface. Something moved beneath the fold."], ["courier", "The lake had a paper surface.", "Something moved beneath the fold.", "The companions begin their journey."]],
      [["courier", "Sora tied a string to the dock.", "The paper moon tugged twice.", "Sora tied a string to the dock. The paper moon tugged twice."], ["courier", "Sora tied a string to the dock.", "The paper moon tugged twice.", "The companions begin their journey."]],
      [["letter", "A note surfaced in an envelope:", "WE FOUND YOUR REFLECTION.", "A note surfaced in an envelope: WE FOUND YOUR REFLECTION."], ["courier", "A note surfaced in an envelope:", "WE FOUND YOUR REFLECTION.", "The companions begin their journey."]],
      [["cloud", "Sora dove through the crease.", "A silver fish led the way.", "Sora dove through the crease. A silver fish led the way."], ["courier", "Sora dove through the crease.", "A silver fish led the way.", "The companions begin their journey."]],
      [["notes", "They returned with two reflections.", "The lake lay flat by morning.", "They returned with two reflections. The lake lay flat by morning."], ["courier", "They returned with two reflections.", "The lake lay flat by morning.", "The companions begin their journey."]],
    ],
  },
  {
    slug: "night-garden-radio", title: "Night Garden Radio", subtitle: "01 / The Frequency of Flowers",
    sky: "#29443f", ground: "#67846d", coat: "#d78f68",
    pages: [
      [["garden", "Flowers opened at midnight.", "Their petals turned toward a radio.", "Flowers opened at midnight. Their petals turned toward a radio."], ["courier", "Flowers opened at midnight.", "Their petals turned toward a radio.", "The companions begin their journey."]],
      [["courier", "Mina tuned between stations.", "A garden answered in static.", "Mina tuned between stations. A garden answered in static."], ["courier", "Mina tuned between stations.", "A garden answered in static.", "The companions begin their journey."]],
      [["letter", "The broadcast was only a list", "of flowers that needed rain.", "The broadcast was only a list of flowers that needed rain."], ["courier", "The broadcast was only a list", "of flowers that needed rain.", "The companions begin their journey."]],
      [["cloud", "Mina carried water by moonlight.", "The radio played a soft green song.", "Mina carried water by moonlight. The radio played a soft green song."], ["courier", "Mina carried water by moonlight.", "The radio played a soft green song.", "The companions begin their journey."]],
      [["notes", "At dawn the flowers closed.", "The signal stayed on the dial.", "At dawn the flowers closed. The signal stayed on the dial."], ["courier", "At dawn the flowers closed.", "The signal stayed on the dial.", "The companions begin their journey."]],
    ],
  },
  {
    slug: "brassbird-express", title: "Brassbird Express", subtitle: "01 / The Engine’s Song",
    sky: "#47404a", ground: "#887166", coat: "#dba761",
    pages: [
      [["house", "A brass bird lived in the engine.", "It sang only before departures.", "A brass bird lived in the engine. It sang only before departures."], ["courier", "A brass bird lived in the engine.", "It sang only before departures.", "The companions begin their journey."]],
      [["courier", "Tavi heard the song change.", "The train was missing one car.", "Tavi heard the song change. The train was missing one car."], ["courier", "Tavi heard the song change.", "The train was missing one car.", "The companions begin their journey."]],
      [["letter", "A blueprint showed a small carriage", "tucked behind the old depot.", "A blueprint showed a small carriage tucked behind the old depot."], ["courier", "A blueprint showed a small carriage", "tucked behind the old depot.", "The companions begin their journey."]],
      [["bridge", "They rolled it onto the tracks.", "The brass bird sang a new verse.", "They rolled it onto the tracks. The brass bird sang a new verse."], ["courier", "They rolled it onto the tracks.", "The brass bird sang a new verse.", "The companions begin their journey."]],
      [["notes", "The train left with one more seat.", "Someone waved from the window.", "The train left with one more seat. Someone waved from the window."], ["courier", "The train left with one more seat.", "Someone waved from the window.", "The companions begin their journey."]],
    ],
  },
  {
    slug: "salt-lantern-theater", title: "Salt Lantern Theater", subtitle: "01 / The Empty Balcony",
    sky: "#33464f", ground: "#66818a", coat: "#df9a6b",
    pages: [
      [["house", "The theater’s balcony stayed empty.", "Even on opening night.", "The theater’s balcony stayed empty. Even on opening night."], ["courier", "The theater’s balcony stayed empty.", "Even on opening night.", "The companions begin their journey."]],
      [["courier", "Luz found a lantern under a seat.", "It glowed when the curtain rose.", "Luz found a lantern under a seat. It glowed when the curtain rose."], ["courier", "Luz found a lantern under a seat.", "It glowed when the curtain rose.", "The companions begin their journey."]],
      [["letter", "A ticket was tied to its handle:", "FOR THE PERSON WHO LEFT EARLY.", "A ticket was tied to its handle: FOR THE PERSON WHO LEFT EARLY."], ["courier", "A ticket was tied to its handle:", "FOR THE PERSON WHO LEFT EARLY.", "The companions begin their journey."]],
      [["bridge", "Luz held the lantern toward the door.", "A shadow watched from the aisle.", "Luz held the lantern toward the door. A shadow watched from the aisle."], ["courier", "Luz held the lantern toward the door.", "A shadow watched from the aisle.", "The companions begin their journey."]],
      [["notes", "The last row filled at once.", "The lantern dimmed after the bows.", "The last row filled at once. The lantern dimmed after the bows."], ["courier", "The last row filled at once.", "The lantern dimmed after the bows.", "The companions begin their journey."]],
    ],
  },
  {
 slug: "velvet-comet-2", title: "Velvet Comet", subtitle: "02 / The Stop Below", sky: "#332d54", ground: "#73668c", coat: "#e7a1bd",
 pages: [
      [["house", "The night bus stopped underground.", "Aya heard waves below the road.", "The night bus stopped underground. Aya heard waves below the road."], ["courier", "The night bus stopped underground.", "Aya heard waves below the road.", "The companions continue their journey."]],
      [["courier", "The driver handed her a paper map.", "Its corners were still wet.", "The driver handed her a paper map. Its corners were still wet."], ["courier", "The driver handed her a paper map.", "Its corners were still wet.", "The companions continue their journey."]],
      [["letter", "A station sign read: LOW TIDE.", "No train tracks crossed the bay.", "A station sign read: LOW TIDE. No train tracks crossed the bay."], ["courier", "A station sign read: LOW TIDE.", "No train tracks crossed the bay.", "The companions continue their journey."]],
      [["bridge", "Aya followed the reflected stars.", "A staircase rose from the water.", "Aya followed the reflected stars. A staircase rose from the water."], ["courier", "Aya followed the reflected stars.", "A staircase rose from the water.", "The companions continue their journey."]],
      [["notes", "The bus waited by the shore.", "A new seat faced the sea.", "The bus waited by the shore. A new seat faced the sea."], ["courier", "The bus waited by the shore.", "A new seat faced the sea.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "hollow-chime-2", title: "Hollow Chime", subtitle: "02 / The Noon That Went Missing", sky: "#3e3445", ground: "#78606a", coat: "#d9a361",
 pages: [
      [["house", "The town lost an hour at noon.", "The bell tower stayed perfectly still.", "The town lost an hour at noon. The bell tower stayed perfectly still."], ["courier", "The town lost an hour at noon.", "The bell tower stayed perfectly still.", "The companions continue their journey."]],
      [["courier", "Rook climbed to check the clock.", "A tiny gear was missing.", "Rook climbed to check the clock. A tiny gear was missing."], ["courier", "Rook climbed to check the clock.", "A tiny gear was missing.", "The companions continue their journey."]],
      [["letter", "A note sat inside the bell:", "I BORROWED IT TO FINISH A SONG.", "A note sat inside the bell: I BORROWED IT TO FINISH A SONG."], ["courier", "A note sat inside the bell:", "I BORROWED IT TO FINISH A SONG.", "The companions continue their journey."]],
      [["bridge", "The moth from the bell returned.", "It carried the gear in its wings.", "The moth from the bell returned. It carried the gear in its wings."], ["courier", "The moth from the bell returned.", "It carried the gear in its wings.", "The companions continue their journey."]],
      [["notes", "Rook set the hour back gently.", "The town kept the song.", "Rook set the hour back gently. The town kept the song."], ["courier", "Rook set the hour back gently.", "The town kept the song.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "moonlit-market-2", title: "Moonlit Market", subtitle: "02 / The Borrowed Shadow", sky: "#3c344e", ground: "#77708a", coat: "#e8bd71",
 pages: [
      [["courier", "Jun returned to the market.", "A shadow followed from the wrong direction.", "Jun returned to the market. A shadow followed from the wrong direction."], ["courier", "Jun returned to the market.", "A shadow followed from the wrong direction.", "The companions continue their journey."]],
      [["letter", "The glove stall held a message:", "THIS SHADOW IS LOOKING FOR ITS OWNER.", "The glove stall held a message: THIS SHADOW IS LOOKING FOR ITS OWNER."], ["courier", "The glove stall held a message:", "THIS SHADOW IS LOOKING FOR ITS OWNER.", "The companions continue their journey."]],
      [["house", "A lamplighter recognized the shape.", "It belonged to the empty clock shop.", "A lamplighter recognized the shape. It belonged to the empty clock shop."], ["courier", "A lamplighter recognized the shape.", "It belonged to the empty clock shop.", "The companions continue their journey."]],
      [["bridge", "Jun carried it through the stalls.", "The shadow stretched toward home.", "Jun carried it through the stalls. The shadow stretched toward home."], ["courier", "Jun carried it through the stalls.", "The shadow stretched toward home.", "The companions continue their journey."]],
      [["notes", "The clock shop opened at dawn.", "The market left one lantern lit.", "The clock shop opened at dawn. The market left one lantern lit."], ["courier", "The clock shop opened at dawn.", "The market left one lantern lit.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "archive-of-rain-2", title: "Archive of Rain", subtitle: "02 / The Dry Page", sky: "#2d4554", ground: "#64808a", coat: "#dca47c",
 pages: [
      [["letter", "A page in the rain archive was dry.", "It had never recorded a storm.", "A page in the rain archive was dry. It had never recorded a storm."], ["courier", "A page in the rain archive was dry.", "It had never recorded a storm.", "The companions continue their journey."]],
      [["courier", "Nell held it up to the window.", "A blank village appeared in the fibers.", "Nell held it up to the window. A blank village appeared in the fibers."], ["courier", "Nell held it up to the window.", "A blank village appeared in the fibers.", "The companions continue their journey."]],
      [["bridge", "They carried it through the stacks.", "The ink smelled like warm earth.", "They carried it through the stacks. The ink smelled like warm earth."], ["courier", "They carried it through the stacks.", "The ink smelled like warm earth.", "The companions continue their journey."]],
      [["house", "A tiny roof rose from the paper.", "Someone inside opened a blue door.", "A tiny roof rose from the paper. Someone inside opened a blue door."], ["courier", "A tiny roof rose from the paper.", "Someone inside opened a blue door.", "The companions continue their journey."]],
      [["notes", "Nell filed the page under HOME.", "Outside, one soft rain began.", "Nell filed the page under HOME. Outside, one soft rain began."], ["courier", "Nell filed the page under HOME.", "Outside, one soft rain began.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "paper-moon-divers-2", title: "Paper Moon Divers", subtitle: "02 / The Folded Bell", sky: "#393a60", ground: "#6c7297", coat: "#e5a36d",
 pages: [
      [["bridge", "The paper lake rang like a bell.", "Sora felt it through the dock.", "The paper lake rang like a bell. Sora felt it through the dock."], ["courier", "The paper lake rang like a bell.", "Sora felt it through the dock.", "The companions continue their journey."]],
      [["courier", "She dove with her string tied fast.", "A silver crease opened below.", "She dove with her string tied fast. A silver crease opened below."], ["courier", "She dove with her string tied fast.", "A silver crease opened below.", "The companions continue their journey."]],
      [["letter", "A little bell sat on the lakebed.", "Its clapper was a curled moonbeam.", "A little bell sat on the lakebed. Its clapper was a curled moonbeam."], ["courier", "A little bell sat on the lakebed.", "Its clapper was a curled moonbeam.", "The companions continue their journey."]],
      [["house", "Sora rang it once underwater.", "A school of paper fish appeared.", "Sora rang it once underwater. A school of paper fish appeared."], ["courier", "Sora rang it once underwater.", "A school of paper fish appeared.", "The companions continue their journey."]],
      [["notes", "They guided her safely upward.", "The lake kept the bell’s echo.", "They guided her safely upward. The lake kept the bell’s echo."], ["courier", "They guided her safely upward.", "The lake kept the bell’s echo.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "night-garden-radio-2", title: "Night Garden Radio", subtitle: "02 / The Seed Broadcast", sky: "#29443f", ground: "#67846d", coat: "#d78f68",
 pages: [
      [["garden", "A seed arrived in the mail.", "It hummed beside Mina’s radio.", "A seed arrived in the mail. It hummed beside Mina’s radio."], ["courier", "A seed arrived in the mail.", "It hummed beside Mina’s radio.", "The companions continue their journey."]],
      [["courier", "She tuned to the garden station.", "The static turned into birdsong.", "She tuned to the garden station. The static turned into birdsong."], ["courier", "She tuned to the garden station.", "The static turned into birdsong.", "The companions continue their journey."]],
      [["letter", "The broadcast gave one instruction:", "PLANT WHERE THE MUSIC ENDS.", "The broadcast gave one instruction: PLANT WHERE THE MUSIC ENDS."], ["courier", "The broadcast gave one instruction:", "PLANT WHERE THE MUSIC ENDS.", "The companions continue their journey."]],
      [["bridge", "Mina followed the final note.", "It stopped beside a dry fountain.", "Mina followed the final note. It stopped beside a dry fountain."], ["courier", "Mina followed the final note.", "It stopped beside a dry fountain.", "The companions continue their journey."]],
      [["notes", "The seed opened at midnight.", "A green signal blinked on the dial.", "The seed opened at midnight. A green signal blinked on the dial."], ["courier", "The seed opened at midnight.", "A green signal blinked on the dial.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "brassbird-express-2", title: "Brassbird Express", subtitle: "02 / The Carriage of Echoes", sky: "#47404a", ground: "#887166", coat: "#dba761",
 pages: [
      [["house", "The new carriage repeated whispers.", "The brassbird refused to enter.", "The new carriage repeated whispers. The brassbird refused to enter."], ["courier", "The new carriage repeated whispers.", "The brassbird refused to enter.", "The companions continue their journey."]],
      [["courier", "Tavi heard a familiar station call.", "It came from the empty seats.", "Tavi heard a familiar station call. It came from the empty seats."], ["courier", "Tavi heard a familiar station call.", "It came from the empty seats.", "The companions continue their journey."]],
      [["letter", "A ticket was wedged in the floor:", "RETURN THIS VOICE TO THE HILL.", "A ticket was wedged in the floor: RETURN THIS VOICE TO THE HILL."], ["courier", "A ticket was wedged in the floor:", "RETURN THIS VOICE TO THE HILL.", "The companions continue their journey."]],
      [["bridge", "They stopped at the old depot.", "The hill answered with a whistle.", "They stopped at the old depot. The hill answered with a whistle."], ["courier", "They stopped at the old depot.", "The hill answered with a whistle.", "The companions continue their journey."]],
      [["notes", "The carriage grew quiet again.", "The brassbird sang the route home.", "The carriage grew quiet again. The brassbird sang the route home."], ["courier", "The carriage grew quiet again.", "The brassbird sang the route home.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "salt-lantern-theater-2", title: "Salt Lantern Theater", subtitle: "02 / The Applause Upstairs", sky: "#33464f", ground: "#66818a", coat: "#df9a6b",
 pages: [
      [["house", "Applause came from upstairs.", "The balcony remained empty.", "Applause came from upstairs. The balcony remained empty."], ["courier", "Applause came from upstairs.", "The balcony remained empty.", "The companions continue their journey."]],
      [["courier", "Luz carried the lantern up.", "Dust lifted like a curtain.", "Luz carried the lantern up. Dust lifted like a curtain."], ["courier", "Luz carried the lantern up.", "Dust lifted like a curtain.", "The companions continue their journey."]],
      [["letter", "A ticket waited on the last seat.", "It was dated fifty years ahead.", "A ticket waited on the last seat. It was dated fifty years ahead."], ["courier", "A ticket waited on the last seat.", "It was dated fifty years ahead.", "The companions continue their journey."]],
      [["bridge", "Luz bowed to the quiet room.", "The lantern brightened at once.", "Luz bowed to the quiet room. The lantern brightened at once."], ["courier", "Luz bowed to the quiet room.", "The lantern brightened at once.", "The companions continue their journey."]],
      [["notes", "One soft clap answered.", "The theater saved the seat.", "One soft clap answered. The theater saved the seat."], ["courier", "One soft clap answered.", "The theater saved the seat.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "velvet-comet-3", title: "Velvet Comet", subtitle: "03 / The Window Seat", sky: "#332d54", ground: "#73668c", coat: "#e7a1bd",
 pages: [
      [["house", "Aya took the seat by the window.", "The glass showed tomorrow’s weather.", "Aya took the seat by the window. The glass showed tomorrow’s weather."], ["courier", "Aya took the seat by the window.", "The glass showed tomorrow’s weather.", "The companions continue their journey."]],
      [["courier", "The driver asked where she’d go.", "Aya had never seen the map.", "The driver asked where she’d go. Aya had never seen the map."], ["courier", "The driver asked where she’d go.", "Aya had never seen the map.", "The companions continue their journey."]],
      [["letter", "A route appeared in the condensation:", "FOLLOW THE BLUE STATION LIGHT.", "A route appeared in the condensation: FOLLOW THE BLUE STATION LIGHT."], ["courier", "A route appeared in the condensation:", "FOLLOW THE BLUE STATION LIGHT.", "The companions continue their journey."]],
      [["bridge", "The bus crossed through morning.", "The stars faded behind them.", "The bus crossed through morning. The stars faded behind them."], ["courier", "The bus crossed through morning.", "The stars faded behind them.", "The companions continue their journey."]],
      [["notes", "Aya stepped off at a familiar street.", "One window glowed blue.", "Aya stepped off at a familiar street. One window glowed blue."], ["courier", "Aya stepped off at a familiar street.", "One window glowed blue.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "hollow-chime-3", title: "Hollow Chime", subtitle: "03 / The Bell Without a Tower", sky: "#3e3445", ground: "#78606a", coat: "#d9a361",
 pages: [
      [["bridge", "A bell rang from the empty field.", "Rook followed the sound at dusk.", "A bell rang from the empty field. Rook followed the sound at dusk."], ["courier", "A bell rang from the empty field.", "Rook followed the sound at dusk.", "The companions continue their journey."]],
      [["courier", "The moth landed on a stone.", "Its wings pointed toward the ground.", "The moth landed on a stone. Its wings pointed toward the ground."], ["courier", "The moth landed on a stone.", "Its wings pointed toward the ground.", "The companions continue their journey."]],
      [["letter", "A name was carved underneath:", "THE BELLMAKER’S FIRST APPRENTICE.", "A name was carved underneath: THE BELLMAKER’S FIRST APPRENTICE."], ["courier", "A name was carved underneath:", "THE BELLMAKER’S FIRST APPRENTICE.", "The companions continue their journey."]],
      [["house", "They found a bronze bell buried deep.", "It held the town’s oldest silence.", "They found a bronze bell buried deep. It held the town’s oldest silence."], ["courier", "They found a bronze bell buried deep.", "It held the town’s oldest silence.", "The companions continue their journey."]],
      [["notes", "Rook rang it once at sunrise.", "The field answered with birdsong.", "Rook rang it once at sunrise. The field answered with birdsong."], ["courier", "Rook rang it once at sunrise.", "The field answered with birdsong.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "moonlit-market-3", title: "Moonlit Market", subtitle: "03 / The Map Seller’s Lantern", sky: "#3c344e", ground: "#77708a", coat: "#e8bd71",
 pages: [
      [["house", "The map stall opened in a puddle.", "Every route led somewhere lost.", "The map stall opened in a puddle. Every route led somewhere lost."], ["courier", "The map stall opened in a puddle.", "Every route led somewhere lost.", "The companions continue their journey."]],
      [["courier", "Jun brought the old glove back.", "The seller asked for a direction.", "Jun brought the old glove back. The seller asked for a direction."], ["courier", "Jun brought the old glove back.", "The seller asked for a direction.", "The companions continue their journey."]],
      [["letter", "A map drew itself around Jun’s hand.", "One road led home, one ahead.", "A map drew itself around Jun’s hand. One road led home, one ahead."], ["courier", "A map drew itself around Jun’s hand.", "One road led home, one ahead.", "The companions continue their journey."]],
      [["bridge", "They followed the lantern between stalls.", "The market shifted as they walked.", "They followed the lantern between stalls. The market shifted as they walked."], ["courier", "They followed the lantern between stalls.", "The market shifted as they walked.", "The companions continue their journey."]],
      [["notes", "Jun chose the road not yet drawn.", "The lantern went with them.", "Jun chose the road not yet drawn. The lantern went with them."], ["courier", "Jun chose the road not yet drawn.", "The lantern went with them.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "archive-of-rain-3", title: "Archive of Rain", subtitle: "03 / The Borrowed Drizzle", sky: "#2d4554", ground: "#64808a", coat: "#dca47c",
 pages: [
      [["cloud", "A drought crossed the western stacks.", "The rain jars stood empty.", "A drought crossed the western stacks. The rain jars stood empty."], ["courier", "A drought crossed the western stacks.", "The rain jars stood empty.", "The companions continue their journey."]],
      [["courier", "Nell found a drizzle in a bottle.", "It had been borrowed from spring.", "Nell found a drizzle in a bottle. It had been borrowed from spring."], ["courier", "Nell found a drizzle in a bottle.", "It had been borrowed from spring.", "The companions continue their journey."]],
      [["letter", "The label said: RETURN BEFORE BLOOM.", "A pressed flower marked the date.", "The label said: RETURN BEFORE BLOOM. A pressed flower marked the date."], ["courier", "The label said: RETURN BEFORE BLOOM.", "A pressed flower marked the date.", "The companions continue their journey."]],
      [["bridge", "They carried it to the dry village.", "The soil opened like a book.", "They carried it to the dry village. The soil opened like a book."], ["courier", "They carried it to the dry village.", "The soil opened like a book.", "The companions continue their journey."]],
      [["notes", "Rain fell for just one minute.", "A green page turned in the field.", "Rain fell for just one minute. A green page turned in the field."], ["courier", "Rain fell for just one minute.", "A green page turned in the field.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "paper-moon-divers-3", title: "Paper Moon Divers", subtitle: "03 / The Origami Current", sky: "#393a60", ground: "#6c7297", coat: "#e5a36d",
 pages: [
      [["bridge", "The lake folded into a current.", "Sora’s string ran out of slack.", "The lake folded into a current. Sora’s string ran out of slack."], ["courier", "The lake folded into a current.", "Sora’s string ran out of slack.", "The companions continue their journey."]],
      [["courier", "A paper fish swam beside her.", "It carried a small compass.", "A paper fish swam beside her. It carried a small compass."], ["courier", "A paper fish swam beside her.", "It carried a small compass.", "The companions continue their journey."]],
      [["letter", "The compass pointed downward.", "A second moon rested below.", "The compass pointed downward. A second moon rested below."], ["courier", "The compass pointed downward.", "A second moon rested below.", "The companions continue their journey."]],
      [["house", "They unfolded the water gently.", "The moon rose without breaking.", "They unfolded the water gently. The moon rose without breaking."], ["courier", "They unfolded the water gently.", "The moon rose without breaking.", "The companions continue their journey."]],
      [["notes", "The lake held two reflections.", "Sora tied a new knot.", "The lake held two reflections. Sora tied a new knot."], ["courier", "The lake held two reflections.", "Sora tied a new knot.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "night-garden-radio-3", title: "Night Garden Radio", subtitle: "03 / The Midnight Gardener", sky: "#29443f", ground: "#67846d", coat: "#d78f68",
 pages: [
      [["garden", "A voice called through the radio.", "It came from the greenhouse door.", "A voice called through the radio. It came from the greenhouse door."], ["courier", "A voice called through the radio.", "It came from the greenhouse door.", "The companions continue their journey."]],
      [["courier", "Mina arrived just before midnight.", "The gardener wore a coat of leaves.", "Mina arrived just before midnight. The gardener wore a coat of leaves."], ["courier", "Mina arrived just before midnight.", "The gardener wore a coat of leaves.", "The companions continue their journey."]],
      [["letter", "The garden had one rule:", "WATER ONLY WHAT ASKS.", "The garden had one rule: WATER ONLY WHAT ASKS."], ["courier", "The garden had one rule:", "WATER ONLY WHAT ASKS.", "The companions continue their journey."]],
      [["bridge", "Mina listened to the sleeping seeds.", "One whispered through the soil.", "Mina listened to the sleeping seeds. One whispered through the soil."], ["courier", "Mina listened to the sleeping seeds.", "One whispered through the soil.", "The companions continue their journey."]],
      [["notes", "A white flower opened at dawn.", "The radio played its quiet name.", "A white flower opened at dawn. The radio played its quiet name."], ["courier", "A white flower opened at dawn.", "The radio played its quiet name.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "brassbird-express-3", title: "Brassbird Express", subtitle: "03 / The Station in the Fog", sky: "#47404a", ground: "#887166", coat: "#dba761",
 pages: [
      [["cloud", "The train stopped in thick fog.", "No station appeared outside.", "The train stopped in thick fog. No station appeared outside."], ["courier", "The train stopped in thick fog.", "No station appeared outside.", "The companions continue their journey."]],
      [["courier", "Tavi heard the brassbird singing.", "The notes came from below the tracks.", "Tavi heard the brassbird singing. The notes came from below the tracks."], ["courier", "Tavi heard the brassbird singing.", "The notes came from below the tracks.", "The companions continue their journey."]],
      [["letter", "A platform sign emerged slowly:", "ALL TRAINS REMEMBER THIS PLACE.", "A platform sign emerged slowly: ALL TRAINS REMEMBER THIS PLACE."], ["courier", "A platform sign emerged slowly:", "ALL TRAINS REMEMBER THIS PLACE.", "The companions continue their journey."]],
      [["house", "Old passengers waited with umbrellas.", "Each carried a ticket home.", "Old passengers waited with umbrellas. Each carried a ticket home."], ["courier", "Old passengers waited with umbrellas.", "Each carried a ticket home.", "The companions continue their journey."]],
      [["notes", "The fog lifted at first light.", "The brassbird sang them aboard.", "The fog lifted at first light. The brassbird sang them aboard."], ["courier", "The fog lifted at first light.", "The brassbird sang them aboard.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "salt-lantern-theater-3", title: "Salt Lantern Theater", subtitle: "03 / The Costume Room Tide", sky: "#33464f", ground: "#66818a", coat: "#df9a6b",
 pages: [
      [["house", "Saltwater filled the costume room.", "A velvet coat floated past.", "Saltwater filled the costume room. A velvet coat floated past."], ["courier", "Saltwater filled the costume room.", "A velvet coat floated past.", "The companions continue their journey."]],
      [["courier", "Luz found a tiny lantern crab.", "It was carrying a stage key.", "Luz found a tiny lantern crab. It was carrying a stage key."], ["courier", "Luz found a tiny lantern crab.", "It was carrying a stage key.", "The companions continue their journey."]],
      [["letter", "The key tag read: LOWER CURTAIN.", "The tide climbed to the rafters.", "The key tag read: LOWER CURTAIN. The tide climbed to the rafters."], ["courier", "The key tag read: LOWER CURTAIN.", "The tide climbed to the rafters.", "The companions continue their journey."]],
      [["bridge", "They opened the stage trapdoor.", "The sea slipped back underneath.", "They opened the stage trapdoor. The sea slipped back underneath."], ["courier", "They opened the stage trapdoor.", "The sea slipped back underneath.", "The companions continue their journey."]],
      [["notes", "The crab kept the velvet button.", "The balcony lantern stayed lit.", "The crab kept the velvet button. The balcony lantern stayed lit."], ["courier", "The crab kept the velvet button.", "The balcony lantern stayed lit.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "calypso-19", title: "Calypso", subtitle: "19 / The Lighthouse Orchard", sky: "#173f58", ground: "#397d83", coat: "#ee9b62",
 pages: [
      [["garden", "Fruit grew around the beacon.", "Each one held a different note.", "Fruit grew around the beacon. Each one held a different note."], ["courier", "Fruit grew around the beacon.", "Each one held a different note.", "The companions continue their journey."]],
      [["courier", "Mara picked the quietest fruit.", "The lighthouse door opened inward.", "Mara picked the quietest fruit. The lighthouse door opened inward."], ["courier", "Mara picked the quietest fruit.", "The lighthouse door opened inward.", "The companions continue their journey."]],
      [["letter", "Its seed bore a message:", "PLANT THIS WHERE THE SONG BEGINS.", "Its seed bore a message: PLANT THIS WHERE THE SONG BEGINS."], ["courier", "Its seed bore a message:", "PLANT THIS WHERE THE SONG BEGINS.", "The companions continue their journey."]],
      [["bridge", "They sailed to the first shore.", "The sand hummed beneath them.", "They sailed to the first shore. The sand hummed beneath them."], ["courier", "They sailed to the first shore.", "The sand hummed beneath them.", "The companions continue their journey."]],
      [["notes", "A new tree took root by dawn.", "Its leaves rang in the sea wind.", "A new tree took root by dawn. Its leaves rang in the sea wind."], ["courier", "A new tree took root by dawn.", "Its leaves rang in the sea wind.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "calypso-20", title: "Calypso", subtitle: "20 / The Shoreline Choir", sky: "#173f58", ground: "#397d83", coat: "#ee9b62",
 pages: [
      [["cloud", "The islands gathered at low tide.", "Every shore brought its own verse.", "The islands gathered at low tide. Every shore brought its own verse."], ["courier", "The islands gathered at low tide.", "Every shore brought its own verse.", "The companions continue their journey."]],
      [["courier", "Mara stood between the beacons.", "The old tuning fork trembled.", "Mara stood between the beacons. The old tuning fork trembled."], ["courier", "Mara stood between the beacons.", "The old tuning fork trembled.", "The companions continue their journey."]],
      [["letter", "The quiet island asked to lead.", "Its first note was almost a whisper.", "The quiet island asked to lead. Its first note was almost a whisper."], ["courier", "The quiet island asked to lead.", "Its first note was almost a whisper.", "The companions continue their journey."]],
      [["bridge", "All three shores answered softly.", "The sea became a singing path.", "All three shores answered softly. The sea became a singing path."], ["courier", "All three shores answered softly.", "The sea became a singing path.", "The companions continue their journey."]],
      [["notes", "The chorus reached beyond the storm.", "Another light replied from afar.", "The chorus reached beyond the storm. Another light replied from afar."], ["courier", "The chorus reached beyond the storm.", "Another light replied from afar.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "foxglove-ferry-6", title: "Foxglove Ferry", subtitle: "06 / The Ferryman’s Coat", sky: "#35473f", ground: "#72856b", coat: "#d58a60",
 pages: [
      [["house", "Toma found a coat on the ferry.", "Its pockets were full of leaves.", "Toma found a coat on the ferry. Its pockets were full of leaves."], ["courier", "Toma found a coat on the ferry.", "Its pockets were full of leaves.", "The companions continue their journey."]],
      [["courier", "Each leaf held a passenger’s name.", "One had never crossed before.", "Each leaf held a passenger’s name. One had never crossed before."], ["courier", "Each leaf held a passenger’s name.", "One had never crossed before.", "The companions continue their journey."]],
      [["letter", "A note said: TAKE THEM WHEN READY.", "The river grew calm around them.", "A note said: TAKE THEM WHEN READY. The river grew calm around them."], ["courier", "A note said: TAKE THEM WHEN READY.", "The river grew calm around them.", "The companions continue their journey."]],
      [["bridge", "The new passenger stepped aboard.", "The coat warmed in the lamplight.", "The new passenger stepped aboard. The coat warmed in the lamplight."], ["courier", "The new passenger stepped aboard.", "The coat warmed in the lamplight.", "The companions continue their journey."]],
      [["notes", "At shore, a foxglove bloomed.", "Toma hung the coat by the bell.", "At shore, a foxglove bloomed. Toma hung the coat by the bell."], ["courier", "At shore, a foxglove bloomed.", "Toma hung the coat by the bell.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "thimble-moon-5", title: "Thimble Moon", subtitle: "05 / The Button Eclipse", sky: "#353958", ground: "#666b91", coat: "#e6ad6f",
 pages: [
      [["cloud", "The moon dimmed behind a button.", "Pippa found it in the sewing box.", "The moon dimmed behind a button. Pippa found it in the sewing box."], ["courier", "The moon dimmed behind a button.", "Pippa found it in the sewing box.", "The companions continue their journey."]],
      [["courier", "The button was stitched with starlight.", "Its thread led across the roof.", "The button was stitched with starlight. Its thread led across the roof."], ["courier", "The button was stitched with starlight.", "Its thread led across the roof.", "The companions continue their journey."]],
      [["letter", "A label read: FOR THE NIGHT SKY.", "The needle pointed upward.", "A label read: FOR THE NIGHT SKY. The needle pointed upward."], ["courier", "A label read: FOR THE NIGHT SKY.", "The needle pointed upward.", "The companions continue their journey."]],
      [["bridge", "Pippa sewed the button in place.", "The stars gathered around it.", "Pippa sewed the button in place. The stars gathered around it."], ["courier", "Pippa sewed the button in place.", "The stars gathered around it.", "The companions continue their journey."]],
      [["notes", "The eclipse passed like a wink.", "The button stayed in her pocket.", "The eclipse passed like a wink. The button stayed in her pocket."], ["courier", "The eclipse passed like a wink.", "The button stayed in her pocket.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "little-weather-office-7", title: "Little Weather Office", subtitle: "07 / The Forecast for Us", sky: "#34455b", ground: "#6c8294", coat: "#e0b267",
 pages: [
      [["letter", "The office received a blank forecast.", "Every box was waiting for someone.", "The office received a blank forecast. Every box was waiting for someone."], ["courier", "The office received a blank forecast.", "Every box was waiting for someone.", "The companions continue their journey."]],
      [["courier", "Mira asked the clouds for help.", "They offered three kinds of sky.", "Mira asked the clouds for help. They offered three kinds of sky."], ["courier", "Mira asked the clouds for help.", "They offered three kinds of sky.", "The companions continue their journey."]],
      [["cloud", "The town chose sun, mist, and rain.", "Each street picked a different one.", "The town chose sun, mist, and rain. Each street picked a different one."], ["courier", "The town chose sun, mist, and rain.", "Each street picked a different one.", "The companions continue their journey."]],
      [["bridge", "Weather crossed the rooftops freely.", "Nobody needed the same day.", "Weather crossed the rooftops freely. Nobody needed the same day."], ["courier", "Weather crossed the rooftops freely.", "Nobody needed the same day.", "The companions continue their journey."]],
      [["notes", "Mira left tomorrow’s page open.", "A tiny rainbow signed it.", "Mira left tomorrow’s page open. A tiny rainbow signed it."], ["courier", "Mira left tomorrow’s page open.", "A tiny rainbow signed it.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "lantern-postcats-6", title: "Lantern Postcats", subtitle: "06 / The Rooftop Garden", sky: "#343650", ground: "#77708b", coat: "#d99569",
 pages: [
      [["garden", "A roof was bare above the bakery.", "Miso carried a packet of seeds.", "A roof was bare above the bakery. Miso carried a packet of seeds."], ["courier", "A roof was bare above the bakery.", "Miso carried a packet of seeds.", "The companions continue their journey."]],
      [["courier", "The postcats brought little pots.", "The keeper brought warm water.", "The postcats brought little pots. The keeper brought warm water."], ["courier", "The postcats brought little pots.", "The keeper brought warm water.", "The companions continue their journey."]],
      [["letter", "One seed had no name.", "It glowed beside the lantern.", "One seed had no name. It glowed beside the lantern."], ["courier", "One seed had no name.", "It glowed beside the lantern.", "The companions continue their journey."]],
      [["bridge", "They planted it at the chimney.", "The roof caught the evening light.", "They planted it at the chimney. The roof caught the evening light."], ["courier", "They planted it at the chimney.", "The roof caught the evening light.", "The companions continue their journey."]],
      [["notes", "A flower opened after midnight.", "The postcats delivered its scent.", "A flower opened after midnight. The postcats delivered its scent."], ["courier", "A flower opened after midnight.", "The postcats delivered its scent.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "paper-dragon-post-10", title: "Paper Dragon Post", subtitle: "10 / The Folded Nest", sky: "#594451", ground: "#867180", coat: "#dd9e58",
 pages: [
      [["house", "The dragon’s wings grew tired.", "It folded itself into a paper nest.", "The dragon’s wings grew tired. It folded itself into a paper nest."], ["courier", "The dragon’s wings grew tired.", "It folded itself into a paper nest.", "The companions continue their journey."]],
      [["courier", "Mei stopped the post route.", "Every letter waited with them.", "Mei stopped the post route. Every letter waited with them."], ["courier", "Mei stopped the post route.", "Every letter waited with them.", "The companions continue their journey."]],
      [["letter", "A postcard arrived from the orchard:", "REST IS PART OF THE JOURNEY.", "A postcard arrived from the orchard: REST IS PART OF THE JOURNEY."], ["courier", "A postcard arrived from the orchard:", "REST IS PART OF THE JOURNEY.", "The companions continue their journey."]],
      [["bridge", "The dragon slept through the rain.", "Mei sorted letters by lantern light.", "The dragon slept through the rain. Mei sorted letters by lantern light."], ["courier", "The dragon slept through the rain.", "Mei sorted letters by lantern light.", "The companions continue their journey."]],
      [["notes", "At dawn, new wings unfolded.", "The first delivery was a thank you.", "At dawn, new wings unfolded. The first delivery was a thank you."], ["courier", "At dawn, new wings unfolded.", "The first delivery was a thank you.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "saltwind-kitchen-10", title: "Saltwind Kitchen", subtitle: "10 / The Harbor Recipe Book", sky: "#304c5a", ground: "#6c8790", coat: "#d68a63",
 pages: [
      [["letter", "The harbor gave Rin a recipe book.", "Every page was blank.", "The harbor gave Rin a recipe book. Every page was blank."], ["courier", "The harbor gave Rin a recipe book.", "Every page was blank.", "The companions continue their journey."]],
      [["courier", "Neighbors brought their best dishes.", "The ink appeared as they shared.", "Neighbors brought their best dishes. The ink appeared as they shared."], ["courier", "Neighbors brought their best dishes.", "The ink appeared as they shared.", "The companions continue their journey."]],
      [["house", "A fisher wrote down seaweed broth.", "The keeper added lighthouse tea.", "A fisher wrote down seaweed broth. The keeper added lighthouse tea."], ["courier", "A fisher wrote down seaweed broth.", "The keeper added lighthouse tea.", "The companions continue their journey."]],
      [["bridge", "The last page filled at sunset.", "Rin wrote the meal they made together.", "The last page filled at sunset. Rin wrote the meal they made together."], ["courier", "The last page filled at sunset.", "Rin wrote the meal they made together.", "The companions continue their journey."]],
      [["notes", "The book stayed open by the stove.", "Its next page smelled of rain.", "The book stayed open by the stove. Its next page smelled of rain."], ["courier", "The book stayed open by the stove.", "Its next page smelled of rain.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "midnight-bakery-9", title: "Midnight Bakery", subtitle: "09 / The Moonrise Oven", sky: "#50394a", ground: "#806173", coat: "#e3ae71",
 pages: [
      [["cloud", "The oven warmed at moonrise.", "No one had lit the fire.", "The oven warmed at moonrise. No one had lit the fire."], ["courier", "The oven warmed at moonrise.", "No one had lit the fire.", "The companions continue their journey."]],
      [["courier", "Ivo found a row of tiny footprints.", "They circled a flour sack.", "Ivo found a row of tiny footprints. They circled a flour sack."], ["courier", "Ivo found a row of tiny footprints.", "They circled a flour sack.", "The companions continue their journey."]],
      [["letter", "A note said: PLEASE BAKE THE NIGHT.", "The dough shimmered blue.", "A note said: PLEASE BAKE THE NIGHT. The dough shimmered blue."], ["courier", "A note said: PLEASE BAKE THE NIGHT.", "The dough shimmered blue.", "The companions continue their journey."]],
      [["bridge", "The whole town kneaded together.", "The moon climbed above the roof.", "The whole town kneaded together. The moon climbed above the roof."], ["courier", "The whole town kneaded together.", "The moon climbed above the roof.", "The companions continue their journey."]],
      [["notes", "The loaf rose into a crescent.", "Everyone shared one warm slice.", "The loaf rose into a crescent. Everyone shared one warm slice."], ["courier", "The loaf rose into a crescent.", "Everyone shared one warm slice.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "moon-repair-club-9", title: "Moon Repair Club", subtitle: "09 / The Crater Postbox", sky: "#253751", ground: "#586b8b", coat: "#a3d9ce",
 pages: [
      [["house", "A postbox appeared in the crater.", "It was painted bright red.", "A postbox appeared in the crater. It was painted bright red."], ["courier", "A postbox appeared in the crater.", "It was painted bright red.", "The companions continue their journey."]],
      [["courier", "Lio found a letter inside.", "The stamp showed the Earth.", "Lio found a letter inside. The stamp showed the Earth."], ["courier", "Lio found a letter inside.", "The stamp showed the Earth.", "The companions continue their journey."]],
      [["letter", "It read: WE MISS YOUR LIGHT.", "The ink was a shade of blue.", "It read: WE MISS YOUR LIGHT. The ink was a shade of blue."], ["courier", "It read: WE MISS YOUR LIGHT.", "The ink was a shade of blue.", "The companions continue their journey."]],
      [["bridge", "They sent a moonbeam back.", "The postbox clicked shut gently.", "They sent a moonbeam back. The postbox clicked shut gently."], ["courier", "They sent a moonbeam back.", "The postbox clicked shut gently.", "The companions continue their journey."]],
      [["notes", "An answer arrived next night.", "The Earth shone through the glass.", "An answer arrived next night. The Earth shone through the glass."], ["courier", "An answer arrived next night.", "The Earth shone through the glass.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "mountain-tea-line-8", title: "Mountain Tea Line", subtitle: "08 / The Teacup Passengers", sky: "#4b3d40", ground: "#826d62", coat: "#d6a566",
 pages: [
      [["house", "A row of teacups rode the train.", "Each held a tiny passenger.", "A row of teacups rode the train. Each held a tiny passenger."], ["courier", "A row of teacups rode the train.", "Each held a tiny passenger.", "The companions continue their journey."]],
      [["courier", "Hana offered them warm steam.", "Their faces appeared on the porcelain.", "Hana offered them warm steam. Their faces appeared on the porcelain."], ["courier", "Hana offered them warm steam.", "Their faces appeared on the porcelain.", "The companions continue their journey."]],
      [["letter", "A cup pointed toward the pass.", "Its handle looked like a bridge.", "A cup pointed toward the pass. Its handle looked like a bridge."], ["courier", "A cup pointed toward the pass.", "Its handle looked like a bridge.", "The companions continue their journey."]],
      [["bridge", "They stopped beside a cloud bank.", "The passengers climbed aboard the mist.", "They stopped beside a cloud bank. The passengers climbed aboard the mist."], ["courier", "They stopped beside a cloud bank.", "The passengers climbed aboard the mist.", "The companions continue their journey."]],
      [["notes", "The cups were empty at sunrise.", "Hana heard laughter in the kettle.", "The cups were empty at sunrise. Hana heard laughter in the kettle."], ["courier", "The cups were empty at sunrise.", "Hana heard laughter in the kettle.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "blue-hour-observatory-7", title: "Blue Hour Observatory", subtitle: "07 / The Borrowed Telescope", sky: "#29334f", ground: "#5f6688", coat: "#d39a69",
 pages: [
      [["notes", "The observatory lent out its telescope.", "Ari recorded every borrower.", "The observatory lent out its telescope. Ari recorded every borrower."], ["courier", "The observatory lent out its telescope.", "Ari recorded every borrower.", "The companions continue their journey."]],
      [["courier", "A child returned it at dusk.", "A new star map was tucked inside.", "A child returned it at dusk. A new star map was tucked inside."], ["courier", "A child returned it at dusk.", "A new star map was tucked inside.", "The companions continue their journey."]],
      [["letter", "The map showed a sky from home.", "One constellation was missing.", "The map showed a sky from home. One constellation was missing."], ["courier", "The map showed a sky from home.", "One constellation was missing.", "The companions continue their journey."]],
      [["bridge", "Ari helped the child draw it.", "The stars rearranged themselves above.", "Ari helped the child draw it. The stars rearranged themselves above."], ["courier", "Ari helped the child draw it.", "The stars rearranged themselves above.", "The companions continue their journey."]],
      [["house", "The telescope went back on its stand.", "The new map stayed on the wall.", "The telescope went back on its stand. The new map stayed on the wall."], ["courier", "The telescope went back on its stand.", "The new map stayed on the wall.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "garden-of-small-doors-6", title: "Garden of Small Doors", subtitle: "06 / The Seed Library", sky: "#3f4938", ground: "#778264", coat: "#d99168",
 pages: [
      [["garden", "A tiny door opened onto shelves.", "Every jar held a different seed.", "A tiny door opened onto shelves. Every jar held a different seed."], ["courier", "A tiny door opened onto shelves.", "Every jar held a different seed.", "The companions continue their journey."]],
      [["courier", "Lena borrowed one marked BLUE.", "The gardener asked for a story in return.", "Lena borrowed one marked BLUE. The gardener asked for a story in return."], ["courier", "Lena borrowed one marked BLUE.", "The gardener asked for a story in return.", "The companions continue their journey."]],
      [["letter", "Lena told them about the sea.", "The seed began to glow.", "Lena told them about the sea. The seed began to glow."], ["courier", "Lena told them about the sea.", "The seed began to glow.", "The companions continue their journey."]],
      [["bridge", "They planted it beside the stream.", "A small blue flower appeared.", "They planted it beside the stream. A small blue flower appeared."], ["courier", "They planted it beside the stream.", "A small blue flower appeared.", "The companions continue their journey."]],
      [["notes", "The library lent another seed.", "Lena left a story on the shelf.", "The library lent another seed. Lena left a story on the shelf."], ["courier", "The library lent another seed.", "Lena left a story on the shelf.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "river-of-small-lights-4", title: "River of Small Lights", subtitle: "04 / The Paper Bridge", sky: "#26374c", ground: "#557182", coat: "#e29b65",
 pages: [
      [["bridge", "The lanterns stopped at a wide bank.", "The old bridge was gone.", "The lanterns stopped at a wide bank. The old bridge was gone."], ["courier", "The lanterns stopped at a wide bank.", "The old bridge was gone.", "The companions continue their journey."]],
      [["courier", "Bo folded the river map into a boat.", "The lights gathered around it.", "Bo folded the river map into a boat. The lights gathered around it."], ["courier", "Bo folded the river map into a boat.", "The lights gathered around it.", "The companions continue their journey."]],
      [["letter", "A note appeared on the paper:", "A BRIDGE CAN BEGIN AS A BOAT.", "A note appeared on the paper: A BRIDGE CAN BEGIN AS A BOAT."], ["courier", "A note appeared on the paper:", "A BRIDGE CAN BEGIN AS A BOAT.", "The companions continue their journey."]],
      [["house", "The lanterns formed a glowing path.", "Bo guided each one across.", "The lanterns formed a glowing path. Bo guided each one across."], ["courier", "The lanterns formed a glowing path.", "Bo guided each one across.", "The companions continue their journey."]],
      [["notes", "By morning, a bridge remained.", "The river kept one light beneath it.", "By morning, a bridge remained. The river kept one light beneath it."], ["courier", "By morning, a bridge remained.", "The river kept one light beneath it.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "velvet-comet-4", title: "Velvet Comet", subtitle: "04 / The Blue Station", sky: "#332d54", ground: "#73668c", coat: "#e7a1bd",
 pages: [
      [["house", "The blue station had no clock.", "Aya arrived exactly on time.", "The blue station had no clock. Aya arrived exactly on time."], ["courier", "The blue station had no clock.", "Aya arrived exactly on time.", "The companions continue their journey."]],
      [["courier", "The driver stayed on the bus.", "The stars watched from the windows.", "The driver stayed on the bus. The stars watched from the windows."], ["courier", "The driver stayed on the bus.", "The stars watched from the windows.", "The companions continue their journey."]],
      [["letter", "A timetable listed one destination:", "THE PLACE YOU LEFT UNSAID.", "A timetable listed one destination: THE PLACE YOU LEFT UNSAID."], ["courier", "A timetable listed one destination:", "THE PLACE YOU LEFT UNSAID.", "The companions continue their journey."]],
      [["bridge", "Aya stepped onto the quiet platform.", "A familiar voice called her name.", "Aya stepped onto the quiet platform. A familiar voice called her name."], ["courier", "Aya stepped onto the quiet platform.", "A familiar voice called her name.", "The companions continue their journey."]],
      [["notes", "The bus waited in the pale dawn.", "Aya carried the ticket home.", "The bus waited in the pale dawn. Aya carried the ticket home."], ["courier", "The bus waited in the pale dawn.", "Aya carried the ticket home.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "hollow-chime-4", title: "Hollow Chime", subtitle: "04 / The Hourglass Moth", sky: "#3e3445", ground: "#78606a", coat: "#d9a361",
 pages: [
      [["house", "A moth slept inside an hourglass.", "The sand would not fall.", "A moth slept inside an hourglass. The sand would not fall."], ["courier", "A moth slept inside an hourglass.", "The sand would not fall.", "The companions continue their journey."]],
      [["courier", "Rook warmed the glass carefully.", "One grain slipped toward the bottom.", "Rook warmed the glass carefully. One grain slipped toward the bottom."], ["courier", "Rook warmed the glass carefully.", "One grain slipped toward the bottom.", "The companions continue their journey."]],
      [["letter", "A folded note appeared:", "TIME IS A SOUND YOU CAN SHARE.", "A folded note appeared: TIME IS A SOUND YOU CAN SHARE."], ["courier", "A folded note appeared:", "TIME IS A SOUND YOU CAN SHARE.", "The companions continue their journey."]],
      [["bridge", "Rook rang the bell softly.", "The moth opened both wings.", "Rook rang the bell softly. The moth opened both wings."], ["courier", "Rook rang the bell softly.", "The moth opened both wings.", "The companions continue their journey."]],
      [["notes", "The hourglass began to flow.", "The town heard the afternoon arrive.", "The hourglass began to flow. The town heard the afternoon arrive."], ["courier", "The hourglass began to flow.", "The town heard the afternoon arrive.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "moonlit-market-4", title: "Moonlit Market", subtitle: "04 / The Lantern Auction", sky: "#3c344e", ground: "#77708a", coat: "#e8bd71",
 pages: [
      [["house", "A lantern went to auction.", "No one remembered owning it.", "A lantern went to auction. No one remembered owning it."], ["courier", "A lantern went to auction.", "No one remembered owning it.", "The companions continue their journey."]],
      [["courier", "Jun bid a button and a promise.", "The seller asked for a story.", "Jun bid a button and a promise. The seller asked for a story."], ["courier", "Jun bid a button and a promise.", "The seller asked for a story.", "The companions continue their journey."]],
      [["letter", "The lantern had guided someone", "through a winter with no moon.", "The lantern had guided someone through a winter with no moon."], ["courier", "The lantern had guided someone", "through a winter with no moon.", "The companions continue their journey."]],
      [["bridge", "Jun told the story aloud.", "Every stall lowered its price.", "Jun told the story aloud. Every stall lowered its price."], ["courier", "Jun told the story aloud.", "Every stall lowered its price.", "The companions continue their journey."]],
      [["notes", "The lantern chose Jun’s hand.", "It lit the way beyond the market.", "The lantern chose Jun’s hand. It lit the way beyond the market."], ["courier", "The lantern chose Jun’s hand.", "It lit the way beyond the market.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "archive-of-rain-4", title: "Archive of Rain", subtitle: "04 / The Rainmaker’s Index", sky: "#2d4554", ground: "#64808a", coat: "#dca47c",
 pages: [
      [["letter", "The index listed rains by color.", "One blue entry had no page.", "The index listed rains by color. One blue entry had no page."], ["courier", "The index listed rains by color.", "One blue entry had no page.", "The companions continue their journey."]],
      [["courier", "Nell searched the flooded stacks.", "A droplet led to the roof.", "Nell searched the flooded stacks. A droplet led to the roof."], ["courier", "Nell searched the flooded stacks.", "A droplet led to the roof.", "The companions continue their journey."]],
      [["cloud", "The blue rain waited in a cloud jar.", "It remembered a lost lake.", "The blue rain waited in a cloud jar. It remembered a lost lake."], ["courier", "The blue rain waited in a cloud jar.", "It remembered a lost lake.", "The companions continue their journey."]],
      [["bridge", "They poured it over the hill.", "A lake returned between the stones.", "They poured it over the hill. A lake returned between the stones."], ["courier", "They poured it over the hill.", "A lake returned between the stones.", "The companions continue their journey."]],
      [["notes", "Nell filed the page under FOUND.", "The jar reflected a clear sky.", "Nell filed the page under FOUND. The jar reflected a clear sky."], ["courier", "Nell filed the page under FOUND.", "The jar reflected a clear sky.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "paper-moon-divers-4", title: "Paper Moon Divers", subtitle: "04 / The Tide Fold", sky: "#393a60", ground: "#6c7297", coat: "#e5a36d",
 pages: [
      [["bridge", "The paper tide folded twice.", "Sora’s compass spun in circles.", "The paper tide folded twice. Sora’s compass spun in circles."], ["courier", "The paper tide folded twice.", "Sora’s compass spun in circles.", "The companions continue their journey."]],
      [["courier", "She anchored a ribbon to the dock.", "The moonlight held it taut.", "She anchored a ribbon to the dock. The moonlight held it taut."], ["courier", "She anchored a ribbon to the dock.", "The moonlight held it taut.", "The companions continue their journey."]],
      [["letter", "A message surfaced in blue ink:", "FOLLOW THE CREASE THAT OPENS.", "A message surfaced in blue ink: FOLLOW THE CREASE THAT OPENS."], ["courier", "A message surfaced in blue ink:", "FOLLOW THE CREASE THAT OPENS.", "The companions continue their journey."]],
      [["house", "The crease led beneath the pier.", "A paper garden grew there.", "The crease led beneath the pier. A paper garden grew there."], ["courier", "The crease led beneath the pier.", "A paper garden grew there.", "The companions continue their journey."]],
      [["notes", "The tide unfolded at sunrise.", "Sora brought home one paper bloom.", "The tide unfolded at sunrise. Sora brought home one paper bloom."], ["courier", "The tide unfolded at sunrise.", "Sora brought home one paper bloom.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "night-garden-radio-4", title: "Night Garden Radio", subtitle: "04 / The Quiet Frequency", sky: "#29443f", ground: "#67846d", coat: "#d78f68",
 pages: [
      [["garden", "The radio stopped receiving flowers.", "Mina checked every wire.", "The radio stopped receiving flowers. Mina checked every wire."], ["courier", "The radio stopped receiving flowers.", "Mina checked every wire.", "The companions continue their journey."]],
      [["courier", "A leaf covered the antenna.", "Its veins made a little map.", "A leaf covered the antenna. Its veins made a little map."], ["courier", "A leaf covered the antenna.", "Its veins made a little map.", "The companions continue their journey."]],
      [["letter", "The map led to a dark greenhouse.", "The flowers had lost their song.", "The map led to a dark greenhouse. The flowers had lost their song."], ["courier", "The map led to a dark greenhouse.", "The flowers had lost their song.", "The companions continue their journey."]],
      [["bridge", "Mina played the garden’s old tune.", "One petal tapped the rhythm.", "Mina played the garden’s old tune. One petal tapped the rhythm."], ["courier", "Mina played the garden’s old tune.", "One petal tapped the rhythm.", "The companions continue their journey."]],
      [["notes", "The broadcast returned at midnight.", "The dial glowed green again.", "The broadcast returned at midnight. The dial glowed green again."], ["courier", "The broadcast returned at midnight.", "The dial glowed green again.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "brassbird-express-4", title: "Brassbird Express", subtitle: "04 / The Ticket Collector", sky: "#47404a", ground: "#887166", coat: "#dba761",
 pages: [
      [["house", "The train’s ticket collector vanished.", "Only a brass feather remained.", "The train’s ticket collector vanished. Only a brass feather remained."], ["courier", "The train’s ticket collector vanished.", "Only a brass feather remained.", "The companions continue their journey."]],
      [["courier", "Tavi checked the empty seats.", "Every ticket had a new stop.", "Tavi checked the empty seats. Every ticket had a new stop."], ["courier", "Tavi checked the empty seats.", "Every ticket had a new stop.", "The companions continue their journey."]],
      [["letter", "A note said: TRUST THE NEXT ARRIVAL.", "The platform clock moved backward.", "A note said: TRUST THE NEXT ARRIVAL. The platform clock moved backward."], ["courier", "A note said: TRUST THE NEXT ARRIVAL.", "The platform clock moved backward.", "The companions continue their journey."]],
      [["bridge", "A little train rolled in alone.", "The brassbird flew to meet it.", "A little train rolled in alone. The brassbird flew to meet it."], ["courier", "A little train rolled in alone.", "The brassbird flew to meet it.", "The companions continue their journey."]],
      [["notes", "The collector stepped off smiling.", "The new stop stayed on the route.", "The collector stepped off smiling. The new stop stayed on the route."], ["courier", "The collector stepped off smiling.", "The new stop stayed on the route.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "salt-lantern-theater-4", title: "Salt Lantern Theater", subtitle: "04 / The Understudy’s Song", sky: "#33464f", ground: "#66818a", coat: "#df9a6b",
 pages: [
      [["house", "The lead actor lost their voice.", "The opening curtain was near.", "The lead actor lost their voice. The opening curtain was near."], ["courier", "The lead actor lost their voice.", "The opening curtain was near.", "The companions continue their journey."]],
      [["courier", "Luz found a song in the lantern.", "It sounded like the empty balcony.", "Luz found a song in the lantern. It sounded like the empty balcony."], ["courier", "Luz found a song in the lantern.", "It sounded like the empty balcony.", "The companions continue their journey."]],
      [["letter", "A note inside read:", "LET THE STORY FIND ITS VOICE.", "A note inside read: LET THE STORY FIND ITS VOICE."], ["courier", "A note inside read:", "LET THE STORY FIND ITS VOICE.", "The companions continue their journey."]],
      [["bridge", "The understudy sang the first line.", "The theater answered in harmony.", "The understudy sang the first line. The theater answered in harmony."], ["courier", "The understudy sang the first line.", "The theater answered in harmony.", "The companions continue their journey."]],
      [["notes", "The play began with a new song.", "The lantern glowed through the finale.", "The play began with a new song. The lantern glowed through the finale."], ["courier", "The play began with a new song.", "The lantern glowed through the finale.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "calypso-21", title: "Calypso", subtitle: "21 / The Listening Current", sky: "#173f58", ground: "#397d83", coat: "#ee9b62",
 pages: [
      [["bridge", "A current moved against the tide.", "Mara heard a faraway rhythm.", "A current moved against the tide. Mara heard a faraway rhythm."], ["courier", "A current moved against the tide.", "Mara heard a faraway rhythm.", "The companions continue their journey."]],
      [["courier", "She followed it past the beacons.", "The tuning fork pointed north.", "She followed it past the beacons. The tuning fork pointed north."], ["courier", "She followed it past the beacons.", "The tuning fork pointed north.", "The companions continue their journey."]],
      [["letter", "A bottle held a folded chart:", "THE SONG HAS A DEEPER VERSE.", "A bottle held a folded chart: THE SONG HAS A DEEPER VERSE."], ["courier", "A bottle held a folded chart:", "THE SONG HAS A DEEPER VERSE.", "The companions continue their journey."]],
      [["house", "The chart marked a blue trench.", "Lights flickered beneath the waves.", "The chart marked a blue trench. Lights flickered beneath the waves."], ["courier", "The chart marked a blue trench.", "Lights flickered beneath the waves.", "The companions continue their journey."]],
      [["notes", "Mara lowered the lantern.", "The current hummed her reply.", "Mara lowered the lantern. The current hummed her reply."], ["courier", "Mara lowered the lantern.", "The current hummed her reply.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "calypso-22", title: "Calypso", subtitle: "22 / The Trench of Bells", sky: "#173f58", ground: "#397d83", coat: "#ee9b62",
 pages: [
      [["cloud", "The trench held bells of shell.", "Each rang with a different shore.", "The trench held bells of shell. Each rang with a different shore."], ["courier", "The trench held bells of shell.", "Each rang with a different shore.", "The companions continue their journey."]],
      [["courier", "Mara heard one bell fall quiet.", "Its rope vanished into darkness.", "Mara heard one bell fall quiet. Its rope vanished into darkness."], ["courier", "Mara heard one bell fall quiet.", "Its rope vanished into darkness.", "The companions continue their journey."]],
      [["letter", "A keeper’s mark was carved nearby:", "RING TOGETHER, NEVER ALONE.", "A keeper’s mark was carved nearby: RING TOGETHER, NEVER ALONE."], ["courier", "A keeper’s mark was carved nearby:", "RING TOGETHER, NEVER ALONE.", "The companions continue their journey."]],
      [["bridge", "Mara called the three islands.", "Their beacons answered in turn.", "Mara called the three islands. Their beacons answered in turn."], ["courier", "Mara called the three islands.", "Their beacons answered in turn.", "The companions continue their journey."]],
      [["notes", "The shell bell rang again.", "A path opened beneath the sea.", "The shell bell rang again. A path opened beneath the sea."], ["courier", "The shell bell rang again.", "A path opened beneath the sea.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "foxglove-ferry-7", title: "Foxglove Ferry", subtitle: "07 / The Uncrossed Passenger", sky: "#35473f", ground: "#72856b", coat: "#d58a60",
 pages: [
      [["bridge", "One passenger never boarded.", "Toma kept the ferry waiting.", "One passenger never boarded. Toma kept the ferry waiting."], ["courier", "One passenger never boarded.", "Toma kept the ferry waiting.", "The companions continue their journey."]],
      [["courier", "A foxglove grew by the dock.", "Its stem leaned toward the hill.", "A foxglove grew by the dock. Its stem leaned toward the hill."], ["courier", "A foxglove grew by the dock.", "Its stem leaned toward the hill.", "The companions continue their journey."]],
      [["letter", "A child brought a paper ticket.", "It was folded into a small boat.", "A child brought a paper ticket. It was folded into a small boat."], ["courier", "A child brought a paper ticket.", "It was folded into a small boat.", "The companions continue their journey."]],
      [["house", "They left it on the riverbank.", "A lantern appeared across the water.", "They left it on the riverbank. A lantern appeared across the water."], ["courier", "They left it on the riverbank.", "A lantern appeared across the water.", "The companions continue their journey."]],
      [["notes", "The passenger waved from shore.", "The ferry would return tomorrow.", "The passenger waved from shore. The ferry would return tomorrow."], ["courier", "The passenger waved from shore.", "The ferry would return tomorrow.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "thimble-moon-6", title: "Thimble Moon", subtitle: "06 / The Threadbare Constellation", sky: "#353958", ground: "#666b91", coat: "#e6ad6f",
 pages: [
      [["notes", "A constellation began to fade.", "Pippa found a loose thread in the sky.", "A constellation began to fade. Pippa found a loose thread in the sky."], ["courier", "A constellation began to fade.", "Pippa found a loose thread in the sky.", "The companions continue their journey."]],
      [["courier", "She threaded her silver needle.", "The stars gathered around it.", "She threaded her silver needle. The stars gathered around it."], ["courier", "She threaded her silver needle.", "The stars gathered around it.", "The companions continue their journey."]],
      [["letter", "A note shimmered in the dark:", "MEND ONLY WHAT WANTS TO SHINE.", "A note shimmered in the dark: MEND ONLY WHAT WANTS TO SHINE."], ["courier", "A note shimmered in the dark:", "MEND ONLY WHAT WANTS TO SHINE.", "The companions continue their journey."]],
      [["bridge", "Pippa stitched the brightest points.", "The pattern became a little boat.", "Pippa stitched the brightest points. The pattern became a little boat."], ["courier", "Pippa stitched the brightest points.", "The pattern became a little boat.", "The companions continue their journey."]],
      [["house", "The stars kept their soft edges.", "The sky did not need to be perfect.", "The stars kept their soft edges. The sky did not need to be perfect."], ["courier", "The stars kept their soft edges.", "The sky did not need to be perfect.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "little-weather-office-8", title: "Little Weather Office", subtitle: "08 / The Snow Globe Forecast", sky: "#34455b", ground: "#6c8294", coat: "#e0b267",
 pages: [
      [["cloud", "A snow globe showed tomorrow’s town.", "Snow fell only over one house.", "A snow globe showed tomorrow’s town. Snow fell only over one house."], ["courier", "A snow globe showed tomorrow’s town.", "Snow fell only over one house.", "The companions continue their journey."]],
      [["courier", "Mira shook it once gently.", "The flakes settled on the office roof.", "Mira shook it once gently. The flakes settled on the office roof."], ["courier", "Mira shook it once gently.", "The flakes settled on the office roof.", "The companions continue their journey."]],
      [["letter", "The forecast carried a note:", "SOMEONE MISSES A WHITE WINTER.", "The forecast carried a note: SOMEONE MISSES A WHITE WINTER."], ["courier", "The forecast carried a note:", "SOMEONE MISSES A WHITE WINTER.", "The companions continue their journey."]],
      [["house", "Mira sent a cloud to the hillside.", "The house opened its windows wide.", "Mira sent a cloud to the hillside. The house opened its windows wide."], ["courier", "Mira sent a cloud to the hillside.", "The house opened its windows wide.", "The companions continue their journey."]],
      [["notes", "Snow dusted the roof at dawn.", "The globe showed a sunny day.", "Snow dusted the roof at dawn. The globe showed a sunny day."], ["courier", "Snow dusted the roof at dawn.", "The globe showed a sunny day.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "lantern-postcats-7", title: "Lantern Postcats", subtitle: "07 / The Night Route Map", sky: "#343650", ground: "#77708b", coat: "#d99569",
 pages: [
      [["courier", "Miso found a map in the bell tower.", "The route changed every night.", "Miso found a map in the bell tower. The route changed every night."], ["courier", "Miso found a map in the bell tower.", "The route changed every night.", "The companions continue their journey."]],
      [["letter", "A pawprint marked the blank corner.", "Someone had never received a letter.", "A pawprint marked the blank corner. Someone had never received a letter."], ["courier", "A pawprint marked the blank corner.", "Someone had never received a letter.", "The companions continue their journey."]],
      [["bridge", "The postcats crossed the old rooftops.", "Their lanterns linked the alleys.", "The postcats crossed the old rooftops. Their lanterns linked the alleys."], ["courier", "The postcats crossed the old rooftops.", "Their lanterns linked the alleys.", "The companions continue their journey."]],
      [["house", "A small window opened at last.", "A letter waited on the sill.", "A small window opened at last. A letter waited on the sill."], ["courier", "A small window opened at last.", "A letter waited on the sill.", "The companions continue their journey."]],
      [["notes", "The map kept the new route.", "Miso drew one pawprint beside it.", "The map kept the new route. Miso drew one pawprint beside it."], ["courier", "The map kept the new route.", "Miso drew one pawprint beside it.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "paper-dragon-post-11", title: "Paper Dragon Post", subtitle: "11 / The Rainproof Letter", sky: "#594451", ground: "#867180", coat: "#dd9e58",
 pages: [
      [["letter", "A letter dissolved in every rain.", "The dragon tried folding it tighter.", "A letter dissolved in every rain. The dragon tried folding it tighter."], ["courier", "A letter dissolved in every rain.", "The dragon tried folding it tighter.", "The companions continue their journey."]],
      [["courier", "Mei found wax beneath the stamp.", "It held a pressed flower.", "Mei found wax beneath the stamp. It held a pressed flower."], ["courier", "Mei found wax beneath the stamp.", "It held a pressed flower.", "The companions continue their journey."]],
      [["cloud", "The sender lived above the clouds.", "Their garden had never seen rain.", "The sender lived above the clouds. Their garden had never seen rain."], ["courier", "The sender lived above the clouds.", "Their garden had never seen rain.", "The companions continue their journey."]],
      [["bridge", "They traded wax for a rain song.", "The letter flew safely through the storm.", "They traded wax for a rain song. The letter flew safely through the storm."], ["courier", "They traded wax for a rain song.", "The letter flew safely through the storm.", "The companions continue their journey."]],
      [["notes", "The flower arrived still bright.", "The dragon kept one drop of rain.", "The flower arrived still bright. The dragon kept one drop of rain."], ["courier", "The flower arrived still bright.", "The dragon kept one drop of rain.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "saltwind-kitchen-11", title: "Saltwind Kitchen", subtitle: "11 / The Table at Sea", sky: "#304c5a", ground: "#6c8790", coat: "#d68a63",
 pages: [
      [["bridge", "A table floated beyond the harbor.", "Four bowls sat neatly in place.", "A table floated beyond the harbor. Four bowls sat neatly in place."], ["courier", "A table floated beyond the harbor.", "Four bowls sat neatly in place.", "The companions continue their journey."]],
      [["courier", "Rin rowed out with warm bread.", "The current carried her gently.", "Rin rowed out with warm bread. The current carried her gently."], ["courier", "Rin rowed out with warm bread.", "The current carried her gently.", "The companions continue their journey."]],
      [["letter", "A card read: FOR THE RETURNING.", "The lighthouse beam swept the waves.", "A card read: FOR THE RETURNING. The lighthouse beam swept the waves."], ["courier", "A card read: FOR THE RETURNING.", "The lighthouse beam swept the waves.", "The companions continue their journey."]],
      [["house", "Three boats appeared from the fog.", "Their crews took the open chairs.", "Three boats appeared from the fog. Their crews took the open chairs."], ["courier", "Three boats appeared from the fog.", "Their crews took the open chairs.", "The companions continue their journey."]],
      [["notes", "They ate as the sun rose.", "The table drifted back to shore.", "They ate as the sun rose. The table drifted back to shore."], ["courier", "They ate as the sun rose.", "The table drifted back to shore.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "midnight-bakery-10", title: "Midnight Bakery", subtitle: "10 / The Baker’s Shadow", sky: "#50394a", ground: "#806173", coat: "#e3ae71",
 pages: [
      [["house", "Ivo’s shadow baked after closing.", "It shaped dough with silent hands.", "Ivo’s shadow baked after closing. It shaped dough with silent hands."], ["courier", "Ivo’s shadow baked after closing.", "It shaped dough with silent hands.", "The companions continue their journey."]],
      [["courier", "He left a bowl of flour out.", "The shadow paused beside it.", "He left a bowl of flour out. The shadow paused beside it."], ["courier", "He left a bowl of flour out.", "The shadow paused beside it.", "The companions continue their journey."]],
      [["letter", "A note appeared in the dust:", "I WANT TO MAKE SOMETHING NEW.", "A note appeared in the dust: I WANT TO MAKE SOMETHING NEW."], ["courier", "A note appeared in the dust:", "I WANT TO MAKE SOMETHING NEW.", "The companions continue their journey."]],
      [["bridge", "Ivo handed over the rolling pin.", "Together they made crescent rolls.", "Ivo handed over the rolling pin. Together they made crescent rolls."], ["courier", "Ivo handed over the rolling pin.", "Together they made crescent rolls.", "The companions continue their journey."]],
      [["notes", "The shadow slept by sunrise.", "One roll stayed warm for it.", "The shadow slept by sunrise. One roll stayed warm for it."], ["courier", "The shadow slept by sunrise.", "One roll stayed warm for it.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "moon-repair-club-10", title: "Moon Repair Club", subtitle: "10 / The Crater’s Name", sky: "#253751", ground: "#586b8b", coat: "#a3d9ce",
 pages: [
      [["house", "A new crater appeared overnight.", "It had no name on the chart.", "A new crater appeared overnight. It had no name on the chart."], ["courier", "A new crater appeared overnight.", "It had no name on the chart.", "The companions continue their journey."]],
      [["courier", "Lio asked the lunar garden.", "The flowers leaned toward Earth.", "Lio asked the lunar garden. The flowers leaned toward Earth."], ["courier", "Lio asked the lunar garden.", "The flowers leaned toward Earth.", "The companions continue their journey."]],
      [["letter", "A message formed in moon dust:", "CALL IT AFTER SOMEONE WHO STAYED.", "A message formed in moon dust: CALL IT AFTER SOMEONE WHO STAYED."], ["courier", "A message formed in moon dust:", "CALL IT AFTER SOMEONE WHO STAYED.", "The companions continue their journey."]],
      [["bridge", "Lio wrote the name carefully.", "The crater rim glowed silver.", "Lio wrote the name carefully. The crater rim glowed silver."], ["courier", "Lio wrote the name carefully.", "The crater rim glowed silver.", "The companions continue their journey."]],
      [["notes", "The chart gained a new star.", "The moon kept the name safe.", "The chart gained a new star. The moon kept the name safe."], ["courier", "The chart gained a new star.", "The moon kept the name safe.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "mountain-tea-line-9", title: "Mountain Tea Line", subtitle: "09 / The Station of Mists", sky: "#4b3d40", ground: "#826d62", coat: "#d6a566",
 pages: [
      [["cloud", "Mist covered every station sign.", "Hana slowed the train to a crawl.", "Mist covered every station sign. Hana slowed the train to a crawl."], ["courier", "Mist covered every station sign.", "Hana slowed the train to a crawl.", "The companions continue their journey."]],
      [["courier", "A kettle whistled from the hillside.", "The steam curled into an arrow.", "A kettle whistled from the hillside. The steam curled into an arrow."], ["courier", "A kettle whistled from the hillside.", "The steam curled into an arrow.", "The companions continue their journey."]],
      [["letter", "A wooden marker appeared:", "STOP HERE FOR ANYONE LOST.", "A wooden marker appeared: STOP HERE FOR ANYONE LOST."], ["courier", "A wooden marker appeared:", "STOP HERE FOR ANYONE LOST.", "The companions continue their journey."]],
      [["bridge", "Passengers stepped out with lanterns.", "They guided one another through.", "Passengers stepped out with lanterns. They guided one another through."], ["courier", "Passengers stepped out with lanterns.", "They guided one another through.", "The companions continue their journey."]],
      [["notes", "The mist lifted by morning.", "The marker stayed for the next train.", "The mist lifted by morning. The marker stayed for the next train."], ["courier", "The mist lifted by morning.", "The marker stayed for the next train.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "blue-hour-observatory-8", title: "Blue Hour Observatory", subtitle: "08 / The Moon Dial", sky: "#29334f", ground: "#5f6688", coat: "#d39a69",
 pages: [
      [["notes", "The observatory dial skipped a day.", "Ari watched the moon twice rise.", "The observatory dial skipped a day. Ari watched the moon twice rise."], ["courier", "The observatory dial skipped a day.", "Ari watched the moon twice rise.", "The companions continue their journey."]],
      [["courier", "They turned the brass ring slowly.", "The stars moved like clock hands.", "They turned the brass ring slowly. The stars moved like clock hands."], ["courier", "They turned the brass ring slowly.", "The stars moved like clock hands.", "The companions continue their journey."]],
      [["letter", "A hidden mark read:", "TIME HAS A QUIET SIDE TOO.", "A hidden mark read: TIME HAS A QUIET SIDE TOO."], ["courier", "A hidden mark read:", "TIME HAS A QUIET SIDE TOO.", "The companions continue their journey."]],
      [["bridge", "Ari paused the dial at blue hour.", "The sky held still for a breath.", "Ari paused the dial at blue hour. The sky held still for a breath."], ["courier", "Ari paused the dial at blue hour.", "The sky held still for a breath.", "The companions continue their journey."]],
      [["house", "The missing day returned gently.", "Ari wrote down what it heard.", "The missing day returned gently. Ari wrote down what it heard."], ["courier", "The missing day returned gently.", "Ari wrote down what it heard.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "garden-of-small-doors-7", title: "Garden of Small Doors", subtitle: "07 / The Door Beneath the Fountain", sky: "#3f4938", ground: "#778264", coat: "#d99168",
 pages: [
      [["garden", "A small door appeared in the fountain.", "Water flowed upward around it.", "A small door appeared in the fountain. Water flowed upward around it."], ["courier", "A small door appeared in the fountain.", "Water flowed upward around it.", "The companions continue their journey."]],
      [["courier", "Lena brought a dry thimble.", "The gardener carried a tiny key.", "Lena brought a dry thimble. The gardener carried a tiny key."], ["courier", "Lena brought a dry thimble.", "The gardener carried a tiny key.", "The companions continue their journey."]],
      [["letter", "The key had one instruction:", "KNOCK WHEN THE WATER SINGS.", "The key had one instruction: KNOCK WHEN THE WATER SINGS."], ["courier", "The key had one instruction:", "KNOCK WHEN THE WATER SINGS.", "The companions continue their journey."]],
      [["bridge", "They tapped the stone together.", "The fountain opened like a flower.", "They tapped the stone together. The fountain opened like a flower."], ["courier", "They tapped the stone together.", "The fountain opened like a flower.", "The companions continue their journey."]],
      [["notes", "A warm room waited below.", "The garden kept the door secret.", "A warm room waited below. The garden kept the door secret."], ["courier", "A warm room waited below.", "The garden kept the door secret.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "river-of-small-lights-5", title: "River of Small Lights", subtitle: "05 / The Lantern Ferryman", sky: "#26374c", ground: "#557182", coat: "#e29b65",
 pages: [
      [["bridge", "A lantern ferryman came at dusk.", "Bo recognized the paper boat.", "A lantern ferryman came at dusk. Bo recognized the paper boat."], ["courier", "A lantern ferryman came at dusk.", "Bo recognized the paper boat.", "The companions continue their journey."]],
      [["courier", "The ferryman asked for a fare.", "Bo offered a story of the spring.", "The ferryman asked for a fare. Bo offered a story of the spring."], ["courier", "The ferryman asked for a fare.", "Bo offered a story of the spring.", "The companions continue their journey."]],
      [["letter", "The ticket was a glowing reed.", "It pointed toward the far bank.", "The ticket was a glowing reed. It pointed toward the far bank."], ["courier", "The ticket was a glowing reed.", "It pointed toward the far bank.", "The companions continue their journey."]],
      [["house", "Bo crossed with one quiet light.", "The river held its breath.", "Bo crossed with one quiet light. The river held its breath."], ["courier", "Bo crossed with one quiet light.", "The river held its breath.", "The companions continue their journey."]],
      [["notes", "The ferryman turned downstream.", "The lanterns knew the way.", "The ferryman turned downstream. The lanterns knew the way."], ["courier", "The ferryman turned downstream.", "The lanterns knew the way.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "calypso-23", title: "Calypso", subtitle: "23 / The Bellmaker’s Shore", sky: "#173f58", ground: "#397d83", coat: "#ee9b62",
 pages: [
      [["house", "The bell’s path reached a new shore.", "A tower leaned toward the sea.", "The bell’s path reached a new shore. A tower leaned toward the sea."], ["courier", "The bell’s path reached a new shore.", "A tower leaned toward the sea.", "The companions continue their journey."]],
      [["courier", "Mara found a bellmaker’s workshop.", "Every mold held a different island.", "Mara found a bellmaker’s workshop. Every mold held a different island."], ["courier", "Mara found a bellmaker’s workshop.", "Every mold held a different island.", "The companions continue their journey."]],
      [["letter", "A sketch showed the first beacon:", "BUILT TO ANSWER, NEVER TO COMMAND.", "A sketch showed the first beacon: BUILT TO ANSWER, NEVER TO COMMAND."], ["courier", "A sketch showed the first beacon:", "BUILT TO ANSWER, NEVER TO COMMAND.", "The companions continue their journey."]],
      [["bridge", "They repaired the shore bell together.", "The island hummed without being asked.", "They repaired the shore bell together. The island hummed without being asked."], ["courier", "They repaired the shore bell together.", "The island hummed without being asked.", "The companions continue their journey."]],
      [["notes", "The bellmaker opened the shutters.", "A new coast appeared beyond the mist.", "The bellmaker opened the shutters. A new coast appeared beyond the mist."], ["courier", "The bellmaker opened the shutters.", "A new coast appeared beyond the mist.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "calypso-24", title: "Calypso", subtitle: "24 / The Unfinished Verse", sky: "#173f58", ground: "#397d83", coat: "#ee9b62",
 pages: [
      [["letter", "The old journal ended mid-line.", "Mara could hear the missing note.", "The old journal ended mid-line. Mara could hear the missing note."], ["courier", "The old journal ended mid-line.", "Mara could hear the missing note.", "The companions continue their journey."]],
      [["courier", "She asked each keeper to listen.", "No one tried to fill the silence.", "She asked each keeper to listen. No one tried to fill the silence."], ["courier", "She asked each keeper to listen.", "No one tried to fill the silence.", "The companions continue their journey."]],
      [["bridge", "The quiet island offered a breath.", "The far shore answered with waves.", "The quiet island offered a breath. The far shore answered with waves."], ["courier", "The quiet island offered a breath.", "The far shore answered with waves.", "The companions continue their journey."]],
      [["house", "The final verse came from all three.", "No single voice led the song.", "The final verse came from all three. No single voice led the song."], ["courier", "The final verse came from all three.", "No single voice led the song.", "The companions continue their journey."]],
      [["notes", "The journal closed by itself.", "The sea carried the chorus onward.", "The journal closed by itself. The sea carried the chorus onward."], ["courier", "The journal closed by itself.", "The sea carried the chorus onward.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "velvet-comet-5", title: "Velvet Comet", subtitle: "05 / The Comet’s Return", sky: "#332d54", ground: "#73668c", coat: "#e7a1bd",
 pages: [
      [["cloud", "A comet came back to the bus route.", "Aya recognized the bright tail.", "A comet came back to the bus route. Aya recognized the bright tail."], ["courier", "A comet came back to the bus route.", "Aya recognized the bright tail.", "The companions continue their journey."]],
      [["courier", "The driver saved the window seat.", "The ticket had no date this time.", "The driver saved the window seat. The ticket had no date this time."], ["courier", "The driver saved the window seat.", "The ticket had no date this time.", "The companions continue their journey."]],
      [["letter", "A message shimmered on the glass:", "I FOUND THE WAY BACK.", "A message shimmered on the glass: I FOUND THE WAY BACK."], ["courier", "A message shimmered on the glass:", "I FOUND THE WAY BACK.", "The companions continue their journey."]],
      [["bridge", "Aya followed the comet beyond town.", "The road became a ribbon of stars.", "Aya followed the comet beyond town. The road became a ribbon of stars."], ["courier", "Aya followed the comet beyond town.", "The road became a ribbon of stars.", "The companions continue their journey."]],
      [["notes", "The bus waited beneath the sky.", "Aya left one light on at home.", "The bus waited beneath the sky. Aya left one light on at home."], ["courier", "The bus waited beneath the sky.", "Aya left one light on at home.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "hollow-chime-5", title: "Hollow Chime", subtitle: "05 / The Town of Soft Bells", sky: "#3e3445", ground: "#78606a", coat: "#d9a361",
 pages: [
      [["house", "A new bell appeared on every door.", "None of them made a sound.", "A new bell appeared on every door. None of them made a sound."], ["courier", "A new bell appeared on every door.", "None of them made a sound.", "The companions continue their journey."]],
      [["courier", "Rook asked the neighbors to listen.", "Each bell held a different pause.", "Rook asked the neighbors to listen. Each bell held a different pause."], ["courier", "Rook asked the neighbors to listen.", "Each bell held a different pause.", "The companions continue their journey."]],
      [["letter", "One small note read:", "SOME WELCOMES ARE QUIET.", "One small note read: SOME WELCOMES ARE QUIET."], ["courier", "One small note read:", "SOME WELCOMES ARE QUIET.", "The companions continue their journey."]],
      [["bridge", "They opened the doors together.", "The town rang with footsteps.", "They opened the doors together. The town rang with footsteps."], ["courier", "They opened the doors together.", "The town rang with footsteps.", "The companions continue their journey."]],
      [["notes", "Rook kept the silent bell.", "It chimed whenever someone came home.", "Rook kept the silent bell. It chimed whenever someone came home."], ["courier", "Rook kept the silent bell.", "It chimed whenever someone came home.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "moonlit-market-5", title: "Moonlit Market", subtitle: "05 / The Borrowed Dawn", sky: "#3c344e", ground: "#77708a", coat: "#e8bd71",
 pages: [
      [["cloud", "The market opened before moonrise.", "A stall was selling little dawns.", "The market opened before moonrise. A stall was selling little dawns."], ["courier", "The market opened before moonrise.", "A stall was selling little dawns.", "The companions continue their journey."]],
      [["courier", "Jun traded the lantern’s shadow.", "The seller wrapped a sunrise in silk.", "Jun traded the lantern’s shadow. The seller wrapped a sunrise in silk."], ["courier", "Jun traded the lantern’s shadow.", "The seller wrapped a sunrise in silk.", "The companions continue their journey."]],
      [["letter", "Its tag said: USE WHEN READY.", "The market lamps grew dim.", "Its tag said: USE WHEN READY. The market lamps grew dim."], ["courier", "Its tag said: USE WHEN READY.", "The market lamps grew dim.", "The companions continue their journey."]],
      [["bridge", "Jun carried dawn to the hilltop.", "The horizon opened like a door.", "Jun carried dawn to the hilltop. The horizon opened like a door."], ["courier", "Jun carried dawn to the hilltop.", "The horizon opened like a door.", "The companions continue their journey."]],
      [["notes", "The market returned at night.", "One stall kept a morning glow.", "The market returned at night. One stall kept a morning glow."], ["courier", "The market returned at night.", "One stall kept a morning glow.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "archive-of-rain-5", title: "Archive of Rain", subtitle: "05 / The First Drop", sky: "#2d4554", ground: "#64808a", coat: "#dca47c",
 pages: [
      [["cloud", "Every jar in the archive was dry.", "Nell heard one drop in the cellar.", "Every jar in the archive was dry. Nell heard one drop in the cellar."], ["courier", "Every jar in the archive was dry.", "Nell heard one drop in the cellar.", "The companions continue their journey."]],
      [["courier", "She followed the sound below.", "The shelves ended at packed earth.", "She followed the sound below. The shelves ended at packed earth."], ["courier", "She followed the sound below.", "The shelves ended at packed earth.", "The companions continue their journey."]],
      [["letter", "A label was scratched in stone:", "THE FIRST RAIN BELONGS TO THE SOIL.", "A label was scratched in stone: THE FIRST RAIN BELONGS TO THE SOIL."], ["courier", "A label was scratched in stone:", "THE FIRST RAIN BELONGS TO THE SOIL.", "The companions continue their journey."]],
      [["bridge", "Nell opened the cellar window.", "The drop fell onto a seed.", "Nell opened the cellar window. The drop fell onto a seed."], ["courier", "Nell opened the cellar window.", "The drop fell onto a seed.", "The companions continue their journey."]],
      [["notes", "A tiny green shoot appeared.", "The archive began to fill again.", "A tiny green shoot appeared. The archive began to fill again."], ["courier", "A tiny green shoot appeared.", "The archive began to fill again.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "paper-moon-divers-5", title: "Paper Moon Divers", subtitle: "05 / The Deepest Fold", sky: "#393a60", ground: "#6c7297", coat: "#e5a36d",
 pages: [
      [["bridge", "The deepest fold would not open.", "Sora tied her ribbon to the moon.", "The deepest fold would not open. Sora tied her ribbon to the moon."], ["courier", "The deepest fold would not open.", "Sora tied her ribbon to the moon.", "The companions continue their journey."]],
      [["courier", "She followed the silver crease.", "The paper sea grew perfectly still.", "She followed the silver crease. The paper sea grew perfectly still."], ["courier", "She followed the silver crease.", "The paper sea grew perfectly still.", "The companions continue their journey."]],
      [["letter", "A tiny note waited below:", "FOLD ME BACK INTO THE SKY.", "A tiny note waited below: FOLD ME BACK INTO THE SKY."], ["courier", "A tiny note waited below:", "FOLD ME BACK INTO THE SKY.", "The companions continue their journey."]],
      [["house", "Sora unfolded the lake slowly.", "The moon rose through the paper waves.", "Sora unfolded the lake slowly. The moon rose through the paper waves."], ["courier", "Sora unfolded the lake slowly.", "The moon rose through the paper waves.", "The companions continue their journey."]],
      [["notes", "The crease remained as a path.", "The divers marked it on their map.", "The crease remained as a path. The divers marked it on their map."], ["courier", "The crease remained as a path.", "The divers marked it on their map.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "night-garden-radio-5", title: "Night Garden Radio", subtitle: "05 / The Garden at Daybreak", sky: "#29443f", ground: "#67846d", coat: "#d78f68",
 pages: [
      [["garden", "The garden stayed awake at dawn.", "Mina’s radio picked up birdsong.", "The garden stayed awake at dawn. Mina’s radio picked up birdsong."], ["courier", "The garden stayed awake at dawn.", "Mina’s radio picked up birdsong.", "The companions continue their journey."]],
      [["courier", "The midnight gardener brought tea.", "The flowers turned toward the sun.", "The midnight gardener brought tea. The flowers turned toward the sun."], ["courier", "The midnight gardener brought tea.", "The flowers turned toward the sun.", "The companions continue their journey."]],
      [["letter", "A note was tucked in the dial:", "LET THE NIGHT REST TOO.", "A note was tucked in the dial: LET THE NIGHT REST TOO."], ["courier", "A note was tucked in the dial:", "LET THE NIGHT REST TOO.", "The companions continue their journey."]],
      [["bridge", "Mina switched off the broadcast.", "The garden listened to morning.", "Mina switched off the broadcast. The garden listened to morning."], ["courier", "Mina switched off the broadcast.", "The garden listened to morning.", "The companions continue their journey."]],
      [["notes", "At night the signal returned.", "The flowers had learned a new song.", "At night the signal returned. The flowers had learned a new song."], ["courier", "At night the signal returned.", "The flowers had learned a new song.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "brassbird-express-5", title: "Brassbird Express", subtitle: "05 / The Brassbird’s Nest", sky: "#47404a", ground: "#887166", coat: "#dba761",
 pages: [
      [["house", "The brassbird began carrying twigs.", "Tavi followed it above the depot.", "The brassbird began carrying twigs. Tavi followed it above the depot."], ["courier", "The brassbird began carrying twigs.", "Tavi followed it above the depot.", "The companions continue their journey."]],
      [["courier", "A nest sat in the station clock.", "Three tiny gears rested inside.", "A nest sat in the station clock. Three tiny gears rested inside."], ["courier", "A nest sat in the station clock.", "Three tiny gears rested inside.", "The companions continue their journey."]],
      [["letter", "A tag read: HANDLE WITH CARE.", "The clock ticked in a softer rhythm.", "A tag read: HANDLE WITH CARE. The clock ticked in a softer rhythm."], ["courier", "A tag read: HANDLE WITH CARE.", "The clock ticked in a softer rhythm.", "The companions continue their journey."]],
      [["bridge", "Tavi built a sheltered ledge.", "The brassbird nested beside the tracks.", "Tavi built a sheltered ledge. The brassbird nested beside the tracks."], ["courier", "Tavi built a sheltered ledge.", "The brassbird nested beside the tracks.", "The companions continue their journey."]],
      [["notes", "The train left at first light.", "A tiny gear turned in the clock.", "The train left at first light. A tiny gear turned in the clock."], ["courier", "The train left at first light.", "A tiny gear turned in the clock.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "salt-lantern-theater-5", title: "Salt Lantern Theater", subtitle: "05 / The Lantern’s Dark", sky: "#33464f", ground: "#66818a", coat: "#df9a6b",
 pages: [
      [["house", "The lantern went dark mid-show.", "The actors held their places.", "The lantern went dark mid-show. The actors held their places."], ["courier", "The lantern went dark mid-show.", "The actors held their places.", "The companions continue their journey."]],
      [["courier", "Luz carried it to the shore.", "The flame was drifting inside the glass.", "Luz carried it to the shore. The flame was drifting inside the glass."], ["courier", "Luz carried it to the shore.", "The flame was drifting inside the glass.", "The companions continue their journey."]],
      [["letter", "A note appeared in the soot:", "I NEED A NIGHT WITHOUT A STAGE.", "A note appeared in the soot: I NEED A NIGHT WITHOUT A STAGE."], ["courier", "A note appeared in the soot:", "I NEED A NIGHT WITHOUT A STAGE.", "The companions continue their journey."]],
      [["bridge", "They set the lantern by the sea.", "The waves dimmed the whole beach.", "They set the lantern by the sea. The waves dimmed the whole beach."], ["courier", "They set the lantern by the sea.", "The waves dimmed the whole beach.", "The companions continue their journey."]],
      [["notes", "The flame returned at sunrise.", "The theater kept one evening quiet.", "The flame returned at sunrise. The theater kept one evening quiet."], ["courier", "The flame returned at sunrise.", "The theater kept one evening quiet.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "foxglove-ferry-8", title: "Foxglove Ferry", subtitle: "08 / The Boat of First Names", sky: "#35473f", ground: "#72856b", coat: "#d58a60",
 pages: [
      [["bridge", "A little boat arrived without a name.", "Toma found names carved beneath it.", "A little boat arrived without a name. Toma found names carved beneath it."], ["courier", "A little boat arrived without a name.", "Toma found names carved beneath it.", "The companions continue their journey."]],
      [["courier", "Each name belonged to a traveler", "who had crossed the river once.", "Each name belonged to a traveler who had crossed the river once."], ["courier", "Each name belonged to a traveler", "who had crossed the river once.", "The companions continue their journey."]],
      [["letter", "One space remained unfinished.", "The wood waited beside the bell.", "One space remained unfinished. The wood waited beside the bell."], ["courier", "One space remained unfinished.", "The wood waited beside the bell.", "The companions continue their journey."]],
      [["house", "Toma asked the quiet passenger.", "They chose a name together.", "Toma asked the quiet passenger. They chose a name together."], ["courier", "Toma asked the quiet passenger.", "They chose a name together.", "The companions continue their journey."]],
      [["notes", "The boat joined the ferry route.", "Foxgloves grew along its wake.", "The boat joined the ferry route. Foxgloves grew along its wake."], ["courier", "The boat joined the ferry route.", "Foxgloves grew along its wake.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "thimble-moon-7", title: "Thimble Moon", subtitle: "07 / The Hem of the Sky", sky: "#353958", ground: "#666b91", coat: "#e6ad6f",
 pages: [
      [["cloud", "The sky’s hem came loose at dusk.", "Pippa found blue thread in her coat.", "The sky’s hem came loose at dusk. Pippa found blue thread in her coat."], ["courier", "The sky’s hem came loose at dusk.", "Pippa found blue thread in her coat.", "The companions continue their journey."]],
      [["courier", "She climbed the attic ladder.", "The loose edge fluttered above.", "She climbed the attic ladder. The loose edge fluttered above."], ["courier", "She climbed the attic ladder.", "The loose edge fluttered above.", "The companions continue their journey."]],
      [["letter", "A label on the spool read:", "FOR MENDING, NOT FOR TIGHTENING.", "A label on the spool read: FOR MENDING, NOT FOR TIGHTENING."], ["courier", "A label on the spool read:", "FOR MENDING, NOT FOR TIGHTENING.", "The companions continue their journey."]],
      [["bridge", "Pippa stitched a wide soft seam.", "The clouds still drifted freely.", "Pippa stitched a wide soft seam. The clouds still drifted freely."], ["courier", "Pippa stitched a wide soft seam.", "The clouds still drifted freely.", "The companions continue their journey."]],
      [["notes", "The sky held through the night.", "The spool kept one strand for later.", "The sky held through the night. The spool kept one strand for later."], ["courier", "The sky held through the night.", "The spool kept one strand for later.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "little-weather-office-9", title: "Little Weather Office", subtitle: "09 / The Unforecast Rainbow", sky: "#34455b", ground: "#6c8294", coat: "#e0b267",
 pages: [
      [["cloud", "A rainbow appeared before the rain.", "Mira could not find it in the chart.", "A rainbow appeared before the rain. Mira could not find it in the chart."], ["courier", "A rainbow appeared before the rain.", "Mira could not find it in the chart.", "The companions continue their journey."]],
      [["courier", "The clouds shrugged politely.", "The color moved with the breeze.", "The clouds shrugged politely. The color moved with the breeze."], ["courier", "The clouds shrugged politely.", "The color moved with the breeze.", "The companions continue their journey."]],
      [["letter", "A note slipped from the ledger:", "SOME THINGS ARRIVE WITHOUT ASKING.", "A note slipped from the ledger: SOME THINGS ARRIVE WITHOUT ASKING."], ["courier", "A note slipped from the ledger:", "SOME THINGS ARRIVE WITHOUT ASKING.", "The companions continue their journey."]],
      [["bridge", "Mira left the forecast page blank.", "The rainbow crossed the office roof.", "Mira left the forecast page blank. The rainbow crossed the office roof."], ["courier", "Mira left the forecast page blank.", "The rainbow crossed the office roof.", "The companions continue their journey."]],
      [["notes", "It faded in its own time.", "Mira saved the empty chart.", "It faded in its own time. Mira saved the empty chart."], ["courier", "It faded in its own time.", "Mira saved the empty chart.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "lantern-postcats-8", title: "Lantern Postcats", subtitle: "08 / The Cat Who Missed a Stop", sky: "#343650", ground: "#77708b", coat: "#d99569",
 pages: [
      [["courier", "Pip missed the rooftop turn.", "The lanterns were hidden by fog.", "Pip missed the rooftop turn. The lanterns were hidden by fog."], ["courier", "Pip missed the rooftop turn.", "The lanterns were hidden by fog.", "The companions continue their journey."]],
      [["house", "A bakery cat offered a warm scarf.", "It smelled like cinnamon.", "A bakery cat offered a warm scarf. It smelled like cinnamon."], ["courier", "A bakery cat offered a warm scarf.", "It smelled like cinnamon.", "The companions continue their journey."]],
      [["letter", "A chalk arrow showed the way.", "Someone had drawn tiny pawprints.", "A chalk arrow showed the way. Someone had drawn tiny pawprints."], ["courier", "A chalk arrow showed the way.", "Someone had drawn tiny pawprints.", "The companions continue their journey."]],
      [["bridge", "Pip followed the rooftops home.", "Every window held a watching face.", "Pip followed the rooftops home. Every window held a watching face."], ["courier", "Pip followed the rooftops home.", "Every window held a watching face.", "The companions continue their journey."]],
      [["notes", "The postcats added a new stop.", "The bakery left milk on the sill.", "The postcats added a new stop. The bakery left milk on the sill."], ["courier", "The postcats added a new stop.", "The bakery left milk on the sill.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "paper-dragon-post-12", title: "Paper Dragon Post", subtitle: "12 / The Letter in the Rain", sky: "#594451", ground: "#867180", coat: "#dd9e58",
 pages: [
      [["cloud", "The rain blurred every address.", "The dragon tucked letters under its wings.", "The rain blurred every address. The dragon tucked letters under its wings."], ["courier", "The rain blurred every address.", "The dragon tucked letters under its wings.", "The companions continue their journey."]],
      [["courier", "Mei found one envelope still dry.", "It was addressed to the rain.", "Mei found one envelope still dry. It was addressed to the rain."], ["courier", "Mei found one envelope still dry.", "It was addressed to the rain.", "The companions continue their journey."]],
      [["letter", "Inside, a child had written:", "THANK YOU FOR THE GARDEN.", "Inside, a child had written: THANK YOU FOR THE GARDEN."], ["courier", "Inside, a child had written:", "THANK YOU FOR THE GARDEN.", "The companions continue their journey."]],
      [["bridge", "The rain eased over the rooftops.", "The dragon opened both wings.", "The rain eased over the rooftops. The dragon opened both wings."], ["courier", "The rain eased over the rooftops.", "The dragon opened both wings.", "The companions continue their journey."]],
      [["notes", "Mei mailed a reply in blue ink.", "The clouds carried it onward.", "Mei mailed a reply in blue ink. The clouds carried it onward."], ["courier", "Mei mailed a reply in blue ink.", "The clouds carried it onward.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "saltwind-kitchen-12", title: "Saltwind Kitchen", subtitle: "12 / The Tide’s Recipe", sky: "#304c5a", ground: "#6c8790", coat: "#d68a63",
 pages: [
      [["bridge", "The tide left a recipe in seaweed.", "Rin copied it before sunrise.", "The tide left a recipe in seaweed. Rin copied it before sunrise."], ["courier", "The tide left a recipe in seaweed.", "Rin copied it before sunrise.", "The companions continue their journey."]],
      [["courier", "Each ingredient came from a neighbor.", "The pot filled one bowl at a time.", "Each ingredient came from a neighbor. The pot filled one bowl at a time."], ["courier", "Each ingredient came from a neighbor.", "The pot filled one bowl at a time.", "The companions continue their journey."]],
      [["letter", "The last line was hard to read:", "SERVE WHILE THE HARBOR IS LISTENING.", "The last line was hard to read: SERVE WHILE THE HARBOR IS LISTENING."], ["courier", "The last line was hard to read:", "SERVE WHILE THE HARBOR IS LISTENING.", "The companions continue their journey."]],
      [["house", "They set the soup on the pier.", "Boats gathered quietly around.", "They set the soup on the pier. Boats gathered quietly around."], ["courier", "They set the soup on the pier.", "Boats gathered quietly around.", "The companions continue their journey."]],
      [["notes", "The tide returned with empty bowls.", "Rin saved the recipe in ink.", "The tide returned with empty bowls. Rin saved the recipe in ink."], ["courier", "The tide returned with empty bowls.", "Rin saved the recipe in ink.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "midnight-bakery-11", title: "Midnight Bakery", subtitle: "11 / The Crumb Moon", sky: "#50394a", ground: "#806173", coat: "#e3ae71",
 pages: [
      [["cloud", "A crescent moon shed crumbs.", "Ivo swept them into a paper cone.", "A crescent moon shed crumbs. Ivo swept them into a paper cone."], ["courier", "A crescent moon shed crumbs.", "Ivo swept them into a paper cone.", "The companions continue their journey."]],
      [["courier", "The crumbs spelled a recipe.", "It needed a pinch of starlight.", "The crumbs spelled a recipe. It needed a pinch of starlight."], ["courier", "The crumbs spelled a recipe.", "It needed a pinch of starlight.", "The companions continue their journey."]],
      [["letter", "A note fell from the chimney:", "THE MOON IS SHARING ITS LAST BITE.", "A note fell from the chimney: THE MOON IS SHARING ITS LAST BITE."], ["courier", "A note fell from the chimney:", "THE MOON IS SHARING ITS LAST BITE.", "The companions continue their journey."]],
      [["bridge", "Ivo baked a small round loaf.", "The moon grew whole as it cooled.", "Ivo baked a small round loaf. The moon grew whole as it cooled."], ["courier", "Ivo baked a small round loaf.", "The moon grew whole as it cooled.", "The companions continue their journey."]],
      [["notes", "The town split the loaf evenly.", "One crumb stayed on the windowsill.", "The town split the loaf evenly. One crumb stayed on the windowsill."], ["courier", "The town split the loaf evenly.", "One crumb stayed on the windowsill.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "moon-repair-club-11", title: "Moon Repair Club", subtitle: "11 / The Moonseed Post", sky: "#253751", ground: "#586b8b", coat: "#a3d9ce",
 pages: [
      [["garden", "The moonseed grew a silver mailbox.", "Its door opened at midnight.", "The moonseed grew a silver mailbox. Its door opened at midnight."], ["courier", "The moonseed grew a silver mailbox.", "Its door opened at midnight.", "The companions continue their journey."]],
      [["courier", "Lio found a packet of Earth soil.", "A seed inside had begun to glow.", "Lio found a packet of Earth soil. A seed inside had begun to glow."], ["courier", "Lio found a packet of Earth soil.", "A seed inside had begun to glow.", "The companions continue their journey."]],
      [["letter", "The return note read:", "PLANT THIS WHERE YOU CAN SEE US.", "The return note read: PLANT THIS WHERE YOU CAN SEE US."], ["courier", "The return note read:", "PLANT THIS WHERE YOU CAN SEE US.", "The companions continue their journey."]],
      [["bridge", "They planted it by the observatory.", "The moonlight warmed the small bed.", "They planted it by the observatory. The moonlight warmed the small bed."], ["courier", "They planted it by the observatory.", "The moonlight warmed the small bed.", "The companions continue their journey."]],
      [["notes", "A flower opened before dawn.", "The mailbox kept the first petal.", "A flower opened before dawn. The mailbox kept the first petal."], ["courier", "A flower opened before dawn.", "The mailbox kept the first petal.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "mountain-tea-line-10", title: "Mountain Tea Line", subtitle: "10 / The Last Whistle", sky: "#4b3d40", ground: "#826d62", coat: "#d6a566",
 pages: [
      [["house", "The tea train’s whistle went quiet.", "Hana checked every valve.", "The tea train’s whistle went quiet. Hana checked every valve."], ["courier", "The tea train’s whistle went quiet.", "Hana checked every valve.", "The companions continue their journey."]],
      [["courier", "A passenger held a shell to it.", "The shell carried a distant echo.", "A passenger held a shell to it. The shell carried a distant echo."], ["courier", "A passenger held a shell to it.", "The shell carried a distant echo.", "The companions continue their journey."]],
      [["letter", "The note inside said:", "THE MOUNTAIN IS LISTENING.", "The note inside said: THE MOUNTAIN IS LISTENING."], ["courier", "The note inside said:", "THE MOUNTAIN IS LISTENING.", "The companions continue their journey."]],
      [["bridge", "Hana played the echo on a kettle.", "The peaks answered in steam.", "Hana played the echo on a kettle. The peaks answered in steam."], ["courier", "Hana played the echo on a kettle.", "The peaks answered in steam.", "The companions continue their journey."]],
      [["notes", "The train left without a whistle.", "The mountains kept the melody.", "The train left without a whistle. The mountains kept the melody."], ["courier", "The train left without a whistle.", "The mountains kept the melody.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "blue-hour-observatory-9", title: "Blue Hour Observatory", subtitle: "09 / The Unnamed Star", sky: "#29334f", ground: "#5f6688", coat: "#d39a69",
 pages: [
      [["notes", "A new star appeared over the dome.", "Ari could not find its name.", "A new star appeared over the dome. Ari could not find its name."], ["courier", "A new star appeared over the dome.", "Ari could not find its name.", "The companions continue their journey."]],
      [["courier", "They waited through blue hour.", "The star moved nearer the horizon.", "They waited through blue hour. The star moved nearer the horizon."], ["courier", "They waited through blue hour.", "The star moved nearer the horizon.", "The companions continue their journey."]],
      [["letter", "A message glimmered in the lens:", "I AM STILL DECIDING.", "A message glimmered in the lens: I AM STILL DECIDING."], ["courier", "A message glimmered in the lens:", "I AM STILL DECIDING.", "The companions continue their journey."]],
      [["bridge", "Ari left a blank space on the chart.", "The star rested above it.", "Ari left a blank space on the chart. The star rested above it."], ["courier", "Ari left a blank space on the chart.", "The star rested above it.", "The companions continue their journey."]],
      [["house", "By morning, the space felt right.", "The name could wait another night.", "By morning, the space felt right. The name could wait another night."], ["courier", "By morning, the space felt right.", "The name could wait another night.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "garden-of-small-doors-8", title: "Garden of Small Doors", subtitle: "08 / The Rain Barrel Room", sky: "#3f4938", ground: "#778264", coat: "#d99168",
 pages: [
      [["garden", "The rain barrel held a tiny room.", "A ladder ran down its center.", "The rain barrel held a tiny room. A ladder ran down its center."], ["courier", "The rain barrel held a tiny room.", "A ladder ran down its center.", "The companions continue their journey."]],
      [["courier", "Lena brought a thimble lantern.", "The little gardener carried a map.", "Lena brought a thimble lantern. The little gardener carried a map."], ["courier", "Lena brought a thimble lantern.", "The little gardener carried a map.", "The companions continue their journey."]],
      [["letter", "A sign read: SAVE THE RAIN.", "The shelves held empty jars.", "A sign read: SAVE THE RAIN. The shelves held empty jars."], ["courier", "A sign read: SAVE THE RAIN.", "The shelves held empty jars.", "The companions continue their journey."]],
      [["bridge", "They collected drops from the leaves.", "Each jar filled with a soft glow.", "They collected drops from the leaves. Each jar filled with a soft glow."], ["courier", "They collected drops from the leaves.", "Each jar filled with a soft glow.", "The companions continue their journey."]],
      [["notes", "The garden stayed green all winter.", "The barrel door opened for neighbors.", "The garden stayed green all winter. The barrel door opened for neighbors."], ["courier", "The garden stayed green all winter.", "The barrel door opened for neighbors.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "river-of-small-lights-6", title: "River of Small Lights", subtitle: "06 / The Quiet Bank", sky: "#26374c", ground: "#557182", coat: "#e29b65",
 pages: [
      [["bridge", "The lanterns stopped at a quiet bank.", "No one wanted to cross first.", "The lanterns stopped at a quiet bank. No one wanted to cross first."], ["courier", "The lanterns stopped at a quiet bank.", "No one wanted to cross first.", "The companions continue their journey."]],
      [["courier", "Bo set down the paper boat.", "Its little sail turned toward shore.", "Bo set down the paper boat. Its little sail turned toward shore."], ["courier", "Bo set down the paper boat.", "Its little sail turned toward shore.", "The companions continue their journey."]],
      [["letter", "A message appeared on the bank:", "YOU CAN WAIT HERE TOGETHER.", "A message appeared on the bank: YOU CAN WAIT HERE TOGETHER."], ["courier", "A message appeared on the bank:", "YOU CAN WAIT HERE TOGETHER.", "The companions continue their journey."]],
      [["house", "The lights gathered in a gentle row.", "The river slowed around them.", "The lights gathered in a gentle row. The river slowed around them."], ["courier", "The lights gathered in a gentle row.", "The river slowed around them.", "The companions continue their journey."]],
      [["notes", "By dawn, they crossed as a group.", "One lantern stayed to welcome others.", "By dawn, they crossed as a group. One lantern stayed to welcome others."], ["courier", "By dawn, they crossed as a group.", "One lantern stayed to welcome others.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "calypso-25", title: "Calypso", subtitle: "25 / The Black Tide", sky: "#160f29", ground: "#342744", coat: "#d85d57",
 pages: [
      [["cloud", "At noon, the tide turned black.", "Every beacon went out at once.", "At noon, the tide turned black. Every beacon went out at once."], ["courier", "At noon, the tide turned black.", "Every beacon went out at once.", "A dark nightmare presses closer around Mara."]],
      [["courier", "Mara rang the island bell.", "The sound came back underwater.", "Mara rang the island bell. The sound came back underwater."], ["courier", "Mara rang the island bell.", "The sound came back underwater.", "A dark nightmare presses closer around Mara."]],
      [["bridge", "The sea climbed the lighthouse stairs.", "Wet footprints led down, not up.", "The sea climbed the lighthouse stairs. Wet footprints led down, not up."], ["courier", "The sea climbed the lighthouse stairs.", "Wet footprints led down, not up.", "A dark nightmare presses closer around Mara."]],
      [["letter", "The keeper’s journal opened by itself.", "TONIGHT, THE SEA SINGS OUR NAMES.", "The keeper’s journal opened by itself. TONIGHT, THE SEA SINGS OUR NAMES."], ["courier", "The keeper’s journal opened by itself.", "TONIGHT, THE SEA SINGS OUR NAMES.", "A dark nightmare presses closer around Mara."]],
      [["house", "By dusk, every shore was gone.", "Calypso drifted in a soundless dark.", "By dusk, every shore was gone. Calypso drifted in a soundless dark."], ["courier", "By dusk, every shore was gone.", "Calypso drifted in a soundless dark.", "A dark nightmare presses closer around Mara."]],
 ],
 },
  {
 slug: "calypso-26", title: "Calypso", subtitle: "26 / The Drowned Choir", sky: "#120d20", ground: "#3e2539", coat: "#c94d68",
 pages: [
      [["bridge", "Voices rose from the drowned streets.", "They sang the keepers’ lullaby.", "Voices rose from the drowned streets. They sang the keepers’ lullaby."], ["courier", "Voices rose from the drowned streets.", "They sang the keepers’ lullaby.", "A dark nightmare presses closer around Mara."]],
      [["courier", "Mara covered the bell with both hands.", "The song spoke through the metal.", "Mara covered the bell with both hands. The song spoke through the metal."], ["courier", "Mara covered the bell with both hands.", "The song spoke through the metal.", "A dark nightmare presses closer around Mara."]],
      [["house", "The lighthouse windows filled with seawater.", "Something watched from each pane.", "The lighthouse windows filled with seawater. Something watched from each pane."], ["courier", "The lighthouse windows filled with seawater.", "Something watched from each pane.", "A dark nightmare presses closer around Mara."]],
      [["letter", "The quiet island sent one broken note:", "DO NOT ANSWER YOUR OWN VOICE.", "The quiet island sent one broken note: DO NOT ANSWER YOUR OWN VOICE."], ["courier", "The quiet island sent one broken note:", "DO NOT ANSWER YOUR OWN VOICE.", "A dark nightmare presses closer around Mara."]],
      [["notes", "Mara bit her tongue and stayed silent.", "The choir began to climb the stairs.", "Mara bit her tongue and stayed silent. The choir began to climb the stairs."], ["courier", "Mara bit her tongue and stayed silent.", "The choir began to climb the stairs.", "A dark nightmare presses closer around Mara."]],
 ],
 },
  {
 slug: "calypso-27", title: "Calypso", subtitle: "27 / The House Under the Water", sky: "#120d20", ground: "#3e2539", coat: "#c94d68",
 pages: [
      [["house", "The tide revealed a house below.", "Its windows glowed like open eyes.", "The tide revealed a house below. Its windows glowed like open eyes."], ["courier", "The tide revealed a house below.", "Its windows glowed like open eyes.", "A dark nightmare presses closer around Mara."]],
      [["courier", "Mara descended the flooded steps.", "Her lantern showed rooms above her.", "Mara descended the flooded steps. Her lantern showed rooms above her."], ["courier", "Mara descended the flooded steps.", "Her lantern showed rooms above her.", "A dark nightmare presses closer around Mara."]],
      [["letter", "A name was carved in the front door.", "It was the name she had not told anyone.", "A name was carved in the front door. It was the name she had not told anyone."], ["courier", "A name was carved in the front door.", "It was the name she had not told anyone.", "A dark nightmare presses closer around Mara."]],
      [["bridge", "The house opened without a hand.", "A dry corridor waited beneath the sea.", "The house opened without a hand. A dry corridor waited beneath the sea."], ["courier", "The house opened without a hand.", "A dry corridor waited beneath the sea.", "A dark nightmare presses closer around Mara."]],
      [["notes", "Behind her, the tide erased the stairs.", "The door shut on the last light.", "Behind her, the tide erased the stairs. The door shut on the last light."], ["courier", "Behind her, the tide erased the stairs.", "The door shut on the last light.", "A dark nightmare presses closer around Mara."]],
 ],
 },
  {
 slug: "calypso-28", title: "Calypso", subtitle: "28 / The Keeper’s Mouth", sky: "#120d20", ground: "#3e2539", coat: "#c94d68",
 pages: [
      [["house", "The corridor ended at a bell tower.", "The bell hung inside a giant throat.", "The corridor ended at a bell tower. The bell hung inside a giant throat."], ["courier", "The corridor ended at a bell tower.", "The bell hung inside a giant throat.", "A dark nightmare presses closer around Mara."]],
      [["courier", "The old keeper followed Mara down.", "His mouth moved without sound.", "The old keeper followed Mara down. His mouth moved without sound."], ["courier", "The old keeper followed Mara down.", "His mouth moved without sound.", "A dark nightmare presses closer around Mara."]],
      [["letter", "His journal fell open to one line:", "THE FIRST SONG WAS A WARNING.", "His journal fell open to one line: THE FIRST SONG WAS A WARNING."], ["courier", "His journal fell open to one line:", "THE FIRST SONG WAS A WARNING.", "A dark nightmare presses closer around Mara."]],
      [["bridge", "The tower pulsed with the deep.", "Every island bell began to ring.", "The tower pulsed with the deep. Every island bell began to ring."], ["courier", "The tower pulsed with the deep.", "Every island bell began to ring.", "A dark nightmare presses closer around Mara."]],
      [["notes", "Mara pulled the clapper free.", "The ocean inhaled around them.", "Mara pulled the clapper free. The ocean inhaled around them."], ["courier", "Mara pulled the clapper free.", "The ocean inhaled around them.", "A dark nightmare presses closer around Mara."]],
 ],
 },
  {
 slug: "calypso-29", title: "Calypso", subtitle: "29 / No Shore at Dawn", sky: "#100b1d", ground: "#302138", coat: "#bd4b59",
 pages: [
      [["cloud", "Dawn came without a horizon.", "Only the sea and its black reflection.", "Dawn came without a horizon. Only the sea and its black reflection."], ["courier", "Dawn came without a horizon.", "Only the sea and its black reflection.", "A dark nightmare presses closer around Mara."]],
      [["courier", "The beacons flickered under the water.", "Mara could hear each one drowning.", "The beacons flickered under the water. Mara could hear each one drowning."], ["courier", "The beacons flickered under the water.", "Mara could hear each one drowning.", "A dark nightmare presses closer around Mara."]],
      [["letter", "The tuning fork split in her hand.", "A second Mara stood in the glass.", "The tuning fork split in her hand. A second Mara stood in the glass."], ["courier", "The tuning fork split in her hand.", "A second Mara stood in the glass.", "A dark nightmare presses closer around Mara."]],
      [["bridge", "The double pointed below the waves.", "Mara followed, carrying no light.", "The double pointed below the waves. Mara followed, carrying no light."], ["courier", "The double pointed below the waves.", "Mara followed, carrying no light.", "A dark nightmare presses closer around Mara."]],
      [["notes", "A bell rang from the ocean floor.", "The sound opened a wound in the dark.", "A bell rang from the ocean floor. The sound opened a wound in the dark."], ["courier", "A bell rang from the ocean floor.", "The sound opened a wound in the dark.", "A dark nightmare presses closer around Mara."]],
 ],
 },
  {
 slug: "calypso-30", title: "Calypso", subtitle: "30 / The Deep Opens", sky: "#100b1d", ground: "#302138", coat: "#bd4b59",
 pages: [
      [["bridge", "The wound widened into a trench.", "The drowned choir poured through.", "The wound widened into a trench. The drowned choir poured through."], ["courier", "The wound widened into a trench.", "The drowned choir poured through.", "A dark nightmare presses closer around Mara."]],
      [["courier", "Mara saw the islands beneath the sea.", "Their lights were burning backward.", "Mara saw the islands beneath the sea. Their lights were burning backward."], ["courier", "Mara saw the islands beneath the sea.", "Their lights were burning backward.", "A dark nightmare presses closer around Mara."]],
      [["letter", "A voice spoke from the trench:", "GIVE ME THE SONG YOU STOLE.", "A voice spoke from the trench: GIVE ME THE SONG YOU STOLE."], ["courier", "A voice spoke from the trench:", "GIVE ME THE SONG YOU STOLE.", "A dark nightmare presses closer around Mara."]],
      [["house", "The keeper chained the bell shut.", "The chain began to sing.", "The keeper chained the bell shut. The chain began to sing."], ["courier", "The keeper chained the bell shut.", "The chain began to sing.", "A dark nightmare presses closer around Mara."]],
      [["notes", "Mara stepped between the voice and the bell.", "The trench learned her name.", "Mara stepped between the voice and the bell. The trench learned her name."], ["courier", "Mara stepped between the voice and the bell.", "The trench learned her name.", "A dark nightmare presses closer around Mara."]],
 ],
 },
  {
 slug: "calypso-31", title: "Calypso", subtitle: "31 / The Island That Screamed", sky: "#160d21", ground: "#482438", coat: "#ec514e",
 pages: [
      [["house", "Calypso screamed through every stone.", "The cliffs split along old seams.", "Calypso screamed through every stone. The cliffs split along old seams."], ["courier", "Calypso screamed through every stone.", "The cliffs split along old seams.", "A dark nightmare presses closer around Mara."]],
      [["courier", "Mara ran toward the lighthouse.", "The stairs led somewhere else each time.", "Mara ran toward the lighthouse. The stairs led somewhere else each time."], ["courier", "Mara ran toward the lighthouse.", "The stairs led somewhere else each time.", "A dark nightmare presses closer around Mara."]],
      [["bridge", "The other keepers arrived by boat.", "The sea lifted their hulls like hands.", "The other keepers arrived by boat. The sea lifted their hulls like hands."], ["courier", "The other keepers arrived by boat.", "The sea lifted their hulls like hands.", "A dark nightmare presses closer around Mara."]],
      [["letter", "The journal’s last page burned blue.", "DO NOT LET THE ISLAND REMEMBER.", "The journal’s last page burned blue. DO NOT LET THE ISLAND REMEMBER."], ["courier", "The journal’s last page burned blue.", "DO NOT LET THE ISLAND REMEMBER.", "A dark nightmare presses closer around Mara."]],
      [["notes", "Mara rang the bell with her bare palm.", "The scream stopped. The silence did not.", "Mara rang the bell with her bare palm. The scream stopped. The silence did not."], ["courier", "Mara rang the bell with her bare palm.", "The scream stopped. The silence did not.", "A dark nightmare presses closer around Mara."]],
 ],
 },
  {
 slug: "calypso-32", title: "Calypso", subtitle: "32 / Teeth in the Lighthouse", sky: "#110c1a", ground: "#3a2531", coat: "#db4d61",
 pages: [
      [["house", "The lighthouse door had grown teeth.", "The beam swept across the shore.", "The lighthouse door had grown teeth. The beam swept across the shore."], ["courier", "The lighthouse door had grown teeth.", "The beam swept across the shore.", "A dark nightmare presses closer around Mara."]],
      [["courier", "Mara crawled through the broken lens.", "The tower swallowed the lantern whole.", "Mara crawled through the broken lens. The tower swallowed the lantern whole."], ["courier", "Mara crawled through the broken lens.", "The tower swallowed the lantern whole.", "A dark nightmare presses closer around Mara."]],
      [["letter", "Inside the glass, a small voice begged:", "PLEASE LET THE DARK OUT.", "Inside the glass, a small voice begged: PLEASE LET THE DARK OUT."], ["courier", "Inside the glass, a small voice begged:", "PLEASE LET THE DARK OUT.", "A dark nightmare presses closer around Mara."]],
      [["bridge", "She found chains around the flame.", "Each link held a drowned name.", "She found chains around the flame. Each link held a drowned name."], ["courier", "She found chains around the flame.", "Each link held a drowned name.", "A dark nightmare presses closer around Mara."]],
      [["notes", "Mara broke the first chain.", "Every dead light opened at once.", "Mara broke the first chain. Every dead light opened at once."], ["courier", "Mara broke the first chain.", "Every dead light opened at once.", "A dark nightmare presses closer around Mara."]],
 ],
 },
  {
 slug: "calypso-33", title: "Calypso", subtitle: "33 / The Voice in Her Throat", sky: "#100b19", ground: "#3b263b", coat: "#e6636d",
 pages: [
      [["courier", "Mara woke with seawater in her lungs.", "Her own voice answered before she spoke.", "Mara woke with seawater in her lungs. Her own voice answered before she spoke."], ["courier", "Mara woke with seawater in her lungs.", "Her own voice answered before she spoke.", "A dark nightmare presses closer around Mara."]],
      [["house", "The keeper tied a bell cord around her wrist.", "It tightened whenever she sang.", "The keeper tied a bell cord around her wrist. It tightened whenever she sang."], ["courier", "The keeper tied a bell cord around her wrist.", "It tightened whenever she sang.", "A dark nightmare presses closer around Mara."]],
      [["letter", "A message appeared on her palm:", "I AM THE SONG YOU LEFT BELOW.", "A message appeared on her palm: I AM THE SONG YOU LEFT BELOW."], ["courier", "A message appeared on her palm:", "I AM THE SONG YOU LEFT BELOW.", "A dark nightmare presses closer around Mara."]],
      [["bridge", "Mara tried to call the islands.", "The words came out in another voice.", "Mara tried to call the islands. The words came out in another voice."], ["courier", "Mara tried to call the islands.", "The words came out in another voice.", "A dark nightmare presses closer around Mara."]],
      [["notes", "She cut the cord with shell glass.", "The voice laughed from inside her.", "She cut the cord with shell glass. The voice laughed from inside her."], ["courier", "She cut the cord with shell glass.", "The voice laughed from inside her.", "A dark nightmare presses closer around Mara."]],
 ],
 },
  {
 slug: "calypso-34", title: "Calypso", subtitle: "34 / The Last Safe Island", sky: "#130e23", ground: "#3c314e", coat: "#d07a63",
 pages: [
      [["bridge", "The islands sank one by one.", "Only the quiet shore remained.", "The islands sank one by one. Only the quiet shore remained."], ["courier", "The islands sank one by one.", "Only the quiet shore remained.", "A dark nightmare presses closer around Mara."]],
      [["courier", "Mara ferried everyone to its hill.", "The tide stopped beneath the last stair.", "Mara ferried everyone to its hill. The tide stopped beneath the last stair."], ["courier", "Mara ferried everyone to its hill.", "The tide stopped beneath the last stair.", "A dark nightmare presses closer around Mara."]],
      [["letter", "The quiet island had a hidden bell.", "Its clapper was made of bone-white coral.", "The quiet island had a hidden bell. Its clapper was made of bone-white coral."], ["courier", "The quiet island had a hidden bell.", "Its clapper was made of bone-white coral.", "A dark nightmare presses closer around Mara."]],
      [["house", "The other voice followed them ashore.", "The keeper barred the lighthouse door.", "The other voice followed them ashore. The keeper barred the lighthouse door."], ["courier", "The other voice followed them ashore.", "The keeper barred the lighthouse door.", "A dark nightmare presses closer around Mara."]],
      [["notes", "At midnight the shore began to hum.", "The nightmare had found them.", "At midnight the shore began to hum. The nightmare had found them."], ["courier", "At midnight the shore began to hum.", "The nightmare had found them.", "A dark nightmare presses closer around Mara."]],
 ],
 },
  {
 slug: "velvet-comet-6", title: "Velvet Comet", subtitle: "06 / The Route Home", sky: "#332d54", ground: "#73668c", coat: "#e7a1bd",
 pages: [
      [["house", "The bus map finally showed home.", "Aya had never seen that stop.", "The bus map finally showed home. Aya had never seen that stop."], ["courier", "The bus map finally showed home.", "Aya had never seen that stop.", "The companions continue their journey."]],
      [["courier", "The driver handed her the wheel.", "The stars watched from the glass.", "The driver handed her the wheel. The stars watched from the glass."], ["courier", "The driver handed her the wheel.", "The stars watched from the glass.", "The companions continue their journey."]],
      [["letter", "A ticket slipped from the dash:", "YOU CAN STAY, OR YOU CAN GO.", "A ticket slipped from the dash: YOU CAN STAY, OR YOU CAN GO."], ["courier", "A ticket slipped from the dash:", "YOU CAN STAY, OR YOU CAN GO.", "The companions continue their journey."]],
      [["bridge", "Aya chose the familiar street.", "The comet waited above the roof.", "Aya chose the familiar street. The comet waited above the roof."], ["courier", "Aya chose the familiar street.", "The comet waited above the roof.", "The companions continue their journey."]],
      [["notes", "The bus left before sunrise.", "Aya kept the window seat warm.", "The bus left before sunrise. Aya kept the window seat warm."], ["courier", "The bus left before sunrise.", "Aya kept the window seat warm.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "hollow-chime-6", title: "Hollow Chime", subtitle: "06 / The Bellmaker’s Name", sky: "#3e3445", ground: "#78606a", coat: "#d9a361",
 pages: [
      [["house", "The tower clock shed its face.", "One name showed beneath it.", "The tower clock shed its face. One name showed beneath it."], ["courier", "The tower clock shed its face.", "One name showed beneath it.", "The companions continue their journey."]],
      [["courier", "Rook recognized the handwriting.", "It matched the old bellmaker’s notes.", "Rook recognized the handwriting. It matched the old bellmaker’s notes."], ["courier", "Rook recognized the handwriting.", "It matched the old bellmaker’s notes.", "The companions continue their journey."]],
      [["letter", "A final instruction read:", "SAY MY NAME WHEN YOU ARE READY.", "A final instruction read: SAY MY NAME WHEN YOU ARE READY."], ["courier", "A final instruction read:", "SAY MY NAME WHEN YOU ARE READY.", "The companions continue their journey."]],
      [["bridge", "Rook rang the bell once.", "The name traveled through the valley.", "Rook rang the bell once. The name traveled through the valley."], ["courier", "Rook rang the bell once.", "The name traveled through the valley.", "The companions continue their journey."]],
      [["notes", "The tower grew quiet again.", "The town remembered who built it.", "The tower grew quiet again. The town remembered who built it."], ["courier", "The tower grew quiet again.", "The town remembered who built it.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "moonlit-market-6", title: "Moonlit Market", subtitle: "06 / The Closed Stall", sky: "#3c344e", ground: "#77708a", coat: "#e8bd71",
 pages: [
      [["house", "One stall stayed shuttered at moonrise.", "Jun heard a lantern inside.", "One stall stayed shuttered at moonrise. Jun heard a lantern inside."], ["courier", "One stall stayed shuttered at moonrise.", "Jun heard a lantern inside.", "The companions continue their journey."]],
      [["courier", "The seller had left no key.", "Only a button and a map.", "The seller had left no key. Only a button and a map."], ["courier", "The seller had left no key.", "Only a button and a map.", "The companions continue their journey."]],
      [["letter", "The map showed the stall’s first owner.", "It led beyond the market lights.", "The map showed the stall’s first owner. It led beyond the market lights."], ["courier", "The map showed the stall’s first owner.", "It led beyond the market lights.", "The companions continue their journey."]],
      [["bridge", "Jun followed the old route.", "The market waited without moving.", "Jun followed the old route. The market waited without moving."], ["courier", "Jun followed the old route.", "The market waited without moving.", "The companions continue their journey."]],
      [["notes", "The stall opened at dawn.", "A new name hung above it.", "The stall opened at dawn. A new name hung above it."], ["courier", "The stall opened at dawn.", "A new name hung above it.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "archive-of-rain-6", title: "Archive of Rain", subtitle: "06 / The Last Empty Jar", sky: "#2d4554", ground: "#64808a", coat: "#dca47c",
 pages: [
      [["house", "One empty jar remained in the archive.", "Nell heard a storm inside it.", "One empty jar remained in the archive. Nell heard a storm inside it."], ["courier", "One empty jar remained in the archive.", "Nell heard a storm inside it.", "The companions continue their journey."]],
      [["courier", "She opened the lid outdoors.", "The clouds gathered above the stacks.", "She opened the lid outdoors. The clouds gathered above the stacks."], ["courier", "She opened the lid outdoors.", "The clouds gathered above the stacks.", "The companions continue their journey."]],
      [["letter", "A label appeared on the glass:", "RAIN FOR THE PLACE THAT FORGOT SPRING.", "A label appeared on the glass: RAIN FOR THE PLACE THAT FORGOT SPRING."], ["courier", "A label appeared on the glass:", "RAIN FOR THE PLACE THAT FORGOT SPRING.", "The companions continue their journey."]],
      [["bridge", "Nell carried the jar to the hill.", "A single green shoot bent toward it.", "Nell carried the jar to the hill. A single green shoot bent toward it."], ["courier", "Nell carried the jar to the hill.", "A single green shoot bent toward it.", "The companions continue their journey."]],
      [["notes", "The rain fell gently all evening.", "The jar kept a tiny echo.", "The rain fell gently all evening. The jar kept a tiny echo."], ["courier", "The rain fell gently all evening.", "The jar kept a tiny echo.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "night-garden-radio-6", title: "Night Garden Radio", subtitle: "06 / The Garden’s Answer", sky: "#29443f", ground: "#67846d", coat: "#d78f68",
 pages: [
      [["garden", "Mina asked the garden a question.", "The radio only gave static.", "Mina asked the garden a question. The radio only gave static."], ["courier", "Mina asked the garden a question.", "The radio only gave static.", "The companions continue their journey."]],
      [["courier", "She waited through the whole night.", "The flowers stayed turned away.", "She waited through the whole night. The flowers stayed turned away."], ["courier", "She waited through the whole night.", "The flowers stayed turned away.", "The companions continue their journey."]],
      [["letter", "At dawn, one leaf held a note:", "ASK US AGAIN WHEN WE ARE READY.", "At dawn, one leaf held a note: ASK US AGAIN WHEN WE ARE READY."], ["courier", "At dawn, one leaf held a note:", "ASK US AGAIN WHEN WE ARE READY.", "The companions continue their journey."]],
      [["bridge", "Mina left the radio unplugged.", "Sunlight crossed the greenhouse floor.", "Mina left the radio unplugged. Sunlight crossed the greenhouse floor."], ["courier", "Mina left the radio unplugged.", "Sunlight crossed the greenhouse floor.", "The companions continue their journey."]],
      [["notes", "That night, a blossom opened.", "The answer arrived as birdsong.", "That night, a blossom opened. The answer arrived as birdsong."], ["courier", "That night, a blossom opened.", "The answer arrived as birdsong.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "brassbird-express-6", title: "Brassbird Express", subtitle: "06 / The Last Carriage", sky: "#47404a", ground: "#887166", coat: "#dba761",
 pages: [
      [["house", "The brassbird found one more carriage.", "It stood beyond the old depot.", "The brassbird found one more carriage. It stood beyond the old depot."], ["courier", "The brassbird found one more carriage.", "It stood beyond the old depot.", "The companions continue their journey."]],
      [["courier", "Tavi checked its empty seats.", "A single feather rested inside.", "Tavi checked its empty seats. A single feather rested inside."], ["courier", "Tavi checked its empty seats.", "A single feather rested inside.", "The companions continue their journey."]],
      [["letter", "A timetable read:", "NO DESTINATION. JUST KEEP GOING.", "A timetable read: NO DESTINATION. JUST KEEP GOING."], ["courier", "A timetable read:", "NO DESTINATION. JUST KEEP GOING.", "The companions continue their journey."]],
      [["bridge", "The train followed the mountain line.", "The brassbird flew beside it.", "The train followed the mountain line. The brassbird flew beside it."], ["courier", "The train followed the mountain line.", "The brassbird flew beside it.", "The companions continue their journey."]],
      [["notes", "At dawn, the tracks continued.", "Tavi left the map unfinished.", "At dawn, the tracks continued. Tavi left the map unfinished."], ["courier", "At dawn, the tracks continued.", "Tavi left the map unfinished.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "salt-lantern-theater-6", title: "Salt Lantern Theater", subtitle: "06 / The Final Bow", sky: "#33464f", ground: "#66818a", coat: "#df9a6b",
 pages: [
      [["house", "The theater planned its final show.", "Luz found the lantern in the balcony.", "The theater planned its final show. Luz found the lantern in the balcony."], ["courier", "The theater planned its final show.", "Luz found the lantern in the balcony.", "The companions continue their journey."]],
      [["courier", "The empty seats filled with salt light.", "Every shadow took a place.", "The empty seats filled with salt light. Every shadow took a place."], ["courier", "The empty seats filled with salt light.", "Every shadow took a place.", "The companions continue their journey."]],
      [["letter", "A note read:", "BOW TO THOSE WHO CAME BEFORE.", "A note read: BOW TO THOSE WHO CAME BEFORE."], ["courier", "A note read:", "BOW TO THOSE WHO CAME BEFORE.", "The companions continue their journey."]],
      [["bridge", "Luz bowed toward the quiet rows.", "The stage answered with a tide.", "Luz bowed toward the quiet rows. The stage answered with a tide."], ["courier", "Luz bowed toward the quiet rows.", "The stage answered with a tide.", "The companions continue their journey."]],
      [["notes", "The theater stayed open.", "The lantern watched the next curtain rise.", "The theater stayed open. The lantern watched the next curtain rise."], ["courier", "The theater stayed open.", "The lantern watched the next curtain rise.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "calypso-35", title: "Calypso", subtitle: "35 / The Choir Below", sky: "#100a19", ground: "#382235", coat: "#df555c",
 pages: [
      [["cloud", "The drowned choir sang from the trench.", "Every island heard its own name.", "The drowned choir sang from the trench. Every island heard its own name."], ["courier", "The drowned choir sang from the trench.", "Every island heard its own name.", "The companions continue their journey."]],
      [["courier", "Mara climbed the last beacon.", "Her shadow arrived before her.", "Mara climbed the last beacon. Her shadow arrived before her."], ["courier", "Mara climbed the last beacon.", "Her shadow arrived before her.", "The companions continue their journey."]],
      [["letter", "The bell carried a warning:", "THE DEEP IS LEARNING YOUR VOICE.", "The bell carried a warning: THE DEEP IS LEARNING YOUR VOICE."], ["courier", "The bell carried a warning:", "THE DEEP IS LEARNING YOUR VOICE.", "The companions continue their journey."]],
      [["bridge", "She rang the clapper against stone.", "The choir stopped on one breath.", "She rang the clapper against stone. The choir stopped on one breath."], ["courier", "She rang the clapper against stone.", "The choir stopped on one breath.", "The companions continue their journey."]],
      [["notes", "A second Mara stepped from the dark.", "The nightmare had learned her face.", "A second Mara stepped from the dark. The nightmare had learned her face."], ["courier", "A second Mara stepped from the dark.", "The nightmare had learned her face.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "calypso-36", title: "Calypso", subtitle: "36 / The Face in the Flood", sky: "#100a19", ground: "#382235", coat: "#df555c",
 pages: [
      [["house", "The lighthouse filled with black water.", "Mara’s double stood on the ceiling.", "The lighthouse filled with black water. Mara’s double stood on the ceiling."], ["courier", "The lighthouse filled with black water.", "Mara’s double stood on the ceiling.", "The companions continue their journey."]],
      [["courier", "The keeper held the stairwell door.", "The bell rope tightened by itself.", "The keeper held the stairwell door. The bell rope tightened by itself."], ["courier", "The keeper held the stairwell door.", "The bell rope tightened by itself.", "The companions continue their journey."]],
      [["letter", "Her double mouthed one sentence:", "I WAS HERE BEFORE THE SONG.", "Her double mouthed one sentence: I WAS HERE BEFORE THE SONG."], ["courier", "Her double mouthed one sentence:", "I WAS HERE BEFORE THE SONG.", "The companions continue their journey."]],
      [["bridge", "Mara let the water rise around her.", "The false face began to blur.", "Mara let the water rise around her. The false face began to blur."], ["courier", "Mara let the water rise around her.", "The false face began to blur.", "The companions continue their journey."]],
      [["notes", "The bell rang without moving.", "Something answered from inside Mara.", "The bell rang without moving. Something answered from inside Mara."], ["courier", "The bell rang without moving.", "Something answered from inside Mara.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "calypso-37", title: "Calypso", subtitle: "37 / The First Silence", sky: "#100a19", ground: "#382235", coat: "#df555c",
 pages: [
      [["letter", "The oldest journal had no words.", "Its pages were pressed with salt.", "The oldest journal had no words. Its pages were pressed with salt."], ["courier", "The oldest journal had no words.", "Its pages were pressed with salt.", "The companions continue their journey."]],
      [["courier", "Mara held it against the bell.", "A memory surfaced in the metal.", "Mara held it against the bell. A memory surfaced in the metal."], ["courier", "Mara held it against the bell.", "A memory surfaced in the metal.", "The companions continue their journey."]],
      [["house", "Before the song, the sea was still.", "The first keeper opened a door.", "Before the song, the sea was still. The first keeper opened a door."], ["courier", "Before the song, the sea was still.", "The first keeper opened a door.", "The companions continue their journey."]],
      [["bridge", "A dark shape crossed the threshold.", "The islands began to hum in fear.", "A dark shape crossed the threshold. The islands began to hum in fear."], ["courier", "A dark shape crossed the threshold.", "The islands began to hum in fear.", "The companions continue their journey."]],
      [["notes", "Mara understood the warning.", "The song had sealed something away.", "Mara understood the warning. The song had sealed something away."], ["courier", "Mara understood the warning.", "The song had sealed something away.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "calypso-38", title: "Calypso", subtitle: "38 / The Door Beneath Calypso", sky: "#0e0816", ground: "#342039", coat: "#cc4c58",
 pages: [
      [["bridge", "The sea floor split below the island.", "A door rose through the trench.", "The sea floor split below the island. A door rose through the trench."], ["courier", "The sea floor split below the island.", "A door rose through the trench.", "The companions continue their journey."]],
      [["courier", "Mara carried the bell clapper.", "The keeper carried the old journal.", "Mara carried the bell clapper. The keeper carried the old journal."], ["courier", "Mara carried the bell clapper.", "The keeper carried the old journal.", "The companions continue their journey."]],
      [["letter", "Salt letters formed across the door:", "OPEN ONLY FOR THE LAST SONG.", "Salt letters formed across the door: OPEN ONLY FOR THE LAST SONG."], ["courier", "Salt letters formed across the door:", "OPEN ONLY FOR THE LAST SONG.", "The companions continue their journey."]],
      [["house", "The hinges moved without a hand.", "The choir whispered from the other side.", "The hinges moved without a hand. The choir whispered from the other side."], ["courier", "The hinges moved without a hand.", "The choir whispered from the other side.", "The companions continue their journey."]],
      [["notes", "Mara placed the clapper in the lock.", "The door began to sing.", "Mara placed the clapper in the lock. The door began to sing."], ["courier", "Mara placed the clapper in the lock.", "The door began to sing.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "clockwork-orchard", title: "Clockwork Orchard", subtitle: "01 / The Apple That Ticked", sky: "#494044", ground: "#7c7166", coat: "#d89c68",
 pages: [
      [["garden", "An apple ticked inside the tree.", "Niko heard it through the fence.", "An apple ticked inside the tree. Niko heard it through the fence."], ["courier", "An apple ticked inside the tree.", "Niko heard it through the fence.", "The companions continue their journey."]],
      [["courier", "The orchard keeper handed him gloves.", "The gears were warm as fruit.", "The orchard keeper handed him gloves. The gears were warm as fruit."], ["courier", "The orchard keeper handed him gloves.", "The gears were warm as fruit.", "The companions continue their journey."]],
      [["letter", "A tag read: PICK WHEN READY.", "The branch bent toward the clocktower.", "A tag read: PICK WHEN READY. The branch bent toward the clocktower."], ["courier", "A tag read: PICK WHEN READY.", "The branch bent toward the clocktower.", "The companions continue their journey."]],
      [["bridge", "Niko waited through one season.", "The apple stopped ticking at dawn.", "Niko waited through one season. The apple stopped ticking at dawn."], ["courier", "Niko waited through one season.", "The apple stopped ticking at dawn.", "The companions continue their journey."]],
      [["notes", "Inside was a tiny brass seed.", "The orchard gave it a place to grow.", "Inside was a tiny brass seed. The orchard gave it a place to grow."], ["courier", "Inside was a tiny brass seed.", "The orchard gave it a place to grow.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "bluebell-apartment", title: "Bluebell Apartment", subtitle: "01 / The Neighbor in 4B", sky: "#354354", ground: "#718496", coat: "#d9a27b",
 pages: [
      [["house", "The apartment had one extra door.", "It appeared beside the laundry room.", "The apartment had one extra door. It appeared beside the laundry room."], ["courier", "The apartment had one extra door.", "It appeared beside the laundry room.", "The companions continue their journey."]],
      [["courier", "Inez knocked on 4B.", "Someone knocked back from the wall.", "Inez knocked on 4B. Someone knocked back from the wall."], ["courier", "Inez knocked on 4B.", "Someone knocked back from the wall.", "The companions continue their journey."]],
      [["letter", "A note slid underneath:", "SORRY, I AM STILL MOVING IN.", "A note slid underneath: SORRY, I AM STILL MOVING IN."], ["courier", "A note slid underneath:", "SORRY, I AM STILL MOVING IN.", "The companions continue their journey."]],
      [["bridge", "Inez left a welcome mat.", "The wall made room for a mailbox.", "Inez left a welcome mat. The wall made room for a mailbox."], ["courier", "Inez left a welcome mat.", "The wall made room for a mailbox.", "The companions continue their journey."]],
      [["notes", "The neighbor sent bluebells.", "The extra door stayed where it was.", "The neighbor sent bluebells. The extra door stayed where it was."], ["courier", "The neighbor sent bluebells.", "The extra door stayed where it was.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "lanterns-of-the-last-stop", title: "Lanterns of the Last Stop", subtitle: "01 / The Station Keeper", sky: "#293d4b", ground: "#66818a", coat: "#dda26b",
 pages: [
      [["house", "The last station had no timetable.", "Lanterns marked every platform.", "The last station had no timetable. Lanterns marked every platform."], ["courier", "The last station had no timetable.", "Lanterns marked every platform.", "The companions continue their journey."]],
      [["courier", "Omi arrived with a broken watch.", "The keeper recognized the hands.", "Omi arrived with a broken watch. The keeper recognized the hands."], ["courier", "Omi arrived with a broken watch.", "The keeper recognized the hands.", "The companions continue their journey."]],
      [["letter", "A ticket read:", "TAKE THE TRAIN THAT NEVER CAME.", "A ticket read: TAKE THE TRAIN THAT NEVER CAME."], ["courier", "A ticket read:", "TAKE THE TRAIN THAT NEVER CAME.", "The companions continue their journey."]],
      [["bridge", "A quiet carriage rolled from the fog.", "The watch began to move again.", "A quiet carriage rolled from the fog. The watch began to move again."], ["courier", "A quiet carriage rolled from the fog.", "The watch began to move again.", "The companions continue their journey."]],
      [["notes", "Omi boarded with one lantern.", "The station kept the other lit.", "Omi boarded with one lantern. The station kept the other lit."], ["courier", "Omi boarded with one lantern.", "The station kept the other lit.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "the-sleeping-sea", title: "The Sleeping Sea", subtitle: "01 / When the Waves Stop", sky: "#283b4b", ground: "#536b77", coat: "#d48b69",
 pages: [
      [["cloud", "The waves stopped moving at noon.", "A gull hung above the water.", "The waves stopped moving at noon. A gull hung above the water."], ["courier", "The waves stopped moving at noon.", "A gull hung above the water.", "The companions continue their journey."]],
      [["courier", "Sena walked across the still sea.", "Each wave held her reflection.", "Sena walked across the still sea. Each wave held her reflection."], ["courier", "Sena walked across the still sea.", "Each wave held her reflection.", "The companions continue their journey."]],
      [["letter", "A shell whispered from below:", "THE SEA IS DREAMING. WALK SOFTLY.", "A shell whispered from below: THE SEA IS DREAMING. WALK SOFTLY."], ["courier", "A shell whispered from below:", "THE SEA IS DREAMING. WALK SOFTLY.", "The companions continue their journey."]],
      [["bridge", "She followed the sleeping current.", "A lighthouse floated upside down.", "She followed the sleeping current. A lighthouse floated upside down."], ["courier", "She followed the sleeping current.", "A lighthouse floated upside down.", "The companions continue their journey."]],
      [["notes", "The waves woke at sunset.", "Sena kept the shell by her bed.", "The waves woke at sunset. Sena kept the shell by her bed."], ["courier", "The waves woke at sunset.", "Sena kept the shell by her bed.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "ghostlight-tailors", title: "Ghostlight Tailors", subtitle: "01 / A Coat for the Unseen", sky: "#44374b", ground: "#78647b", coat: "#d99a70",
 pages: [
      [["house", "A coat arrived with no owner.", "It cast a shadow in moonlight.", "A coat arrived with no owner. It cast a shadow in moonlight."], ["courier", "A coat arrived with no owner.", "It cast a shadow in moonlight.", "The companions continue their journey."]],
      [["courier", "Paz stitched the torn lining.", "A cold hand held the sleeve.", "Paz stitched the torn lining. A cold hand held the sleeve."], ["courier", "Paz stitched the torn lining.", "A cold hand held the sleeve.", "The companions continue their journey."]],
      [["letter", "A ticket was sewn inside:", "ONE LAST TRAIN HOME.", "A ticket was sewn inside: ONE LAST TRAIN HOME."], ["courier", "A ticket was sewn inside:", "ONE LAST TRAIN HOME.", "The companions continue their journey."]],
      [["bridge", "Paz carried the coat to the station.", "A faint figure stepped from the fog.", "Paz carried the coat to the station. A faint figure stepped from the fog."], ["courier", "Paz carried the coat to the station.", "A faint figure stepped from the fog.", "The companions continue their journey."]],
      [["notes", "The coat rested on the seat.", "Its shadow waved from the window.", "The coat rested on the seat. Its shadow waved from the window."], ["courier", "The coat rested on the seat.", "Its shadow waved from the window.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "tiny-volcano-library", title: "Tiny Volcano Library", subtitle: "01 / The Book of Warm Ash", sky: "#4b3534", ground: "#876455", coat: "#e2a267",
 pages: [
      [["house", "The volcano opened like a library.", "Its shelves glowed red and gold.", "The volcano opened like a library. Its shelves glowed red and gold."], ["courier", "The volcano opened like a library.", "Its shelves glowed red and gold.", "The companions continue their journey."]],
      [["courier", "Tavi borrowed a book of warm ash.", "The librarian wore a cooled lava hat.", "Tavi borrowed a book of warm ash. The librarian wore a cooled lava hat."], ["courier", "Tavi borrowed a book of warm ash.", "The librarian wore a cooled lava hat.", "The companions continue their journey."]],
      [["letter", "The checkout card asked:", "RETURN WHEN YOUR STORY IS WARM.", "The checkout card asked: RETURN WHEN YOUR STORY IS WARM."], ["courier", "The checkout card asked:", "RETURN WHEN YOUR STORY IS WARM.", "The companions continue their journey."]],
      [["bridge", "Tavi read beside the crater.", "The pages released tiny sparks.", "Tavi read beside the crater. The pages released tiny sparks."], ["courier", "Tavi read beside the crater.", "The pages released tiny sparks.", "The companions continue their journey."]],
      [["notes", "The book stayed open overnight.", "A new chapter formed by morning.", "The book stayed open overnight. A new chapter formed by morning."], ["courier", "The book stayed open overnight.", "A new chapter formed by morning.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "velvet-comet-7", title: "Velvet Comet", subtitle: "07 / The Driver’s Map", sky: "#332d54", ground: "#73668c", coat: "#e7a1bd",
 pages: [
      [["house", "The driver gave Aya an old map.", "Every road ended at the depot.", "The driver gave Aya an old map. Every road ended at the depot."], ["courier", "The driver gave Aya an old map.", "Every road ended at the depot.", "The companions continue their journey."]],
      [["courier", "She turned it toward the window.", "A bright route appeared in the glass.", "She turned it toward the window. A bright route appeared in the glass."], ["courier", "She turned it toward the window.", "A bright route appeared in the glass.", "The companions continue their journey."]],
      [["letter", "One note marked the last stop:", "ASK WHERE THE BUS BEGAN.", "One note marked the last stop: ASK WHERE THE BUS BEGAN."], ["courier", "One note marked the last stop:", "ASK WHERE THE BUS BEGAN.", "The companions continue their journey."]],
      [["bridge", "Aya followed the route at dusk.", "The depot stood beneath the stars.", "Aya followed the route at dusk. The depot stood beneath the stars."], ["courier", "Aya followed the route at dusk.", "The depot stood beneath the stars.", "The companions continue their journey."]],
      [["notes", "The driver waited by the doors.", "A new map rested on the seat.", "The driver waited by the doors. A new map rested on the seat."], ["courier", "The driver waited by the doors.", "A new map rested on the seat.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "hollow-chime-7", title: "Hollow Chime", subtitle: "07 / The Bell in the Orchard", sky: "#3e3445", ground: "#78606a", coat: "#d9a361",
 pages: [
      [["garden", "An orchard rang in the wind.", "Rook found no bells on the branches.", "An orchard rang in the wind. Rook found no bells on the branches."], ["courier", "An orchard rang in the wind.", "Rook found no bells on the branches.", "The companions continue their journey."]],
      [["courier", "A root curled around a clapper.", "The tree was listening underground.", "A root curled around a clapper. The tree was listening underground."], ["courier", "A root curled around a clapper.", "The tree was listening underground.", "The companions continue their journey."]],
      [["letter", "A carved line read:", "SOME ROOTS REMEMBER MUSIC.", "A carved line read: SOME ROOTS REMEMBER MUSIC."], ["courier", "A carved line read:", "SOME ROOTS REMEMBER MUSIC.", "The companions continue their journey."]],
      [["bridge", "Rook tapped the trunk gently.", "The orchard answered in harmony.", "Rook tapped the trunk gently. The orchard answered in harmony."], ["courier", "Rook tapped the trunk gently.", "The orchard answered in harmony.", "The companions continue their journey."]],
      [["notes", "A new apple grew overnight.", "It chimed whenever it was shared.", "A new apple grew overnight. It chimed whenever it was shared."], ["courier", "A new apple grew overnight.", "It chimed whenever it was shared.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "moonlit-market-7", title: "Moonlit Market", subtitle: "07 / The Seller of Seconds", sky: "#3c344e", ground: "#77708a", coat: "#e8bd71",
 pages: [
      [["house", "A clock stall opened at midnight.", "It sold seconds people had lost.", "A clock stall opened at midnight. It sold seconds people had lost."], ["courier", "A clock stall opened at midnight.", "It sold seconds people had lost.", "The companions continue their journey."]],
      [["courier", "Jun found one from last winter.", "It still smelled of cedar smoke.", "Jun found one from last winter. It still smelled of cedar smoke."], ["courier", "Jun found one from last winter.", "It still smelled of cedar smoke.", "The companions continue their journey."]],
      [["letter", "The seller asked for a trade:", "GIVE IT TO SOMEONE WHO IS WAITING.", "The seller asked for a trade: GIVE IT TO SOMEONE WHO IS WAITING."], ["courier", "The seller asked for a trade:", "GIVE IT TO SOMEONE WHO IS WAITING.", "The companions continue their journey."]],
      [["bridge", "Jun carried it beyond the market.", "A quiet porch light came on.", "Jun carried it beyond the market. A quiet porch light came on."], ["courier", "Jun carried it beyond the market.", "A quiet porch light came on.", "The companions continue their journey."]],
      [["notes", "The second ticked once, then onward.", "The market packed up before dawn.", "The second ticked once, then onward. The market packed up before dawn."], ["courier", "The second ticked once, then onward.", "The market packed up before dawn.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "archive-of-rain-7", title: "Archive of Rain", subtitle: "07 / The Weather Between Pages", sky: "#2d4554", ground: "#64808a", coat: "#dca47c",
 pages: [
      [["letter", "A book held a season between pages.", "Nell heard spring turning inside.", "A book held a season between pages. Nell heard spring turning inside."], ["courier", "A book held a season between pages.", "Nell heard spring turning inside.", "The companions continue their journey."]],
      [["courier", "She opened it beside the window.", "A warm breeze crossed the stacks.", "She opened it beside the window. A warm breeze crossed the stacks."], ["courier", "She opened it beside the window.", "A warm breeze crossed the stacks.", "The companions continue their journey."]],
      [["cloud", "Rain began only above one tree.", "Its roots reached under the archive.", "Rain began only above one tree. Its roots reached under the archive."], ["courier", "Rain began only above one tree.", "Its roots reached under the archive.", "The companions continue their journey."]],
      [["bridge", "Nell watered the root in the cellar.", "A green leaf appeared upstairs.", "Nell watered the root in the cellar. A green leaf appeared upstairs."], ["courier", "Nell watered the root in the cellar.", "A green leaf appeared upstairs.", "The companions continue their journey."]],
      [["notes", "The book closed without a sound.", "Spring stayed in the reading room.", "The book closed without a sound. Spring stayed in the reading room."], ["courier", "The book closed without a sound.", "Spring stayed in the reading room.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "paper-moon-divers-6", title: "Paper Moon Divers", subtitle: "06 / The Lanternfish Fold", sky: "#393a60", ground: "#6c7297", coat: "#e5a36d",
 pages: [
      [["bridge", "A lanternfish swam through the paper lake.", "Sora followed its folded light.", "A lanternfish swam through the paper lake. Sora followed its folded light."], ["courier", "A lanternfish swam through the paper lake.", "Sora followed its folded light.", "The companions continue their journey."]],
      [["courier", "It led her beneath the dock.", "A tiny moon rested in the reeds.", "It led her beneath the dock. A tiny moon rested in the reeds."], ["courier", "It led her beneath the dock.", "A tiny moon rested in the reeds.", "The companions continue their journey."]],
      [["letter", "The fish carried a note:", "PLEASE SHOW ME THE OPEN WATER.", "The fish carried a note: PLEASE SHOW ME THE OPEN WATER."], ["courier", "The fish carried a note:", "PLEASE SHOW ME THE OPEN WATER.", "The companions continue their journey."]],
      [["house", "Sora unfolded the lake’s edge.", "The fish rose into the night sky.", "Sora unfolded the lake’s edge. The fish rose into the night sky."], ["courier", "Sora unfolded the lake’s edge.", "The fish rose into the night sky.", "The companions continue their journey."]],
      [["notes", "One bright scale stayed behind.", "The paper lake kept its shimmer.", "One bright scale stayed behind. The paper lake kept its shimmer."], ["courier", "One bright scale stayed behind.", "The paper lake kept its shimmer.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "night-garden-radio-7", title: "Night Garden Radio", subtitle: "07 / The Greenhouse Guest", sky: "#29443f", ground: "#67846d", coat: "#d78f68",
 pages: [
      [["garden", "A chair appeared in the greenhouse.", "Mina found dew on its seat.", "A chair appeared in the greenhouse. Mina found dew on its seat."], ["courier", "A chair appeared in the greenhouse.", "Mina found dew on its seat.", "The companions continue their journey."]],
      [["courier", "The midnight gardener set two cups.", "A flower leaned toward the empty one.", "The midnight gardener set two cups. A flower leaned toward the empty one."], ["courier", "The midnight gardener set two cups.", "A flower leaned toward the empty one.", "The companions continue their journey."]],
      [["letter", "A label named the guest:", "THE MORNING THAT NEVER CAME.", "A label named the guest: THE MORNING THAT NEVER CAME."], ["courier", "A label named the guest:", "THE MORNING THAT NEVER CAME.", "The companions continue their journey."]],
      [["bridge", "They opened the blinds together.", "Sunlight crossed the greenhouse floor.", "They opened the blinds together. Sunlight crossed the greenhouse floor."], ["courier", "They opened the blinds together.", "Sunlight crossed the greenhouse floor.", "The companions continue their journey."]],
      [["notes", "One cup warmed in the light.", "The garden listened to daytime.", "One cup warmed in the light. The garden listened to daytime."], ["courier", "One cup warmed in the light.", "The garden listened to daytime.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "brassbird-express-7", title: "Brassbird Express", subtitle: "07 / The Platform of Feathers", sky: "#47404a", ground: "#887166", coat: "#dba761",
 pages: [
      [["house", "Feathers covered the empty platform.", "The brassbird would not leave.", "Feathers covered the empty platform. The brassbird would not leave."], ["courier", "Feathers covered the empty platform.", "The brassbird would not leave.", "The companions continue their journey."]],
      [["courier", "Tavi followed a feather trail.", "It ended at an old signal box.", "Tavi followed a feather trail. It ended at an old signal box."], ["courier", "Tavi followed a feather trail.", "It ended at an old signal box.", "The companions continue their journey."]],
      [["letter", "A switch was labeled:", "NEXT TRAIN: THE ONE YOU MISSED.", "A switch was labeled: NEXT TRAIN: THE ONE YOU MISSED."], ["courier", "A switch was labeled:", "NEXT TRAIN: THE ONE YOU MISSED.", "The companions continue their journey."]],
      [["bridge", "Tavi pulled it with care.", "A familiar train rolled from the fog.", "Tavi pulled it with care. A familiar train rolled from the fog."], ["courier", "Tavi pulled it with care.", "A familiar train rolled from the fog.", "The companions continue their journey."]],
      [["notes", "The platform cleared at sunrise.", "One feather stayed in Tavi’s pocket.", "The platform cleared at sunrise. One feather stayed in Tavi’s pocket."], ["courier", "The platform cleared at sunrise.", "One feather stayed in Tavi’s pocket.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "salt-lantern-theater-7", title: "Salt Lantern Theater", subtitle: "07 / The Sea’s Encore", sky: "#33464f", ground: "#66818a", coat: "#df9a6b",
 pages: [
      [["house", "The curtain rose on an empty stage.", "Waves moved in the painted backdrop.", "The curtain rose on an empty stage. Waves moved in the painted backdrop."], ["courier", "The curtain rose on an empty stage.", "Waves moved in the painted backdrop.", "The companions continue their journey."]],
      [["courier", "Luz carried the lantern center stage.", "The balcony filled with salt light.", "Luz carried the lantern center stage. The balcony filled with salt light."], ["courier", "Luz carried the lantern center stage.", "The balcony filled with salt light.", "The companions continue their journey."]],
      [["letter", "A script lay beneath the boards:", "LET THE SEA CHOOSE THE ENDING.", "A script lay beneath the boards: LET THE SEA CHOOSE THE ENDING."], ["courier", "A script lay beneath the boards:", "LET THE SEA CHOOSE THE ENDING.", "The companions continue their journey."]],
      [["bridge", "The tide wrote a line in foam.", "The actors followed it together.", "The tide wrote a line in foam. The actors followed it together."], ["courier", "The tide wrote a line in foam.", "The actors followed it together.", "The companions continue their journey."]],
      [["notes", "The curtain fell at first light.", "The sea clapped once against the wall.", "The curtain fell at first light. The sea clapped once against the wall."], ["courier", "The curtain fell at first light.", "The sea clapped once against the wall.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "clockwork-orchard-2", title: "Clockwork Orchard", subtitle: "02 / The Brass Seed", sky: "#494044", ground: "#7c7166", coat: "#d89c68",
 pages: [
      [["garden", "The brass seed began to turn.", "Niko heard it ticking underground.", "The brass seed began to turn. Niko heard it ticking underground."], ["courier", "The brass seed began to turn.", "Niko heard it ticking underground.", "The companions continue their journey."]],
      [["courier", "The orchard keeper brought a spade.", "The soil was warm around the gears.", "The orchard keeper brought a spade. The soil was warm around the gears."], ["courier", "The orchard keeper brought a spade.", "The soil was warm around the gears.", "The companions continue their journey."]],
      [["letter", "A label read:", "PLANT BESIDE SOMETHING LIVING.", "A label read: PLANT BESIDE SOMETHING LIVING."], ["courier", "A label read:", "PLANT BESIDE SOMETHING LIVING.", "The companions continue their journey."]],
      [["bridge", "Niko chose the oldest apple tree.", "Its roots made room for the seed.", "Niko chose the oldest apple tree. Its roots made room for the seed."], ["courier", "Niko chose the oldest apple tree.", "Its roots made room for the seed.", "The companions continue their journey."]],
      [["notes", "A metal leaf opened at dusk.", "The tree kept time with the stars.", "A metal leaf opened at dusk. The tree kept time with the stars."], ["courier", "A metal leaf opened at dusk.", "The tree kept time with the stars.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "bluebell-apartment-2", title: "Bluebell Apartment", subtitle: "02 / The Mailbox in the Wall", sky: "#354354", ground: "#718496", coat: "#d9a27b",
 pages: [
      [["house", "A mailbox appeared inside the wall.", "It had a bluebell for a flag.", "A mailbox appeared inside the wall. It had a bluebell for a flag."], ["courier", "A mailbox appeared inside the wall.", "It had a bluebell for a flag.", "The companions continue their journey."]],
      [["courier", "Inez found a letter already waiting.", "The handwriting matched her own.", "Inez found a letter already waiting. The handwriting matched her own."], ["courier", "Inez found a letter already waiting.", "The handwriting matched her own.", "The companions continue their journey."]],
      [["letter", "It said:", "WELCOME HOME, WHENEVER YOU ARRIVE.", "It said: WELCOME HOME, WHENEVER YOU ARRIVE."], ["courier", "It said:", "WELCOME HOME, WHENEVER YOU ARRIVE.", "The companions continue their journey."]],
      [["bridge", "Inez left a reply inside.", "The mailbox clicked softly shut.", "Inez left a reply inside. The mailbox clicked softly shut."], ["courier", "Inez left a reply inside.", "The mailbox clicked softly shut.", "The companions continue their journey."]],
      [["notes", "Bluebells grew by the laundry door.", "The wall kept its little mailbox.", "Bluebells grew by the laundry door. The wall kept its little mailbox."], ["courier", "Bluebells grew by the laundry door.", "The wall kept its little mailbox.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "lanterns-of-the-last-stop-2", title: "Lanterns of the Last Stop", subtitle: "02 / The Unscheduled Train", sky: "#293d4b", ground: "#66818a", coat: "#dda26b",
 pages: [
      [["house", "A train arrived without a timetable.", "The station keeper recognized its glow.", "A train arrived without a timetable. The station keeper recognized its glow."], ["courier", "A train arrived without a timetable.", "The station keeper recognized its glow.", "The companions continue their journey."]],
      [["courier", "Omi checked the broken watch.", "Its hands pointed toward the platform.", "Omi checked the broken watch. Its hands pointed toward the platform."], ["courier", "Omi checked the broken watch.", "Its hands pointed toward the platform.", "The companions continue their journey."]],
      [["letter", "A ticket read:", "ONE RIDE, NO NEED TO KNOW WHERE.", "A ticket read: ONE RIDE, NO NEED TO KNOW WHERE."], ["courier", "A ticket read:", "ONE RIDE, NO NEED TO KNOW WHERE.", "The companions continue their journey."]],
      [["bridge", "The keeper handed Omi a lantern.", "The carriage doors opened by themselves.", "The keeper handed Omi a lantern. The carriage doors opened by themselves."], ["courier", "The keeper handed Omi a lantern.", "The carriage doors opened by themselves.", "The companions continue their journey."]],
      [["notes", "Omi stepped aboard at dawn.", "The station kept the train’s light.", "Omi stepped aboard at dawn. The station kept the train’s light."], ["courier", "Omi stepped aboard at dawn.", "The station kept the train’s light.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "the-sleeping-sea-2", title: "The Sleeping Sea", subtitle: "02 / The Lighthouse Below", sky: "#283b4b", ground: "#536b77", coat: "#d48b69",
 pages: [
      [["bridge", "The upside-down lighthouse blinked.", "Sena dove beneath the still waves.", "The upside-down lighthouse blinked. Sena dove beneath the still waves."], ["courier", "The upside-down lighthouse blinked.", "Sena dove beneath the still waves.", "The companions continue their journey."]],
      [["courier", "A stairway descended into the sea.", "Her reflection climbed ahead.", "A stairway descended into the sea. Her reflection climbed ahead."], ["courier", "A stairway descended into the sea.", "Her reflection climbed ahead.", "The companions continue their journey."]],
      [["letter", "A keeper’s note said:", "WAKE ONLY THE LIGHT, NOT THE WATER.", "A keeper’s note said: WAKE ONLY THE LIGHT, NOT THE WATER."], ["courier", "A keeper’s note said:", "WAKE ONLY THE LIGHT, NOT THE WATER.", "The companions continue their journey."]],
      [["house", "Sena turned the lantern gently.", "The beam traveled along the seabed.", "Sena turned the lantern gently. The beam traveled along the seabed."], ["courier", "Sena turned the lantern gently.", "The beam traveled along the seabed.", "The companions continue their journey."]],
      [["notes", "The waves began to breathe again.", "The lighthouse stayed below.", "The waves began to breathe again. The lighthouse stayed below."], ["courier", "The waves began to breathe again.", "The lighthouse stayed below.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "ghostlight-tailors-2", title: "Ghostlight Tailors", subtitle: "02 / The Sleeve That Waved", sky: "#44374b", ground: "#78647b", coat: "#d99a70",
 pages: [
      [["house", "The empty coat waved from its hook.", "Paz found a note in the sleeve.", "The empty coat waved from its hook. Paz found a note in the sleeve."], ["courier", "The empty coat waved from its hook.", "Paz found a note in the sleeve.", "The companions continue their journey."]],
      [["courier", "The train had reached its last stop.", "No passenger remembered the owner.", "The train had reached its last stop. No passenger remembered the owner."], ["courier", "The train had reached its last stop.", "No passenger remembered the owner.", "The companions continue their journey."]],
      [["letter", "The note was stitched in silver:", "I LEFT MY NAME IN THE LINING.", "The note was stitched in silver: I LEFT MY NAME IN THE LINING."], ["courier", "The note was stitched in silver:", "I LEFT MY NAME IN THE LINING.", "The companions continue their journey."]],
      [["bridge", "Paz opened every seam carefully.", "A name unfolded like a ribbon.", "Paz opened every seam carefully. A name unfolded like a ribbon."], ["courier", "Paz opened every seam carefully.", "A name unfolded like a ribbon.", "The companions continue their journey."]],
      [["notes", "The coat rested on the platform.", "Its shadow boarded the morning train.", "The coat rested on the platform. Its shadow boarded the morning train."], ["courier", "The coat rested on the platform.", "Its shadow boarded the morning train.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "tiny-volcano-library-2", title: "Tiny Volcano Library", subtitle: "02 / The Cooled Chapter", sky: "#4b3534", ground: "#876455", coat: "#e2a267",
 pages: [
      [["house", "A book smoldered on the return shelf.", "The librarian wore fireproof mittens.", "A book smoldered on the return shelf. The librarian wore fireproof mittens."], ["courier", "A book smoldered on the return shelf.", "The librarian wore fireproof mittens.", "The companions continue their journey."]],
      [["courier", "Tavi opened it with a stone bookmark.", "The pages were warm, not burning.", "Tavi opened it with a stone bookmark. The pages were warm, not burning."], ["courier", "Tavi opened it with a stone bookmark.", "The pages were warm, not burning.", "The companions continue their journey."]],
      [["letter", "A note asked:", "CAN A STORY COOL WITHOUT ENDING?", "A note asked: CAN A STORY COOL WITHOUT ENDING?"], ["courier", "A note asked:", "CAN A STORY COOL WITHOUT ENDING?", "The companions continue their journey."]],
      [["bridge", "Tavi read beside the crater rim.", "The sparks settled into ash.", "Tavi read beside the crater rim. The sparks settled into ash."], ["courier", "Tavi read beside the crater rim.", "The sparks settled into ash.", "The companions continue their journey."]],
      [["notes", "The book was safe to shelve.", "Its last page stayed warm.", "The book was safe to shelve. Its last page stayed warm."], ["courier", "The book was safe to shelve.", "Its last page stayed warm.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "cloudberry-night-school", title: "Cloudberry Night School", subtitle: "01 / The Class of Unfinished Things", sky: "#374256", ground: "#6f8291", coat: "#dfa767",
 pages: [
      [["house", "The night school opened at moonrise.", "Its pupils brought unfinished things.", "The night school opened at moonrise. Its pupils brought unfinished things."], ["courier", "The night school opened at moonrise.", "Its pupils brought unfinished things.", "The companions continue their journey."]],
      [["courier", "Rumi brought a half-written letter.", "The teacher brought a missing comma.", "Rumi brought a half-written letter. The teacher brought a missing comma."], ["courier", "Rumi brought a half-written letter.", "The teacher brought a missing comma.", "The companions continue their journey."]],
      [["letter", "The blackboard said:", "BEGIN WHERE YOU STOPPED.", "The blackboard said: BEGIN WHERE YOU STOPPED."], ["courier", "The blackboard said:", "BEGIN WHERE YOU STOPPED.", "The companions continue their journey."]],
      [["bridge", "They worked by cloudberry lamps.", "Every page found a next line.", "They worked by cloudberry lamps. Every page found a next line."], ["courier", "They worked by cloudberry lamps.", "Every page found a next line.", "The companions continue their journey."]],
      [["notes", "The bell rang at dawn.", "Nobody had to finish alone.", "The bell rang at dawn. Nobody had to finish alone."], ["courier", "The bell rang at dawn.", "Nobody had to finish alone.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "whale-song-bookshop", title: "Whale Song Bookshop", subtitle: "01 / The Shelf Below the Pier", sky: "#2d4354", ground: "#627d88", coat: "#d98e72",
 pages: [
      [["house", "A bookshop opened below the pier.", "Its shelves swayed with the tide.", "A bookshop opened below the pier. Its shelves swayed with the tide."], ["courier", "A bookshop opened below the pier.", "Its shelves swayed with the tide.", "The companions continue their journey."]],
      [["courier", "Miko heard a whale singing.", "The books hummed in reply.", "Miko heard a whale singing. The books hummed in reply."], ["courier", "Miko heard a whale singing.", "The books hummed in reply.", "The companions continue their journey."]],
      [["letter", "A sign read:", "TAKE A BOOK, LEAVE A VERSE.", "A sign read: TAKE A BOOK, LEAVE A VERSE."], ["courier", "A sign read:", "TAKE A BOOK, LEAVE A VERSE.", "The companions continue their journey."]],
      [["bridge", "Miko wrote a line on the wall.", "The whale carried it offshore.", "Miko wrote a line on the wall. The whale carried it offshore."], ["courier", "Miko wrote a line on the wall.", "The whale carried it offshore.", "The companions continue their journey."]],
      [["notes", "A new book arrived at dusk.", "Its title was Miko’s song.", "A new book arrived at dusk. Its title was Miko’s song."], ["courier", "A new book arrived at dusk.", "Its title was Miko’s song.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "the-last-greenhouse", title: "The Last Greenhouse", subtitle: "01 / Seeds for a Quiet Planet", sky: "#344839", ground: "#6a8166", coat: "#d9a06b",
 pages: [
      [["garden", "Only one greenhouse stayed warm.", "Outside, the snow covered the city.", "Only one greenhouse stayed warm. Outside, the snow covered the city."], ["courier", "Only one greenhouse stayed warm.", "Outside, the snow covered the city.", "The companions continue their journey."]],
      [["courier", "Anya counted the seed jars.", "One label had no name.", "Anya counted the seed jars. One label had no name."], ["courier", "Anya counted the seed jars.", "One label had no name.", "The companions continue their journey."]],
      [["letter", "A gardener’s note read:", "SAVE ONE FOR THE WILD.", "A gardener’s note read: SAVE ONE FOR THE WILD."], ["courier", "A gardener’s note read:", "SAVE ONE FOR THE WILD.", "The companions continue their journey."]],
      [["bridge", "Anya opened the roof at sunrise.", "A bird carried one seed away.", "Anya opened the roof at sunrise. A bird carried one seed away."], ["courier", "Anya opened the roof at sunrise.", "A bird carried one seed away.", "The companions continue their journey."]],
      [["notes", "The seed took root in the snow.", "A green point appeared beyond the glass.", "The seed took root in the snow. A green point appeared beyond the glass."], ["courier", "The seed took root in the snow.", "A green point appeared beyond the glass.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "convergence-1", title: "Kitsune Convergence", subtitle: "01 / The Sky Arrives in Pieces", sky: "#26364f", ground: "#61758b", coat: "#e8a36c",
 pages: [
      [["cloud", "At midnight, every sky split open.", "A different world showed through each seam.", "At midnight, every sky split open. A different world showed through each seam."], ["courier", "At midnight, every sky split open.", "A different world showed through each seam.", "The worlds collide as their heroes face the spreading darkness."]],
      [["courier", "Mara heard Calypso’s bell beneath the sea.", "Aya’s night bus stopped on the beach.", "Mara heard Calypso’s bell beneath the sea. Aya’s night bus stopped on the beach."], ["courier", "Mara heard Calypso’s bell beneath the sea.", "Aya’s night bus stopped on the beach.", "The worlds collide as their heroes face the spreading darkness."]],
      [["letter", "A paper dragon dropped a message:", "ALL ROUTES LEAD TO THE LAST STATION.", "A paper dragon dropped a message: ALL ROUTES LEAD TO THE LAST STATION."], ["courier", "A paper dragon dropped a message:", "ALL ROUTES LEAD TO THE LAST STATION.", "The worlds collide as their heroes face the spreading darkness."]],
      [["bridge", "Lanterns, ferries, and trains converged.", "The moon followed them down.", "Lanterns, ferries, and trains converged. The moon followed them down."], ["courier", "Lanterns, ferries, and trains converged.", "The moon followed them down.", "The worlds collide as their heroes face the spreading darkness."]],
      [["notes", "At the empty platform, every door opened.", "Something on the other side knocked.", "At the empty platform, every door opened. Something on the other side knocked."], ["courier", "At the empty platform, every door opened.", "Something on the other side knocked.", "The worlds collide as their heroes face the spreading darkness."]],
 ],
 },
  {
 slug: "convergence-2", title: "Kitsune Convergence", subtitle: "02 / The Map That Ate the Roads", sky: "#26364f", ground: "#61758b", coat: "#e8a36c",
 pages: [
      [["letter", "Eli’s map began erasing the roads.", "Each blank spread toward the edge.", "Eli’s map began erasing the roads. Each blank spread toward the edge."], ["courier", "Eli’s map began erasing the roads.", "Each blank spread toward the edge.", "The worlds collide as their heroes face the spreading darkness."]],
      [["courier", "Jun pinned it with a market lantern.", "The paper shivered like a living thing.", "Jun pinned it with a market lantern. The paper shivered like a living thing."], ["courier", "Jun pinned it with a market lantern.", "The paper shivered like a living thing.", "The worlds collide as their heroes face the spreading darkness."]],
      [["bridge", "Sora folded a path through the lake.", "Mara’s tide carried it between worlds.", "Sora folded a path through the lake. Mara’s tide carried it between worlds."], ["courier", "Sora folded a path through the lake.", "Mara’s tide carried it between worlds.", "The worlds collide as their heroes face the spreading darkness."]],
      [["house", "The group found a station under the page.", "Every clock face showed no hands.", "The group found a station under the page. Every clock face showed no hands."], ["courier", "The group found a station under the page.", "Every clock face showed no hands.", "The worlds collide as their heroes face the spreading darkness."]],
      [["notes", "The doors opened onto the same dark.", "A bell rang from inside the map.", "The doors opened onto the same dark. A bell rang from inside the map."], ["courier", "The doors opened onto the same dark.", "A bell rang from inside the map.", "The worlds collide as their heroes face the spreading darkness."]],
 ],
 },
  {
 slug: "convergence-3", title: "Kitsune Convergence", subtitle: "03 / The Bell Between Worlds", sky: "#26364f", ground: "#61758b", coat: "#e8a36c",
 pages: [
      [["house", "Rook found the bell in the station.", "Its bronze was colder than the dark.", "Rook found the bell in the station. Its bronze was colder than the dark."], ["courier", "Rook found the bell in the station.", "Its bronze was colder than the dark.", "The worlds collide as their heroes face the spreading darkness."]],
      [["courier", "The brassbird circled overhead.", "The postcats held their lanterns high.", "The brassbird circled overhead. The postcats held their lanterns high."], ["courier", "The brassbird circled overhead.", "The postcats held their lanterns high.", "The worlds collide as their heroes face the spreading darkness."]],
      [["letter", "The bellmaker’s mark read:", "RING ONLY WHEN EVERYONE IS READY.", "The bellmaker’s mark read: RING ONLY WHEN EVERYONE IS READY."], ["courier", "The bellmaker’s mark read:", "RING ONLY WHEN EVERYONE IS READY.", "The worlds collide as their heroes face the spreading darkness."]],
      [["bridge", "Mara heard the drowned choir approach.", "The night school students joined hands.", "Mara heard the drowned choir approach. The night school students joined hands."], ["courier", "Mara heard the drowned choir approach.", "The night school students joined hands.", "The worlds collide as their heroes face the spreading darkness."]],
      [["notes", "The bell rang without a clapper.", "Every world answered at once.", "The bell rang without a clapper. Every world answered at once."], ["courier", "The bell rang without a clapper.", "Every world answered at once.", "The worlds collide as their heroes face the spreading darkness."]],
 ],
 },
  {
 slug: "convergence-4", title: "Kitsune Convergence", subtitle: "04 / The Tide of Lost Things", sky: "#202338", ground: "#574558", coat: "#df7868",
 pages: [
      [["cloud", "A black tide spilled through the station.", "Lost letters and shadows rode its waves.", "A black tide spilled through the station. Lost letters and shadows rode its waves."], ["courier", "A black tide spilled through the station.", "Lost letters and shadows rode its waves.", "The worlds collide as their heroes face the spreading darkness."]],
      [["courier", "Nell bottled a drop of the flood.", "The archive jar began to scream.", "Nell bottled a drop of the flood. The archive jar began to scream."], ["courier", "Nell bottled a drop of the flood.", "The archive jar began to scream.", "The worlds collide as their heroes face the spreading darkness."]],
      [["house", "Inez opened the hidden apartment door.", "Beyond it, the greenhouse was burning.", "Inez opened the hidden apartment door. Beyond it, the greenhouse was burning."], ["courier", "Inez opened the hidden apartment door.", "Beyond it, the greenhouse was burning.", "The worlds collide as their heroes face the spreading darkness."]],
      [["bridge", "Toma ferried the others across the hall.", "The sleeping sea rose beneath their feet.", "Toma ferried the others across the hall. The sleeping sea rose beneath their feet."], ["courier", "Toma ferried the others across the hall.", "The sleeping sea rose beneath their feet.", "The worlds collide as their heroes face the spreading darkness."]],
      [["notes", "The tide took the lantern map.", "The worlds began to drift apart.", "The tide took the lantern map. The worlds began to drift apart."], ["courier", "The tide took the lantern map.", "The worlds began to drift apart.", "The worlds collide as their heroes face the spreading darkness."]],
 ],
 },
  {
 slug: "convergence-5", title: "Kitsune Convergence", subtitle: "05 / The Last Greenhouse", sky: "#202338", ground: "#574558", coat: "#df7868",
 pages: [
      [["garden", "Anya opened the greenhouse roof.", "Rain, seawater, and moonlight poured in.", "Anya opened the greenhouse roof. Rain, seawater, and moonlight poured in."], ["courier", "Anya opened the greenhouse roof.", "Rain, seawater, and moonlight poured in.", "The worlds collide as their heroes face the spreading darkness."]],
      [["courier", "Mina tuned the radio to the flowers.", "Their signal reached every world.", "Mina tuned the radio to the flowers. Their signal reached every world."], ["courier", "Mina tuned the radio to the flowers.", "Their signal reached every world.", "The worlds collide as their heroes face the spreading darkness."]],
      [["letter", "A seed packet bore one instruction:", "PLANT WHERE ALL THE STORIES MEET.", "A seed packet bore one instruction: PLANT WHERE ALL THE STORIES MEET."], ["courier", "A seed packet bore one instruction:", "PLANT WHERE ALL THE STORIES MEET.", "The worlds collide as their heroes face the spreading darkness."]],
      [["bridge", "Niko planted the brass seed beside it.", "The roots crossed every broken road.", "Niko planted the brass seed beside it. The roots crossed every broken road."], ["courier", "Niko planted the brass seed beside it.", "The roots crossed every broken road.", "The worlds collide as their heroes face the spreading darkness."]],
      [["notes", "A new tree rose through the station.", "Its branches held the worlds together.", "A new tree rose through the station. Its branches held the worlds together."], ["courier", "A new tree rose through the station.", "Its branches held the worlds together.", "The worlds collide as their heroes face the spreading darkness."]],
 ],
 },
  {
 slug: "convergence-6", title: "Kitsune Convergence", subtitle: "06 / The Door at the Root", sky: "#202338", ground: "#574558", coat: "#df7868",
 pages: [
      [["house", "A door grew in the oldest root.", "The knocking came from inside it.", "A door grew in the oldest root. The knocking came from inside it."], ["courier", "A door grew in the oldest root.", "The knocking came from inside it.", "The worlds collide as their heroes face the spreading darkness."]],
      [["courier", "Paz stitched a name into the frame.", "The shadow on the other side stopped.", "Paz stitched a name into the frame. The shadow on the other side stopped."], ["courier", "Paz stitched a name into the frame.", "The shadow on the other side stopped.", "The worlds collide as their heroes face the spreading darkness."]],
      [["letter", "Mara heard her own voice say:", "OPEN, AND I WILL END THE SONG.", "Mara heard her own voice say: OPEN, AND I WILL END THE SONG."], ["courier", "Mara heard her own voice say:", "OPEN, AND I WILL END THE SONG.", "The worlds collide as their heroes face the spreading darkness."]],
      [["bridge", "Aya’s bus held the door in place.", "Every keeper took hold of the bell rope.", "Aya’s bus held the door in place. Every keeper took hold of the bell rope."], ["courier", "Aya’s bus held the door in place.", "Every keeper took hold of the bell rope.", "The worlds collide as their heroes face the spreading darkness."]],
      [["notes", "The door opened a single inch.", "A sea of stars watched them.", "The door opened a single inch. A sea of stars watched them."], ["courier", "The door opened a single inch.", "A sea of stars watched them.", "The worlds collide as their heroes face the spreading darkness."]],
 ],
 },
  {
 slug: "convergence-7", title: "Kitsune Convergence", subtitle: "07 / The Name Beneath the Song", sky: "#171322", ground: "#38253a", coat: "#e45a63",
 pages: [
      [["bridge", "The thing behind the door had no face.", "It wore every lost voice at once.", "The thing behind the door had no face. It wore every lost voice at once."], ["courier", "The thing behind the door had no face.", "It wore every lost voice at once.", "The worlds collide as their heroes face the spreading darkness."]],
      [["courier", "Mara recognized the first keeper’s song.", "The bell shook in Rook’s hands.", "Mara recognized the first keeper’s song. The bell shook in Rook’s hands."], ["courier", "Mara recognized the first keeper’s song.", "The bell shook in Rook’s hands.", "The worlds collide as their heroes face the spreading darkness."]],
      [["letter", "The archive revealed its true name:", "THE HUSH THAT SWALLOWS NAMES.", "The archive revealed its true name: THE HUSH THAT SWALLOWS NAMES."], ["courier", "The archive revealed its true name:", "THE HUSH THAT SWALLOWS NAMES.", "The worlds collide as their heroes face the spreading darkness."]],
      [["house", "It reached for every lantern.", "The garden tree bent but held.", "It reached for every lantern. The garden tree bent but held."], ["courier", "It reached for every lantern.", "The garden tree bent but held.", "The worlds collide as their heroes face the spreading darkness."]],
      [["notes", "The group spoke their own names aloud.", "The Hush learned it could be refused.", "The group spoke their own names aloud. The Hush learned it could be refused."], ["courier", "The group spoke their own names aloud.", "The Hush learned it could be refused.", "The worlds collide as their heroes face the spreading darkness."]],
 ],
 },
  {
 slug: "convergence-8", title: "Kitsune Convergence", subtitle: "08 / The Chorus of Many Shores", sky: "#171322", ground: "#38253a", coat: "#e45a63",
 pages: [
      [["cloud", "The Hush pulled the stars from the sky.", "The worlds went dark together.", "The Hush pulled the stars from the sky. The worlds went dark together."], ["courier", "The Hush pulled the stars from the sky.", "The worlds went dark together.", "The worlds collide as their heroes face the spreading darkness."]],
      [["courier", "The night school began one note.", "The whale bookshop sent it outward.", "The night school began one note. The whale bookshop sent it outward."], ["courier", "The night school began one note.", "The whale bookshop sent it outward.", "The worlds collide as their heroes face the spreading darkness."]],
      [["bridge", "Bells, radios, engines, and waves joined.", "No voice had to lead.", "Bells, radios, engines, and waves joined. No voice had to lead."], ["courier", "Bells, radios, engines, and waves joined.", "No voice had to lead.", "The worlds collide as their heroes face the spreading darkness."]],
      [["letter", "The Hush spoke in Mara’s voice:", "YOU CANNOT KEEP THEM ALL.", "The Hush spoke in Mara’s voice: YOU CANNOT KEEP THEM ALL."], ["courier", "The Hush spoke in Mara’s voice:", "YOU CANNOT KEEP THEM ALL.", "The worlds collide as their heroes face the spreading darkness."]],
      [["notes", "Mara answered with the unfinished verse.", "Every shore sang it back.", "Mara answered with the unfinished verse. Every shore sang it back."], ["courier", "Mara answered with the unfinished verse.", "Every shore sang it back.", "The worlds collide as their heroes face the spreading darkness."]],
 ],
 },
  {
 slug: "convergence-9", title: "Kitsune Convergence", subtitle: "09 / The Last Station Falls", sky: "#171322", ground: "#38253a", coat: "#e45a63",
 pages: [
      [["house", "The station split down its center.", "The root tree began to crack.", "The station split down its center. The root tree began to crack."], ["courier", "The station split down its center.", "The root tree began to crack.", "The worlds collide as their heroes face the spreading darkness."]],
      [["courier", "The ferries carried seeds outward.", "The trains took every lantern home.", "The ferries carried seeds outward. The trains took every lantern home."], ["courier", "The ferries carried seeds outward.", "The trains took every lantern home.", "The worlds collide as their heroes face the spreading darkness."]],
      [["letter", "Eli’s map showed one remaining road:", "THROUGH THE SONG, NOT THE DOOR.", "Eli’s map showed one remaining road: THROUGH THE SONG, NOT THE DOOR."], ["courier", "Eli’s map showed one remaining road:", "THROUGH THE SONG, NOT THE DOOR.", "The worlds collide as their heroes face the spreading darkness."]],
      [["bridge", "Mara stepped into the bell’s echo.", "Her friends held the note around her.", "Mara stepped into the bell’s echo. Her friends held the note around her."], ["courier", "Mara stepped into the bell’s echo.", "Her friends held the note around her.", "The worlds collide as their heroes face the spreading darkness."]],
      [["notes", "The Hush followed her inside.", "The worlds vanished from view.", "The Hush followed her inside. The worlds vanished from view."], ["courier", "The Hush followed her inside.", "The worlds vanished from view.", "The worlds collide as their heroes face the spreading darkness."]],
 ],
 },
  {
 slug: "convergence-10", title: "Kitsune Convergence", subtitle: "10 / The First Morning", sky: "#26364f", ground: "#61758b", coat: "#e8a36c",
 pages: [
      [["cloud", "Mara sang the first keeper’s warning.", "The song became a shore beneath her.", "Mara sang the first keeper’s warning. The song became a shore beneath her."], ["courier", "Mara sang the first keeper’s warning.", "The song became a shore beneath her.", "The worlds collide as their heroes face the spreading darkness."]],
      [["courier", "The Hush set down every stolen name.", "The drowned choir grew quiet.", "The Hush set down every stolen name. The drowned choir grew quiet."], ["courier", "The Hush set down every stolen name.", "The drowned choir grew quiet.", "The worlds collide as their heroes face the spreading darkness."]],
      [["letter", "The bellmaker’s final note read:", "A WAY HOME IS NOT A WAY BACK.", "The bellmaker’s final note read: A WAY HOME IS NOT A WAY BACK."], ["courier", "The bellmaker’s final note read:", "A WAY HOME IS NOT A WAY BACK.", "The worlds collide as their heroes face the spreading darkness."]],
      [["bridge", "The worlds found their own roads again.", "The station doors closed one by one.", "The worlds found their own roads again. The station doors closed one by one."], ["courier", "The worlds found their own roads again.", "The station doors closed one by one.", "The worlds collide as their heroes face the spreading darkness."]],
      [["notes", "At dawn, every series woke at home.", "A tiny seed grew between the pages.", "At dawn, every series woke at home. A tiny seed grew between the pages."], ["courier", "At dawn, every series woke at home.", "A tiny seed grew between the pages.", "The worlds collide as their heroes face the spreading darkness."]],
 ],
 },
  {
 slug: "convergence-11", title: "Kitsune Convergence", subtitle: "11 / The Seed Between Pages", sky: "#26364f", ground: "#61758b", coat: "#e8a36c",
 pages: [
      [["garden", "The seed sprouted between two books.", "Its roots crossed both covers.", "The seed sprouted between two books. Its roots crossed both covers."], ["courier", "The seed sprouted between two books.", "Its roots crossed both covers.", "The gathered heroes press onward together."]],
      [["courier", "Anya brought a jar of soil.", "Niko heard gears turning below.", "Anya brought a jar of soil. Niko heard gears turning below."], ["courier", "Anya brought a jar of soil.", "Niko heard gears turning below.", "The gathered heroes press onward together."]],
      [["letter", "A tiny leaf held one word:", "GROWING.", "A tiny leaf held one word: GROWING."], ["courier", "A tiny leaf held one word:", "GROWING.", "The gathered heroes press onward together."]],
      [["bridge", "Mara heard the bell inside the roots.", "The Hush had left a piece behind.", "Mara heard the bell inside the roots. The Hush had left a piece behind."], ["courier", "Mara heard the bell inside the roots.", "The Hush had left a piece behind.", "The gathered heroes press onward together."]],
      [["notes", "The tree leaned toward a blank page.", "Something began drawing there.", "The tree leaned toward a blank page. Something began drawing there."], ["courier", "The tree leaned toward a blank page.", "Something began drawing there.", "The gathered heroes press onward together."]],
 ],
 },
  {
 slug: "convergence-12", title: "Kitsune Convergence", subtitle: "12 / The Roads That Grew Back", sky: "#26364f", ground: "#61758b", coat: "#e8a36c",
 pages: [
      [["letter", "Eli’s map redrew the erased roads.", "Every route ended at the tree.", "Eli’s map redrew the erased roads. Every route ended at the tree."], ["courier", "Eli’s map redrew the erased roads.", "Every route ended at the tree.", "The gathered heroes press onward together."]],
      [["courier", "Toma ferried the others across.", "The river flowed between the pages.", "Toma ferried the others across. The river flowed between the pages."], ["courier", "Toma ferried the others across.", "The river flowed between the pages.", "The gathered heroes press onward together."]],
      [["house", "Each world had a new door.", "None opened to the same place.", "Each world had a new door. None opened to the same place."], ["courier", "Each world had a new door.", "None opened to the same place.", "The gathered heroes press onward together."]],
      [["bridge", "The friends marked their paths together.", "The lines kept moving.", "The friends marked their paths together. The lines kept moving."], ["courier", "The friends marked their paths together.", "The lines kept moving.", "The gathered heroes press onward together."]],
      [["notes", "At dusk, one road vanished again.", "A lantern went out beyond it.", "At dusk, one road vanished again. A lantern went out beyond it."], ["courier", "At dusk, one road vanished again.", "A lantern went out beyond it.", "The gathered heroes press onward together."]],
 ],
 },
  {
 slug: "convergence-13", title: "Kitsune Convergence", subtitle: "13 / The Lantern with No Flame", sky: "#26364f", ground: "#61758b", coat: "#e8a36c",
 pages: [
      [["house", "Miso found a lantern with no flame.", "It cast a shadow anyway.", "Miso found a lantern with no flame. It cast a shadow anyway."], ["courier", "Miso found a lantern with no flame.", "It cast a shadow anyway.", "The gathered heroes press onward together."]],
      [["courier", "The shadow pointed toward Calypso.", "Mara refused to follow it alone.", "The shadow pointed toward Calypso. Mara refused to follow it alone."], ["courier", "The shadow pointed toward Calypso.", "Mara refused to follow it alone.", "The gathered heroes press onward together."]],
      [["letter", "A note was tied around the handle:", "THE HUSH WAS ONLY THE DOOR.", "A note was tied around the handle: THE HUSH WAS ONLY THE DOOR."], ["courier", "A note was tied around the handle:", "THE HUSH WAS ONLY THE DOOR.", "The gathered heroes press onward together."]],
      [["bridge", "The lantern shadow stretched upward.", "A seam opened in the sky.", "The lantern shadow stretched upward. A seam opened in the sky."], ["courier", "The lantern shadow stretched upward.", "A seam opened in the sky.", "The gathered heroes press onward together."]],
      [["notes", "Beyond it, every star was missing.", "Something had kept the light.", "Beyond it, every star was missing. Something had kept the light."], ["courier", "Beyond it, every star was missing.", "Something had kept the light.", "The gathered heroes press onward together."]],
 ],
 },
  {
 slug: "convergence-14", title: "Kitsune Convergence", subtitle: "14 / The Starless Roof", sky: "#202338", ground: "#574558", coat: "#df7868",
 pages: [
      [["cloud", "The starless sky pressed low.", "Ari’s observatory lens cracked.", "The starless sky pressed low. Ari’s observatory lens cracked."], ["courier", "The starless sky pressed low.", "Ari’s observatory lens cracked.", "The gathered heroes press onward together."]],
      [["courier", "The brassbird flew above the seam.", "Its metal feathers caught no light.", "The brassbird flew above the seam. Its metal feathers caught no light."], ["courier", "The brassbird flew above the seam.", "Its metal feathers caught no light.", "The gathered heroes press onward together."]],
      [["letter", "Ari found a chart beneath the dome:", "THE STARS ARE UNDERNEATH.", "Ari found a chart beneath the dome: THE STARS ARE UNDERNEATH."], ["courier", "Ari found a chart beneath the dome:", "THE STARS ARE UNDERNEATH.", "The gathered heroes press onward together."]],
      [["bridge", "Sora folded a path through the dark.", "The group climbed into the sky.", "Sora folded a path through the dark. The group climbed into the sky."], ["courier", "Sora folded a path through the dark.", "The group climbed into the sky.", "The gathered heroes press onward together."]],
      [["notes", "A sea of stars stretched below them.", "One enormous shape moved.", "A sea of stars stretched below them. One enormous shape moved."], ["courier", "A sea of stars stretched below them.", "One enormous shape moved.", "The gathered heroes press onward together."]],
 ],
 },
  {
 slug: "convergence-15", title: "Kitsune Convergence", subtitle: "15 / The Cartographer Below", sky: "#202338", ground: "#574558", coat: "#df7868",
 pages: [
      [["bridge", "A figure drew maps on the star sea.", "Every line became a new world.", "A figure drew maps on the star sea. Every line became a new world."], ["courier", "A figure drew maps on the star sea.", "Every line became a new world.", "The gathered heroes press onward together."]],
      [["courier", "Eli called out across the water.", "The cartographer erased their boat.", "Eli called out across the water. The cartographer erased their boat."], ["courier", "Eli called out across the water.", "The cartographer erased their boat.", "The gathered heroes press onward together."]],
      [["letter", "A map fragment read:", "I DRAW WHAT THE HUSH FORGOT.", "A map fragment read: I DRAW WHAT THE HUSH FORGOT."], ["courier", "A map fragment read:", "I DRAW WHAT THE HUSH FORGOT.", "The gathered heroes press onward together."]],
      [["house", "It wore no face, only blank paper.", "The night school asked its name.", "It wore no face, only blank paper. The night school asked its name."], ["courier", "It wore no face, only blank paper.", "The night school asked its name.", "The gathered heroes press onward together."]],
      [["notes", "The figure wrote one answer:", "NOTHING THAT YOU CAN KEEP.", "The figure wrote one answer: NOTHING THAT YOU CAN KEEP."], ["courier", "The figure wrote one answer:", "NOTHING THAT YOU CAN KEEP.", "The gathered heroes press onward together."]],
 ],
 },
  {
 slug: "convergence-16", title: "Kitsune Convergence", subtitle: "16 / The Empty World", sky: "#202338", ground: "#574558", coat: "#df7868",
 pages: [
      [["house", "Ari followed a fading star.", "It led into an unfinished world.", "Ari followed a fading star. It led into an unfinished world."], ["courier", "Ari followed a fading star.", "It led into an unfinished world.", "The gathered heroes press onward together."]],
      [["courier", "There were streets with no doors.", "The river had no water.", "There were streets with no doors. The river had no water."], ["courier", "There were streets with no doors.", "The river had no water.", "The gathered heroes press onward together."]],
      [["letter", "The cartographer’s note said:", "THIS PLACE WAS NEVER CHOSEN.", "The cartographer’s note said: THIS PLACE WAS NEVER CHOSEN."], ["courier", "The cartographer’s note said:", "THIS PLACE WAS NEVER CHOSEN.", "The gathered heroes press onward together."]],
      [["bridge", "The group planted the brass seed.", "A root found the blank ground.", "The group planted the brass seed. A root found the blank ground."], ["courier", "The group planted the brass seed.", "A root found the blank ground.", "The gathered heroes press onward together."]],
      [["notes", "A single window appeared.", "Someone watched from inside.", "A single window appeared. Someone watched from inside."], ["courier", "A single window appeared.", "Someone watched from inside.", "The gathered heroes press onward together."]],
 ],
 },
  {
 slug: "convergence-17", title: "Kitsune Convergence", subtitle: "17 / The First Door Opens", sky: "#171322", ground: "#38253a", coat: "#e45a63",
 pages: [
      [["house", "The new window became a door.", "The blank world held its breath.", "The new window became a door. The blank world held its breath."], ["courier", "The new window became a door.", "The blank world held its breath.", "The gathered heroes press onward together."]],
      [["courier", "Inez left a welcome note.", "The page trembled in her hands.", "Inez left a welcome note. The page trembled in her hands."], ["courier", "Inez left a welcome note.", "The page trembled in her hands.", "The gathered heroes press onward together."]],
      [["letter", "The reply appeared from within:", "PLEASE DO NOT LEAVE ME EMPTY.", "The reply appeared from within: PLEASE DO NOT LEAVE ME EMPTY."], ["courier", "The reply appeared from within:", "PLEASE DO NOT LEAVE ME EMPTY.", "The gathered heroes press onward together."]],
      [["bridge", "Every hero brought one small thing.", "A book, a seed, a song, a light.", "Every hero brought one small thing. A book, a seed, a song, a light."], ["courier", "Every hero brought one small thing.", "A book, a seed, a song, a light.", "The gathered heroes press onward together."]],
      [["notes", "The empty world gained a horizon.", "The cartographer began to weep.", "The empty world gained a horizon. The cartographer began to weep."], ["courier", "The empty world gained a horizon.", "The cartographer began to weep.", "The gathered heroes press onward together."]],
 ],
 },
  {
 slug: "convergence-18", title: "Kitsune Convergence", subtitle: "18 / The World That Was Erased", sky: "#171322", ground: "#38253a", coat: "#e45a63",
 pages: [
      [["letter", "The cartographer remembered at last.", "This world had once been home.", "The cartographer remembered at last. This world had once been home."], ["courier", "The cartographer remembered at last.", "This world had once been home.", "The gathered heroes press onward together."]],
      [["courier", "Its people had chosen to leave.", "The mapmaker drew them away.", "Its people had chosen to leave. The mapmaker drew them away."], ["courier", "Its people had chosen to leave.", "The mapmaker drew them away.", "The gathered heroes press onward together."]],
      [["house", "The Hush came when no one remained.", "It swallowed the names, not the place.", "The Hush came when no one remained. It swallowed the names, not the place."], ["courier", "The Hush came when no one remained.", "It swallowed the names, not the place.", "The gathered heroes press onward together."]],
      [["bridge", "Mara offered the unfinished verse.", "The group sang without summoning anyone.", "Mara offered the unfinished verse. The group sang without summoning anyone."], ["courier", "Mara offered the unfinished verse.", "The group sang without summoning anyone.", "The gathered heroes press onward together."]],
      [["notes", "The world kept the song for itself.", "The door stayed open.", "The world kept the song for itself. The door stayed open."], ["courier", "The world kept the song for itself.", "The door stayed open.", "The gathered heroes press onward together."]],
 ],
 },
  {
 slug: "convergence-19", title: "Kitsune Convergence", subtitle: "19 / The Return of the Hush", sky: "#171322", ground: "#38253a", coat: "#e45a63",
 pages: [
      [["cloud", "A shadow crossed the new horizon.", "Every lantern dimmed at once.", "A shadow crossed the new horizon. Every lantern dimmed at once."], ["courier", "A shadow crossed the new horizon.", "Every lantern dimmed at once.", "The gathered heroes press onward together."]],
      [["courier", "The Hush returned without a voice.", "The blank world began to fade.", "The Hush returned without a voice. The blank world began to fade."], ["courier", "The Hush returned without a voice.", "The blank world began to fade.", "The gathered heroes press onward together."]],
      [["letter", "The cartographer wrote in haste:", "IT CAN ERASE WHAT IS NOT NAMED.", "The cartographer wrote in haste: IT CAN ERASE WHAT IS NOT NAMED."], ["courier", "The cartographer wrote in haste:", "IT CAN ERASE WHAT IS NOT NAMED.", "The gathered heroes press onward together."]],
      [["bridge", "Everyone spoke the world’s new name.", "The roots held the door wide.", "Everyone spoke the world’s new name. The roots held the door wide."], ["courier", "Everyone spoke the world’s new name.", "The roots held the door wide.", "The gathered heroes press onward together."]],
      [["notes", "The Hush recoiled from the sound.", "It turned toward the tree.", "The Hush recoiled from the sound. It turned toward the tree."], ["courier", "The Hush recoiled from the sound.", "It turned toward the tree.", "The gathered heroes press onward together."]],
 ],
 },
  {
 slug: "convergence-20", title: "Kitsune Convergence", subtitle: "20 / The Roots of Every Story", sky: "#26364f", ground: "#61758b", coat: "#e8a36c",
 pages: [
      [["garden", "The tree’s roots reached every world.", "Each carried a different memory.", "The tree’s roots reached every world. Each carried a different memory."], ["courier", "The tree’s roots reached every world.", "Each carried a different memory.", "The gathered heroes press onward together."]],
      [["courier", "Mara rang the bell beneath the soil.", "The roots answered in harmony.", "Mara rang the bell beneath the soil. The roots answered in harmony."], ["courier", "Mara rang the bell beneath the soil.", "The roots answered in harmony.", "The gathered heroes press onward together."]],
      [["letter", "The new world chose its own name:", "AFTERLIGHT.", "The new world chose its own name: AFTERLIGHT."], ["courier", "The new world chose its own name:", "AFTERLIGHT.", "The gathered heroes press onward together."]],
      [["bridge", "The Hush stepped through the open door.", "Every hero held one root.", "The Hush stepped through the open door. Every hero held one root."], ["courier", "The Hush stepped through the open door.", "Every hero held one root.", "The gathered heroes press onward together."]],
      [["notes", "Afterlight’s first dawn arrived.", "The shadow stayed at the edge.", "Afterlight’s first dawn arrived. The shadow stayed at the edge."], ["courier", "Afterlight’s first dawn arrived.", "The shadow stayed at the edge.", "The gathered heroes press onward together."]],
 ],
 },
  {
 slug: "convergence-blackwood-1", title: "Kitsune Convergence", subtitle: "21 / The Blackwood Stair",
 sky: "#29283f", ground: "#625071", coat: "#cc9cbd",
 pages: [
  [["house", "A stair appeared in Blackwood’s east wing.", "It descended beneath the map room.", "A dark staircase spirals beneath a gothic school."], ["courier", "Sasha found a lantern at the landing.", "Its light showed a station sign.", "Sasha holds a lantern in a shadowy stairwell."]],
  [["letter", "The sign read: AFTERLIGHT TERMINAL.", "Velvette recognized the handwriting.", "A brass sign hangs above an old station door."], ["bridge", "The stairs crossed a world seam.", "A familiar paper tree grew below.", "A staircase bridges a school and a glowing tree."]],
  [["courier", "Mara met them at the roots.", "The Hush had followed the map.", "Mara greets Sasha and Velvette at the station."], ["house", "Behind them, the Blackwood door shut.", "Something knocked from the other side.", "A gothic doorway shakes under a heavy knock."]],
  [["letter", "A note slid beneath the door:", "WE KNOW YOUR NAMES NOW.", "A paper note lies on the station floor."], ["bridge", "Sasha tied the door with bell rope.", "Velvette drew a ward in chalk.", "Sasha anchors a doorway as Velvette draws a sigil."]],
  [["notes", "The stair vanished at first light.", "A black feather remained on the map.", "A single black feather rests on a campus map."], ["courier", "Velvette: That was a warning.", "Sasha: Then we answer together.", "Sasha and Velvette stand beside Mara at dawn."]]
 ],
 },
  {
 slug: "convergence-blackwood-2", title: "Kitsune Convergence", subtitle: "22 / The Bell in the Bell Tower",
 sky: "#29283f", ground: "#625071", coat: "#cc9cbd",
 pages: [
  [["house", "Blackwood’s bell tower rang at midnight.", "No one had touched the rope.", "A gothic bell tower rings beneath a cloudy moon."], ["courier", "Sasha found the clapper missing.", "Velvette heard it beneath the floor.", "Sasha and Velvette search the tower stairs."]],
  [["bridge", "The clapper rolled into Afterlight.", "The seed tree had grown around it.", "A brass bell clapper rests inside glowing roots."], ["letter", "Mara read the inscription:", "RING FOR THE DOOR THAT FOLLOWS.", "An inscription shines on the clapper."]],
  [["courier", "They rang it once together.", "A seam split across the night.", "Three friends ring a bell as the sky opens."], ["cloud", "Through it came Blackwood’s shadow.", "It moved without the campus.", "A huge dark silhouette crosses the stars."]],
  [["house", "The shadow reached for the seed tree.", "Blackwood’s windows lit one by one.", "A campus silhouette stretches toward a luminous tree."], ["bridge", "Velvette marked the threshold in chalk.", "Sasha held the bell rope fast.", "Velvette draws a ward while Sasha braces the rope."]],
  [["notes", "The shadow stopped at the line.", "A voice said: LET US IN.", "Darkness halts before a glowing chalk ward."], ["courier", "Mara: It knows the way now.", "Sasha: Then we change the map.", "The trio studies a map beneath the bell tower."]]
 ],
 },
  {
 slug: "undertone-manga-1", title: "Undertone", subtitle: "01 / The Quiet Monitor", sky: "#28334c", ground: "#586d85", coat: "#d8809d",
 pages: [
      [["house", "Four sirens shared one monitor.", "Nobody heard the guide vocal.", "Four sirens shared one monitor. Nobody heard the guide vocal."], ["courier", "Four sirens shared one monitor.", "Nobody heard the guide vocal.", "The gathered cast moves the story forward."]],
      [["courier", "Jiwon turned the speakers down.", "Nari heard a fifth heartbeat.", "Jiwon turned the speakers down. Nari heard a fifth heartbeat."], ["courier", "Jiwon turned the speakers down.", "Nari heard a fifth heartbeat.", "The gathered cast moves the story forward."]],
      [["letter", "A lyric appeared on the soundboard:", "SING ONLY WHAT YOU MEAN.", "A lyric appeared on the soundboard: SING ONLY WHAT YOU MEAN."], ["courier", "A lyric appeared on the soundboard:", "SING ONLY WHAT YOU MEAN.", "The gathered cast moves the story forward."]],
      [["bridge", "Miro held the note without glamour.", "Sol kept time with her hands.", "Miro held the note without glamour. Sol kept time with her hands."], ["courier", "Miro held the note without glamour.", "Sol kept time with her hands.", "The gathered cast moves the story forward."]],
      [["notes", "The room stayed quiet afterward.", "The four voices were finally theirs.", "The room stayed quiet afterward. The four voices were finally theirs."], ["courier", "The room stayed quiet afterward.", "The four voices were finally theirs.", "The gathered cast moves the story forward."]],
 ],
 },
  {
 slug: "undertone-manga-2", title: "Undertone", subtitle: "02 / The Borrowed Harmony", sky: "#28334c", ground: "#586d85", coat: "#d8809d",
 pages: [
      [["notes", "A harmony followed them home.", "It came from an empty practice room.", "A harmony followed them home. It came from an empty practice room."], ["courier", "A harmony followed them home.", "It came from an empty practice room.", "The gathered cast moves the story forward."]],
      [["courier", "Sol recorded the echo carefully.", "The waveform showed five voices.", "Sol recorded the echo carefully. The waveform showed five voices."], ["courier", "Sol recorded the echo carefully.", "The waveform showed five voices.", "The gathered cast moves the story forward."]],
      [["letter", "A note in the booth read:", "RETURN THIS TO ITS OWNER.", "A note in the booth read: RETURN THIS TO ITS OWNER."], ["courier", "A note in the booth read:", "RETURN THIS TO ITS OWNER.", "The gathered cast moves the story forward."]],
      [["bridge", "They traced it to an old demo tape.", "One voice had been cut from the group.", "They traced it to an old demo tape. One voice had been cut from the group."], ["courier", "They traced it to an old demo tape.", "One voice had been cut from the group.", "The gathered cast moves the story forward."]],
      [["house", "The tape played in the dark.", "Someone whispered the missing lyric.", "The tape played in the dark. Someone whispered the missing lyric."], ["courier", "The tape played in the dark.", "Someone whispered the missing lyric.", "The gathered cast moves the story forward."]],
 ],
 },
  {
 slug: "undertone-manga-3", title: "Undertone", subtitle: "03 / The Fifth Mic", sky: "#28334c", ground: "#586d85", coat: "#d8809d",
 pages: [
      [["house", "A fifth microphone appeared onstage.", "No one had placed it there.", "A fifth microphone appeared onstage. No one had placed it there."], ["courier", "A fifth microphone appeared onstage.", "No one had placed it there.", "The gathered cast moves the story forward."]],
      [["courier", "Nari heard a song inside it.", "Jiwon recognized the melody.", "Nari heard a song inside it. Jiwon recognized the melody."], ["courier", "Nari heard a song inside it.", "Jiwon recognized the melody.", "The gathered cast moves the story forward."]],
      [["letter", "The label said:", "FOR THE VOICE WE LEFT BEHIND.", "The label said: FOR THE VOICE WE LEFT BEHIND."], ["courier", "The label said:", "FOR THE VOICE WE LEFT BEHIND.", "The gathered cast moves the story forward."]],
      [["bridge", "They invited the soundcheck audience in.", "Nobody sang over the track.", "They invited the soundcheck audience in. Nobody sang over the track."], ["courier", "They invited the soundcheck audience in.", "Nobody sang over the track.", "The gathered cast moves the story forward."]],
      [["notes", "The microphone went silent.", "A new harmony stayed with them.", "The microphone went silent. A new harmony stayed with them."], ["courier", "The microphone went silent.", "A new harmony stayed with them.", "The gathered cast moves the story forward."]],
 ],
 },
  {
 slug: "convergence-23", title: "Kitsune Convergence", subtitle: "23 / The Stage Between Worlds", sky: "#26364f", ground: "#61758b", coat: "#e8a36c",
 pages: [
      [["house", "The route opened behind a concert stage.", "Undertone’s monitors showed Afterlight.", "The route opened behind a concert stage. Undertone’s monitors showed Afterlight."], ["courier", "The route opened behind a concert stage.", "Undertone’s monitors showed Afterlight.", "The gathered cast moves the story forward."]],
      [["courier", "Mara heard a familiar verse.", "The sirens held the note steady.", "Mara heard a familiar verse. The sirens held the note steady."], ["courier", "Mara heard a familiar verse.", "The sirens held the note steady.", "The gathered cast moves the story forward."]],
      [["letter", "A message scrolled across the screen:", "THE HUSH IS FOLLOWING THE SONG.", "A message scrolled across the screen: THE HUSH IS FOLLOWING THE SONG."], ["courier", "A message scrolled across the screen:", "THE HUSH IS FOLLOWING THE SONG.", "The gathered cast moves the story forward."]],
      [["bridge", "Sasha and Velvette stepped through the seam.", "The crowd’s light held the doorway.", "Sasha and Velvette stepped through the seam. The crowd’s light held the doorway."], ["courier", "Sasha and Velvette stepped through the seam.", "The crowd’s light held the doorway.", "The gathered cast moves the story forward."]],
      [["notes", "For one chorus, every world aligned.", "Something answered from Blackwood.", "For one chorus, every world aligned. Something answered from Blackwood."], ["courier", "For one chorus, every world aligned.", "Something answered from Blackwood.", "The gathered cast moves the story forward."]],
 ],
 },
  {
 slug: "convergence-24", title: "Kitsune Convergence", subtitle: "24 / The Blackwood Refrain", sky: "#29283f", ground: "#625071", coat: "#cc9cbd",
 pages: [
      [["house", "Blackwood’s stair returned at midnight.", "This time it opened onto the stage.", "Blackwood’s stair returned at midnight. This time it opened onto the stage."], ["courier", "Blackwood’s stair returned at midnight.", "This time it opened onto the stage.", "The gathered cast moves the story forward."]],
      [["courier", "Sasha carried the campus bell.", "Velvette brought the chalk ward.", "Sasha carried the campus bell. Velvette brought the chalk ward."], ["courier", "Sasha carried the campus bell.", "Velvette brought the chalk ward.", "The gathered cast moves the story forward."]],
      [["letter", "Undertone’s lyric read:", "NAME THE THING THAT WANTS TO ENTER.", "Undertone’s lyric read: NAME THE THING THAT WANTS TO ENTER."], ["courier", "Undertone’s lyric read:", "NAME THE THING THAT WANTS TO ENTER.", "The gathered cast moves the story forward."]],
      [["bridge", "The gathered heroes spoke as one.", "The Hush lost its borrowed voices.", "The gathered heroes spoke as one. The Hush lost its borrowed voices."], ["courier", "The gathered heroes spoke as one.", "The Hush lost its borrowed voices.", "The gathered cast moves the story forward."]],
      [["notes", "The seam closed around the refrain.", "A new verse appeared on the map.", "The seam closed around the refrain. A new verse appeared on the map."], ["courier", "The seam closed around the refrain.", "A new verse appeared on the map.", "The gathered cast moves the story forward."]],
 ],
 },
  {
 slug: "afterlight-academy", title: "Afterlight Academy", subtitle: "01 / Homeroom for Lost Worlds", sky: "#354052", ground: "#647d84", coat: "#dca56f",
 pages: [
      [["house", "A school appeared beside the root tree.", "Its windows showed different skies.", "A school appeared beside the root tree. Its windows showed different skies."], ["courier", "A school appeared beside the root tree.", "Its windows showed different skies.", "The gathered cast moves the story forward."]],
      [["courier", "Ari found a desk with no name.", "The bell rang under the floor.", "Ari found a desk with no name. The bell rang under the floor."], ["courier", "Ari found a desk with no name.", "The bell rang under the floor.", "The gathered cast moves the story forward."]],
      [["letter", "The chalkboard read:", "BRING ONE THING FROM HOME.", "The chalkboard read: BRING ONE THING FROM HOME."], ["courier", "The chalkboard read:", "BRING ONE THING FROM HOME.", "The gathered cast moves the story forward."]],
      [["bridge", "Students arrived by ferry, bus, and song.", "Each brought a small light.", "Students arrived by ferry, bus, and song. Each brought a small light."], ["courier", "Students arrived by ferry, bus, and song.", "Each brought a small light.", "The gathered cast moves the story forward."]],
      [["notes", "The first lesson was listening.", "The empty desk filled with flowers.", "The first lesson was listening. The empty desk filled with flowers."], ["courier", "The first lesson was listening.", "The empty desk filled with flowers.", "The gathered cast moves the story forward."]],
 ],
 },
  {
 slug: "red-thread-detectives", title: "Red Thread Detectives", subtitle: "01 / The Case of the Borrowed Face", sky: "#4b3440", ground: "#846673", coat: "#dc925f",
 pages: [
      [["house", "A portrait changed its face overnight.", "Detective Yara saw the missing person.", "A portrait changed its face overnight. Detective Yara saw the missing person."], ["courier", "A portrait changed its face overnight.", "Detective Yara saw the missing person.", "The companions begin their journey."]],
      [["courier", "Her partner tied red thread to the frame.", "It stretched toward the train station.", "Her partner tied red thread to the frame. It stretched toward the train station."], ["courier", "Her partner tied red thread to the frame.", "It stretched toward the train station.", "The companions begin their journey."]],
      [["letter", "A clue was pinned to the sleeve:", "LOOK WHERE THE RAIN DOESN’T FALL.", "A clue was pinned to the sleeve: LOOK WHERE THE RAIN DOESN’T FALL."], ["courier", "A clue was pinned to the sleeve:", "LOOK WHERE THE RAIN DOESN’T FALL.", "The companions begin their journey."]],
      [["bridge", "They found a dry footprint under the bridge.", "It ended at a locked flower shop.", "They found a dry footprint under the bridge. It ended at a locked flower shop."], ["courier", "They found a dry footprint under the bridge.", "It ended at a locked flower shop.", "The companions begin their journey."]],
      [["notes", "The shop bell rang by itself.", "Someone inside knew their names.", "The shop bell rang by itself. Someone inside knew their names."], ["courier", "The shop bell rang by itself.", "Someone inside knew their names.", "The companions begin their journey."]],
 ],
 },
  {
 slug: "sunken-signal", title: "Sunken Signal", subtitle: "01 / The Radio Beneath the Pier", sky: "#294451", ground: "#557987", coat: "#db9870",
 pages: [
      [["bridge", "A radio broadcast came from underwater.", "No boat could tune that low.", "A radio broadcast came from underwater. No boat could tune that low."], ["courier", "A radio broadcast came from underwater.", "No boat could tune that low.", "The companions begin their journey."]],
      [["courier", "Tess lowered a microphone on a rope.", "A voice counted backward from seven.", "Tess lowered a microphone on a rope. A voice counted backward from seven."], ["courier", "Tess lowered a microphone on a rope.", "A voice counted backward from seven.", "The companions begin their journey."]],
      [["letter", "The signal repeated one phrase:", "DO NOT LET THE LIGHTHOUSE ANSWER.", "The signal repeated one phrase: DO NOT LET THE LIGHTHOUSE ANSWER."], ["courier", "The signal repeated one phrase:", "DO NOT LET THE LIGHTHOUSE ANSWER.", "The companions begin their journey."]],
      [["house", "The lighthouse blinked once.", "The harbor lamps went dark.", "The lighthouse blinked once. The harbor lamps went dark."], ["courier", "The lighthouse blinked once.", "The harbor lamps went dark.", "The companions begin their journey."]],
      [["notes", "Tess recorded the silence after.", "It contained a second heartbeat.", "Tess recorded the silence after. It contained a second heartbeat."], ["courier", "Tess recorded the silence after.", "It contained a second heartbeat.", "The companions begin their journey."]],
 ],
 },
  {
 slug: "museum-of-tomorrows", title: "Museum of Tomorrows", subtitle: "01 / The Day Not Taken", sky: "#473d50", ground: "#7e7184", coat: "#d6aa70",
 pages: [
      [["house", "The museum opened one day ahead.", "Every exhibit was still warm.", "The museum opened one day ahead. Every exhibit was still warm."], ["courier", "The museum opened one day ahead.", "Every exhibit was still warm.", "The companions begin their journey."]],
      [["courier", "Rin found tomorrow’s raincoat.", "Its pockets held wet leaves.", "Rin found tomorrow’s raincoat. Its pockets held wet leaves."], ["courier", "Rin found tomorrow’s raincoat.", "Its pockets held wet leaves.", "The companions begin their journey."]],
      [["letter", "The curator left a card:", "YOU MAY LOOK, NOT CHOOSE.", "The curator left a card: YOU MAY LOOK, NOT CHOOSE."], ["courier", "The curator left a card:", "YOU MAY LOOK, NOT CHOOSE.", "The companions begin their journey."]],
      [["bridge", "Rin saw a familiar empty street.", "A clock had stopped at noon.", "Rin saw a familiar empty street. A clock had stopped at noon."], ["courier", "Rin saw a familiar empty street.", "A clock had stopped at noon.", "The companions begin their journey."]],
      [["notes", "She left before the doors shut.", "Tomorrow’s ticket stayed blank.", "She left before the doors shut. Tomorrow’s ticket stayed blank."], ["courier", "She left before the doors shut.", "Tomorrow’s ticket stayed blank.", "The companions begin their journey."]],
 ],
 },
  {
 slug: "cinder-snow", title: "Cinder Snow", subtitle: "01 / The Winter Furnace", sky: "#3c3438", ground: "#78666a", coat: "#e19b69",
 pages: [
      [["cloud", "Ash fell like snow in midsummer.", "The valley furnace burned blue.", "Ash fell like snow in midsummer. The valley furnace burned blue."], ["courier", "Ash fell like snow in midsummer.", "The valley furnace burned blue.", "The companions begin their journey."]],
      [["courier", "Mina carried a bucket uphill.", "A coal glowed inside the ice.", "Mina carried a bucket uphill. A coal glowed inside the ice."], ["courier", "Mina carried a bucket uphill.", "A coal glowed inside the ice.", "The companions begin their journey."]],
      [["letter", "The smelter’s note read:", "KEEP THE LAST WARMTH MOVING.", "The smelter’s note read: KEEP THE LAST WARMTH MOVING."], ["courier", "The smelter’s note read:", "KEEP THE LAST WARMTH MOVING.", "The companions begin their journey."]],
      [["bridge", "Neighbors passed the coal hand to hand.", "Every window lit along the slope.", "Neighbors passed the coal hand to hand. Every window lit along the slope."], ["courier", "Neighbors passed the coal hand to hand.", "Every window lit along the slope.", "The companions begin their journey."]],
      [["notes", "The furnace cooled by morning.", "The valley kept its gentle heat.", "The furnace cooled by morning. The valley kept its gentle heat."], ["courier", "The furnace cooled by morning.", "The valley kept its gentle heat.", "The companions begin their journey."]],
 ],
 },
  {
 slug: "the-orbiting-teashop", title: "The Orbiting Teashop", subtitle: "01 / A Cup Above the Clouds", sky: "#343a58", ground: "#68758f", coat: "#ddb578",
 pages: [
      [["cloud", "A teashop circled above the clouds.", "It only stopped for unanswered questions.", "A teashop circled above the clouds. It only stopped for unanswered questions."], ["courier", "A teashop circled above the clouds.", "It only stopped for unanswered questions.", "The companions begin their journey."]],
      [["courier", "Noa brought a chipped blue cup.", "The saucer floated beside her.", "Noa brought a chipped blue cup. The saucer floated beside her."], ["courier", "Noa brought a chipped blue cup.", "The saucer floated beside her.", "The companions begin their journey."]],
      [["letter", "The menu offered one choice:", "TEA FOR THE THING YOU MISS.", "The menu offered one choice: TEA FOR THE THING YOU MISS."], ["courier", "The menu offered one choice:", "TEA FOR THE THING YOU MISS.", "The companions begin their journey."]],
      [["bridge", "A cloud opened into a staircase.", "Noa heard a familiar kettle whistle.", "A cloud opened into a staircase. Noa heard a familiar kettle whistle."], ["courier", "A cloud opened into a staircase.", "Noa heard a familiar kettle whistle.", "The companions begin their journey."]],
      [["notes", "The teashop continued its orbit.", "The cup carried one warm star.", "The teashop continued its orbit. The cup carried one warm star."], ["courier", "The teashop continued its orbit.", "The cup carried one warm star.", "The companions begin their journey."]],
 ],
 },
  {
 slug: "mothglass", title: "Mothglass", subtitle: "01 / The Window Collector", sky: "#3b344b", ground: "#786d84", coat: "#d7a36d",
 pages: [
      [["house", "A moth tapped on every window.", "Each pane showed a different room.", "A moth tapped on every window. Each pane showed a different room."], ["courier", "A moth tapped on every window.", "Each pane showed a different room.", "The companions begin their journey."]],
      [["courier", "Eli opened the smallest one.", "A moonlit library waited inside.", "Eli opened the smallest one. A moonlit library waited inside."], ["courier", "Eli opened the smallest one.", "A moonlit library waited inside.", "The companions begin their journey."]],
      [["letter", "A label on the frame read:", "RETURN THE VIEW BY MORNING.", "A label on the frame read: RETURN THE VIEW BY MORNING."], ["courier", "A label on the frame read:", "RETURN THE VIEW BY MORNING.", "The companions begin their journey."]],
      [["bridge", "Eli carried the window through town.", "The view changed with every step.", "Eli carried the window through town. The view changed with every step."], ["courier", "Eli carried the window through town.", "The view changed with every step.", "The companions begin their journey."]],
      [["notes", "At dawn, the moth flew home.", "One star remained in the glass.", "At dawn, the moth flew home. One star remained in the glass."], ["courier", "At dawn, the moth flew home.", "One star remained in the glass.", "The companions begin their journey."]],
 ],
 },
  {
 slug: "the-pocket-weather", title: "Pocket Weather", subtitle: "01 / Storm in a Teacup", sky: "#3b4350", ground: "#72818b", coat: "#d7aa70",
 pages: [
      [["cloud", "A storm formed in a teacup.", "Lio heard thunder in the cupboard.", "A storm formed in a teacup. Lio heard thunder in the cupboard."], ["courier", "A storm formed in a teacup.", "Lio heard thunder in the cupboard.", "The companions begin their journey."]],
      [["courier", "She carried it out to the garden.", "A tiny lightning bolt stayed polite.", "She carried it out to the garden. A tiny lightning bolt stayed polite."], ["courier", "She carried it out to the garden.", "A tiny lightning bolt stayed polite.", "The companions begin their journey."]],
      [["letter", "The cup’s handle had a message:", "PLEASE FIND MY MOUNTAIN.", "The cup’s handle had a message: PLEASE FIND MY MOUNTAIN."], ["courier", "The cup’s handle had a message:", "PLEASE FIND MY MOUNTAIN.", "The companions begin their journey."]],
      [["bridge", "Lio followed the rain to the hills.", "The storm cloud fit between two peaks.", "Lio followed the rain to the hills. The storm cloud fit between two peaks."], ["courier", "Lio followed the rain to the hills.", "The storm cloud fit between two peaks.", "The companions begin their journey."]],
      [["notes", "The cup dried in the sun.", "A rainbow curved around its rim.", "The cup dried in the sun. A rainbow curved around its rim."], ["courier", "The cup dried in the sun.", "A rainbow curved around its rim.", "The companions begin their journey."]],
 ],
 },
  {
 slug: "bone-key-inn", title: "Bone Key Inn", subtitle: "01 / Room for the Unremembered", sky: "#3b3440", ground: "#76636b", coat: "#d8a06b",
 pages: [
      [["house", "The inn had a room with no number.", "The key was carved from bone.", "The inn had a room with no number. The key was carved from bone."], ["courier", "The inn had a room with no number.", "The key was carved from bone.", "The companions begin their journey."]],
      [["courier", "Sana heard someone unpacking.", "No guest appeared in the ledger.", "Sana heard someone unpacking. No guest appeared in the ledger."], ["courier", "Sana heard someone unpacking.", "No guest appeared in the ledger.", "The companions begin their journey."]],
      [["letter", "A note slipped under the door:", "I THINK I USED TO LIVE HERE.", "A note slipped under the door: I THINK I USED TO LIVE HERE."], ["courier", "A note slipped under the door:", "I THINK I USED TO LIVE HERE.", "The companions begin their journey."]],
      [["bridge", "Sana found a photograph in the hall.", "The face had faded but the house remained.", "Sana found a photograph in the hall. The face had faded but the house remained."], ["courier", "Sana found a photograph in the hall.", "The face had faded but the house remained.", "The companions begin their journey."]],
      [["notes", "The room gained a small brass number.", "Someone left flowers by the door.", "The room gained a small brass number. Someone left flowers by the door."], ["courier", "The room gained a small brass number.", "Someone left flowers by the door.", "The companions begin their journey."]],
 ],
 },
  {
 slug: "choir-of-machines", title: "Choir of Machines", subtitle: "01 / The First Note", sky: "#303746", ground: "#66727a", coat: "#d6a267",
 pages: [
      [["house", "The factory stopped at midnight.", "One machine continued humming.", "The factory stopped at midnight. One machine continued humming."], ["courier", "The factory stopped at midnight.", "One machine continued humming.", "The companions begin their journey."]],
      [["courier", "A mechanic leaned close to listen.", "The gears made a harmony.", "A mechanic leaned close to listen. The gears made a harmony."], ["courier", "A mechanic leaned close to listen.", "The gears made a harmony.", "The companions begin their journey."]],
      [["letter", "A tag read:", "DO NOT REPAIR THE SONG.", "A tag read: DO NOT REPAIR THE SONG."], ["courier", "A tag read:", "DO NOT REPAIR THE SONG.", "The companions begin their journey."]],
      [["bridge", "They tuned the old engines together.", "The whole building began to sing.", "They tuned the old engines together. The whole building began to sing."], ["courier", "They tuned the old engines together.", "The whole building began to sing.", "The companions begin their journey."]],
      [["notes", "At dawn, the machines rested.", "The note stayed in the pipes.", "At dawn, the machines rested. The note stayed in the pipes."], ["courier", "At dawn, the machines rested.", "The note stayed in the pipes.", "The companions begin their journey."]],
 ],
 },
  {
 slug: "the-last-paper-circus", title: "The Last Paper Circus", subtitle: "01 / The Folded Ring", sky: "#45384e", ground: "#7f687d", coat: "#e4a86d",
 pages: [
      [["house", "A circus tent folded itself away.", "One paper ring remained on the field.", "A circus tent folded itself away. One paper ring remained on the field."], ["courier", "A circus tent folded itself away.", "One paper ring remained on the field.", "The companions begin their journey."]],
      [["courier", "Pia stepped inside the crease.", "The audience was made of ticket stubs.", "Pia stepped inside the crease. The audience was made of ticket stubs."], ["courier", "Pia stepped inside the crease.", "The audience was made of ticket stubs.", "The companions begin their journey."]],
      [["letter", "The ringmaster’s card said:", "THE SHOW BEGINS WHEN YOU STAY.", "The ringmaster’s card said: THE SHOW BEGINS WHEN YOU STAY."], ["courier", "The ringmaster’s card said:", "THE SHOW BEGINS WHEN YOU STAY.", "The companions begin their journey."]],
      [["bridge", "Pia unfolded a paper lion.", "It bowed and became a bridge.", "Pia unfolded a paper lion. It bowed and became a bridge."], ["courier", "Pia unfolded a paper lion.", "It bowed and became a bridge.", "The companions begin their journey."]],
      [["notes", "The circus packed itself at dawn.", "Pia kept one red ticket.", "The circus packed itself at dawn. Pia kept one red ticket."], ["courier", "The circus packed itself at dawn.", "Pia kept one red ticket.", "The companions begin their journey."]],
 ],
 },
  {
 slug: "honey-telephone", title: "Honey Telephone", subtitle: "01 / A Call from the Hive", sky: "#4c3f36", ground: "#88785f", coat: "#dfa760",
 pages: [
      [["garden", "The beehive rang like a telephone.", "Jun answered with a flower.", "The beehive rang like a telephone. Jun answered with a flower."], ["courier", "The beehive rang like a telephone.", "Jun answered with a flower.", "The companions begin their journey."]],
      [["courier", "A voice asked for the old orchard.", "The bees had lost the route.", "A voice asked for the old orchard. The bees had lost the route."], ["courier", "A voice asked for the old orchard.", "The bees had lost the route.", "The companions begin their journey."]],
      [["letter", "A petal carried directions:", "FOLLOW THE SCENT OF RAIN.", "A petal carried directions: FOLLOW THE SCENT OF RAIN."], ["courier", "A petal carried directions:", "FOLLOW THE SCENT OF RAIN.", "The companions begin their journey."]],
      [["bridge", "Jun walked beside the buzzing swarm.", "The orchard gate opened by itself.", "Jun walked beside the buzzing swarm. The orchard gate opened by itself."], ["courier", "Jun walked beside the buzzing swarm.", "The orchard gate opened by itself.", "The companions begin their journey."]],
      [["notes", "The bees left a drop of honey.", "It tasted faintly of summer.", "The bees left a drop of honey. It tasted faintly of summer."], ["courier", "The bees left a drop of honey.", "It tasted faintly of summer.", "The companions begin their journey."]],
 ],
 },
  {
 slug: "the-blue-hour-clinic", title: "Blue Hour Clinic", subtitle: "01 / Waiting Room for Ghosts", sky: "#343b50", ground: "#69778d", coat: "#d7a071",
 pages: [
      [["house", "The clinic opened only at blue hour.", "The waiting room held no chairs.", "The clinic opened only at blue hour. The waiting room held no chairs."], ["courier", "The clinic opened only at blue hour.", "The waiting room held no chairs.", "The companions begin their journey."]],
      [["courier", "Mara brought a paper lantern.", "A ghost checked in without a name.", "Mara brought a paper lantern. A ghost checked in without a name."], ["courier", "Mara brought a paper lantern.", "A ghost checked in without a name.", "The companions begin their journey."]],
      [["letter", "The intake form asked:", "WHAT WOULD HELP YOU REST?", "The intake form asked: WHAT WOULD HELP YOU REST?"], ["courier", "The intake form asked:", "WHAT WOULD HELP YOU REST?", "The companions begin their journey."]],
      [["bridge", "Mara listened until the clock struck.", "The ghost remembered a lullaby.", "Mara listened until the clock struck. The ghost remembered a lullaby."], ["courier", "Mara listened until the clock struck.", "The ghost remembered a lullaby.", "The companions begin their journey."]],
      [["notes", "The clinic closed before sunrise.", "One chair appeared by the door.", "The clinic closed before sunrise. One chair appeared by the door."], ["courier", "The clinic closed before sunrise.", "One chair appeared by the door.", "The companions begin their journey."]],
 ],
 },
  {
 slug: "riverstone-runners", title: "Riverstone Runners", subtitle: "01 / The Bridge That Moves", sky: "#35464b", ground: "#6d8177", coat: "#dc9d65",
 pages: [
      [["bridge", "The stone bridge shifted at dusk.", "A courier was stranded midstream.", "The stone bridge shifted at dusk. A courier was stranded midstream."], ["courier", "The stone bridge shifted at dusk.", "A courier was stranded midstream.", "The companions begin their journey."]],
      [["courier", "Ivo ran the riverbank beside it.", "The stones moved to match his pace.", "Ivo ran the riverbank beside it. The stones moved to match his pace."], ["courier", "Ivo ran the riverbank beside it.", "The stones moved to match his pace.", "The companions begin their journey."]],
      [["letter", "A mark on the railing said:", "CROSS WITH SOMEONE, NOT AGAINST IT.", "A mark on the railing said: CROSS WITH SOMEONE, NOT AGAINST IT."], ["courier", "A mark on the railing said:", "CROSS WITH SOMEONE, NOT AGAINST IT.", "The companions begin their journey."]],
      [["house", "Ivo called the village to follow.", "The bridge settled under many feet.", "Ivo called the village to follow. The bridge settled under many feet."], ["courier", "Ivo called the village to follow.", "The bridge settled under many feet.", "The companions begin their journey."]],
      [["notes", "By morning it had moved upstream.", "A new crossing waited there.", "By morning it had moved upstream. A new crossing waited there."], ["courier", "By morning it had moved upstream.", "A new crossing waited there.", "The companions begin their journey."]],
 ],
 },
  {
 slug: "starling-post", title: "Starling Post", subtitle: "01 / The Message in the Murmuration", sky: "#39404e", ground: "#74818d", coat: "#d5a56f",
 pages: [
      [["cloud", "A flock wrote letters in the sky.", "Nell could not read the last line.", "A flock wrote letters in the sky. Nell could not read the last line."], ["courier", "A flock wrote letters in the sky.", "Nell could not read the last line.", "The companions begin their journey."]],
      [["courier", "She climbed the old water tower.", "The starlings circled around her.", "She climbed the old water tower. The starlings circled around her."], ["courier", "She climbed the old water tower.", "The starlings circled around her.", "The companions begin their journey."]],
      [["letter", "One bird dropped a tiny note:", "THE MESSAGE IS FOR EVERYONE.", "One bird dropped a tiny note: THE MESSAGE IS FOR EVERYONE."], ["courier", "One bird dropped a tiny note:", "THE MESSAGE IS FOR EVERYONE.", "The companions begin their journey."]],
      [["bridge", "Nell read it aloud in the square.", "The flock rearranged into a heart.", "Nell read it aloud in the square. The flock rearranged into a heart."], ["courier", "Nell read it aloud in the square.", "The flock rearranged into a heart.", "The companions begin their journey."]],
      [["notes", "The birds flew on at sunset.", "The message stayed overhead.", "The birds flew on at sunset. The message stayed overhead."], ["courier", "The birds flew on at sunset.", "The message stayed overhead.", "The companions begin their journey."]],
 ],
 },
  {
 slug: "marble-moon-hotel", title: "Marble Moon Hotel", subtitle: "01 / The Guest in the Fountain", sky: "#424054", ground: "#777182", coat: "#d8a678",
 pages: [
      [["house", "A hotel stood inside the fountain.", "Its marble doors opened at midnight.", "A hotel stood inside the fountain. Its marble doors opened at midnight."], ["courier", "A hotel stood inside the fountain.", "Its marble doors opened at midnight.", "The companions begin their journey."]],
      [["courier", "Remy checked in with a coin.", "The clerk handed back a moonbeam.", "Remy checked in with a coin. The clerk handed back a moonbeam."], ["courier", "Remy checked in with a coin.", "The clerk handed back a moonbeam.", "The companions begin their journey."]],
      [["letter", "The room card read:", "PLEASE DO NOT WAKE THE LOBBY.", "The room card read: PLEASE DO NOT WAKE THE LOBBY."], ["courier", "The room card read:", "PLEASE DO NOT WAKE THE LOBBY.", "The companions begin their journey."]],
      [["bridge", "A guest slept beneath the water.", "Remy tiptoed past the moonlit desk.", "A guest slept beneath the water. Remy tiptoed past the moonlit desk."], ["courier", "A guest slept beneath the water.", "Remy tiptoed past the moonlit desk.", "The companions begin their journey."]],
      [["notes", "At checkout, the fountain was empty.", "One marble door stayed ajar.", "At checkout, the fountain was empty. One marble door stayed ajar."], ["courier", "At checkout, the fountain was empty.", "One marble door stayed ajar.", "The companions begin their journey."]],
 ],
 },
  {
 slug: "electric-eel-orchestra", title: "Electric Eel Orchestra", subtitle: "01 / The Submerged Score", sky: "#293f4e", ground: "#547d82", coat: "#d79068",
 pages: [
      [["bridge", "A harbor cable played one note.", "The sound came from below the pier.", "A harbor cable played one note. The sound came from below the pier."], ["courier", "A harbor cable played one note.", "The sound came from below the pier.", "The companions begin their journey."]],
      [["courier", "A diver found eels in formation.", "They flashed like sheet music.", "A diver found eels in formation. They flashed like sheet music."], ["courier", "A diver found eels in formation.", "They flashed like sheet music.", "The companions begin their journey."]],
      [["letter", "The conductor’s baton was sea glass.", "A score was etched along its edge.", "The conductor’s baton was sea glass. A score was etched along its edge."], ["courier", "The conductor’s baton was sea glass.", "A score was etched along its edge.", "The companions begin their journey."]],
      [["house", "They played for the sleeping harbor.", "Every buoy answered in time.", "They played for the sleeping harbor. Every buoy answered in time."], ["courier", "They played for the sleeping harbor.", "Every buoy answered in time.", "The companions begin their journey."]],
      [["notes", "The orchestra vanished at dawn.", "The cable hummed a new melody.", "The orchestra vanished at dawn. The cable hummed a new melody."], ["courier", "The orchestra vanished at dawn.", "The cable hummed a new melody.", "The companions begin their journey."]],
 ],
 },
  {
 slug: "the-memory-greenhouse", title: "The Memory Greenhouse", subtitle: "01 / The Seed of Yesterday", sky: "#38453b", ground: "#6d806b", coat: "#d89e6f",
 pages: [
      [["garden", "A greenhouse grew yesterday’s flowers.", "Each bloom held an old afternoon.", "A greenhouse grew yesterday’s flowers. Each bloom held an old afternoon."], ["courier", "A greenhouse grew yesterday’s flowers.", "Each bloom held an old afternoon.", "The companions begin their journey."]],
      [["courier", "Ari found a seed in a cracked pot.", "It felt warm as a remembered hand.", "Ari found a seed in a cracked pot. It felt warm as a remembered hand."], ["courier", "Ari found a seed in a cracked pot.", "It felt warm as a remembered hand.", "The companions begin their journey."]],
      [["letter", "The gardener’s note said:", "PLANT ONLY WHAT YOU CAN RELEASE.", "The gardener’s note said: PLANT ONLY WHAT YOU CAN RELEASE."], ["courier", "The gardener’s note said:", "PLANT ONLY WHAT YOU CAN RELEASE.", "The companions begin their journey."]],
      [["bridge", "Ari planted it beyond the glass.", "The soil remembered the rain.", "Ari planted it beyond the glass. The soil remembered the rain."], ["courier", "Ari planted it beyond the glass.", "The soil remembered the rain.", "The companions begin their journey."]],
      [["notes", "A new flower opened at dusk.", "Ari let the old afternoon go.", "A new flower opened at dusk. Ari let the old afternoon go."], ["courier", "A new flower opened at dusk.", "Ari let the old afternoon go.", "The companions begin their journey."]],
 ],
 },
  {
 slug: "midnight-mountain-rescue", title: "Midnight Mountain Rescue", subtitle: "01 / The Beacon in the Snow", sky: "#394452", ground: "#71808d", coat: "#d99b67",
 pages: [
      [["cloud", "A beacon blinked from the snowline.", "No rescue team was on duty.", "A beacon blinked from the snowline. No rescue team was on duty."], ["courier", "A beacon blinked from the snowline.", "No rescue team was on duty.", "The companions begin their journey."]],
      [["courier", "Kai took the lantern uphill.", "Footprints appeared ahead of him.", "Kai took the lantern uphill. Footprints appeared ahead of him."], ["courier", "Kai took the lantern uphill.", "Footprints appeared ahead of him.", "The companions begin their journey."]],
      [["letter", "A sign was half buried:", "THE LOST ARE LEADING YOU.", "A sign was half buried: THE LOST ARE LEADING YOU."], ["courier", "A sign was half buried:", "THE LOST ARE LEADING YOU.", "The companions begin their journey."]],
      [["bridge", "Kai followed the tracks to a cave.", "A family of foxes sheltered inside.", "Kai followed the tracks to a cave. A family of foxes sheltered inside."], ["courier", "Kai followed the tracks to a cave.", "A family of foxes sheltered inside.", "The companions begin their journey."]],
      [["notes", "They descended together at dawn.", "The beacon kept blinking warmly.", "They descended together at dawn. The beacon kept blinking warmly."], ["courier", "They descended together at dawn.", "The beacon kept blinking warmly.", "The companions begin their journey."]],
 ],
 },
  {
 slug: "red-thread-detectives-2", title: "Red Thread Detectives", subtitle: "02 / The Flower Shop Alibi", sky: "#4b3440", ground: "#846673", coat: "#dc925f",
 pages: [
      [["house", "The flower shop was locked from inside.", "A red thread crossed the window.", "The flower shop was locked from inside. A red thread crossed the window."], ["courier", "The flower shop was locked from inside.", "A red thread crossed the window.", "The companions continue their journey."]],
      [["courier", "Yara traced it to a portrait frame.", "The missing face had returned.", "Yara traced it to a portrait frame. The missing face had returned."], ["courier", "Yara traced it to a portrait frame.", "The missing face had returned.", "The companions continue their journey."]],
      [["letter", "A note in the bouquet read:", "ASK WHO PAINTED THE RAIN.", "A note in the bouquet read: ASK WHO PAINTED THE RAIN."], ["courier", "A note in the bouquet read:", "ASK WHO PAINTED THE RAIN.", "The companions continue their journey."]],
      [["bridge", "They followed the clue to the station.", "A wet canvas leaned on the platform.", "They followed the clue to the station. A wet canvas leaned on the platform."], ["courier", "They followed the clue to the station.", "A wet canvas leaned on the platform.", "The companions continue their journey."]],
      [["notes", "The artist had vanished again.", "The red thread kept moving.", "The artist had vanished again. The red thread kept moving."], ["courier", "The artist had vanished again.", "The red thread kept moving.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "sunken-signal-2", title: "Sunken Signal", subtitle: "02 / The Lighthouse Answer", sky: "#294451", ground: "#557987", coat: "#db9870",
 pages: [
      [["cloud", "The lighthouse blinked a second time.", "The harbor answered from below.", "The lighthouse blinked a second time. The harbor answered from below."], ["courier", "The lighthouse blinked a second time.", "The harbor answered from below.", "The companions continue their journey."]],
      [["courier", "Tess lowered the microphone deeper.", "A voice counted up from one.", "Tess lowered the microphone deeper. A voice counted up from one."], ["courier", "Tess lowered the microphone deeper.", "A voice counted up from one.", "The companions continue their journey."]],
      [["letter", "The signal carried a coordinate.", "It pointed to the old sea wall.", "The signal carried a coordinate. It pointed to the old sea wall."], ["courier", "The signal carried a coordinate.", "It pointed to the old sea wall.", "The companions continue their journey."]],
      [["bridge", "They found a brass speaker there.", "Saltwater filled its mouth.", "They found a brass speaker there. Saltwater filled its mouth."], ["courier", "They found a brass speaker there.", "Saltwater filled its mouth.", "The companions continue their journey."]],
      [["notes", "At dawn the lighthouse went dark.", "The signal continued.", "At dawn the lighthouse went dark. The signal continued."], ["courier", "At dawn the lighthouse went dark.", "The signal continued.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "museum-of-tomorrows-2", title: "Museum of Tomorrows", subtitle: "02 / The Exhibit That Wasn’t", sky: "#473d50", ground: "#7e7184", coat: "#d6aa70",
 pages: [
      [["house", "A new exhibit appeared overnight.", "It showed an empty glass case.", "A new exhibit appeared overnight. It showed an empty glass case."], ["courier", "A new exhibit appeared overnight.", "It showed an empty glass case.", "The companions continue their journey."]],
      [["courier", "Rin saw her reflection inside.", "It wore tomorrow’s raincoat.", "Rin saw her reflection inside. It wore tomorrow’s raincoat."], ["courier", "Rin saw her reflection inside.", "It wore tomorrow’s raincoat.", "The companions continue their journey."]],
      [["letter", "The card read:", "ON LOAN FROM A DAY YOU SKIPPED.", "The card read: ON LOAN FROM A DAY YOU SKIPPED."], ["courier", "The card read:", "ON LOAN FROM A DAY YOU SKIPPED.", "The companions continue their journey."]],
      [["bridge", "She followed wet footprints downstairs.", "The museum doors opened onto noon.", "She followed wet footprints downstairs. The museum doors opened onto noon."], ["courier", "She followed wet footprints downstairs.", "The museum doors opened onto noon.", "The companions continue their journey."]],
      [["notes", "The case was empty by morning.", "Rin kept the ticket stub.", "The case was empty by morning. Rin kept the ticket stub."], ["courier", "The case was empty by morning.", "Rin kept the ticket stub.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "cinder-snow-2", title: "Cinder Snow", subtitle: "02 / The Ashfall Map", sky: "#3c3438", ground: "#78666a", coat: "#e19b69",
 pages: [
      [["cloud", "Ash covered the valley map.", "Mina found roads drawn underneath.", "Ash covered the valley map. Mina found roads drawn underneath."], ["courier", "Ash covered the valley map.", "Mina found roads drawn underneath.", "The companions continue their journey."]],
      [["courier", "The blue coal warmed in her pocket.", "One hidden road began to glow.", "The blue coal warmed in her pocket. One hidden road began to glow."], ["courier", "The blue coal warmed in her pocket.", "One hidden road began to glow.", "The companions continue their journey."]],
      [["letter", "A marker read:", "FOLLOW THE WARMTH, NOT THE SMOKE.", "A marker read: FOLLOW THE WARMTH, NOT THE SMOKE."], ["courier", "A marker read:", "FOLLOW THE WARMTH, NOT THE SMOKE.", "The companions continue their journey."]],
      [["bridge", "They crossed the frozen orchard.", "The trees held tiny ember buds.", "They crossed the frozen orchard. The trees held tiny ember buds."], ["courier", "They crossed the frozen orchard.", "The trees held tiny ember buds.", "The companions continue their journey."]],
      [["notes", "The road led back to the furnace.", "Someone had kept it burning.", "The road led back to the furnace. Someone had kept it burning."], ["courier", "The road led back to the furnace.", "Someone had kept it burning.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "the-orbiting-teashop-2", title: "The Orbiting Teashop", subtitle: "02 / The Unanswered Cup", sky: "#343a58", ground: "#68758f", coat: "#ddb578",
 pages: [
      [["cloud", "The teashop missed one orbit.", "Noa found the empty cup trembling.", "The teashop missed one orbit. Noa found the empty cup trembling."], ["courier", "The teashop missed one orbit.", "Noa found the empty cup trembling.", "The companions continue their journey."]],
      [["courier", "She set it beside the window.", "A cloud gathered inside it.", "She set it beside the window. A cloud gathered inside it."], ["courier", "She set it beside the window.", "A cloud gathered inside it.", "The companions continue their journey."]],
      [["letter", "The menu changed to one line:", "ASK THE QUESTION YOU AVOID.", "The menu changed to one line: ASK THE QUESTION YOU AVOID."], ["courier", "The menu changed to one line:", "ASK THE QUESTION YOU AVOID.", "The companions continue their journey."]],
      [["bridge", "Noa spoke into the steam.", "The staircase lowered toward home.", "Noa spoke into the steam. The staircase lowered toward home."], ["courier", "Noa spoke into the steam.", "The staircase lowered toward home.", "The companions continue their journey."]],
      [["notes", "The cup stayed warm in her hands.", "The teashop resumed its orbit.", "The cup stayed warm in her hands. The teashop resumed its orbit."], ["courier", "The cup stayed warm in her hands.", "The teashop resumed its orbit.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "mothglass-2", title: "Mothglass", subtitle: "02 / The Room Behind the Moon", sky: "#3b344b", ground: "#786d84", coat: "#d7a36d",
 pages: [
      [["house", "The library window showed no library.", "Only the moth’s silver wings.", "The library window showed no library. Only the moth’s silver wings."], ["courier", "The library window showed no library.", "Only the moth’s silver wings.", "The companions continue their journey."]],
      [["courier", "Eli tapped the glass three times.", "A book appeared on the sill.", "Eli tapped the glass three times. A book appeared on the sill."], ["courier", "Eli tapped the glass three times.", "A book appeared on the sill.", "The companions continue their journey."]],
      [["letter", "Its title was:", "THE ROOM THAT LOOKS BACK.", "Its title was: THE ROOM THAT LOOKS BACK."], ["courier", "Its title was:", "THE ROOM THAT LOOKS BACK.", "The companions continue their journey."]],
      [["bridge", "They opened the window together.", "The moonlit room was empty.", "They opened the window together. The moonlit room was empty."], ["courier", "They opened the window together.", "The moonlit room was empty.", "The companions continue their journey."]],
      [["notes", "A second moth waited inside.", "It carried a key made of glass.", "A second moth waited inside. It carried a key made of glass."], ["courier", "A second moth waited inside.", "It carried a key made of glass.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "the-pocket-weather-2", title: "Pocket Weather", subtitle: "02 / The Mountain in the Cup", sky: "#3b4350", ground: "#72818b", coat: "#d7aa70",
 pages: [
      [["cloud", "The teacup storm stopped raining.", "A mountain rose from its center.", "The teacup storm stopped raining. A mountain rose from its center."], ["courier", "The teacup storm stopped raining.", "A mountain rose from its center.", "The companions continue their journey."]],
      [["courier", "Lio peered between the clouds.", "A tiny trail crossed the rim.", "Lio peered between the clouds. A tiny trail crossed the rim."], ["courier", "Lio peered between the clouds.", "A tiny trail crossed the rim.", "The companions continue their journey."]],
      [["letter", "The lightning wrote one word:", "CLIMB.", "The lightning wrote one word: CLIMB."], ["courier", "The lightning wrote one word:", "CLIMB.", "The companions continue their journey."]],
      [["bridge", "She followed the trail with a spoon.", "The storm cloud opened like a gate.", "She followed the trail with a spoon. The storm cloud opened like a gate."], ["courier", "She followed the trail with a spoon.", "The storm cloud opened like a gate.", "The companions continue their journey."]],
      [["notes", "At the summit, rain began again.", "A small sun warmed the cup.", "At the summit, rain began again. A small sun warmed the cup."], ["courier", "At the summit, rain began again.", "A small sun warmed the cup.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "bone-key-inn-2", title: "Bone Key Inn", subtitle: "02 / The Room That Remembered", sky: "#3b3440", ground: "#76636b", coat: "#d8a06b",
 pages: [
      [["house", "Room twelve had no door yesterday.", "Now its key turned by itself.", "Room twelve had no door yesterday. Now its key turned by itself."], ["courier", "Room twelve had no door yesterday.", "Now its key turned by itself.", "The companions continue their journey."]],
      [["courier", "Sana entered with a ledger.", "The walls smelled of old rain.", "Sana entered with a ledger. The walls smelled of old rain."], ["courier", "Sana entered with a ledger.", "The walls smelled of old rain.", "The companions continue their journey."]],
      [["letter", "A message appeared in the wallpaper:", "I REMEMBER THE HOUSE BEFORE THIS ONE.", "A message appeared in the wallpaper: I REMEMBER THE HOUSE BEFORE THIS ONE."], ["courier", "A message appeared in the wallpaper:", "I REMEMBER THE HOUSE BEFORE THIS ONE.", "The companions continue their journey."]],
      [["bridge", "Sana found a stair behind the bed.", "It led to the inn’s foundation.", "Sana found a stair behind the bed. It led to the inn’s foundation."], ["courier", "Sana found a stair behind the bed.", "It led to the inn’s foundation.", "The companions continue their journey."]],
      [["notes", "A second key waited below.", "The bone key grew warm.", "A second key waited below. The bone key grew warm."], ["courier", "A second key waited below.", "The bone key grew warm.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "choir-of-machines-2", title: "Choir of Machines", subtitle: "02 / The Missing Measure", sky: "#303746", ground: "#66727a", coat: "#d6a267",
 pages: [
      [["house", "The factory song lost one measure.", "Every machine paused at once.", "The factory song lost one measure. Every machine paused at once."], ["courier", "The factory song lost one measure.", "Every machine paused at once.", "The companions continue their journey."]],
      [["courier", "A mechanic searched the blueprints.", "One gear was drawn as a rest.", "A mechanic searched the blueprints. One gear was drawn as a rest."], ["courier", "A mechanic searched the blueprints.", "One gear was drawn as a rest.", "The companions continue their journey."]],
      [["letter", "The margin note read:", "LEAVE ROOM FOR THE LISTENER.", "The margin note read: LEAVE ROOM FOR THE LISTENER."], ["courier", "The margin note read:", "LEAVE ROOM FOR THE LISTENER.", "The companions continue their journey."]],
      [["bridge", "They shut the loudest engines down.", "A quiet rhythm emerged.", "They shut the loudest engines down. A quiet rhythm emerged."], ["courier", "They shut the loudest engines down.", "A quiet rhythm emerged.", "The companions continue their journey."]],
      [["notes", "The missing measure stayed empty.", "The machines sang around it.", "The missing measure stayed empty. The machines sang around it."], ["courier", "The missing measure stayed empty.", "The machines sang around it.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "the-last-paper-circus-2", title: "The Last Paper Circus", subtitle: "02 / The Lion That Wouldn’t Fold", sky: "#45384e", ground: "#7f687d", coat: "#e4a86d",
 pages: [
      [["house", "The paper lion refused to fold.", "Its mane filled the whole tent.", "The paper lion refused to fold. Its mane filled the whole tent."], ["courier", "The paper lion refused to fold.", "Its mane filled the whole tent.", "The companions continue their journey."]],
      [["courier", "Pia asked what it wanted.", "The lion pointed toward the gate.", "Pia asked what it wanted. The lion pointed toward the gate."], ["courier", "Pia asked what it wanted.", "The lion pointed toward the gate.", "The companions continue their journey."]],
      [["letter", "A ticket stuck to its paw:", "ONE WAY OUT, IF YOU CHOOSE.", "A ticket stuck to its paw: ONE WAY OUT, IF YOU CHOOSE."], ["courier", "A ticket stuck to its paw:", "ONE WAY OUT, IF YOU CHOOSE.", "The companions continue their journey."]],
      [["bridge", "Pia opened the tent flap wide.", "The lion stepped into the meadow.", "Pia opened the tent flap wide. The lion stepped into the meadow."], ["courier", "Pia opened the tent flap wide.", "The lion stepped into the meadow.", "The companions continue their journey."]],
      [["notes", "The circus folded around them.", "The lion kept its paper mane.", "The circus folded around them. The lion kept its paper mane."], ["courier", "The circus folded around them.", "The lion kept its paper mane.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "honey-telephone-2", title: "Honey Telephone", subtitle: "02 / The Orchard’s Reply", sky: "#4c3f36", ground: "#88785f", coat: "#dfa760",
 pages: [
      [["garden", "A jar of honey began to ring.", "Jun heard the orchard calling.", "A jar of honey began to ring. Jun heard the orchard calling."], ["courier", "A jar of honey began to ring.", "Jun heard the orchard calling.", "The companions continue their journey."]],
      [["courier", "The bees formed a spiral overhead.", "The path ran through the old trees.", "The bees formed a spiral overhead. The path ran through the old trees."], ["courier", "The bees formed a spiral overhead.", "The path ran through the old trees.", "The companions continue their journey."]],
      [["letter", "A blossom carried a message:", "WE SAVED YOUR PLACE.", "A blossom carried a message: WE SAVED YOUR PLACE."], ["courier", "A blossom carried a message:", "WE SAVED YOUR PLACE.", "The companions continue their journey."]],
      [["bridge", "Jun brought the hive a new flower.", "The orchard answered with fragrance.", "Jun brought the hive a new flower. The orchard answered with fragrance."], ["courier", "Jun brought the hive a new flower.", "The orchard answered with fragrance.", "The companions continue their journey."]],
      [["notes", "The telephone fell quiet.", "A new comb held the map home.", "The telephone fell quiet. A new comb held the map home."], ["courier", "The telephone fell quiet.", "A new comb held the map home.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "the-blue-hour-clinic-2", title: "The Blue Hour Clinic", subtitle: "02 / The Name in the Waiting Room", sky: "#343b50", ground: "#69778d", coat: "#d7a071",
 pages: [
      [["house", "A name appeared on the empty chair.", "Mara recognized it from a dream.", "A name appeared on the empty chair. Mara recognized it from a dream."], ["courier", "A name appeared on the empty chair.", "Mara recognized it from a dream.", "The companions continue their journey."]],
      [["courier", "The ghost returned before dusk.", "It could not read the letters.", "The ghost returned before dusk. It could not read the letters."], ["courier", "The ghost returned before dusk.", "It could not read the letters.", "The companions continue their journey."]],
      [["letter", "The intake form asked again:", "WHAT WOULD HELP YOU REST?", "The intake form asked again: WHAT WOULD HELP YOU REST?"], ["courier", "The intake form asked again:", "WHAT WOULD HELP YOU REST?", "The companions continue their journey."]],
      [["bridge", "Mara read the name aloud softly.", "The ghost remembered a front porch.", "Mara read the name aloud softly. The ghost remembered a front porch."], ["courier", "Mara read the name aloud softly.", "The ghost remembered a front porch.", "The companions continue their journey."]],
      [["notes", "The chair remained after sunrise.", "Someone had left a bluebell.", "The chair remained after sunrise. Someone had left a bluebell."], ["courier", "The chair remained after sunrise.", "Someone had left a bluebell.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "riverstone-runners-2", title: "Riverstone Runners", subtitle: "02 / The Mile That Moved", sky: "#35464b", ground: "#6d8177", coat: "#dc9d65",
 pages: [
      [["bridge", "The river moved its bend overnight.", "The village path ended in water.", "The river moved its bend overnight. The village path ended in water."], ["courier", "The river moved its bend overnight.", "The village path ended in water.", "The companions continue their journey."]],
      [["courier", "Ivo ran beside the new current.", "The stones followed his footsteps.", "Ivo ran beside the new current. The stones followed his footsteps."], ["courier", "Ivo ran beside the new current.", "The stones followed his footsteps.", "The companions continue their journey."]],
      [["letter", "A mark appeared on the bank:", "THE RIVER IS MAKING ROOM.", "A mark appeared on the bank: THE RIVER IS MAKING ROOM."], ["courier", "A mark appeared on the bank:", "THE RIVER IS MAKING ROOM.", "The companions continue their journey."]],
      [["house", "They carried the footbridge upstream.", "The current slowed to help.", "They carried the footbridge upstream. The current slowed to help."], ["courier", "They carried the footbridge upstream.", "The current slowed to help.", "The companions continue their journey."]],
      [["notes", "A new mile marker appeared.", "It pointed toward the old road.", "A new mile marker appeared. It pointed toward the old road."], ["courier", "A new mile marker appeared.", "It pointed toward the old road.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "starling-post-2", title: "Starling Post", subtitle: "02 / The Letter in the Wind", sky: "#39404e", ground: "#74818d", coat: "#d5a56f",
 pages: [
      [["cloud", "The starlings flew against the wind.", "A letter hung between their wings.", "The starlings flew against the wind. A letter hung between their wings."], ["courier", "The starlings flew against the wind.", "A letter hung between their wings.", "The companions continue their journey."]],
      [["courier", "Nell climbed the water tower again.", "The message changed with each gust.", "Nell climbed the water tower again. The message changed with each gust."], ["courier", "Nell climbed the water tower again.", "The message changed with each gust.", "The companions continue their journey."]],
      [["letter", "At last it held still:", "TELL THEM WE ARE COMING HOME.", "At last it held still: TELL THEM WE ARE COMING HOME."], ["courier", "At last it held still:", "TELL THEM WE ARE COMING HOME.", "The companions continue their journey."]],
      [["bridge", "Nell read it to the waiting town.", "Every window opened.", "Nell read it to the waiting town. Every window opened."], ["courier", "Nell read it to the waiting town.", "Every window opened.", "The companions continue their journey."]],
      [["notes", "The flock settled on the rooftops.", "The wind carried one feather onward.", "The flock settled on the rooftops. The wind carried one feather onward."], ["courier", "The flock settled on the rooftops.", "The wind carried one feather onward.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "marble-moon-hotel-2", title: "Marble Moon Hotel", subtitle: "02 / Checkout at Dawn", sky: "#424054", ground: "#777182", coat: "#d8a678",
 pages: [
      [["house", "The fountain hotel began to drain.", "The moonlit guest was still asleep.", "The fountain hotel began to drain. The moonlit guest was still asleep."], ["courier", "The fountain hotel began to drain.", "The moonlit guest was still asleep.", "The companions continue their journey."]],
      [["courier", "Remy brought the marble key.", "The clerk pointed to a hidden stair.", "Remy brought the marble key. The clerk pointed to a hidden stair."], ["courier", "Remy brought the marble key.", "The clerk pointed to a hidden stair.", "The companions continue their journey."]],
      [["letter", "The checkout card read:", "LEAVE BEFORE THE WATER REMEMBERS.", "The checkout card read: LEAVE BEFORE THE WATER REMEMBERS."], ["courier", "The checkout card read:", "LEAVE BEFORE THE WATER REMEMBERS.", "The companions continue their journey."]],
      [["bridge", "They carried the guest above ground.", "The fountain filled behind them.", "They carried the guest above ground. The fountain filled behind them."], ["courier", "They carried the guest above ground.", "The fountain filled behind them.", "The companions continue their journey."]],
      [["notes", "A marble door appeared at noon.", "The hotel had moved on.", "A marble door appeared at noon. The hotel had moved on."], ["courier", "A marble door appeared at noon.", "The hotel had moved on.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "electric-eel-orchestra-2", title: "Electric Eel Orchestra", subtitle: "02 / The Buoy’s Solo", sky: "#293f4e", ground: "#547d82", coat: "#d79068",
 pages: [
      [["bridge", "One buoy played alone all night.", "The harbor cables stayed silent.", "One buoy played alone all night. The harbor cables stayed silent."], ["courier", "One buoy played alone all night.", "The harbor cables stayed silent.", "The companions continue their journey."]],
      [["courier", "The diver followed its pulse.", "The eel conductor was missing.", "The diver followed its pulse. The eel conductor was missing."], ["courier", "The diver followed its pulse.", "The eel conductor was missing.", "The companions continue their journey."]],
      [["letter", "A score was tied to the anchor:", "WAIT FOR THE DEEP NOTE.", "A score was tied to the anchor: WAIT FOR THE DEEP NOTE."], ["courier", "A score was tied to the anchor:", "WAIT FOR THE DEEP NOTE.", "The companions continue their journey."]],
      [["house", "A shadow moved beneath the pier.", "The water flashed in rhythm.", "A shadow moved beneath the pier. The water flashed in rhythm."], ["courier", "A shadow moved beneath the pier.", "The water flashed in rhythm.", "The companions continue their journey."]],
      [["notes", "The orchestra joined at sunrise.", "The buoy held the final note.", "The orchestra joined at sunrise. The buoy held the final note."], ["courier", "The orchestra joined at sunrise.", "The buoy held the final note.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "the-memory-greenhouse-2", title: "The Memory Greenhouse", subtitle: "02 / The Winter Afternoon", sky: "#38453b", ground: "#6d806b", coat: "#d89e6f",
 pages: [
      [["garden", "A winter flower held a warm afternoon.", "Ari found frost on its petals.", "A winter flower held a warm afternoon. Ari found frost on its petals."], ["courier", "A winter flower held a warm afternoon.", "Ari found frost on its petals.", "The companions continue their journey."]],
      [["courier", "The gardener offered a glass jar.", "The memory clouded the sides.", "The gardener offered a glass jar. The memory clouded the sides."], ["courier", "The gardener offered a glass jar.", "The memory clouded the sides.", "The companions continue their journey."]],
      [["letter", "A note read:", "KEEP THE FEELING, LET THE DAY GO.", "A note read: KEEP THE FEELING, LET THE DAY GO."], ["courier", "A note read:", "KEEP THE FEELING, LET THE DAY GO.", "The companions continue their journey."]],
      [["bridge", "Ari opened the greenhouse window.", "The frost became clear rain.", "Ari opened the greenhouse window. The frost became clear rain."], ["courier", "Ari opened the greenhouse window.", "The frost became clear rain.", "The companions continue their journey."]],
      [["notes", "The flower stayed in bloom.", "The afternoon was free to pass.", "The flower stayed in bloom. The afternoon was free to pass."], ["courier", "The flower stayed in bloom.", "The afternoon was free to pass.", "The companions continue their journey."]],
 ],
 },
  {
 slug: "midnight-mountain-rescue-2", title: "Midnight Mountain Rescue", subtitle: "02 / The Beacon Below the Ice", sky: "#394452", ground: "#71808d", coat: "#d99b67",
 pages: [
      [["cloud", "The snow beacon shone from underground.", "Kai heard a fox calling below.", "The snow beacon shone from underground. Kai heard a fox calling below."], ["courier", "The snow beacon shone from underground.", "Kai heard a fox calling below.", "The companions continue their journey."]],
      [["courier", "The rescue team brought a rope.", "The ice reflected a second mountain.", "The rescue team brought a rope. The ice reflected a second mountain."], ["courier", "The rescue team brought a rope.", "The ice reflected a second mountain.", "The companions continue their journey."]],
      [["letter", "A scratched warning said:", "THE LIGHT IS NOT THE EXIT.", "A scratched warning said: THE LIGHT IS NOT THE EXIT."], ["courier", "A scratched warning said:", "THE LIGHT IS NOT THE EXIT.", "The companions continue their journey."]],
      [["bridge", "Kai followed the fox through a crevasse.", "A warm cavern opened beneath.", "Kai followed the fox through a crevasse. A warm cavern opened beneath."], ["courier", "Kai followed the fox through a crevasse.", "A warm cavern opened beneath.", "The companions continue their journey."]],
      [["notes", "They found a lost trail marker.", "The beacon pointed safely out.", "They found a lost trail marker. The beacon pointed safely out."], ["courier", "They found a lost trail marker.", "The beacon pointed safely out.", "The companions continue their journey."]],
 ],
 },
  {
    slug: "red-thread-detectives-3", title: "Red Thread Detectives", subtitle: "03 / The Portrait That Lied", sky: "#4b3440", ground: "#846673", coat: "#dc925f",
    pages: [[["house", "The portrait smiled at the wrong person.", "Yara saw the lie move.", "A portrait hangs in a dark flower shop."], ["courier", "She tied thread to the frame.", "It pulled toward the rain.", "A detective follows a red thread through a doorway."]]],
  },
  {
    slug: "sunken-signal-3", title: "Sunken Signal", subtitle: "03 / The Sea Wall Frequency", sky: "#294451", ground: "#557987", coat: "#db9870",
    pages: [[["bridge", "The sea wall spoke in bursts.", "Tess counted seven echoes.", "A radio glows beneath a stormy pier."], ["letter", "The last signal said: COME ALONE.", "Tess brought the whole harbor.", "A hand-written warning rests beside a microphone."]]],
  },
  {
    slug: "museum-of-tomorrows-3", title: "Museum of Tomorrows", subtitle: "03 / The Exit Exhibit", sky: "#473d50", ground: "#7e7184", coat: "#d6aa70",
    pages: [[["house", "The exit displayed a life not taken.", "Rin recognized the empty room.", "A museum exit opens onto a moonlit street."], ["letter", "The curator said: LOOK ONCE.", "Rin looked twice.", "A display card glows beneath glass."]]],
  },
  {
    slug: "clockwork-orchard-3", title: "Clockwork Orchard", subtitle: "03 / The Orchard Alarm", sky: "#494044", ground: "#7c7166", coat: "#d89c68",
    pages: [[["garden", "Every apple rang at once.", "Niko woke beneath the tree.", "A clockwork orchard glows before dawn."], ["notes", "The brass seed had grown roots.", "They pointed toward the town.", "Metal roots trace a path through the orchard soil."]]],
  },
  {
    slug: "whale-song-bookshop-2", title: "Whale Song Bookshop", subtitle: "02 / The Book That Swam", sky: "#2d4354", ground: "#627d88", coat: "#d98e72",
    pages: [[["bridge", "A book slipped into the tide.", "Miko heard pages turning below.", "A bookshop beneath a pier opens toward the sea."], ["courier", "The whale returned it at dusk.", "Its cover held a new verse.", "A whale carries a glowing book through dark water."]]],
  },
  {
    slug: "cloudberry-night-school-2", title: "Cloudberry Night School", subtitle: "02 / The Missing Lesson", sky: "#374256", ground: "#6f8291", coat: "#dfa767",
    pages: [[["house", "The classroom forgot its lesson.", "Rumi found chalk in the snow.", "A night school classroom sits under falling snow."], ["letter", "The board read: BEGIN WITH THE QUESTION.", "Every student raised a hand.", "A chalkboard fills with glowing questions."]]],
  },
  {
    slug: "the-last-greenhouse-2", title: "The Last Greenhouse", subtitle: "02 / The Bird Outside", sky: "#344839", ground: "#6a8166", coat: "#d9a06b",
    pages: [[["garden", "The seedling opened toward the storm.", "Anya heard wings beyond the glass.", "A greenhouse glows against a snowy city."], ["courier", "She opened one roof panel.", "The bird carried a second seed.", "A bird enters the warm greenhouse with a seed."]]],
  },
  {
    slug: "municipal-dragon-inspector", title: "Municipal Dragon Inspector", subtitle: "01 / The Chimney Complaint", sky: "#394650", ground: "#707b78", coat: "#d39b67",
    pages: [
      [["house", "The dragon lived above apartment 3C.", "It paid rent in perfect ash.", "A small dragon curls around a brick chimney."], ["courier", "Inspector Vale brought a clipboard.", "The tenants brought cake.", "A municipal inspector stands below the chimney."]],
      [["letter", "The complaint said: TOO MUCH FIRE.", "The dragon looked embarrassed.", "A formal complaint rests beside a warm mug."], ["house", "Vale checked the chimney bricks.", "One had been painted over.", "A loose brick reveals a dark gap."]],
      [["bridge", "Behind it sat a nest of letters.", "Someone had been burning mail.", "Old letters glow inside the chimney wall."], ["courier", "The dragon had been keeping them warm.", "Vale stopped writing the citation.", "The inspector lowers the clipboard."]],
      [["letter", "Vale: Who owns these?", "Dragon: Everyone who waited.", "The dragon guards the hidden letters."], ["house", "The tenants opened every envelope.", "The fire turned blue.", "Neighbors read letters around a kitchen table."]],
      [["notes", "The inspection passed with one condition.", "No more secret fireplaces.", "The dragon signs a municipal form."], ["courier", "Vale left with the last letter.", "It was addressed to her.", "A sealed letter waits in Vale’s hand."]],
    ],
  },
  {
    slug: "borrowed-voice-club", title: "Borrowed Voice Club", subtitle: "01 / The Seven-Minute Singer", sky: "#40354d", ground: "#79677c", coat: "#d994a2",
    pages: [
      [["house", "Every Thursday, the club lent voices.", "Nobody used their own name.", "A small rehearsal room holds mismatched microphones."], ["courier", "Bea borrowed a tenor for seven minutes.", "Her brother had one song left.", "A singer grips a microphone under a single light."]],
      [["letter", "The rule was simple: no pretending.", "The borrowed voice knew the truth.", "A club rule is pinned beside the stage."], ["notes", "Bea wrote the lyrics on her wrist.", "Her hand shook through the chorus.", "Handwritten lyrics cover a singer’s wrist."]],
      [["bridge", "Her brother joined from the doorway.", "He had not spoken in months.", "A silent brother stands at the rehearsal door."], ["courier", "Bea gave him the last minute.", "The tenor voice changed shape.", "The microphone passes between siblings."]],
      [["house", "He sang one line badly.", "Everyone in the club stayed still.", "The club listens to a fragile first line."], ["letter", "Bea: That was enough.", "Brother: I know.", "Two siblings face each other after the song."]],
      [["notes", "The borrowed voice left at midnight.", "The room kept the echo.", "An empty microphone glows after the meeting."] , ["courier", "Next Thursday, Bea signed in herself.", "She brought no lyrics.", "Bea writes her own name in the club ledger."]],
    ],
  },
  {
    slug: "the-incorrect-oracle", title: "The Incorrect Oracle", subtitle: "01 / Tuesday’s Wrong Answer", sky: "#3c3850", ground: "#756a80", coat: "#d9a56f",
    pages: [
      [["house", "The oracle predicted a flood.", "The town got a cake instead.", "A worried town gathers outside a tiny oracle booth."], ["courier", "Mika checked the crystal twice.", "It showed frosting.", "An apprentice peers into a crystal ball."]],
      [["letter", "The answer was always wrong on Tuesdays.", "Nobody knew why.", "A calendar has every Tuesday circled in red."], ["courier", "Mika followed a trail of crumbs.", "It led to the old bakery.", "An apprentice follows crumbs through a rainy street."]],
      [["house", "The baker had bought a prophecy.", "It said: SHARE THE LAST SLICE.", "A baker holds a strange fortune card beside a cake."], ["letter", "Mika: That is not a flood.", "Baker: It felt bigger.", "Mika and the baker argue beside a half-cut cake."]],
      [["bridge", "The town shared the cake.", "Rain began after everyone smiled.", "Neighbors pass plates beneath a sudden shower."], ["notes", "The oracle cleared its throat.", "Next Tuesday looked worse.", "The crystal ball clouds over again."]],
      [["courier", "Mika bought a slice to go.", "The receipt predicted Thursday.", "Mika leaves with a cake slice and a receipt."] , ["house", "It said: DO NOT OPEN THE DOOR.", "Mika opened it anyway.", "A small door waits at the end of the street."]],
    ],
  },
  {
    slug: "night-shift-aquarium", title: "Night Shift Aquarium", subtitle: "01 / The Fish That Counts", sky: "#203b4a", ground: "#4f7580", coat: "#d48d6e",
    pages: [
      [["house", "At 2:17, the tanks counted down.", "Mina was the only one awake.", "An aquarium corridor glows blue after closing."], ["courier", "The octopus tapped the glass.", "Seven, six, five.", "An octopus taps a pattern against its tank."]],
      [["letter", "Mina found a maintenance tag.", "TANK 9 WAS NEVER INSTALLED.", "A maintenance tag hangs beneath a dark tank."], ["house", "The basement door was wet.", "Something had come through.", "A wet basement door stands beneath the aquarium."]],
      [["bridge", "A drain opened behind the reef wall.", "Water flowed toward the basement.", "A hidden drain pulls seawater beneath the aquarium."], ["courier", "Mina followed with a mop.", "The octopus followed with purpose.", "Mina walks through a flooded service tunnel."]],
      [["house", "Tank 9 held a small moonfish.", "It counted toward the surface.", "A moonfish glows in a hidden underground tank."], ["letter", "Mina: What happens at one?", "Octopus: We open.", "Mina faces the octopus beside the hidden tank."]],
      [["notes", "At one, the aquarium doors unlocked.", "The fish swam into the harbor.", "Moonfish drift toward the open harbor at dawn."], ["courier", "Mina filed the incident report.", "She left Tank 9 off the form.", "Mina writes a report beneath the blue aquarium lights."]],
    ],
  },
  {
    slug: "the-unpaid-ghost-train", title: "The Unpaid Ghost Train", subtitle: "01 / Fare Evasion", sky: "#333346", ground: "#635e78", coat: "#d59a70",
    pages: [
      [["house", "The ghost train skipped the station.", "Its conductor owed three fares.", "A ghost train passes a lonely station at night."], ["courier", "Nell found the conductor’s ledger.", "Every fare was crossed out.", "A conductor’s ledger lies open on a platform bench."]],
      [["letter", "The passengers had paid in memories.", "The train had spent them all.", "Ticket stubs glow with fragments of memories."], ["bridge", "Nell boarded at the next tunnel.", "The doors shut behind her.", "Nell steps into a dark ghost train carriage."]],
      [["courier", "The conductor offered her a ticket.", "It showed her own childhood room.", "A ghost conductor offers a strange ticket."], ["letter", "Nell: I cannot afford that.", "Conductor: You already did.", "Nell refuses the glowing ticket."]],
      [["house", "She opened the emergency window.", "Memories flew into the dark.", "Ghostly memories stream from a train window."], ["bridge", "Passengers caught them in jars.", "The train began to slow.", "Passengers gather memories in small glass jars."]],
      [["notes", "At dawn, the train paid its debt.", "The conductor kept one fare.", "The ghost train rests at the station in dawn light."], ["courier", "Nell left the platform.", "She remembered everything.", "Nell walks away from the quiet station."]],
    ],
  },
  {
    slug: "apartment-owed-rent", title: "Apartment Owed Rent", subtitle: "01 / Notice on the Moon", sky: "#3d3847", ground: "#75687a", coat: "#d99c70",
    pages: [
      [["house", "The apartment building missed its rent.", "The landlord sent an invoice to the moon.", "A tall apartment building glows beneath a huge moon."], ["courier", "Mara was the night caretaker.", "She carried the notice upstairs.", "A caretaker climbs a stairwell with a formal notice."]],
      [["letter", "The moon had been using the roof.", "It left silver dust in the drains.", "A roof drain sparkles with moon dust."], ["house", "Mara checked every lease.", "The roof had no clause for orbiting tenants.", "Lease papers cover a caretaker’s desk."]],
      [["bridge", "The tenants held a meeting.", "Someone brought a telescope and soup.", "Apartment neighbors gather around a kitchen table."], ["courier", "They voted to ask the moon nicely.", "The moon moved one inch closer.", "A telescope points toward the moon over the roof."]],
      [["letter", "Mara wrote a payment plan.", "One eclipse every six months.", "A handwritten payment plan rests under moonlight."], ["house", "The moon stamped it with light.", "The building stopped creaking.", "Moonlight forms a stamp on the agreement."]],
      [["notes", "The notice was withdrawn at dawn.", "The moon paid in tides.", "A caretaker smiles at a calm building by sunrise."], ["courier", "Mara added one clause.", "No meteor showers after midnight.", "A lease gains a final handwritten clause."]],
    ],
  },
  {
    slug: "emergency-librarian", title: "Emergency Librarian", subtitle: "01 / The Book Nobody Requested", sky: "#344457", ground: "#6d7e86", coat: "#dba06d",
    pages: [
      [["house", "The library alarm rang at 3:12.", "No book was missing.", "A library glows under a red alarm light."], ["courier", "Jo found a book on the return cart.", "It had no barcode or title.", "A librarian lifts a blank-covered book."]],
      [["letter", "The first page said: READ ME TO SOMEONE.", "Jo read it to the empty desk.", "A book opens to a handwritten first page."], ["notes", "The chair across from her moved.", "Someone had started listening.", "An empty chair pulls away from a desk."]],
      [["house", "The book described a fire.", "The library smelled the same way.", "Smoke gathers between library shelves."], ["courier", "Jo pulled the alarm again.", "The sound changed the ending.", "A librarian reaches for an old alarm cord."]],
      [["bridge", "Every shelf became a fire door.", "The listening chair rolled behind her.", "Library shelves swing into protective doors."], ["letter", "Jo read the final page aloud.", "The fire stayed inside the book.", "A glowing flame is contained in an open book."]],
      [["notes", "The book gained a barcode.", "The borrower field said JO.", "A new library barcode appears on the cover."] , ["courier", "She checked it out for one night.", "The chair followed her home.", "Jo leaves the library with the book and chair."]],
    ],
  },
  {
    slug: "crayon-weather-bureau", title: "Crayon Weather Bureau", subtitle: "01 / Purple Rain", sky: "#39465a", ground: "#718092", coat: "#d99168",
    pages: [
      [["cloud", "The children’s forecast said purple rain.", "The adults printed a correction.", "A weather office displays a child’s crayon forecast."], ["courier", "Nia brought the drawing upstairs.", "The radar showed purple.", "A child holds a crayon weather map beside radar screens."]],
      [["letter", "The note in the margin read: ASK THE CLOUD.", "Nia called the sky.", "A handwritten note sits beside a weather chart."], ["cloud", "A purple cloud answered the phone.", "It was shy about precipitation.", "A small purple cloud hovers over a ringing desk phone."]],
      [["courier", "Nia promised not to publish its name.", "The cloud agreed to try.", "A meteorologist and cloud face one another through glass."] , ["bridge", "The first drop hit the roof.", "It smelled like wet crayons.", "Purple rain begins over the bureau roof."]],
      [["house", "The correction notice went in the bin.", "The children’s map went on the wall.", "A weather office pins a child’s map to its wall."] , ["letter", "The cloud asked for a day off.", "Nia marked it partly cloudy.", "A weather calendar gets a hand-written day off."]],
      [["notes", "Purple rain fell once a year.", "Nobody called it impossible again.", "Children watch a rare purple shower from a window."] , ["courier", "Nia kept the first forecast.", "The crayon was almost gone.", "A worn purple crayon rests beside the original map."]],
    ],
  },
  {
    slug: "last-bus-union", title: "Last Bus Union", subtitle: "01 / Route 0", sky: "#2f3b4b", ground: "#626f7d", coat: "#d59a6b",
    pages: [
      [["house", "The buses met after midnight.", "Route 0 had no driver.", "Empty city buses gather under depot lights."], ["courier", "Owen was a trainee dispatcher.", "He found the route on a napkin.", "A dispatcher holds a hand-drawn route map."]],
      [["letter", "The union rules were handwritten.", "NO PASSENGER LEFT AT THE EDGE.", "A bus union rule is pinned in a depot office."], ["house", "Route 0 ran beyond the city.", "Its destination was a dark field.", "A bus faces a road beyond the city lights."]],
      [["bridge", "Owen drove the empty bus.", "The seats filled one by one.", "A night bus travels through fog with empty-looking seats."], ["courier", "Every passenger held a transfer.", "None had a return route.", "Passengers hold old transfer tickets in dim light."]],
      [["letter", "At the field, a door stood open.", "The passengers stepped through together.", "A freestanding door waits in a dark field."], ["house", "Owen asked where the route ended.", "The driver’s seat answered: HOME.", "The empty driver’s seat glows softly."]],
      [["notes", "At sunrise, Route 0 returned.", "Owen joined the union properly.", "The bus returns to the depot in morning light."] , ["courier", "His first assignment was simple.", "Do not erase the route.", "Owen writes Route 0 on the depot board."]],
    ],
  },
  {
    slug: "the-rent-collecting-ghost", title: "The Rent-Collecting Ghost", subtitle: "01 / Third Floor, No Tenant", sky: "#3c3541", ground: "#706274", coat: "#d79c71",
    pages: [
      [["house", "The ghost collected rent on the third floor.", "The building had only two floors.", "A ghost holds rent envelopes in a dim stairwell."], ["courier", "Nora followed the receipts upstairs.", "Each one was dated tomorrow.", "A caretaker climbs stairs that end in darkness."]],
      [["letter", "The ghost said the tenant moved out.", "Nora asked where.", "A ghost points toward a sealed apartment door."], ["house", "The answer was written in dust:", "SOMEWHERE THE BUILDING CAN’T FOLLOW.", "Dust letters glow across an empty hallway."]],
      [["bridge", "Nora opened the roof hatch.", "A whole extra floor hung above it.", "A rooftop hatch opens onto a floating apartment floor."], ["courier", "The ghost had been paying rent too.", "To keep the floor from falling.", "The ghost offers a stack of rent receipts."]],
      [["letter", "Nora tore up the receipts.", "The floor dropped one inch.", "Receipts flutter through a floating apartment."], ["house", "The missing tenant appeared at the window.", "She carried a toolbox.", "A tenant appears in a lit floating window."]],
      [["notes", "The tenant fixed the loose stair.", "The ghost stopped collecting.", "A repaired stair connects the building floors."], ["courier", "Nora added a third-floor mailbox.", "Nobody called it impossible.", "A new mailbox hangs in the building lobby."]],
    ],
  },
  {
    slug: "lost-property-office", title: "Lost Property Office", subtitle: "01 / The Umbrella That Remembered", sky: "#39454c", ground: "#77827d", coat: "#d29b6d",
    pages: [
      [["house", "The lost property office opened at six.", "One umbrella was already crying.", "An umbrella drips beside shelves of lost objects."], ["courier", "Kei tagged it blue.", "The tag turned into a name.", "A clerk labels an umbrella at a lost property desk."]],
      [["letter", "The umbrella remembered a station.", "It remembered a woman leaving.", "A memory appears in rainwater pooled on fabric."], ["bridge", "Kei took it on the morning train.", "The umbrella pointed left.", "A commuter carries an umbrella through a station."]],
      [["house", "At platform four, it opened itself.", "The rain fell upward.", "An umbrella opens under an indoor station clock."], ["courier", "A woman stood beneath the roof.", "She had been waiting for weather.", "A woman waits at a quiet platform."]],
      [["letter", "Kei handed over the umbrella.", "The woman remembered her address.", "The umbrella passes between two people."], ["notes", "She left a button in its place.", "It belonged to someone else.", "A single button rests on the lost property desk."]],
      [["house", "Kei filed the button under FOUND.", "The drawer began to rain.", "A desk drawer glows with a tiny rainfall."], ["courier", "She left the office door open.", "Someone else was looking.", "A lost property office door opens into dawn."]],
    ],
  },
  {
    slug: "the-night-court-bakery", title: "The Night Court Bakery", subtitle: "01 / Evidence in the Oven", sky: "#473943", ground: "#80626b", coat: "#dfa06a",
    pages: [
      [["house", "The bakery opened after the court closed.", "The judge ordered a pie.", "A small bakery glows beside a dark courthouse."], ["courier", "Suki found a summons in the flour.", "It had her name on it.", "A baker finds a legal summons in flour."]],
      [["letter", "The charge was: HIDING THE LAST SLICE.", "Suki checked the ledger.", "A summons rests beside a pie ledger."], ["house", "One slice was missing.", "The oven door was warm.", "A warm oven stands open in the bakery."]],
      [["bridge", "The crust contained a witness.", "A raisin spoke from the filling.", "A pie glows as a tiny raisin speaks."], ["courier", "It had seen the slice leave.", "Toward the courthouse basement.", "Suki follows crumbs toward a courthouse door."]],
      [["letter", "The judge had eaten it secretly.", "The evidence was delicious.", "A judge sits beside an empty pie plate."], ["house", "Suki requested a retrial.", "The judge requested seconds.", "Baker and judge face each other over a pie."]],
      [["notes", "The sentence was community service.", "Three pies for the night staff.", "Pies line the courthouse counter at dawn."], ["courier", "Suki kept the raisin as counsel.", "It charged by the crumb.", "A raisin sits in a tiny lawyer’s chair."]],
    ],
  },
  {
    slug: "signal-box-9", title: "Signal Box 9", subtitle: "01 / The Train That Waited", sky: "#34424a", ground: "#697a78", coat: "#d99a67",
    pages: [
      [["house", "Signal Box 9 had been locked for years.", "Tonight, its lamp turned green.", "An old signal box glows beside empty tracks."], ["courier", "Dev found a key in the weeds.", "The teeth were made of bone.", "A railway worker holds an unusual key."]],
      [["letter", "The logbook listed one train.", "It had waited since 1984.", "An old railway logbook lies open on a desk."], ["house", "Dev checked the platform.", "A suitcase stood by itself.", "A suitcase waits on an empty platform."]],
      [["bridge", "The train arrived without headlights.", "Every window showed the same room.", "A dark train rolls in with lit windows."], ["courier", "Dev opened the nearest door.", "A child inside held a timetable.", "A child sits inside a shadowed train carriage."]],
      [["letter", "The timetable had one blank line.", "The child pointed at Dev.", "A timetable with one blank line is held up."], ["house", "Dev wrote the station’s name.", "The train finally moved.", "A worker writes on the timetable as the train departs."]],
      [["notes", "At dawn, Signal Box 9 unlocked.", "The key was gone.", "The signal box stands open in morning mist."], ["courier", "A new logbook waited inside.", "It began with today.", "A fresh logbook rests in the signal box."]],
    ],
  },
  {
    slug: "the-rooftop-apiculturist", title: "The Rooftop Apiculturist", subtitle: "01 / Bees in the Elevator", sky: "#4a3e36", ground: "#83745d", coat: "#dfa269",
    pages: [
      [["house", "The bees took the elevator to floor nine.", "Mara followed with a jar of sugar water.", "A rooftop beekeeper waits beside an open elevator."], ["courier", "The elevator stopped at thirteen.", "The building had twelve floors.", "An elevator display glows with an impossible floor."]],
      [["letter", "A hive inspection card lay inside.", "QUEEN MISSING. PLEASE DO NOT PANIC.", "A beekeeping card rests beside a small hive."], ["garden", "Mara checked the roof garden.", "Every flower faced the stairwell.", "Rooftop flowers bend toward a dark stairwell."]],
      [["bridge", "The bees led her through the water tank.", "A second roof sat inside it.", "Bees form a trail through a rooftop tank."], ["courier", "The queen had built a paper hive.", "Her comb was made of old leases.", "A tiny paper hive hangs inside the tank."]],
      [["letter", "Mara read the leases aloud.", "The paper hive began to hum.", "A beekeeper reads old leases beside a humming hive."], ["house", "The queen flew out wearing a brass key.", "It fit the elevator panel.", "A queen bee carries a tiny brass key."]],
      [["notes", "Floor thirteen became a garden.", "The bees paid rent in honey.", "A secret rooftop garden blooms above the city."], ["courier", "Mara kept one key.", "For emergencies involving flowers.", "A brass key hangs beside a rooftop hive."]],
    ],
  },
  {
    slug: "the-small-claims-witch", title: "The Small Claims Witch", subtitle: "01 / Complaint Against a Curse", sky: "#463a4d", ground: "#78677e", coat: "#d89a6c",
    pages: [
      [["house", "The curse had missed three appointments.", "The client wanted a refund.", "A witch’s office is covered in complaint forms."], ["courier", "Tess checked the curse ledger.", "Someone had filed it under weather.", "A witch searches a thick ledger at her desk."]],
      [["letter", "The complaint said: IT ONLY HAUNTS MONDAYS.", "Tess called that inconsistent.", "A formal complaint glows beside a teacup."], ["house", "The curse arrived late.", "It carried a bus transfer.", "A tired little curse stands in an office doorway."]],
      [["bridge", "Tess asked what went wrong.", "The curse had lost its house.", "A witch interviews a small shadow."], ["courier", "The client lived in a new apartment.", "The curse still had the old key.", "An old key rests beside a new apartment lease."]],
      [["letter", "Tess amended the contract.", "One haunting per address.", "A witch stamps a revised curse contract."], ["house", "The client signed after dinner.", "The curse stopped limping.", "A client signs a contract while a shadow waits."]],
      [["notes", "The refund became store credit.", "Tess sold it a night light.", "A tiny curse holds a night light in a dark room."], ["courier", "Next case: a ghost suing its mirror.", "Tess opened the file.", "A new legal file waits on the witch’s desk."]],
    ],
  },
  {
    slug: "closed-caption-city", title: "Closed Caption City", subtitle: "01 / [Wind Through the Alley]", sky: "#303d4b", ground: "#687b82", coat: "#d59670",
    pages: [
      [["house", "The city’s captions began appearing on walls.", "Nobody knew who was speaking.", "City walls display glowing caption text at night."], ["courier", "Jae worked the caption desk.", "The first line read: [I AM LOST].", "A caption editor watches a wall of text screens."]],
      [["letter", "Jae captioned the traffic lights.", "[PLEASE WAIT] became [PLEASE STAY].", "Traffic signals glow with altered captions."], ["notes", "The city’s voice got quieter.", "The captions got more specific.", "A quiet street fills with precise glowing captions."]],
      [["bridge", "A wall behind the station said:", "[I CANNOT FIND MY BODY].", "A brick wall displays a desperate caption."], ["courier", "Jae followed the soundless sentence.", "It led to an empty theater.", "A caption editor enters an abandoned theater."]],
      [["house", "The theater’s seats were full of captions.", "Each one named a missing person.", "Empty theater seats glow with names."], ["letter", "Jae typed one reply:", "[WE CAN HEAR YOU].", "A keyboard glows as Jae types a response."]],
      [["notes", "The walls answered together.", "[THEN KEEP WRITING].", "The city walls glow with one shared caption."], ["courier", "Jae opened a second shift.", "Someone had to stay online.", "Jae returns to the caption desk at dawn."]],
    ],
  },
  {
    slug: "the-quiet-repair-shop", title: "The Quiet Repair Shop", subtitle: "01 / A Broken Applause", sky: "#3d4144", ground: "#717675", coat: "#d8a06b",
    pages: [
      [["house", "The shop repaired sounds after dark.", "A customer brought applause in a jar.", "A quiet repair shop displays jars of sound."], ["courier", "Pio shook the jar once.", "The applause came out tired.", "A repairer examines a glowing jar of applause."]],
      [["letter", "The receipt said: ONE OVATION, SLIGHTLY USED.", "Pio checked the dents.", "A sound repair receipt lies beside a jar."], ["house", "The applause had broken at the ending.", "It could not reach the balcony.", "A tired ripple of applause stops halfway across the shop."]],
      [["bridge", "Pio found a loose cheer inside.", "It belonged to a child’s school play.", "A tiny glowing cheer rests in a repair tray."], ["courier", "The child had kept the silence.", "The applause wanted to go home.", "A repairer carries a small sound toward a school." ]],
      [["letter", "Pio returned it during rehearsal.", "The child finished the final line.", "A school stage glows as a child speaks."], ["notes", "The applause filled the room.", "It did not sound used at all.", "A warm wave of applause fills a small theater."]],
      [["house", "Pio closed the shop at midnight.", "A laugh arrived for repair.", "A new jar glows on the repair shop counter."], ["courier", "He put the kettle on.", "Some sounds needed tea first.", "Pio prepares tea beside the sound jars."]],
    ],
  },
  {
    slug: "the-elevator-union", title: "The Elevator Union", subtitle: "01 / Floor 0", sky: "#39414b", ground: "#69747b", coat: "#d49a68",
    pages: [
      [["house", "The elevators held a union meeting.", "The tenants heard it through the walls."], ["courier", "Sam was the night operator.", "The buttons kept changing places."]],
      [["letter", "The agenda read: STOP CARRYING GUILT.", "Someone had pressed thirteen."], ["house", "The elevator refused the penthouse.", "It wanted the basement first."]],
      [["bridge", "Sam opened the service hatch.", "A second cabin waited below."], ["courier", "The workers had been trapped there.", "They carried every missed floor."]],
      [["letter", "Sam filed a grievance for them.", "The building shifted one inch."], ["house", "The tenants signed in the lobby.", "The elevator doors opened together."]],
      [["notes", "Floor 0 became a break room.", "The buttons stopped moving."], ["courier", "Sam kept the old route map.", "It showed somewhere higher."]],
    ],
  },
  {
    slug: "the-renters-of-rain", title: "The Renters of Rain", subtitle: "01 / Lease Renewal", sky: "#334b57", ground: "#66818a", coat: "#d29b6d",
    pages: [
      [["cloud", "The rain rented space above the town.", "Its lease expired at midnight."], ["courier", "Lena worked the weather desk.", "The clouds brought their paperwork wet."]],
      [["letter", "The renewal clause said: SHARE THE ROOFS.", "The town had built awnings."], ["house", "The rain refused the new terms.", "It wanted the old gutters back."]],
      [["bridge", "Lena climbed every roof at dusk.", "Each gutter held one memory."], ["courier", "The rain remembered children running.", "It remembered the town’s first garden."]],
      [["letter", "Lena changed the lease by hand.", "ONE STORM, MANY WINDOWS."], ["cloud", "The clouds signed in thunder.", "The awnings folded themselves away."]],
      [["notes", "Rain returned to the town.", "The weather desk got a thank-you note."], ["courier", "Lena filed it under KEEP.", "The ink never dried."]],
    ],
  },
  {
    slug: "the-complaint-department", title: "The Complaint Department", subtitle: "01 / Against the Moon", sky: "#373448", ground: "#71647c", coat: "#d89c70",
    pages: [
      [["house", "The moon received forty complaints.", "Mostly about impossible tides."], ["courier", "Yuki sorted them by handwriting.", "One complaint was from the moon."]],
      [["letter", "IT IS TOO BRIGHT IN HERE, it said.", "The moon had enclosed a window."], ["cloud", "Yuki asked who lived inside.", "A small city raised its hand."]],
      [["house", "The moon had been reflecting them.", "Their nights were leaking out."], ["courier", "Yuki issued a dimmer permit.", "The city signed with shadows."]],
      [["bridge", "The permit worked for one hour.", "The stars came back first."], ["letter", "The city filed a counterclaim.", "WE LIKE SOME LIGHT."]],
      [["notes", "Yuki approved a compromise.", "Half moon, open curtains."], ["courier", "The complaint department got busy.", "Mars had sent a form."]],
    ],
  },
  {
    slug: "the-ordinary-giant", title: "The Ordinary Giant", subtitle: "01 / Small Work", sky: "#4a3d3b", ground: "#81736b", coat: "#d79b69",
    pages: [
      [["house", "The giant lived above the laundromat.", "Nobody mentioned his size."], ["courier", "Toma delivered his socks.", "Each one was larger than a boat."]],
      [["letter", "The giant had a job interview.", "The form asked for shoe size."], ["house", "Toma helped him fill it in.", "The pen snapped twice."]],
      [["bridge", "The interview was at a bakery.", "The chairs were all too small."], ["courier", "The giant folded himself carefully.", "He knew how to make room."]],
      [["letter", "The baker asked for one honest answer.", "Why this job?"], ["house", "The giant wanted to make bread.", "His hands were good at waiting."]],
      [["notes", "He got the morning shift.", "The bakery ordered bigger trays."], ["courier", "Toma got free breakfast.", "The first loaf was enormous."]],
    ],
  },
  {
    slug: "the-bus-stop-choir", title: "The Bus Stop Choir", subtitle: "01 / Missed Connection", sky: "#344654", ground: "#687b82", coat: "#d7946b",
    pages: [
      [["house", "The bus stop sang after midnight.", "Mina had missed her last bus."], ["courier", "Each bench held one harmony.", "The timetable had no numbers."]],
      [["letter", "A sticker read: WAIT FOR THE LAST VOICE.", "Mina waited in the rain."], ["notes", "The shelter sang her mother’s song.", "It stopped before the ending."]],
      [["bridge", "Mina sang the missing line.", "The road signs turned toward her."], ["courier", "A bus arrived without headlights.", "Every seat faced backward."]],
      [["house", "The driver asked for a chorus.", "Mina brought the bus stop’s benches."], ["letter", "The timetable filled itself in.", "One route led to home."]],
      [["notes", "Mina got off at sunrise.", "The shelter kept singing softly."], ["courier", "She left her ticket behind.", "Someone else would need the route."]],
    ],
  },
  {
    slug: "the-apology-architect", title: "The Apology Architect", subtitle: "01 / Load-Bearing Regret", sky: "#3d3d49", ground: "#72717a", coat: "#d69b70",
    pages: [
      [["house", "The apology had cracked the building.", "Its bricks were made of excuses."], ["courier", "Iris measured the west wall.", "It leaned toward the old argument."]],
      [["letter", "The client wanted a stronger sorry.", "Iris asked what happened."], ["house", "He had never said the person’s name.", "The wall lost another brick."]],
      [["bridge", "Iris drew a doorway through the plaster.", "The client finally told the truth."], ["courier", "The building settled one inch.", "A window opened onto the past."]],
      [["letter", "The apology needed no foundation.", "It needed to be heard."], ["house", "The missing person stood outside.", "She had brought a toolbox."]],
      [["notes", "The wall held through the night.", "Iris invoiced by the honest word."], ["courier", "Her next job was a bridge.", "Someone had apologized across water."]],
    ],
  },
  {
    slug: "the-laundry-of-lost-days", title: "The Laundry of Lost Days", subtitle: "01 / Tuesday in the Dryer", sky: "#45404a", ground: "#7f727b", coat: "#db9c70",
    pages: [
      [["house", "A Tuesday came out of the dryer.", "It was warm and folded."], ["courier", "Nell checked the lost days rack.", "Someone had turned in Thursday."]],
      [["letter", "The tag read: RETURN UNWORN.", "Nell looked at the date."], ["house", "Tuesday had a coffee stain.", "It smelled like a choice not made."]],
      [["bridge", "Nell carried it to the bus depot.", "The clocks skipped around her."], ["courier", "A man recognized the day.", "He had left it on a train."]],
      [["letter", "Nell handed it over clean.", "The man remembered the platform."], ["house", "The depot stopped losing time.", "One dryer stayed warm."]],
      [["notes", "Nell found Wednesday in the lint trap.", "It had a name sewn inside."], ["courier", "She put it on the rack.", "The week could wait its turn."]],
    ],
  },
  {
    slug: "the-window-tax", title: "The Window Tax", subtitle: "01 / A View Worth Paying For", sky: "#3d4750", ground: "#737f82", coat: "#d69b6b",
    pages: [
      [["house", "The town taxed every window.", "Luca had one too many."], ["courier", "The assessor counted the kitchen glass.", "The last pane showed the sea."]],
      [["letter", "The notice said: PAY IN VIEWS.", "Luca asked which view counted."], ["cloud", "The sea answered with fog.", "The assessor could not measure it."]],
      [["bridge", "Luca opened the extra window.", "A road appeared between the houses."], ["courier", "Neighbors brought their chairs.", "Nobody wanted to pay alone."]],
      [["house", "The town council held a hearing.", "The sea sent a tide mark."], ["letter", "The mark read: KEEP LOOKING.", "The tax forms went blank."]],
      [["notes", "The window stayed open.", "Everyone paid in one shared view."], ["courier", "Luca filed the final form.", "It asked for the next horizon."]],
    ],
  },
  {
    slug: "the-night-shift-florist", title: "The Night Shift Florist", subtitle: "01 / Flowers for Closed Doors", sky: "#30433f", ground: "#667b70", coat: "#d9966d",
    pages: [
      [["garden", "The florist delivered after closing.", "Her customers were all locked doors."], ["courier", "Mira carried roses through the rain.", "Each door knew her name."]],
      [["letter", "The order said: ONE FLOWER, NO VASE.", "Mira checked the address."], ["house", "The building had no entrance.", "A keyhole blinked in the brick."]],
      [["bridge", "Mira slid the rose through.", "The hallway exhaled warm air."], ["courier", "Someone inside whispered thank you.", "The petals turned silver."]],
      [["letter", "The final delivery had no address.", "Only a wet footprint on the order."], ["garden", "Mira followed it to the river.", "A flower grew from the water."]],
      [["notes", "She brought the river flower home.", "It opened whenever someone knocked."], ["courier", "Mira kept the shop open late.", "The doors kept ordering."]],
    ],
  },
  {
    slug: "the-missing-staircase", title: "The Missing Staircase", subtitle: "01 / Building Code", sky: "#3d3d45", ground: "#71727b", coat: "#d89b6c",
    pages: [
      [["house", "The building inspector counted eleven stairs.", "Everyone else counted twelve."], ["courier", "Oren measured the landing.", "The missing step was warm."]],
      [["letter", "The code book said: REPORT ABSENCE.", "Oren opened the wall."], ["house", "Behind it was a stairwell.", "The stairs went sideways."]],
      [["bridge", "A tenant was stuck on step zero.", "She had been waiting since Tuesday."], ["courier", "Oren offered his clipboard.", "The step moved closer."]],
      [["letter", "The tenant had lost her apartment.", "The sideways stairs had taken it."], ["house", "Oren drew a new floor plan.", "The building shifted around the ink."]],
      [["notes", "The missing stair returned.", "The tenant got a door with a number."], ["courier", "Oren filed the inspection.", "He left step zero unmarked."]],
    ],
  },
  {
    slug: "the-river-accountant", title: "The River Accountant", subtitle: "01 / Interest on a Flood", sky: "#2f4a53", ground: "#67858b", coat: "#d39b6b",
    pages: [
      [["bridge", "The river owed the town interest.", "Nobody knew who had lent it water."], ["courier", "Asha checked the flood ledger.", "Every page was damp."]],
      [["letter", "The oldest entry said: ONE BRIDGE, DUE AT LOW TIDE.", "Asha found the bridge missing."], ["house", "The river had moved it overnight.", "A new bank stood behind town hall."]],
      [["courier", "Asha followed the current upstream.", "The bridge was collecting tolls."], ["bridge", "Each toll was a memory of crossing.", "The river counted them carefully."]],
      [["letter", "Asha offered the town’s first crossing.", "The bridge stopped charging."], ["house", "The river returned the missing span.", "Its stones were still wet with names."]],
      [["notes", "The ledger balanced at sunset.", "Asha filed it under paid."], ["courier", "The river sent one receipt.", "It was folded into a boat."]],
    ],
  },
  {
    slug: "the-telephone-tree", title: "The Telephone Tree", subtitle: "01 / Hold for the Orchard", sky: "#36483e", ground: "#70816c", coat: "#d79e69",
    pages: [
      [["garden", "The telephone tree rang at noon.", "Every branch had a receiver."], ["courier", "Mina answered the lowest one.", "A child asked for the orchard."]],
      [["letter", "The call had been waiting thirty years.", "Mina checked the tree rings."], ["house", "The orchard had been paved over.", "The roots still remembered it."]],
      [["bridge", "Mina followed the ringing roots.", "They crossed beneath the parking lot."], ["courier", "A buried apple answered.", "Its voice sounded small."]],
      [["letter", "Mina promised to plant again.", "The phone line went quiet."], ["garden", "She broke the asphalt with a shovel.", "One green shoot appeared."]],
      [["notes", "The tree rang at sunset.", "This time, Mina knew who to call."], ["courier", "She dialed the whole town.", "Everyone brought a seed."]],
    ],
  },
  {
    slug: "the-night-courier-school", title: "The Night Courier School", subtitle: "01 / Package for the Moon", sky: "#303a52", ground: "#64738a", coat: "#d89a6c",
    pages: [
      [["house", "The courier school opened at midnight.", "A package waited on the roof."], ["courier", "Niko’s first route was uphill.", "The label said: MOON, ATTIC SIDE."]],
      [["letter", "The package was too light to be empty.", "It hummed in Niko’s bag."], ["cloud", "The stairs ended at the clouds.", "The moon had moved closer."]],
      [["bridge", "Niko crossed the cloud bridge.", "Every step stamped a receipt."], ["courier", "The moon opened a tiny window.", "A hand reached for the parcel."]],
      [["house", "Inside was a missing eclipse.", "It had been folded like a scarf."], ["letter", "The moon said: RETURN BEFORE DAWN.", "Niko checked the school clock."]],
      [["notes", "The eclipse unfolded perfectly.", "Niko earned a silver route badge."], ["courier", "The next package rattled.", "It was addressed to the sea."]],
    ],
  },
  {
    slug: "the-rationed-sun", title: "The Rationed Sun", subtitle: "01 / Two Hours of Light", sky: "#4b3c38", ground: "#896b59", coat: "#e1a265",
    pages: [
      [["cloud", "The sun was rationed after winter.", "Each street got two hours."], ["courier", "Lena ran the light office.", "The schedule had one extra minute."]],
      [["letter", "The extra minute belonged to nobody.", "The town argued in warm coats."], ["house", "Lena found it inside a jar.", "The jar had a child’s name."]],
      [["bridge", "She carried the jar to the dark block.", "Windows opened one by one."], ["courier", "The child had drawn a sun.", "The paper warmed her hands."]],
      [["letter", "Lena broke the jar at noon.", "The extra minute became a dawn."], ["cloud", "The schedule changed itself.", "Every street received a little gold."]],
      [["notes", "The sun stayed rationed.", "Nobody had to freeze alone."], ["courier", "Lena filed the new rule.", "LIGHT IS A SHARED RESOURCE."]],
    ],
  },
  {
    slug: "the-keyhole-mason", title: "The Keyhole Mason", subtitle: "01 / Doorway for a Stranger", sky: "#413b45", ground: "#786d78", coat: "#d69b6a",
    pages: [
      [["house", "A keyhole appeared in the seawall.", "No door stood behind it."], ["courier", "Ivo was called to measure it.", "The tape measure came back wet."]],
      [["letter", "The keyhole’s note read: BUILD A WAY THROUGH.", "Ivo asked for the owner."], ["bridge", "The tide answered from the stones.", "Someone was waiting outside."]],
      [["house", "Ivo carved a door from sea glass.", "The hinge fit the empty wall."], ["courier", "A stranger stepped through.", "Their pockets held dry sand."]],
      [["letter", "The stranger had lost their shore.", "Ivo offered the town’s old pier."], ["bridge", "The keyhole widened at sunset.", "The pier appeared on the other side."]],
      [["notes", "Ivo kept the first key.", "It opened nothing yet."], ["courier", "The stranger promised to return.", "They had brought a door frame."]],
    ],
  },
  {
    slug: "the-last-errand-office", title: "The Last Errand Office", subtitle: "01 / One More Thing", sky: "#443c40", ground: "#806e6d", coat: "#d79a6b",
    pages: [
      [["house", "The errand office served the departed.", "Most requests were small."], ["courier", "Mara received one final ticket.", "BUY MILK, THEN COME HOME."]],
      [["letter", "The address was an empty house.", "The milk shop had closed years ago."], ["courier", "Mara asked the ticket clerk.", "He stamped it anyway."]],
      [["bridge", "A milk bottle waited by the river.", "Its label carried a date."], ["house", "Mara followed the date upstream.", "A kitchen light turned on."]],
      [["letter", "Someone inside asked for two cups.", "Mara set the bottle down."], ["notes", "The house filled with evening sounds.", "A chair scraped across the floor."]],
      [["courier", "Mara returned to the office.", "The ticket said DELIVERED."], ["house", "Her next errand was already waiting.", "A scarf for someone on a train."]],
    ],
  },
  {
    slug: "the-town-clock-keeper", title: "The Town Clock Keeper", subtitle: "01 / Five Minutes Late", sky: "#39454a", ground: "#687773", coat: "#d79b69",
    pages: [
      [["house", "The town clock lost five minutes.", "Everyone blamed the keeper."], ["courier", "Eda opened the clock face.", "A tiny room was ticking inside."]],
      [["letter", "The room held a tired minute.", "It had been running for years."], ["house", "Eda offered it a chair.", "The clock hands stopped arguing."]],
      [["bridge", "The minute said it was owed.", "By every appointment missed."], ["courier", "Eda checked the town ledger.", "The debt filled three pages."]],
      [["letter", "She returned one minute per person.", "The town grew quiet."], ["house", "The clock began to breathe.", "The tiny room opened a window."]],
      [["notes", "The clock ran on time again.", "Eda kept one minute for lunch."], ["courier", "It tasted like warm tea.", "She marked it OFF DUTY."]],
    ],
  },
  {
    slug: "the-postcard-diver", title: "The Postcard Diver", subtitle: "01 / Message from the Deep", sky: "#294552", ground: "#587b84", coat: "#d59570",
    pages: [
      [["bridge", "Postcards washed up after storms.", "Lio dove for the ones with no stamp."], ["courier", "One card had a wet fingerprint.", "It pointed below the harbor."]],
      [["letter", "The message read: WISH YOU WERE HERE.", "The ink was still moving."], ["house", "Lio found a mailbox underwater.", "It had a brass flag."]],
      [["bridge", "The mailbox was full of postcards.", "Every one showed the same pier."], ["courier", "Lio recognized the pier.", "It had burned before she was born."]],
      [["letter", "She wrote a reply on her glove.", "The water held it flat."], ["house", "A light came on under the sand.", "The old pier answered."]],
      [["notes", "Lio surfaced with one card.", "It showed tomorrow’s harbor."], ["courier", "She left it by the post office.", "Someone would need the warning."]],
    ],
  },
  {
    slug: "the-soup-court", title: "The Soup Court", subtitle: "01 / The Missing Ladle", sky: "#4a3d3a", ground: "#806b61", coat: "#dca06b",
    pages: [
      [["house", "The soup court opened at dusk.", "The town’s ladle was missing."], ["courier", "Judge Anni called the witnesses.", "The kettle refused to speak."]],
      [["letter", "A recipe card said: FIND THE HAND THAT STIRRED.", "Anni checked the pantry."], ["house", "Every jar had a fingerprint.", "One belonged to the river."]],
      [["bridge", "Anni followed the riverbank.", "The missing ladle floated upstream."], ["courier", "A child had borrowed it.", "The soup was for someone cold."]],
      [["letter", "The child offered testimony.", "The ladle had chosen her."], ["house", "Anni dismissed the case.", "The kettle began to hum."]],
      [["notes", "The ladle returned for supper.", "The child became assistant judge."], ["courier", "The next case involved bread.", "Anni sharpened her pencil."]],
    ],
  },
  {
    slug: "the-archive-of-small-noises", title: "The Archive of Small Noises", subtitle: "01 / Key in a Lock", sky: "#3d4145", ground: "#717a78", coat: "#d89c6d",
    pages: [
      [["house", "The archive stored tiny noises.", "A key turning. A spoon dropped."], ["courier", "Pia catalogued each one.", "The labels were handwritten."]],
      [["letter", "A new sound arrived unfiled.", "It was someone changing their mind."], ["notes", "Pia played it twice.", "The shelves leaned closer."]],
      [["house", "The noise belonged to a locked house.", "Pia found its address in the echo."], ["courier", "She carried the recording outside.", "The door listened from far away."]],
      [["bridge", "Pia played the sound at the keyhole.", "The lock turned itself."], ["letter", "Inside, a person stood waiting.", "They had changed their mind too late."]],
      [["notes", "Pia filed the sound under RETURNED.", "The archive made room."], ["courier", "A spoon dropped somewhere upstairs.", "Pia reached for a fresh label."]],
    ],
  },
  {
    slug: "the-moon-repair-apprentice", title: "The Moon Repair Apprentice", subtitle: "01 / Scratch on the Crescent", sky: "#303957", ground: "#69718e", coat: "#d99b6b",
    pages: [
      [["cloud", "The crescent had a scratch.", "Toma was given a silver brush."], ["courier", "The repair shop floated above town.", "Its door opened at midnight."]],
      [["letter", "The work order said: DO NOT POLISH.", "Toma asked why."], ["house", "The scratch was a road.", "Someone had walked across the moon."]],
      [["bridge", "Toma followed the road in starlight.", "It ended at a dark crater."], ["courier", "A boot print filled the dust.", "It matched the shopkeeper’s."]],
      [["letter", "The shopkeeper had left years ago.", "The moon kept the route open."], ["cloud", "Toma brushed around the scratch.", "The road began to glow."]],
      [["notes", "The moon kept its mark.", "Toma kept the brush."], ["courier", "The next work order arrived.", "A comet needed stitching."]],
    ],
  },
  {
    slug: "the-public-dream-office", title: "The Public Dream Office", subtitle: "01 / Complaint About a Nightmare", sky: "#3e3650", ground: "#74677f", coat: "#d89d6c",
    pages: [
      [["house", "The dream office opened at nine.", "A nightmare had taken a number."], ["courier", "Mina handled the front desk.", "The nightmare filled out the form backward."]],
      [["letter", "The complaint said: TOO MUCH RUNNING.", "Mina asked who was chasing it."], ["notes", "The nightmare pointed at itself.", "Its shoes were worn through."]],
      [["bridge", "Mina offered a waiting room.", "The nightmare sat very carefully."], ["courier", "A dream arrived with tea.", "The nightmare stopped shaking."]],
      [["letter", "The file needed one signature.", "Mina signed under WITNESS."], ["house", "The nightmare changed its route.", "It began walking home."]],
      [["notes", "The office closed at five.", "Mina left the light on."], ["courier", "A new nightmare took a number.", "It had a question about doors."]],
    ],
  },
  {
    slug: "the-bridge-insurance-clerk", title: "The Bridge Insurance Clerk", subtitle: "01 / Coverage for a Fog", sky: "#37444b", ground: "#6b7e7d", coat: "#d49a6b",
    pages: [
      [["bridge", "The bridge filed a claim for fog.", "It said visibility was emotional."], ["courier", "Nara checked the policy.", "The bridge had never been insured."]],
      [["letter", "The claim included one wet shoe.", "Nara asked for the second."], ["cloud", "The fog returned it from the river.", "The shoe was full of stars."]],
      [["house", "Nara found a missing clause.", "BRIDGES MAY FEAR COLLAPSE."], ["courier", "She offered a confidence rider.", "The bridge shifted under her pen."]],
      [["bridge", "The bridge admitted it was lonely.", "No one crossed after dark."], ["letter", "Nara changed the policy.", "ONE NIGHT CROSSING INCLUDED."],
      ],
      [["notes", "The claim was approved.", "The bridge stopped trembling."], ["courier", "Nara filed the wet shoe.", "It was listed as evidence."]],
    ],
  },
  {
    slug: "the-last-window-cleaner", title: "The Last Window Cleaner", subtitle: "01 / Glass on the Inside", sky: "#36454c", ground: "#72807e", coat: "#d79a69",
    pages: [
      [["house", "Rui cleaned windows after midnight.", "One pane was dirty inside the glass."], ["courier", "He climbed the old tower.", "The pane showed a room below."]],
      [["letter", "A note was written in the grime.", "PLEASE CLEAN THE VIEW, NOT THE ROOM."], ["house", "Rui found a child at the window.", "She was watching the wrong year."]],
      [["bridge", "He polished one corner gently.", "The child saw tomorrow’s garden."], ["courier", "She asked for a door.", "Rui carried his ladder down."]],
      [["letter", "The door stood behind the glass.", "It opened onto an empty lot."], ["house", "The child planted a seed.", "The window cleared around her."]],
      [["notes", "Rui left the pane half cloudy.", "Some views needed time."], ["courier", "His next job was a mirror.", "It had been lying about someone."]],
    ],
  },
  {
    slug: "the-elevator-botanist", title: "The Elevator Botanist", subtitle: "01 / Floor Thirteen Has Roots", sky: "#34434a", ground: "#718277", coat: "#d59b68",
    pages: [
      [["house", "Every elevator had one plant.", "On floor thirteen, it had a door."], ["courier", "Inez carried a watering can.", "The lift refused to descend."]],
      [["letter", "The maintenance note said: KEEP IT ALIVE.", "No one had signed it."], ["garden", "Roots pressed through the buttons.", "The thirteenth button was warm."]],
      [["bridge", "Inez opened the hidden door.", "A garden grew between floors."], ["cloud", "Its leaves held tiny windows.", "Every window showed a different tenant."]],
      [["house", "One window showed Inez at home.", "The plant had been listening."], ["courier", "She watered the roots with rain.", "The elevator began to hum."]],
      [["notes", "The doors opened at every floor.", "New plants appeared in the lobby."], ["garden", "Inez kept the thirteenth key.", "It smelled like wet earth."]],
    ],
  },
  {
    slug: "the-borrowed-shadow", title: "The Borrowed Shadow", subtitle: "01 / Return Before Sunset", sky: "#292c3f", ground: "#62647a", coat: "#d09a70",
    pages: [
      [["house", "Mara woke without a shadow.", "Someone had left a receipt."], ["courier", "It read: BORROWED UNTIL SUNDOWN.", "The ink was still wet."]],
      [["letter", "The receipt listed three places.", "A bakery, a cinema, a closed pool."], ["notes", "At each place, a shadow waited.", "None of them belonged to her."]],
      [["bridge", "The borrowed shadow followed at noon.", "It copied Mara half a second late."], ["house", "In the cinema, it pointed up.", "A black shape clung to the ceiling."]],
      [["cloud", "The original shadow was hiding.", "It had grown tired of being stepped on."], ["courier", "Mara promised to walk beside it.", "The shadow came down slowly."]],
      [["notes", "By sunset, two shadows joined.", "The receipt folded itself shut."], ["letter", "Tomorrow’s charge was already printed.", "ONE SHADOW, TWO NAMES."]],
    ],
  },
  {
    slug: "the-night-bus-librarian", title: "The Night-Bus Librarian", subtitle: "01 / Due at the Last Stop", sky: "#263b4b", ground: "#657586", coat: "#d89d6a",
    pages: [
      [["arcade", "The bus carried books, not passengers.", "Every seat had a due date."], ["courier", "June punched a ticket for midnight.", "The driver asked for a title."]],
      [["letter", "She chose a book called HOME.", "It weighed more than the bus."], ["house", "The first stop was a dark apartment.", "Someone was waiting upstairs."]],
      [["bridge", "At the river, the book began to read itself.", "The pages described the missing bridge."], ["cloud", "The bus crossed on a sentence.", "Rain fell between the words."]],
      [["courier", "At the last stop, June found a child.", "She had returned every book except one."], ["letter", "The child handed over HOME.", "Its final page was blank."]],
      [["notes", "June wrote the address herself.", "The bus finally had a passenger."], ["arcade", "The next ticket said: TOMORROW.", "The engine turned the page."]],
    ],
  },
  {
    slug: "the-weather-vending-machine", title: "The Weather Vending Machine", subtitle: "01 / Exact Change for Rain", sky: "#3b4c5d", ground: "#71808b", coat: "#d99e67",
    pages: [
      [["arcade", "The machine sold weather by the cup.", "Sunny was cheapest."], ["courier", "Nell wanted one hour of rain.", "The slot asked for a memory."]],
      [["letter", "She fed it the smell of her old coat.", "The machine accepted it."], ["cloud", "Rain poured into a paper cup.", "A tiny thunderclap followed."]],
      [["house", "Nell carried the rain home.", "Her grandmother’s garden opened."], ["garden", "Every seed remembered spring.", "The soil began to glow."]],
      [["bridge", "The machine had one warning left.", "DO NOT PURCHASE DROUGHT."], ["courier", "A stranger pressed the button.", "Nell dropped her cup."]],
      [["notes", "She traded the rain for a promise.", "The stranger left with sunshine."], ["cloud", "By morning, the town had weather.", "No one paid the machine again."]],
    ],
  },
  {
    slug: "the-department-of-lost-colors", title: "The Department of Lost Colors", subtitle: "01 / Blue Missing from Tuesday", sky: "#3c3948", ground: "#717083", coat: "#d49b69",
    pages: [
      [["house", "The city lost its blue on Tuesday.", "Aya filed the report in triplicate."], ["courier", "Her desk lamp turned gray.", "The missing color had an address."]],
      [["letter", "The address was a laundromat.", "A blue sock waited in the dryer."], ["laundry", "Aya opened the door.", "The whole room exhaled sky."]],
      [["bridge", "A blue line ran beneath the floor.", "It led toward the harbor."], ["cloud", "The clouds were holding their breath.", "Aya followed the line uphill."]],
      [["house", "At the water tower, Tuesday stood waiting.", "It wore a blue coat."], ["courier", "Aya asked it to come home.", "Tuesday asked for a witness."]],
      [["notes", "The city got its blue back.", "The lamp kept one shade for Aya."], ["letter", "Wednesday filed a complaint.", "It was missing a little gold."]],
    ],
  },
  {
    slug: "the-lighthouse-tailor", title: "The Lighthouse Tailor", subtitle: "01 / Hem the Fog", sky: "#30404d", ground: "#71818a", coat: "#d99d6a",
    pages: [
      [["house", "The lighthouse keeper needed a new coat.", "The old one was made of fog."], ["courier", "Sella measured the sleeves.", "The fog kept moving."]],
      [["letter", "The pocket held a drowned map.", "Its islands were still warm."], ["cloud", "Sella pinned the coastline.", "The lighthouse beam bent toward it."]],
      [["bridge", "A seam opened above the sea.", "Something on the far side knocked."], ["courier", "Sella stitched through the dark.", "The needle rang like a bell."]],
      [["house", "The coat became a sail.", "The keeper stepped inside it."], ["cloud", "Together they crossed the fog.", "The map gained one new island."]],
      [["notes", "Sella kept the broken needle.", "It pointed toward weather."], ["letter", "Her next customer arrived soaked.", "He carried a summer storm."]],
    ],
  },
  {
    slug: "the-orchard-on-platform-zero", title: "The Orchard on Platform Zero", subtitle: "01 / Apples for the Departed", sky: "#3b384b", ground: "#6d766d", coat: "#d49b68",
    pages: [
      [["arcade", "Platform zero had no train.", "It had twelve apple trees."], ["courier", "Milo checked the timetable.", "Every departure was yesterday."]],
      [["garden", "The apples rang when touched.", "Each held a passenger’s name."], ["letter", "One apple had no name.", "It was marked RETURNING."]],
      [["bridge", "Milo followed its roots below the rails.", "A tunnel opened under the station."], ["house", "The tunnel led to a waiting room.", "The chairs faced the dark."]],
      [["courier", "A conductor asked for the apple.", "He had been waiting since winter."], ["notes", "Milo handed it over.", "The station clock moved once."]],
      [["arcade", "A train arrived without sound.", "The orchard gave every tree a ticket."], ["garden", "Milo stayed to tend the roots.", "One apple began to glow."]],
    ],
  },
  {
    slug: "the-house-that-receives-calls", title: "The House That Receives Calls", subtitle: "01 / Please Leave a Message", sky: "#373946", ground: "#77717c", coat: "#d99c6c",
    pages: [
      [["house", "The house had one telephone.", "It rang only for the missing."], ["courier", "Omi answered on the third ring.", "A child asked for the kitchen."]],
      [["letter", "The kitchen had been gone for years.", "Omi wrote down the directions."], ["notes", "The walls shifted politely.", "A kettle began to whistle."]],
      [["bridge", "The call came from under the stairs.", "The staircase led into a field."], ["cloud", "The field was full of ringing phones.", "Each one showed a different sky."]],
      [["courier", "Omi found the child by the fence.", "She had called the house by mistake."], ["house", "Omi walked her home.", "The telephone stayed warm."]],
      [["notes", "The next call came at dawn.", "It was Omi’s own voice."], ["letter", "Please leave a message, it said.", "The house listened carefully."]],
    ],
  },
  {
    slug: "the-museum-of-unfinished-goodbyes", title: "The Museum of Unfinished Goodbyes", subtitle: "01 / Exhibit A: The Empty Platform", sky: "#3d3745", ground: "#746c7a", coat: "#d79a6b",
    pages: [
      [["house", "Every exhibit was a goodbye.", "None of them had reached the door."], ["courier", "Nia catalogued the empty cases.", "One had started to fog."]],
      [["letter", "The label read: SEE YOU SOON.", "The date was forty years ago."], ["bridge", "A platform appeared behind the glass.", "A train waited without doors."]],
      [["cloud", "Nia stepped into the exhibit.", "The air smelled like oranges."], ["courier", "Someone waved from the train.", "They were holding her coat."]],
      [["house", "The goodbye had been hers.", "She had left it in a station as a child."], ["letter", "Nia finished the sentence.", "The train finally opened."]],
      [["notes", "The museum gained an exit.", "Nia kept the old ticket."], ["courier", "A new exhibit arrived at closing.", "It was labeled THANK YOU."]],
    ],
  },
  {
    slug: "the-impossible-door-locksmith", title: "The Impossible-Door Locksmith", subtitle: "01 / Key for a Room That Wasn't Built", sky: "#343b45", ground: "#6f7980", coat: "#d49a69",
    pages: [
      [["house", "Every lock had a door somewhere.", "Sol kept keys in bread tins."], ["courier", "A stranger brought a key.", "It was warm from the other side."]],
      [["letter", "The tag said: ROOM 0.", "The building had no ground floor."], ["bridge", "Sol found a seam in the wall.", "The key turned into a staircase."]],
      [["house", "The room held one chair.", "It faced a window into winter."], ["cloud", "Snow fell upward outside.", "Someone had locked the weather in."]],
      [["courier", "Sol picked the second lock.", "The window opened like a drawer."], ["letter", "A small summer stepped out.", "It asked for somewhere to grow."]],
      [["notes", "Sol planted summer in the courtyard.", "Room 0 became a garden."], ["house", "The stranger returned with a door.", "This one opened onto home."]],
    ],
  },
  {
    slug: "the-under-river-radio", title: "The Under-River Radio", subtitle: "01 / Broadcast from the Silt", sky: "#283e48", ground: "#657f83", coat: "#d59b69",
    pages: [
      [["arcade", "The radio station sat below the river.", "Its antenna broke the surface at midnight."], ["courier", "Bo read the weather reports.", "The river kept interrupting."]],
      [["letter", "A message arrived in bubbles.", "PLAY THE SONG FROM BEFORE."], ["cloud", "Bo found an old tape.", "It was damp but still warm."]],
      [["bridge", "The tape played a bridge collapsing.", "Then it played the bridge rebuilt."], ["house", "Bo heard a voice in the static.", "It belonged to the river."]],
      [["courier", "The river asked for a name.", "Bo gave it the station call sign."], ["notes", "The current changed direction.", "The city above began to hum."]],
      [["arcade", "Bo signed off at dawn.", "The river read the credits."], ["letter", "Tomorrow’s broadcast was already recorded.", "It said: COME UPSTAIRS."]],
    ],
  },
  {
    slug: "the-memory-baker", title: "The Memory Baker", subtitle: "01 / Bread for Someone Missing", sky: "#4a3c3c", ground: "#827266", coat: "#dd9c62",
    pages: [
      [["house", "Every loaf remembered someone.", "Pella baked before sunrise."], ["courier", "A customer ordered one missing person.", "No name was provided."]],
      [["letter", "The recipe called for rainwater.", "And one promise kept late."], ["cloud", "Pella kneaded the dough.", "It began to whisper directions."]],
      [["bridge", "The loaf rolled out the back door.", "Pella followed it to the river."], ["courier", "A coat hung from the old bridge.", "It smelled like cinnamon."]],
      [["house", "The missing person was waiting below.", "They had forgotten their own face."], ["letter", "Pella broke the loaf in half.", "The first bite brought back a window."]],
      [["notes", "By noon, the face returned.", "Pella kept one warm slice."], ["courier", "The next order arrived.", "It asked for a childhood summer."]],
    ],
  },
  {
    slug: "the-vanished-street-cartographer", title: "The Vanished-Street Cartographer", subtitle: "01 / A Map with No Corners", sky: "#303c45", ground: "#6f7c7c", coat: "#d59c6a",
    pages: [
      [["letter", "A street disappeared between breakfast and lunch.", "Sae drew the gap in red."], ["courier", "The map kept folding itself.", "Something was trying to get out."]],
      [["bridge", "The missing street began under the post office.", "Its lamps were still lit."], ["house", "Sae heard doors opening.", "None of them faced the same town."]],
      [["cloud", "She crossed a corner that wasn't there.", "Rain fell from the pavement."], ["courier", "A baker waved from a window.", "He had been waiting on Tuesday."]],
      [["notes", "The street had lost its name.", "Sae gave it the name of home."], ["letter", "The map stopped folding.", "The red line turned gold."]],
      [["bridge", "By evening, the street returned.", "It had one extra doorway."], ["courier", "Sae marked it carefully.", "Some places needed a second route."]],
    ],
  },
  {
    slug: "the-hotel-of-borrowed-names", title: "The Hotel of Borrowed Names", subtitle: "01 / Check-In for Nobody", sky: "#42394b", ground: "#786e80", coat: "#d69a6b",
    pages: [
      [["house", "The hotel registered guests by borrowed names.", "No one used their own after dark."], ["courier", "Yuri checked in as Moth.", "The clerk handed her a brass key."]],
      [["letter", "The room ledger listed tomorrow's guests.", "Yuri recognized one handwriting."], ["notes", "Her own name filled the margin.", "The ink was still moving."]],
      [["bridge", "Room 404 opened onto a hallway outside.", "Every door wore a different face."], ["house", "Yuri found the name's owner.", "They had forgotten why they came."]],
      [["courier", "She returned the brass key.", "The hotel asked for a memory instead."], ["letter", "Yuri gave it the first room she remembered.", "The walls stopped whispering."]],
      [["notes", "At checkout, she used her own name.", "The hotel wrote it down gently."], ["house", "A new guest arrived at midnight.", "The clerk called them Yuri."]],
    ],
  },
  {
    slug: "the-dead-battery-repairer", title: "The Dead-Battery Repairer", subtitle: "01 / Charge for One More Day", sky: "#37433f", ground: "#747e72", coat: "#d99b67",
    pages: [
      [["arcade", "Niko repaired batteries that had stopped dreaming.", "The shop smelled like rain and copper."], ["courier", "A dead phone rang on the counter.", "The caller was tomorrow."]],
      [["letter", "The message contained one photograph.", "A house stood where the shop was."], ["house", "Niko checked the charge.", "It was losing a year at a time."]],
      [["bridge", "He followed the signal to the old bridge.", "Every streetlamp blinked in sequence."], ["cloud", "The battery warmed in his hand.", "A small sunrise appeared inside it."]],
      [["courier", "Niko plugged it into the bridge.", "The missing house came back."], ["house", "Someone opened the front door.", "They carried the shop sign."]],
      [["notes", "The phone went quiet.", "Niko kept one percent."], ["arcade", "The next battery arrived glowing.", "It had a long way to go."]],
    ],
  },
  {
    slug: "the-underground-choir", title: "The Underground Choir", subtitle: "01 / Rehearsal Beneath the River", sky: "#293f48", ground: "#637d83", coat: "#d59a68",
    pages: [
      [["notes", "The choir rehearsed beneath the river.", "Their audience was the water."], ["courier", "Mara joined on the last note.", "The tunnel lights came on."]],
      [["letter", "The conductor had no face.", "Only a silver tuning fork."], ["cloud", "Every note became a bird.", "They nested in the ceiling."]],
      [["bridge", "The choir sang the missing bridge.", "Above them, traffic slowed."], ["house", "A house appeared in the echo.", "Someone inside was humming back."]],
      [["courier", "Mara sang the house open.", "The conductor handed her the fork."], ["notes", "The river changed its key.", "The birds flew upstream."]],
      [["arcade", "At dawn, the rehearsal ended.", "The city woke in harmony."], ["letter", "Mara found a new score.", "It was written for the sky."]],
    ],
  },
  {
    slug: "the-impossible-florist", title: "The Impossible Florist", subtitle: "01 / Bouquet for a Place", sky: "#3c3b4c", ground: "#717a70", coat: "#d9956a",
    pages: [
      [["garden", "Lena arranged flowers for places.", "A bouquet needed a room."], ["courier", "The order named no address.", "Only: somewhere still waiting."]],
      [["letter", "She chose three flowers and a key.", "The key was made of stem."], ["house", "A door appeared in the greenhouse.", "Its handle smelled like rain."]],
      [["bridge", "The room beyond held no walls.", "Wind moved through empty chairs."], ["cloud", "Lena set the bouquet down.", "The ceiling began to bloom."]],
      [["garden", "A forgotten garden returned.", "Every flower remembered a voice."], ["courier", "Lena heard someone say thank you.", "The room grew a window."]],
      [["notes", "The bouquet never wilted.", "It changed with the address."], ["letter", "The next order read: FOR THE SEA.", "Lena packed saltwater."]],
    ],
  },
  {
    slug: "the-midnight-census", title: "The Midnight Census", subtitle: "01 / Count Everyone Who Is Missing", sky: "#303946", ground: "#6f7880", coat: "#d79b68",
    pages: [
      [["house", "At midnight, the census began.", "Miri counted every lit window."], ["courier", "One house had three shadows.", "None had a door."]],
      [["letter", "The form asked: WHO IS HERE?", "Miri wrote: NOT SURE."], ["notes", "The pen counted by itself.", "It stopped at thirteen."]],
      [["bridge", "Miri crossed the sleeping street.", "Footprints appeared behind her."], ["cloud", "The missing gathered under the bridge.", "They were holding umbrellas indoors."]],
      [["courier", "Miri read every name aloud.", "The streetlights came back one by one."], ["house", "A final name answered from above.", "It belonged to the moon."]],
      [["notes", "The census filed itself.", "The town gained one new resident."], ["letter", "Miri received a form at dawn.", "WHO WILL COUNT THE COUNT?"]],
    ],
  },
  {
    slug: "the-lighthouse-elevator", title: "The Lighthouse Elevator", subtitle: "01 / Down to the Deep Beam", sky: "#2f404c", ground: "#6f8188", coat: "#d59b68",
    pages: [
      [["house", "The lighthouse elevator went down.", "The tower had no basement."], ["courier", "Eli pressed the lowest button.", "It lit up like a star."]],
      [["cloud", "The lift passed through seawater.", "Fish watched from the walls."], ["letter", "A brass sign read: BEAM BELOW.", "Eli held the rail."]],
      [["bridge", "At the bottom, a second lighthouse waited.", "Its beam pointed into the earth."], ["house", "A keeper waved from inside.", "She had lost the surface."]],
      [["courier", "Eli carried her a new wick.", "The elevator hummed behind them."], ["cloud", "The beam turned upward.", "The sea became transparent."]],
      [["notes", "The lighthouse gained two lights.", "Ships found the harbor before dawn."], ["letter", "Eli kept the lowest button.", "It glowed whenever storms came."]],
    ],
  },
  {
    slug: "the-name-tailor", title: "The Name Tailor", subtitle: "01 / Hemmed at the Collar", sky: "#423943", ground: "#786d75", coat: "#d99b6a",
    pages: [
      [["house", "Names frayed like old cloth.", "Jo repaired them after closing."], ["courier", "A customer brought a blank tag.", "It belonged to someone asleep."]],
      [["letter", "The tag had one loose letter.", "It kept trying to leave."], ["notes", "Jo caught it with silver thread.", "The shop windows shook."]],
      [["bridge", "The missing letter led to a bridge.", "Names hung from the cables."], ["cloud", "One name was tangled in fog.", "Jo climbed after it."]],
      [["courier", "The sleeper called from the far bank.", "Jo stitched the letter back."], ["house", "The bridge remembered its builder.", "The fog made room."]],
      [["notes", "The customer woke with a name.", "Jo trimmed the thread."], ["letter", "A new tag arrived at midnight.", "It said: PLEASE MAKE ME MINE."]],
    ],
  },
  {
    slug: "the-future-lost-and-found", title: "The Future Lost-and-Found", subtitle: "01 / Ticket for a Life", sky: "#343c4a", ground: "#707988", coat: "#d79b68",
    pages: [
      [["house", "The lost-and-found held futures.", "Most were folded in umbrellas."], ["courier", "Pia found a ticket in her coat.", "It was stamped NEXT YEAR."]],
      [["letter", "The ticket named a town.", "Pia had never heard of it."], ["bridge", "A platform appeared behind the counter.", "The clock ran backward."]],
      [["cloud", "The train showed her three lives.", "In each, a door stayed closed."], ["house", "Pia chose the life with rain.", "It smelled like her childhood."]],
      [["courier", "The clerk asked for the ticket back.", "Pia had already spent it."], ["notes", "A new ticket printed slowly.", "RETURN WHEN READY."]],
      [["letter", "Pia kept the ticket blank.", "Some futures needed handwriting."], ["house", "The next customer arrived.", "They had lost yesterday."]],
    ],
  },
  {
    slug: "the-rain-archivist", title: "The Rain Archivist", subtitle: "01 / Storm Number Seven", sky: "#304550", ground: "#6c8088", coat: "#d49b6b",
    pages: [
      [["cloud", "Every rainstorm had a file.", "Sora kept them in glass jars."], ["courier", "Storm seven arrived unlabelled.", "It rained upward in the hall."]],
      [["letter", "The jar contained a street sound.", "Someone laughing under an awning."], ["notes", "Sora played it twice.", "The shelves began to drip."]],
      [["bridge", "The storm led to a bridge.", "Its river was made of old weather."], ["cloud", "A child waited in the rain.", "She was looking for thunder."]],
      [["courier", "Sora opened the jar.", "Thunder stepped out quietly."], ["house", "The child recognized the sound.", "It had been her first word."]],
      [["notes", "Storm seven received a name.", "The archive dried by morning."], ["letter", "A new jar arrived warm.", "It contained snow from June."]],
    ],
  },
  {
    slug: "the-pavement-theater", title: "The Pavement Theater", subtitle: "01 / Seats Beneath the Crossing", sky: "#3d3846", ground: "#736c78", coat: "#d99d69",
    pages: [
      [["arcade", "The theater opened beneath the crossing.", "Its marquee was painted on stone."], ["courier", "Ari sold tickets to shadows.", "One shadow paid in applause."]],
      [["letter", "The program had no actors.", "Only a list of doors."], ["house", "Ari opened the first door.", "The audience became younger."]],
      [["bridge", "The second door showed tomorrow.", "The third showed the river asleep."], ["cloud", "Ari found the missing actor.", "She was hiding in the spotlight."]],
      [["courier", "They rehearsed without speaking.", "The pavement learned the lines."], ["notes", "At curtain, every shadow stood.", "The crossing lights dimmed."]],
      [["arcade", "The show ended at sunrise.", "The marquee became a doorway."], ["letter", "Ari saved two tickets.", "One said: NEXT PERFORMANCE."]],
    ],
  },
  {
    slug: "the-sentence-courier", title: "The Sentence Courier", subtitle: "01 / Please Finish This Thought", sky: "#393d46", ground: "#737b7a", coat: "#d99b6b",
    pages: [
      [["letter", "Lio delivered unfinished sentences.", "They wriggled inside blue envelopes."], ["courier", "The first began: I WISH I HAD…", "It pulled him toward the harbor."]],
      [["bridge", "The sentence stopped at the bridge.", "Its last word was missing."], ["cloud", "Lio searched the fog.", "A comma floated past his ear."]],
      [["house", "A house held the missing word.", "It was sleeping in a drawer."], ["letter", "Lio woke it carefully.", "The word asked to be chosen."]],
      [["courier", "He carried the word back.", "The sentence changed its address."], ["notes", "I WISH I HAD… HOME.", "The envelope grew warm."]],
      [["house", "The delivery reached its reader.", "They opened the door."], ["letter", "Lio received a new sentence.", "PLEASE COME INSIDE."]],
    ],
  },
  {
    slug: "the-clockwork-ferry", title: "The Clockwork Ferry", subtitle: "01 / Crossing at 13:13", sky: "#33424a", ground: "#71817e", coat: "#d89c68",
    pages: [
      [["bridge", "The ferry ran on clockwork.", "It crossed a river without water."], ["courier", "Mara paid with a minute.", "The ferryman gave her two."]],
      [["letter", "The timetable listed impossible tides.", "One arrived yesterday."], ["arcade", "A brass gull landed on deck.", "It carried a passenger bell."]],
      [["cloud", "The river appeared below the hull.", "It was full of stopped clocks."], ["house", "Mara heard her own alarm.", "It was ringing underwater."]],
      [["courier", "The ferryman wound the river.", "Every clock began to swim."], ["bridge", "Mara stepped onto the far bank.", "The minute came back older."]],
      [["notes", "The ferry kept one quiet hour.", "It saved it for storms."], ["letter", "The next crossing was marked: HOME.", "Mara bought a ticket."]],
    ],
  },
  {
    slug: "the-recipe-keeper", title: "The Recipe Keeper", subtitle: "01 / Instructions for a Missing Supper", sky: "#4a3d3c", ground: "#827267", coat: "#dd9c63",
    pages: [
      [["house", "The recipe keeper stored abandoned meals.", "Each card still smelled warm."], ["courier", "Nell found a supper with no ending.", "The last line was torn away."]],
      [["letter", "The ingredients named a closed house.", "And one spoonful of dusk."], ["notes", "Nell followed the scent.", "The cupboards opened by themselves."]],
      [["bridge", "A table waited under the stairs.", "Two plates faced the wall."], ["cloud", "Steam formed a map.", "It pointed toward the attic."]],
      [["house", "The missing ending was upstairs.", "Someone had saved it in a jar."], ["courier", "Nell poured it into the pot.", "The house remembered dinner."]],
      [["notes", "The meal finished itself.", "Nell copied the recipe twice."], ["letter", "The next card arrived blank.", "It was hungry for a name."]],
    ],
  },
  {
    slug: "the-weather-motel", title: "The Weather Motel", subtitle: "01 / Room for a Thunderstorm", sky: "#36434b", ground: "#748187", coat: "#d69b69",
    pages: [
      [["house", "The motel rented rooms to weather.", "Thunder took the room with two beds."], ["courier", "Juno checked the reservation.", "The storm had no luggage."]],
      [["cloud", "Rain dripped from the ceiling.", "A tiny lightning bolt hid in the sink."], ["letter", "The guest book asked for a forecast.", "Juno wrote: homesick."]],
      [["bridge", "The storm escaped through the fire door.", "It rolled toward the old bridge."], ["courier", "Juno followed with an umbrella.", "The wind knew her name."]],
      [["house", "The storm wanted a window.", "Juno opened the room upstairs."], ["cloud", "It settled over the town.", "Every roof began to shine."]],
      [["notes", "Checkout was at sunrise.", "The storm left a tip of rain."], ["letter", "The next guest called ahead.", "A heatwave wanted the pool."]],
    ],
  },
  {
    slug: "the-echo-photographer", title: "The Echo Photographer", subtitle: "01 / Exposure for a Voice", sky: "#343944", ground: "#737b7d", coat: "#d89c69",
    pages: [
      [["arcade", "Tess photographed echoes.", "They appeared as silver shapes."], ["courier", "One echo refused the flash.", "It kept saying wait."]],
      [["letter", "The camera printed a street address.", "Tess knew the building was gone."], ["house", "She developed the negative.", "A window appeared in the dark."]],
      [["bridge", "The echo lived beneath a bridge.", "It had been waiting since spring."], ["cloud", "Tess heard a child singing.", "The song had no ending."]],
      [["courier", "She took the echo’s picture.", "The silver shape became a door."], ["notes", "The child stepped through.", "She carried the missing verse."]],
      [["arcade", "Tess framed the photograph.", "The street returned behind it."], ["letter", "Her next roll was already full.", "Every frame showed tomorrow."]],
    ],
  },
  {
    slug: "the-last-post-office", title: "The Last Post Office", subtitle: "01 / Addressed to the Departed", sky: "#39414a", ground: "#767d7e", coat: "#d79b68",
    pages: [
      [["house", "The post office opened after midnight.", "Its customers were already gone."], ["courier", "Nell sorted letters by goodbye.", "One envelope was breathing."]],
      [["letter", "The address named a house underwater.", "The stamp was still warm."], ["cloud", "Nell followed the ink downstream.", "The river carried a bell."]],
      [["bridge", "A mailbox waited below the bridge.", "It had no flag, only a hand."], ["courier", "Nell posted the letter.", "The water rose to read it."]],
      [["house", "The reply arrived folded in foam.", "It said: I REMEMBER."], ["notes", "Nell put it in the outgoing tray.", "The tray became a boat."]],
      [["letter", "At dawn, the office closed.", "A new key appeared in the lock."], ["courier", "Nell stayed for the next letter.", "It was addressed to her."]],
    ],
  },
  {
    slug: "the-direction-gardener", title: "The Direction Gardener", subtitle: "01 / Grow North from a Seed", sky: "#33433f", ground: "#71816e", coat: "#d59a68",
    pages: [
      [["garden", "Tao grew directions in rows.", "North needed the deepest soil."], ["courier", "A traveler bought one seed.", "She had forgotten her way home."]],
      [["letter", "The seed came with instructions.", "Plant where the road ends."], ["bridge", "The road ended at a river.", "Tao unpacked the small shovel."]],
      [["cloud", "A green arrow rose from the mud.", "It pointed into the rain."], ["garden", "The traveler followed its leaves.", "Every turn became warmer."]],
      [["house", "The arrow grew beside a door.", "The door had been waiting outside."], ["courier", "Tao gave the traveler the last leaf.", "It pointed inward."]],
      [["notes", "The garden gained a new path.", "It led to a house with no map."], ["letter", "Tao planted another seed.", "This one was labeled BACK."]],
    ],
  },
  {
    slug: "the-subway-of-forgotten-songs", title: "The Subway of Forgotten Songs", subtitle: "01 / The Verse Under Track Four", sky: "#293b48", ground: "#677d83", coat: "#d89d68",
    pages: [
      [["arcade", "The subway played forgotten songs.", "Track four had lost its verse."], ["courier", "Mika heard the melody.", "It followed her onto the platform."]],
      [["letter", "A poster asked for the missing words.", "Reward: one return ticket."], ["notes", "Mika searched old turnstiles.", "The coins sang back."]],
      [["bridge", "The verse lived under the tracks.", "It was humming with the rails."], ["cloud", "A train arrived without windows.", "Every seat held a note."]],
      [["courier", "Mika sang the verse aloud.", "The train filled with light."], ["arcade", "The conductor gave her a ticket.", "It had no destination."]],
      [["notes", "Track four found its ending.", "The station kept humming."], ["letter", "Mika used the ticket once.", "It took her somewhere familiar."]],
    ],
  },
  {
    slug: "the-weather-tailor", title: "The Weather Tailor", subtitle: "01 / A Jacket for the Wind", sky: "#344650", ground: "#71828a", coat: "#d89b68",
    pages: [
      [["house", "The wind arrived without a coat.", "It had torn both sleeves."], ["courier", "Uma measured the gusts.", "The tape flew out the window."]],
      [["letter", "The pattern called for two clouds.", "And one button of thunder."], ["cloud", "Uma pinned the first sleeve.", "The room began to sway."]],
      [["bridge", "The wind carried her to the bridge.", "Its pocket held a lost whistle."], ["courier", "Uma stitched around the sound.", "The whistle stopped crying."]],
      [["house", "The finished coat opened like a sail.", "The wind stepped inside."], ["cloud", "It carried rain toward the dry fields.", "The sky thanked Uma."]],
      [["notes", "Uma kept the thunder button.", "It clicked before storms."], ["letter", "Her next client knocked softly.", "A fog bank needed a hem."]],
    ],
  },
  {
    slug: "the-museum-of-never-was", title: "The Museum of Never Was", subtitle: "01 / Guarding an Empty Case", sky: "#3f3946", ground: "#74707a", coat: "#d79b69",
    pages: [
      [["house", "The museum displayed things that never happened.", "Oren guarded the empty cases."], ["courier", "A new exhibit arrived at midnight.", "It was a key without a door."]],
      [["letter", "The label read: ALMOST.", "Oren heard footsteps inside the glass."], ["notes", "The case fogged from within.", "Someone was trying to remember."]],
      [["bridge", "A doorway appeared behind the gallery.", "It opened onto a day that missed itself."], ["cloud", "Oren saw a birthday uncelebrated.", "The candles were still warm."]],
      [["courier", "He carried the key through the day.", "The door accepted a future."], ["house", "A child stepped out laughing.", "The museum gained a witness."]],
      [["notes", "The empty case held a shadow.", "Oren labeled it POSSIBLE."], ["letter", "The next exhibit knocked twice.", "It had no shape at all."]],
    ],
  },
  {
    slug: "the-unfinished-ferry", title: "The Unfinished Ferry", subtitle: "01 / Passage to the Other Sentence", sky: "#2f424b", ground: "#708286", coat: "#d59b69",
    pages: [
      [["bridge", "The ferry stopped halfway across.", "The river had misplaced its far bank."], ["courier", "Ira checked the engine.", "It was full of commas."]],
      [["letter", "A sign promised: ARRIVAL SOON.", "The ink kept fading."], ["cloud", "Fog gathered around the deck.", "It spoke in unfinished words."]],
      [["house", "A lighthouse appeared in the mist.", "Its door opened onto a sentence."], ["bridge", "Ira stepped inside.", "The ferry continued without him."]],
      [["courier", "He found the missing bank.", "It was folded in a captain’s log."], ["letter", "Ira unfolded the page.", "The river remembered where to end."]],
      [["notes", "The ferry arrived at dusk.", "Everyone had crossed twice."], ["courier", "Ira kept one comma.", "It was useful for long trips."]],
    ],
  },
  {
    slug: "the-dream-hive-keeper", title: "The Dream-Hive Keeper", subtitle: "01 / Honey for a Nightmare", sky: "#3d3b4a", ground: "#73766e", coat: "#d99b67",
    pages: [
      [["garden", "The hives made dreams instead of honey.", "Mina checked each frame at dusk."], ["courier", "One hive buzzed with a nightmare.", "Its wax was cold."]],
      [["letter", "The nightmare had a queen.", "She wore a crown of small doors."], ["house", "Mina opened the gentlest door.", "A child’s room waited inside."]],
      [["cloud", "The bees carried sleep across the ceiling.", "The nightmare began to shrink."], ["bridge", "Mina followed it to the garden wall.", "It hid beneath a stone."]],
      [["courier", "She fed it a spoonful of dream honey.", "The nightmare changed its face."], ["garden", "It became a dark little bee.", "The hive made room."]],
      [["notes", "The child slept until morning.", "Mina heard the hive sing."], ["letter", "A new order arrived.", "HONEY FOR SOMEONE WAKING."]],
    ],
  },
  {
    slug: "the-memory-elevator", title: "The Memory Elevator", subtitle: "01 / Stop at the Summer Floor", sky: "#363c48", ground: "#737b82", coat: "#d89c6a",
    pages: [
      [["house", "The elevator stopped at memories.", "Luz pressed the summer floor."], ["courier", "The doors opened on a beach.", "Her shoes were already wet."]],
      [["cloud", "A gull carried her old key.", "It dropped it into the tide."], ["letter", "The key opened a beach hut.", "Inside, someone had waited."]],
      [["bridge", "The someone was Luz at twelve.", "She had lost a red kite."], ["courier", "Luz returned the kite.", "The younger girl asked why."]],
      [["house", "Luz said: because you kept looking.", "The beach began to fade."], ["cloud", "The elevator bell rang underwater.", "The hut packed itself away."]],
      [["notes", "Back in the lobby, Luz had sand in her pocket.", "The elevator chose the next floor."], ["letter", "The button read: FORGIVENESS.", "She did not press it yet."]],
    ],
  },
  {
    slug: "the-season-train", title: "The Season Train", subtitle: "01 / Winter in Carriage Six", sky: "#30404a", ground: "#74808a", coat: "#d79c69",
    pages: [
      [["arcade", "The train carried misplaced seasons.", "Winter had missed its stop."], ["courier", "Nami found snow in carriage six.", "It melted into a map."]],
      [["letter", "The map named a summer station.", "No train went there anymore."], ["cloud", "Nami opened the window.", "A warm wind climbed aboard."]],
      [["bridge", "The tracks crossed a frozen river.", "Spring waited beneath the ice."], ["house", "A station house opened its door.", "Inside, autumn was asleep."]],
      [["courier", "Nami rang the season bell.", "Every carriage changed color."], ["garden", "The train grew a small orchard.", "The apples tasted like rain."]],
      [["notes", "Winter reached its stop.", "Nami kept one snowflake."], ["letter", "The next ticket read: MONSOON.", "Departure was immediate."]],
    ],
  },
  {
    slug: "the-promise-repair-shop", title: "The Promise Repair Shop", subtitle: "01 / Stitching a Maybe", sky: "#413b45", ground: "#766d76", coat: "#d99b69",
    pages: [
      [["house", "Promises came in torn envelopes.", "Bea repaired them after closing."], ["courier", "A child brought a promise.", "It had lost the word someday."]],
      [["letter", "The promise was written on a receipt.", "Its ink kept turning pale."], ["notes", "Bea threaded a silver needle.", "The shop clock held its breath."]],
      [["bridge", "The missing word waited under the bridge.", "It was tangled in a bicycle bell."], ["courier", "Bea untangled the sound.", "The bell rang for the future."]],
      [["house", "The child read the promise aloud.", "The paper became warm."], ["letter", "Someday returned wearing a red coat.", "It asked for directions."]],
      [["notes", "Bea filed the repaired promise.", "The drawer began to glow."], ["courier", "A new customer arrived.", "Their promise said: I WILL TRY."]],
    ],
  },
  {
    slug: "the-river-archivist", title: "The River Archivist", subtitle: "01 / Volume of the First Current", sky: "#2f4249", ground: "#6f8587", coat: "#d69c69",
    pages: [
      [["bridge", "The river kept an archive below its banks.", "Rin dried the pages with moonlight."], ["courier", "A new volume arrived upstream.", "It was still dripping."]],
      [["letter", "The title read: BEFORE THE BRIDGE.", "Rin opened to a blank map."], ["cloud", "Water rose from the paper.", "A drowned street appeared."]],
      [["house", "The street held one locked house.", "Its windows reflected the river."], ["bridge", "Rin followed the current inside.", "The shelves were full of names."]],
      [["courier", "She found the first current.", "It was a child with a cup."], ["notes", "The child poured the river forward.", "The archive began to sing."]],
      [["letter", "Rin closed the volume.", "The map now had a bridge."], ["courier", "The next book arrived at dawn.", "It was titled AFTER US."]],
    ],
  },
  {
    slug: "the-sleeping-city-gardener", title: "The Sleeping-City Gardener", subtitle: "01 / Water the Streetlights", sky: "#2e3946", ground: "#6f7d78", coat: "#d89d68",
    pages: [
      [["garden", "At midnight, the city fell asleep.", "Oda watered the streetlights."], ["courier", "One lamp had grown a leaf.", "It pointed toward the rooftops."]],
      [["cloud", "Oda climbed the sleeping avenue.", "Traffic lights blinked in dreams."], ["house", "A rooftop garden whispered.", "The plants needed a name."]],
      [["bridge", "The name was hidden under the bridge.", "It was written in moss."], ["garden", "Oda carried it upstairs.", "Every leaf opened at once."]],
      [["courier", "The city dreamed of a forest.", "Oda planted the first tree."], ["cloud", "Its branches touched the moon.", "The streetlights began to bloom."]],
      [["notes", "Morning found a greener city.", "Oda kept watering."], ["letter", "A new seed arrived in the mail.", "It was labeled WAKEFUL."]],
    ],
  },
  {
    slug: "the-midnight-clinic", title: "The Midnight Clinic", subtitle: "01 / Remedy for a Missing Voice", sky: "#353b49", ground: "#727985", coat: "#d79c69",
    pages: [
      [["house", "The clinic opened at midnight.", "Its patients were impossible symptoms."], ["courier", "A girl brought in silence.", "It had been hurting all day."]],
      [["letter", "The chart listed one remedy.", "A bell from a closed station."], ["notes", "Dr. Senn packed the bell.", "The clinic lights dimmed behind her."]],
      [["bridge", "The station waited under the bridge.", "Its platform had no train."], ["cloud", "Senn rang the bell once.", "The silence stepped out of the fog."]],
      [["courier", "The girl spoke a single word.", "The word tasted like rain."], ["house", "The clinic wrote a prescription.", "Take one tomorrow at breakfast."]],
      [["notes", "The bell returned to its shelf.", "The clinic opened again at midnight."], ["letter", "A new patient arrived.", "They were allergic to endings."]],
    ],
  },
  {
    slug: "the-lost-direction-lighthouse", title: "The Lost-Direction Lighthouse", subtitle: "01 / Beam Toward Somewhere", sky: "#2f414a", ground: "#71838a", coat: "#d69b68",
    pages: [
      [["house", "The lighthouse guided lost directions.", "North had gone missing again."], ["courier", "Uma climbed with a blank compass.", "The beam was pointing down."]],
      [["letter", "A note in the lantern room read: FOLLOW THE WRONG WAY.", "Uma turned the dial."], ["cloud", "The beam crossed the clouds.", "A road appeared in the sky."]],
      [["bridge", "The road led to an upside-down bridge.", "Its shadows pointed home."], ["courier", "Uma found north under a stone.", "It was cold and humming."]],
      [["house", "She carried north to the lantern.", "The lighthouse shook with relief."], ["cloud", "The beam turned toward the sea.", "Every ship corrected course."]],
      [["notes", "Uma kept the blank compass.", "It now pointed to people."], ["letter", "A new direction arrived.", "It was labeled BACK AGAIN."]],
    ],
  },
  {
    slug: "the-silence-rental", title: "The Silence Rental", subtitle: "01 / Two Hours Without the World", sky: "#3e3946", ground: "#746e7a", coat: "#d99c6b",
    pages: [
      [["house", "The shop rented silence by the hour.", "Some customers brought their own jars."], ["courier", "Ren rented two hours.", "The receipt whispered anyway."]],
      [["letter", "The silence came with instructions.", "Do not open near a sleeping river."], ["notes", "Ren carried it through the market.", "Every sound leaned away."]],
      [["bridge", "At the bridge, a river was asleep.", "Ren heard the silence knock."], ["cloud", "The jar opened by itself.", "The world went soft and white."]],
      [["courier", "Ren found a forgotten thought.", "It had been waiting in the quiet."], ["house", "The thought asked to be spoken.", "Ren saved it for morning."]],
      [["notes", "The silence ended on time.", "Ren returned the empty jar."], ["letter", "The shopkeeper offered a discount.", "For customers who listen."]],
    ],
  },
  {
    slug: "the-city-light-beekeeper", title: "The City-Light Beekeeper", subtitle: "01 / Queen of the Rooftop Glow", sky: "#303c47", ground: "#707d78", coat: "#d89b67",
    pages: [
      [["garden", "The rooftop hives made light.", "Ivo checked them before dawn."], ["courier", "One hive had gone dark.", "The city below flickered."]],
      [["letter", "The queen left a trail of sparks.", "It led toward the old theater."], ["arcade", "Ivo found the hive backstage.", "The curtains were full of stars."]],
      [["bridge", "A broken spotlight held the missing glow.", "The bees hummed around it."], ["cloud", "Ivo repaired the wire.", "The light became honey-colored."]],
      [["courier", "The queen returned to the hive.", "Every window brightened."], ["garden", "The bees spelled a message.", "KEEP THE NIGHT KIND."]],
      [["notes", "Ivo kept one dark spark.", "It was useful for resting."], ["letter", "The next hive arrived.", "It needed a moonroof."]],
    ],
  },
  {
    slug: "the-impossible-postbox", title: "The Impossible Postbox", subtitle: "01 / Delivery to the Edge of the Map", sky: "#34424b", ground: "#737f80", coat: "#d89c69",
    pages: [
      [["letter", "The postbox accepted impossible addresses.", "Mara sorted them after rain."], ["courier", "One letter read: EDGE OF MAP.", "The stamp was a tiny door."]],
      [["house", "Mara opened the stamp.", "A road folded out of the envelope."], ["bridge", "The road crossed a blank river.", "A mailbox waited on the far side."]],
      [["cloud", "The mailbox had no slot.", "It opened when Mara whispered home."], ["courier", "The letter flew inside.", "The blank map gained a coastline."]],
      [["house", "A reply arrived from the edge.", "It contained a small compass."], ["notes", "The compass pointed to a person.", "Mara followed it through the rain."]],
      [["letter", "The person had sent the first letter.", "They needed a route back."], ["courier", "Mara left the compass behind.", "The postbox learned a new address."]],
    ],
  },
  {
    slug: "the-sleep-locksmith", title: "The Sleep Locksmith", subtitle: "01 / Key for a Restless Night", sky: "#303747", ground: "#6f7888", coat: "#d59b68",
    pages: [
      [["house", "The locksmith opened locked sleep.", "Every key was made of hush."], ["courier", "A boy brought a restless night.", "It rattled in a paper bag."]],
      [["letter", "The tag said: DO NOT DREAM OF WATER.", "The ink was already wet."], ["cloud", "The bag leaked a small ocean.", "The shop floor began to tide."]],
      [["bridge", "The night hid under the bridge.", "It had a door in its back."], ["courier", "Sumi cut a key from moonlight.", "The door clicked open."]],
      [["house", "A quiet room waited inside.", "The boy’s dream lay on the bed."], ["notes", "Sumi locked the ocean out.", "The dream stopped shaking."]],
      [["letter", "By morning, the boy slept.", "The key melted into dawn."], ["courier", "Sumi filed the empty bag.", "Another night knocked softly."]],
    ],
  },
  {
    slug: "the-weather-museum", title: "The Weather Museum", subtitle: "01 / Borrowed Thunder", sky: "#3a414b", ground: "#748088", coat: "#d99c69",
    pages: [
      [["cloud", "The museum displayed borrowed weather.", "Thunder waited in a glass drum."], ["courier", "Nell guarded the storm wing.", "A cloud had escaped its label."]],
      [["letter", "The label read: PROPERTY OF THE SEA.", "Nell followed the damp footprints."], ["bridge", "The cloud hid under the bridge.", "It was trying to remember rain."]],
      [["house", "Nell brought it a cup of saltwater.", "The cloud began to grow."], ["cloud", "A tiny storm formed above her hand.", "It smelled like summer."]],
      [["courier", "The sea sent a wave to collect it.", "The museum doors opened wide."], ["notes", "Nell returned the cloud.", "The thunder drum went quiet."]],
      [["letter", "A new exhibit arrived by tide.", "It was labeled FIRST SNOW."], ["cloud", "Nell hung the label carefully.", "The museum roof turned white."]],
    ],
  },
  {
    slug: "the-small-door-gardener", title: "The Small-Door Gardener", subtitle: "01 / Planting an Entrance", sky: "#33433f", ground: "#71836f", coat: "#d69b68",
    pages: [
      [["garden", "Tavi grew doors in flowerpots.", "Each one opened somewhere small."], ["courier", "A neighbor brought a seed.", "It was labeled LOST ROOM."]],
      [["letter", "The planting instructions were upside down.", "Tavi read them in a mirror."], ["house", "A blue door sprouted overnight.", "Its knob was warm."]],
      [["bridge", "The door opened beneath the bridge.", "A room waited between stones."], ["cloud", "Inside, a forgotten chair faced rain.", "Someone had left a coat."]],
      [["courier", "Tavi carried the coat outside.", "The room grew a window."], ["garden", "The seed became a hallway.", "It led back to the neighbor’s house."]],
      [["notes", "Tavi kept the smallest door.", "It opened onto a pocket of spring."], ["letter", "A new seed arrived at dusk.", "It was labeled SOMEWHERE KIND."]],
    ],
  },
  {
    slug: "the-winter-signal-station", title: "The Winter Signal Station", subtitle: "01 / Beacon for a Snowed-In Moon", sky: "#2d3b49", ground: "#6c7c88", coat: "#d89d6a",
    pages: [
      [["arcade", "The signal station spoke to winter.", "Its antenna was made of ice."], ["courier", "Yori heard a weak reply.", "The moon was snowed in."]],
      [["letter", "The message included coordinates.", "They pointed above the clouds."], ["cloud", "Yori climbed the signal mast.", "Snow fell upward around her."]],
      [["bridge", "A bridge of frost crossed the sky.", "A small moon waited at the end."], ["house", "The moon had lost its light.", "Yori carried a match."]],
      [["courier", "She lit the match in the crater.", "The signal station rang below."], ["notes", "Winter answered in green light.", "Every snowflake turned around."]],
      [["letter", "The moon returned to its orbit.", "Yori kept the coordinates."], ["arcade", "A new signal arrived.", "It came from summer."]],
    ],
  },
  {
    slug: "the-second-chance-shop", title: "The Second-Chance Shop", subtitle: "01 / One More Try at Tuesday", sky: "#423a44", ground: "#786f78", coat: "#d79b69",
    pages: [
      [["house", "The shop sold second chances.", "They came in plain paper bags."], ["courier", "Nell bought one Tuesday.", "It was still warm from use."]],
      [["letter", "The receipt read: TRY THE DOOR.", "Nell remembered the door."], ["notes", "It belonged to a house she left.", "The handle turned by itself."]],
      [["bridge", "The door opened onto the old bridge.", "A promise waited in the rain."], ["cloud", "Nell offered the second chance.", "The promise changed its shoes."]],
      [["courier", "She said the thing she had missed.", "The bridge stopped creaking."], ["house", "The house opened a window.", "Tuesday stepped outside."]],
      [["letter", "Nell returned the empty bag.", "The shopkeeper gave her change."], ["notes", "It was a small ordinary day.", "She carried it carefully."]],
    ],
  },
  {
    slug: "the-reflection-aquarium", title: "The Reflection Aquarium", subtitle: "01 / Fish in the Mirror Tank", sky: "#2f4650", ground: "#69868a", coat: "#d89c68",
    pages: [
      [["cloud", "The aquarium kept reflections in tanks.", "One tank had begun to swim."], ["courier", "Mika fed the mirror fish.", "They refused every face."]],
      [["letter", "The tank label said: SOMEONE ELSE.", "The glass was warm."], ["house", "Mika touched the surface.", "A second aquarium appeared."]],
      [["bridge", "The second tank held a missing reflection.", "It was hiding under a bridge."], ["cloud", "Mika followed its silver trail.", "The fish sang without mouths."]],
      [["courier", "She returned the reflection.", "The fish became a person in the glass."], ["notes", "The person waved once.", "The aquarium lights brightened."]],
      [["house", "Mika kept one empty tank.", "It was reserved for tomorrow."], ["letter", "A new reflection arrived.", "It looked exactly like her."]],
    ],
  },
  {
    slug: "the-quiet-storm-courier", title: "The Quiet-Storm Courier", subtitle: "01 / Parcel of Thunder", sky: "#33414b", ground: "#707d82", coat: "#d79b68",
    pages: [
      [["courier", "Quiet storms traveled by parcel.", "Omi delivered them before sunrise."], ["letter", "One package had no address.", "It hummed in the rain."]],
      [["house", "The label appeared on the doorstep.", "It said: FOR THE HOUSE THAT LEFT."], ["cloud", "Omi carried the storm inside.", "The rooms filled with blue light."]],
      [["bridge", "The house had moved under the bridge.", "Its windows faced downstream."], ["courier", "Omi followed the sound of thunder.", "It was whispering directions."]],
      [["notes", "The storm wanted one room.", "Omi opened the attic."], ["cloud", "Thunder curled up in the rafters.", "The house stopped wandering."]],
      [["letter", "Omi stamped the empty parcel.", "The next storm had an address."], ["courier", "It was written in her handwriting.", "She set out again."]],
    ],
  },
  {
    slug: "the-house-of-voices", title: "The House of Voices", subtitle: "01 / Someone in the Walls", sky: "#3c3a46", ground: "#76707b", coat: "#d99c69",
    pages: [
      [["house", "The house archived every voice.", "Even the ones never spoken."], ["courier", "Ari heard a whisper in the stairs.", "It knew her childhood nickname."]],
      [["letter", "The catalog listed one missing voice.", "Location: behind the kitchen wall."], ["notes", "Ari opened the plaster.", "The room beyond was listening."]],
      [["bridge", "The voice had been waiting under a bridge.", "It belonged to the house’s first owner."], ["cloud", "Rain filled the old recording.", "Ari heard a lullaby."]],
      [["courier", "She carried the lullaby home.", "The house played it through the pipes."], ["house", "Every room answered softly.", "The walls stopped being lonely."]],
      [["notes", "Ari filed the voice as returned.", "The stairs learned her name."], ["letter", "A new whisper arrived.", "It asked for a room."]],
    ],
  },
  {
    slug: "the-borrowed-hour-clockmaker", title: "The Borrowed-Hour Clockmaker", subtitle: "01 / A Minute with No Owner", sky: "#383f48", ground: "#757d81", coat: "#d79a68",
    pages: [
      [["arcade", "The clockmaker repaired borrowed hours.", "They ticked in jars on the shelf."], ["courier", "One minute had no owner.", "It kept stopping at the door."]],
      [["letter", "The tag read: RETURN TO SUNDAY.", "The ink smelled like coffee."], ["notes", "Ema wound the minute.", "The shop became very quiet."]],
      [["bridge", "Sunday waited beneath the bridge.", "It was wearing a weekday coat."], ["house", "Ema found a child counting clouds.", "She had lost the hour."]],
      [["courier", "Ema handed over the minute.", "The child counted to sixty."], ["cloud", "Sunday turned gold around them.", "The bridge remembered morning."]],
      [["arcade", "The jar held only dust.", "Ema kept the label."], ["letter", "A new hour arrived.", "It was addressed to everyone."]],
    ],
  },
  {
    slug: "the-forgotten-object-ferry", title: "The Forgotten-Object Ferry", subtitle: "01 / One Shoe Across the River", sky: "#30434a", ground: "#718388", coat: "#d59b68",
    pages: [
      [["bridge", "The ferry carried forgotten objects.", "One shoe sat alone on deck."], ["courier", "Rin checked the manifest.", "The shoe had no matching foot."]],
      [["letter", "Its tag named a street underwater.", "The ferry changed course."], ["cloud", "Fog gathered around the bow.", "The shoe began to walk."]],
      [["house", "A house waited beneath the river.", "Its hallway was full of umbrellas."], ["bridge", "Rin found the missing pair.", "It was guarding the stairs."]],
      [["courier", "The shoes crossed the hallway together.", "The house opened a window."], ["notes", "A child waved from the room.", "She had been waiting for them."]],
      [["letter", "Rin returned to the ferry.", "A new object sat at the rail."], ["courier", "It was a red mitten.", "The river had a long list."]],
    ],
  },
  {
    slug: "the-dream-tailor", title: "The Dream Tailor", subtitle: "01 / Hem for a Falling Dream", sky: "#343b4a", ground: "#747b87", coat: "#d99d6a",
    pages: [
      [["house", "Dreams tore at the edges.", "Yuna repaired them by moonlight."], ["courier", "A falling dream arrived in a box.", "It had lost its sky."]],
      [["letter", "The pattern called for blue thread.", "And one feather from a sleeping bird."], ["cloud", "Yuna stitched the first seam.", "The box began to float."]],
      [["bridge", "The dream drifted under the bridge.", "A child reached up from below."], ["courier", "Yuna lowered the repaired sky.", "The child held it carefully."]],
      [["house", "The dream opened like an umbrella.", "Stars fell into the river."], ["notes", "Yuna tied off the last thread.", "The night stopped unraveling."]],
      [["letter", "The child slept until sunrise.", "The dream stayed above the bed."], ["courier", "Yuna received another box.", "This one contained a dawn."]],
    ],
  },
  {
    slug: "the-delayed-goodbye-station", title: "The Delayed-Goodbye Station", subtitle: "01 / Platform After Midnight", sky: "#303d49", ground: "#717e86", coat: "#d79b69",
    pages: [
      [["arcade", "The station delayed goodbyes.", "Its clock had forgotten departure."], ["courier", "Ava held one ticket.", "It was stamped NEVER YET."]],
      [["letter", "The platform sign showed no town.", "Only a small red heart."], ["house", "A waiting room opened below the rails.", "Every chair faced the door."]],
      [["bridge", "Ava found a suitcase under the bridge.", "It was full of unsent farewells."], ["cloud", "The letters lifted into the fog.", "The station began to ring."]],
      [["courier", "Ava read one farewell aloud.", "The door opened for its owner."], ["notes", "The train finally moved.", "The clock found its hands."]],
      [["letter", "Ava kept the ticket.", "It no longer said never."], ["arcade", "The next departure board lit up.", "It listed her name."]],
    ],
  },
  {
    slug: "the-unfinished-dream-library", title: "The Unfinished-Dream Library", subtitle: "01 / Return Before Waking", sky: "#38384a", ground: "#747080", coat: "#d89d6b",
    pages: [
      [["house", "The library shelved unfinished dreams.", "Mio dusted the spines at dawn."], ["courier", "A dream fell from the top shelf.", "It had no ending."]],
      [["letter", "The catalog called it: BLUE ROOM.", "Mio knew the title."], ["notes", "She opened the book.", "The pages smelled like rain."]],
      [["bridge", "The dream led below the bridge.", "A room waited with one lamp."], ["cloud", "Someone sat beneath it.", "They were drawing a door."]],
      [["courier", "Mio gave them the missing ending.", "The door became real."], ["house", "The room filled with morning.", "The book closed gently."]],
      [["notes", "Mio shelved the finished dream.", "It glowed between two atlases."], ["letter", "A new book arrived.", "It was titled DO NOT WAKE ME YET."]],
    ],
  },
  {
    slug: "the-winter-greenhouse", title: "The Winter Greenhouse", subtitle: "01 / Seed Beneath the Ice", sky: "#30444a", ground: "#6e8279", coat: "#d59b69",
    pages: [
      [["garden", "The greenhouse stayed warm all winter.", "Nori guarded one frozen seed."], ["courier", "The seed had a heartbeat.", "It pulsed beneath the ice."]],
      [["letter", "Its label read: PLANT AFTER GOODBYE.", "Nori asked whose goodbye."], ["cloud", "Snow pressed against the glass.", "A face appeared in it."]],
      [["house", "The face belonged to the old gardener.", "He lived in the frost."], ["garden", "Nori carried the seed outside.", "The ice began to soften."]],
      [["bridge", "The seed sprouted under the bridge.", "Its leaves held tiny suns."], ["courier", "The gardener stepped from the snow.", "He had been waiting for spring."]],
      [["notes", "The greenhouse opened its doors.", "Winter stayed for one flower."], ["letter", "Nori planted another seed.", "This one was labeled HELLO."]],
    ],
  },
  {
    slug: "the-moon-tuner", title: "The Moon Tuner", subtitle: "01 / One Note Too Low", sky: "#2d3a4b", ground: "#6d7b8d", coat: "#d89c68",
    pages: [
      [["arcade", "The moon had fallen out of tune.", "Rin carried a silver wrench."], ["courier", "Every tide sang the wrong note.", "The sea sounded homesick."]],
      [["letter", "The tuning chart named one crater.", "It was hidden on the dark side."], ["cloud", "Rin climbed a ladder of light.", "Stars clicked beneath her boots."]],
      [["bridge", "The crater held a broken string.", "It stretched toward the bridge below."], ["house", "A small moon lived in the string.", "It was afraid of silence."]],
      [["courier", "Rin tightened the silver string.", "The moon found its chord."], ["notes", "The sea answered in harmony.", "The tides returned home."]],
      [["arcade", "Rin kept the old wrench.", "It hummed whenever night began."], ["letter", "A comet arrived for tuning.", "It was badly out of key."]],
    ],
  },
  {
    slug: "the-moonlight-bakery", title: "The Moonlight Bakery", subtitle: "01 / Loaf for the Dark Side", sky: "#3d3945", ground: "#786f75", coat: "#d99b68",
    pages: [
      [["house", "The bakery opened when the moon rose.", "Its ovens baked light."], ["courier", "Pella found a dark loaf.", "It had no shadow at all."]],
      [["letter", "The recipe called for one lost star.", "Pella searched the flour bins."], ["cloud", "A star blinked beneath the counter.", "It was covered in sugar."]],
      [["bridge", "The star led to the bridge.", "The dark side waited below."], ["house", "Pella carried the loaf downstairs.", "The river opened like a door."]],
      [["courier", "She fed the loaf to the darkness.", "The night began to glow."], ["notes", "The star returned to the sky.", "The oven learned to sing."]],
      [["letter", "Pella kept one crumb of night.", "It tasted like quiet."], ["house", "The next order arrived.", "A comet wanted breakfast."]],
    ],
  },
  {
    slug: "the-impossible-bridge-inspector", title: "The Impossible Bridge Inspector", subtitle: "01 / Load-Bearing Fog", sky: "#34434b", ground: "#707f83", coat: "#d69b68",
    pages: [
      [["bridge", "The inspector tested impossible bridges.", "This one was made of fog."], ["courier", "Rae tapped the first span.", "It answered in bells."]],
      [["letter", "The inspection form asked: SAFE FOR MEMORY?", "Rae checked MAYBE."], ["cloud", "The fog bridge shifted east.", "A village appeared beneath it."]],
      [["house", "The village had no road home.", "Every door opened onto water."], ["bridge", "Rae tightened a cloud-knot.", "The bridge stopped drifting."]],
      [["courier", "The villagers crossed one by one.", "Their footsteps became lanterns."], ["notes", "Rae stamped the form.", "SAFE FOR ONE GOODBYE."]],
      [["bridge", "The fog bridge held until dawn.", "Then it became a road."], ["letter", "Rae kept the bell.", "It rang near unfinished work."]],
    ],
  },
  {
    slug: "the-school-of-lost-names", title: "The School of Lost Names", subtitle: "01 / Roll Call for Nobody", sky: "#3a3b49", ground: "#73757f", coat: "#d89c69",
    pages: [
      [["house", "The school taught lost names.", "The classroom had no students."], ["courier", "Mina took attendance.", "Every desk answered softly."]],
      [["letter", "One name was missing from the roster.", "It had left through the window."], ["cloud", "Mina followed it into the rain.", "The letters floated ahead."]],
      [["bridge", "The name hid under the bridge.", "It was wearing another name’s coat."], ["house", "Mina offered it a blank page.", "The name began to write."]],
      [["courier", "The page filled with a home address.", "The name recognized the street."], ["notes", "Mina read it aloud.", "The classroom filled with chairs."]],
      [["letter", "Roll call ended at sunset.", "Every name answered once."], ["house", "The next lesson was waiting.", "How to be called back."]],
    ],
  },
  {
    slug: "the-echo-gardener", title: "The Echo Gardener", subtitle: "01 / Planting a Returned Sound", sky: "#33433e", ground: "#71816f", coat: "#d79b68",
    pages: [
      [["garden", "The garden grew echoes.", "Oda planted them after rain."], ["courier", "One echo came back broken.", "It had forgotten its first word."]],
      [["letter", "The seed packet said: LISTEN DEEPLY.", "Oda buried it near the gate."], ["notes", "The soil repeated a footstep.", "Someone was walking toward her."]],
      [["bridge", "The echo crossed the bridge.", "It followed a voice downstream."], ["cloud", "Oda heard a child singing.", "The song had no singer."]],
      [["garden", "She watered the echo with silence.", "Its first word returned."], ["courier", "The garden filled with singing.", "Every plant knew the tune."]],
      [["notes", "Oda saved one seed.", "It sounded like home."], ["letter", "A new echo arrived at dusk.", "It was laughing."]],
    ],
  },
  {
    slug: "the-shadow-repair-shop", title: "The Shadow Repair Shop", subtitle: "01 / Patch for a Thin Evening", sky: "#303947", ground: "#707985", coat: "#d89c69",
    pages: [
      [["house", "The shop repaired damaged shadows.", "Some arrived with holes."], ["courier", "Lena brought in a thin evening.", "It kept slipping off the wall."]],
      [["letter", "The repair ticket said: FIND THE LIGHT.", "Lena checked the lamps."], ["cloud", "A small light hid in the rain.", "It cast no shadow at all."]],
      [["bridge", "The light waited under the bridge.", "It had been stepped on."], ["courier", "Lena carried it upstairs.", "The shop walls brightened."]],
      [["house", "She stitched the evening around it.", "The shadow held its shape."], ["notes", "A child came to collect it.", "She had been waiting at dusk."]],
      [["letter", "Lena kept one loose thread.", "It glowed after sunset."], ["house", "The next shadow arrived.", "It had forgotten its owner."]],
    ],
  },
  {
    slug: "the-post-train", title: "The Post Train", subtitle: "01 / Postcard from the Last Carriage", sky: "#34434b", ground: "#747f83", coat: "#d69b68",
    pages: [
      [["arcade", "The post train carried unsent postcards.", "Every carriage smelled like salt."], ["courier", "Aya found one addressed to rain.", "The picture showed a dry town."]],
      [["letter", "The postcard had no stamp.", "It had a tiny train window."], ["cloud", "Aya opened the window.", "Rain climbed aboard."]],
      [["bridge", "The train crossed a bridge of paper.", "The dry town appeared below."], ["house", "A mailbox waited in the square.", "Its flag was a feather."]],
      [["courier", "Aya posted the card.", "The town filled with weather."], ["notes", "People opened their umbrellas.", "The postcard turned gold."]],
      [["arcade", "The train left at dawn.", "Aya kept the empty stamp."], ["letter", "A new postcard arrived.", "It was written by the sky."]],
    ],
  },
  {
    slug: "the-missing-star-observatory", title: "The Missing-Star Observatory", subtitle: "01 / Telescope for an Empty Place", sky: "#29394a", ground: "#65788b", coat: "#d79c69",
    pages: [
      [["arcade", "The observatory tracked missing stars.", "One vanished between readings."], ["courier", "Rin aimed the telescope.", "The empty place blinked back."]],
      [["letter", "The chart marked a dark coordinate.", "It was beneath the bridge."], ["cloud", "Rin followed the starless glow.", "The night folded around her."]],
      [["bridge", "A small star waited in a puddle.", "It was afraid of the sky."], ["house", "Rin built it a paper lantern.", "The star began to rise."]],
      [["courier", "She guided it through the telescope.", "The observatory doors opened."], ["notes", "The chart gained a new point.", "The star chose its own name."]],
      [["arcade", "Rin filed the observation.", "The dark coordinate stayed warm."], ["letter", "Another star went missing.", "This one left a note."]],
    ],
  },
  {
    slug: "the-memory-teahouse", title: "The Memory Teahouse", subtitle: "01 / Let It Cool Before Remembering", sky: "#443b40", ground: "#806f68", coat: "#d99c68",
    pages: [
      [["house", "The teahouse served cooled memories.", "They arrived in porcelain cups."], ["courier", "Mika ordered a childhood afternoon.", "The tea smelled like chalk."]],
      [["letter", "The menu warned: DO NOT DRINK TOO FAST.", "Mika waited."], ["cloud", "Steam formed a playground.", "A swing moved by itself."]],
      [["bridge", "The memory crossed under the bridge.", "It carried a red lunchbox."], ["house", "Mika followed the cup’s reflection.", "A younger voice called her name."]],
      [["courier", "She let the tea cool completely.", "The afternoon became clear."], ["notes", "The lunchbox opened.", "Inside was one forgiven thing."]],
      [["letter", "Mika left a coin for the memory.", "The teahouse kept the cup."], ["house", "A new customer sat down.", "They ordered tomorrow morning."]],
    ],
  },
  {
    slug: "the-bottled-sunset-harbor", title: "The Bottled-Sunset Harbor", subtitle: "01 / Last Light in a Glass", sky: "#4a3c43", ground: "#81706f", coat: "#dc9c63",
    pages: [
      [["bridge", "The harbor stored sunsets in bottles.", "One arrived before noon."], ["courier", "Sena checked the label.", "It said: FOR SOMEONE WAITING."]],
      [["letter", "The bottle glowed through the fog.", "A lighthouse answered from shore."], ["cloud", "Sena followed the beam.", "The sea held its breath."]],
      [["house", "A small house waited on the pier.", "Its windows faced yesterday."], ["bridge", "Sena opened the bottle.", "The sunset spilled across the floor."]],
      [["courier", "Someone stepped out of the light.", "They had been waiting for dusk."], ["notes", "The harbor bell rang once.", "Every bottle warmed."]],
      [["letter", "Sena corked the empty glass.", "It still held a little gold."], ["bridge", "The next sunset arrived early.", "It was addressed to her."]],
    ],
  },
  {
    slug: "the-map-repairer", title: "The Map Repairer", subtitle: "01 / Fold at the Missing River", sky: "#33424b", ground: "#727f82", coat: "#d69b68",
    pages: [
      [["letter", "The map repairer fixed broken routes.", "This map had lost its river."], ["courier", "Niko found a blue thread.", "It led outside the atlas."]],
      [["bridge", "The thread crossed a real bridge.", "The river was hiding under it."], ["cloud", "Niko pulled gently.", "The clouds folded into water."]],
      [["house", "A house stood beside the missing river.", "Its door opened downstream."], ["courier", "Niko carried the map inside.", "The walls became coastline."]],
      [["notes", "The river returned to the paper.", "Every town gained a shore."], ["letter", "Niko stitched the final fold.", "The map began to breathe."]],
      [["courier", "The repaired map found its owner.", "She had been walking in circles."], ["bridge", "Niko kept the blue thread.", "It pointed toward new work."]],
    ],
  },
  {
    slug: "the-train-car-greenhouse", title: "The Train-Car Greenhouse", subtitle: "01 / Stop at the Root Platform", sky: "#334441", ground: "#718078", coat: "#d79b68",
    pages: [
      [["garden", "The greenhouse traveled by train.", "Every plant had a ticket."], ["courier", "Mio found a root without a carriage.", "It grew through the floor."]],
      [["letter", "The ticket read: PLATFORM ROOT.", "No station carried that name."], ["arcade", "Mio pulled the emergency cord.", "The train stopped in a forest."]],
      [["bridge", "Roots covered the platform.", "A small door opened in the bark."], ["cloud", "The door led beneath the rails.", "Seeds waited in rows."]],
      [["garden", "Mio planted the root.", "The train grew a new carriage."], ["courier", "The plants boarded quietly.", "The conductor smiled."]],
      [["notes", "The greenhouse gained a window.", "It looked onto spring."], ["letter", "Mio punched a new ticket.", "Destination: ANYWHERE GREEN."]],
    ],
  },
  {
    slug: "the-borrowed-birthday-keeper", title: "The Borrowed-Birthday Keeper", subtitle: "01 / Cake for a Stranger", sky: "#463c42", ground: "#7d706f", coat: "#d99b68",
    pages: [
      [["house", "The keeper stored unused birthdays.", "They came wrapped in candlelight."], ["courier", "A stranger requested one.", "They had never had a cake."]],
      [["letter", "The ledger offered Tuesday.", "It belonged to someone forgotten."], ["notes", "The candles refused to light.", "The room grew cold."]],
      [["bridge", "A birthday waited under the bridge.", "It was hiding in a paper crown."], ["cloud", "The keeper carried it upstairs.", "The crown began to sing."]],
      [["courier", "The stranger made a wish.", "The candles lit themselves."], ["house", "The cake tasted like first mornings.", "The house opened every window."]],
      [["letter", "The birthday returned to the ledger.", "It had gained a name."], ["notes", "A new request arrived.", "Someone wanted tomorrow’s cake."]],
    ],
  },
  {
    slug: "the-moon-greenhouse", title: "The Moon Greenhouse", subtitle: "01 / Seed on the Dark Side", sky: "#2e3b4b", ground: "#687b87", coat: "#d59a68",
    pages: [
      [["garden", "The moon had a greenhouse.", "Its plants only bloomed in shadow."], ["courier", "Nari found a seed in the dust.", "It was warmer than moonlight."]],
      [["letter", "The label said: PLANT AFTER ECLIPSE.", "Nari checked the lunar calendar."], ["cloud", "The eclipse arrived early.", "The greenhouse doors opened."]],
      [["bridge", "A root crossed the crater.", "It led toward a hidden stair."], ["house", "The stair reached the dark side.", "A gardener waited there."]],
      [["courier", "Nari planted the seed.", "The moon grew a small sun."], ["garden", "The gardener smiled.", "Every flower opened at once."]],
      [["notes", "Nari carried one leaf home.", "It glowed during new moons."], ["letter", "A comet requested a cutting.", "The greenhouse began packing."]],
    ],
  },
  {
    slug: "the-footstep-repair-shop", title: "The Footstep Repair Shop", subtitle: "01 / Sole for a Vanished Walk", sky: "#383e47", ground: "#747d80", coat: "#d89c69",
    pages: [
      [["house", "The shop repaired lost footsteps.", "They arrived in pairs of dust."], ["courier", "A woman brought one step.", "It had forgotten where to land."]],
      [["letter", "The repair ticket named a bridge.", "The ink moved when read."], ["bridge", "The missing step waited below.", "It echoed without a foot."]],
      [["cloud", "Lio polished the echo.", "A road appeared in the fog."], ["courier", "The woman followed it.", "The road remembered her stride."]],
      [["house", "The repaired step met its pair.", "The bridge stopped swaying."], ["notes", "A new path opened downstream.", "It belonged to someone else."]],
      [["letter", "Lio filed the dust.", "It was labeled RETURNING."], ["courier", "The next customer arrived barefoot.", "Their footsteps were singing."]],
    ],
  },
  {
    slug: "the-unread-letter-library", title: "The Unread-Letter Library", subtitle: "01 / Shelf for a Name", sky: "#3e3a47", ground: "#76717b", coat: "#d99c68",
    pages: [
      [["house", "The library kept unread letters.", "They rustled after midnight."], ["courier", "Aya found one with no name.", "The envelope was warm."]],
      [["letter", "The catalog called it: SOMEONE.", "Aya opened the drawer beneath it."], ["notes", "A blank shelf waited there.", "The books leaned closer."]],
      [["bridge", "The letter led beneath the bridge.", "A mailbox stood in the fog."], ["cloud", "Aya read the first line aloud.", "The river answered with a bell."]],
      [["courier", "A name rose from the water.", "Aya wrote it on the envelope."], ["house", "The library doors opened.", "The shelf filled with light."]],
      [["letter", "The letter found its reader.", "They had been waiting upstairs."], ["notes", "Aya filed the empty envelope.", "It was no longer empty."]],
    ],
  },
  {
    slug: "the-forgotten-weather-ferry", title: "The Forgotten-Weather Ferry", subtitle: "01 / Crossing with a Fog Bank", sky: "#30434b", ground: "#6e8185", coat: "#d79b68",
    pages: [
      [["bridge", "The ferry carried forgotten weather.", "A fog bank waited on deck."], ["courier", "Sena checked the manifest.", "The fog had no destination."]],
      [["cloud", "It drifted toward the bridge.", "The river disappeared beneath it."], ["letter", "A note inside the fog read: FIND THE HILL.", "Sena followed the letters."]],
      [["house", "The hill held a dry garden.", "Every plant wanted rain."], ["courier", "Sena opened the ferry’s hatch.", "The fog spilled uphill."]],
      [["garden", "The garden drank the weather.", "New leaves unfolded in minutes."], ["bridge", "The ferry found its route.", "The river became visible again."]],
      [["notes", "Sena kept one cool ribbon of fog.", "It smelled like morning."], ["letter", "A new passenger boarded.", "A thunderstorm with a ticket."]],
    ],
  },
  {
    slug: "the-tree-post-office", title: "The Tree Post Office", subtitle: "01 / Letter Through the Bark", sky: "#34453f", ground: "#74806f", coat: "#d89c68",
    pages: [
      [["house", "The post office grew inside a tree.", "Its branches sorted the mail."], ["courier", "Mina found a letter in a knot.", "It was addressed to the roots."]],
      [["letter", "The stamp was made of sap.", "The envelope pulsed like a leaf."], ["garden", "Mina pressed it into the bark.", "The tree opened a stair."]],
      [["bridge", "The roots crossed under the bridge.", "A mailbox waited in the soil."], ["cloud", "Rain fell upward through the tunnel.", "The letter began to unfold."]],
      [["courier", "The roots read the message aloud.", "The tree remembered spring."], ["house", "A new branch grew toward town.", "It carried a red mailbox."]],
      [["notes", "Mina filed the empty envelope.", "It sprouted a small leaf."], ["letter", "The next letter arrived.", "It was written by the tree."]],
    ],
  },
  {
    slug: "the-vanished-color-museum", title: "The Vanished-Color Museum", subtitle: "01 / Exhibit for a Missing Red", sky: "#403a47", ground: "#756f7a", coat: "#d99b68",
    pages: [
      [["house", "The museum stored vanished colors.", "Red had been missing for six years."], ["courier", "Ira found a red button.", "It was warm in the dark."]],
      [["letter", "The exhibit label said: DO NOT REMEMBER.", "Ira remembered anyway."], ["notes", "The gallery walls blushed.", "A door appeared in the paint."]],
      [["bridge", "The door opened beneath the bridge.", "A river ran red with sunset."], ["cloud", "Ira filled a glass vial.", "The color tried to escape."]],
      [["courier", "She returned the red to the gallery.", "Every frame gained a shadow."], ["house", "The museum lights turned warm.", "The button became a heart."]],
      [["letter", "Ira labeled the new exhibit FOUND.", "The next color was waiting outside."], ["notes", "It was the blue of a promise.", "She opened the door."]],
    ],
  },
  {
    slug: "the-homesick-place-clinic", title: "The Homesick-Place Clinic", subtitle: "01 / Treatment for a Missing Street", sky: "#33414b", ground: "#718087", coat: "#d79b69",
    pages: [
      [["house", "The clinic treated homesick places.", "A street waited in the hallway."], ["courier", "Dr. Nami checked its pulse.", "It had forgotten its houses."]],
      [["letter", "The chart asked for one address.", "The street wrote only rain."], ["cloud", "Nami prescribed a window.", "The hallway filled with weather."]],
      [["bridge", "The street led under the bridge.", "Its houses hid in the fog."], ["house", "Nami called each one by number.", "The doors began to glow."]],
      [["courier", "The street remembered its neighbors.", "The clinic walls stopped moving."], ["notes", "Nami stamped the chart.", "RECOVERING A SENSE OF HOME."]],
      [["letter", "The street left a thank-you note.", "It smelled like pavement after rain."], ["house", "A new patient arrived.", "A lonely room with no ceiling."]],
    ],
  },
  {
    slug: "the-shadow-train", title: "The Shadow Train", subtitle: "01 / Carriage for the Unlit", sky: "#293846", ground: "#657681", coat: "#d59a68",
    pages: [
      [["arcade", "The shadow train ran after sunset.", "It carried things without light."], ["courier", "Sena found a ticket.", "The destination read UNDER HERE."]],
      [["letter", "The conductor wore no face.", "Only a silver whistle."], ["cloud", "The train entered the fog.", "Every window became black."]],
      [["bridge", "A bridge crossed the dark carriage.", "Shadows walked beside Sena."], ["house", "One shadow held a lantern.", "It had been waiting for a body."]],
      [["courier", "Sena gave it her spare coat.", "The shadow stepped inside."], ["notes", "The lantern lit the train.", "The conductor found his face."]],
      [["arcade", "The train reached UNDER HERE.", "It was a room beneath the town."], ["letter", "Sena kept the ticket.", "It now showed her way home."]],
    ],
  },
  {
    slug: "the-dream-lighthouse", title: "The Dream Lighthouse", subtitle: "01 / Beam for a Lost Sleep", sky: "#2e3c4c", ground: "#6d7c8b", coat: "#d79c68",
    pages: [
      [["house", "The lighthouse guided lost dreams.", "Its beam turned slowly over the sea."], ["courier", "Nari found a dream in the fog.", "It had forgotten its sleeper."]],
      [["letter", "The dream carried one address.", "A house under the bridge."], ["cloud", "Nari followed the beam downward.", "The fog became stairs."]],
      [["bridge", "A child waited in the dark.", "Their sleep was folded in a coat."], ["courier", "Nari opened the coat.", "Stars spilled across the river."]],
      [["house", "The child remembered the dream.", "The lighthouse beam turned gold."], ["notes", "The sea stopped tossing.", "The night found its shore."]],
      [["letter", "Nari kept one star.", "It blinked when someone woke."], ["house", "A new dream arrived.", "It wanted a window seat."]],
    ],
  },
  {
    slug: "the-direction-station", title: "The Direction Station", subtitle: "01 / Ticket to the Long Way Home", sky: "#34414a", ground: "#717e84", coat: "#d89d69",
    pages: [
      [["arcade", "The station sold directions.", "Tickets came with no destinations."], ["courier", "Ira bought the long way home.", "The ticket felt like a compass."]],
      [["letter", "The platform sign pointed sideways.", "A train waited behind the wall."], ["bridge", "The train crossed a bridge of arrows.", "Every arrow had a name."]],
      [["cloud", "Ira chose the arrow marked AGAIN.", "The sky opened above the carriage."], ["house", "A house appeared on the hill.", "Its door faced the tracks."]],
      [["courier", "Ira reached the house at sunset.", "The ticket dissolved in her hand."], ["notes", "The station clock moved forward.", "The arrows went quiet."]],
      [["letter", "Ira kept the blank ticket.", "It now pointed toward tomorrow."], ["arcade", "A new passenger arrived.", "They wanted the shortest way out."]],
    ],
  },
  {
    slug: "the-reflection-repair-shop", title: "The Reflection Repair Shop", subtitle: "01 / Crack Across the Face", sky: "#343b47", ground: "#737c83", coat: "#d79c69",
    pages: [
      [["house", "Reflections cracked in the shop.", "One mirror refused to show anyone."], ["courier", "Mika brought a broken face.", "It kept changing in her hands."]],
      [["letter", "The repair tag named a bridge.", "The mirror had fallen there."], ["cloud", "Mika followed the silver dust.", "It glittered under the rain."]],
      [["bridge", "The missing reflection hid below.", "It was practicing a new smile."], ["house", "Mika offered a clean frame.", "The reflection stepped inside."]],
      [["courier", "The face matched its owner.", "The mirror stopped trembling."], ["notes", "Mika sealed the crack.", "A second face appeared beside hers."]],
      [["letter", "The new reflection waved.", "It had a different story."], ["house", "Mika hung the mirror carefully.", "The shop door opened by itself."]],
    ],
  },
  {
    slug: "the-night-river-garden", title: "The Night-River Garden", subtitle: "01 / Flowers for the Current", sky: "#2e4145", ground: "#6c8179", coat: "#d89b68",
    pages: [
      [["garden", "The river garden bloomed at night.", "Its flowers faced downstream."], ["courier", "Oda found one closed bud.", "It had lost its current."]],
      [["letter", "The seed packet said: PLANT BY LISTENING.", "Oda sat beside the water."], ["cloud", "The river whispered a direction.", "The bud opened slightly."]],
      [["bridge", "The current hid under the bridge.", "It was carrying a lantern."], ["garden", "Oda placed the lantern in the soil.", "Roots began to glow."]],
      [["courier", "The flower found its direction.", "Every bloom turned toward the sea."], ["house", "A small house appeared on the bank.", "Someone had been waiting for light."]],
      [["notes", "Oda saved one glowing seed.", "It hummed with the river."], ["letter", "A new packet arrived.", "It was labeled FOR DAYBREAK."]],
    ],
  },
  {
    slug: "the-unfinished-morning-bakery", title: "The Unfinished-Morning Bakery", subtitle: "01 / Bread Before Sunrise", sky: "#443b42", ground: "#806f6e", coat: "#da9c65",
    pages: [
      [["house", "The bakery opened before mornings finished.", "Its ovens held pale light."], ["courier", "Mika found a loaf without a crust.", "It was still waiting for dawn."]],
      [["letter", "The order card said: FOR SOMEONE LATE.", "Mika checked the clock."], ["cloud", "The sunrise was stuck in fog.", "A warm line crossed the glass."]],
      [["bridge", "The line led beneath the bridge.", "A clockmaker held the morning shut."], ["courier", "Mika brought him the unfinished loaf.", "The clock began to rise."]],
      [["house", "The crust formed around the light.", "The city brightened slowly."], ["notes", "The clockmaker took one bite.", "He remembered breakfast."]],
      [["letter", "Mika kept the first crumb.", "It glowed before dawn."], ["house", "The next order arrived.", "A night wanted to end kindly."]],
    ],
  },
  {
    slug: "the-lost-umbrella-station", title: "The Lost-Umbrella Station", subtitle: "01 / Rain for a Stranger", sky: "#33434b", ground: "#718188", coat: "#d79b68",
    pages: [
      [["arcade", "The station stored lost umbrellas.", "They opened only for strangers."], ["courier", "Rae found a yellow one.", "Its handle pointed downhill."]],
      [["letter", "The tag read: RETURN IN RAIN.", "The station had no address."], ["cloud", "Rae followed the umbrella’s shadow.", "It led through a dry fog."]],
      [["bridge", "A bridge waited under the rain.", "Someone stood without a coat."], ["house", "Rae offered the umbrella.", "The rain changed direction."]],
      [["courier", "The stranger crossed safely.", "The umbrella folded itself."], ["notes", "The station gained a new route.", "It pointed toward weather."]],
      [["arcade", "Rae kept the yellow umbrella.", "It opened whenever someone was lost."], ["letter", "A new one arrived.", "Its fabric was made of clouds."]],
    ],
  },
  {
    slug: "the-lonely-constellation-clinic", title: "The Lonely-Constellation Clinic", subtitle: "01 / Three Stars Missing", sky: "#2c394a", ground: "#68778b", coat: "#d99d69",
    pages: [
      [["arcade", "The clinic treated lonely constellations.", "Three stars were missing from Orion."], ["courier", "Lena charted the empty spaces.", "They formed a door."]],
      [["letter", "The patient remembered a bridge.", "Its stars had fallen below."], ["cloud", "Lena followed the starlight.", "It led through the fog."]],
      [["bridge", "A tiny star waited beneath the bridge.", "It was hiding in a puddle."], ["house", "Two more slept in a window.", "The glass held their warmth."]],
      [["courier", "Lena returned the stars to the chart.", "The constellation breathed."], ["notes", "The door in the sky opened.", "A new pattern appeared."]],
      [["arcade", "The clinic closed at sunrise.", "The stars kept their appointment."], ["letter", "A comet arrived next.", "It had forgotten its tail."]],
    ],
  },
  {
    slug: "the-river-current-tailor", title: "The River-Current Tailor", subtitle: "01 / Hem for a Sideways Stream", sky: "#30444a", ground: "#6f8384", coat: "#d69b68",
    pages: [
      [["bridge", "The river had torn its current.", "It flowed sideways through town."], ["courier", "Sumi measured the water.", "The tape came back singing."]],
      [["letter", "The repair pattern named a bridge.", "One seam was full of fog."], ["cloud", "Sumi pinned the current.", "The river held still."]],
      [["house", "A house floated past the window.", "Someone waved from the chimney."], ["bridge", "Sumi stitched the first bend.", "The house turned downstream."]],
      [["courier", "The current remembered its bed.", "The town’s wells filled again."], ["notes", "Sumi trimmed the loose water.", "It became a silver thread."]],
      [["letter", "The river sent a thank-you wave.", "Sumi kept the pattern."], ["bridge", "Her next client arrived.", "A waterfall wanted a collar."]],
    ],
  },
  {
    slug: "the-runaway-weather-school", title: "The Runaway-Weather School", subtitle: "01 / Lesson in Falling", sky: "#33424c", ground: "#738188", coat: "#d79b68",
    pages: [
      [["house", "The school taught weather to behave.", "One cloud kept skipping class."], ["courier", "Mina found it behind the gym.", "It was hiding a thunderclap."]],
      [["letter", "The lesson plan read: FALL GENTLY.", "The cloud had failed twice."], ["cloud", "Mina carried it to the roof.", "The sky opened a notebook."]],
      [["bridge", "The cloud drifted under the bridge.", "A river below tried to copy it."], ["courier", "Mina taught it one soft drop.", "The drop became a door."]],
      [["house", "The cloud returned to class.", "Every student applauded in rain."], ["notes", "The teacher marked it present.", "The thunderclap stayed after school."]],
      [["letter", "Mina kept the lesson plan.", "It was damp with good news."], ["cloud", "A new cloud arrived late.", "It wanted to learn lightning."]],
    ],
  },
  {
    slug: "the-echo-repairer", title: "The Echo Repairer", subtitle: "01 / A Voice with a Missing End", sky: "#363d48", ground: "#737d82", coat: "#d89c69",
    pages: [
      [["house", "Echoes broke in ordinary places.", "Jin repaired them with thread."], ["courier", "A voice arrived without an ending.", "It kept knocking on glass."]],
      [["letter", "The repair note named a bridge.", "The final word was hiding there."], ["bridge", "Jin followed the knock below.", "The river repeated the first half."]],
      [["cloud", "A cloud carried the missing ending.", "It sounded like a door closing."], ["courier", "Jin caught it in a jar.", "The echo stopped shivering."]],
      [["house", "The repaired voice called home.", "A window opened upstairs."], ["notes", "Jin stitched the last syllable.", "The jar became warm."]],
      [["letter", "The voice thanked him twice.", "The second thank-you was new."], ["courier", "Another echo arrived.", "This one had forgotten its beginning."]],
    ],
  },
  {
    slug: "the-name-lending-station", title: "The Name-Lending Station", subtitle: "01 / Borrowed for the Journey", sky: "#3d3b47", ground: "#75717c", coat: "#d99d68",
    pages: [
      [["arcade", "The station lent names by the hour.", "Passengers returned them at sunset."], ["courier", "Aya borrowed River.", "The name felt cool in her mouth."]],
      [["letter", "The ticket said: DO NOT USE TWICE.", "Aya heard footsteps behind her."], ["bridge", "A bridge recognized the name.", "It opened a hidden lane."]],
      [["house", "The lane led to a house with no sign.", "Someone inside had lost their name."], ["cloud", "Aya offered River.", "The walls began to flow."]],
      [["courier", "The house remembered its owner.", "The name returned like rain."], ["notes", "Aya crossed the bridge again.", "River became a quiet goodbye."]],
      [["letter", "She returned the borrowed name.", "The station stamped it HOME."], ["arcade", "A new traveler arrived.", "They wanted the name of courage."]],
    ],
  },
  {
    slug: "the-undercity-garden", title: "The Undercity Garden", subtitle: "01 / Roots Beneath the Rails", sky: "#2f413f", ground: "#6c8173", coat: "#d69b68",
    pages: [
      [["garden", "The city had a garden underground.", "Its roots grew around the rails."], ["courier", "Nori found a seed on the platform.", "It vibrated with footsteps."]],
      [["letter", "The seed packet read: PLANT AFTER LAST TRAIN.", "Nori waited in the dark."], ["arcade", "The last train passed.", "The tunnel filled with green light."]],
      [["bridge", "Roots climbed across the tunnel.", "They built a bridge of vines."], ["cloud", "Nori crossed into a hidden plaza.", "Rain fell from the ceiling."]],
      [["house", "A small house grew beside the tracks.", "Someone lit a window."], ["garden", "Nori planted the seed.", "The roots found the city’s heart."]],
      [["notes", "The garden bloomed at rush hour.", "Commuters carried flowers home."], ["letter", "A new seed arrived.", "It was labeled ABOVEGROUND."]],
    ],
  },
  {
    slug: "the-letter-lighthouse", title: "The Letter Lighthouse", subtitle: "01 / Beacon for an Unsent Page", sky: "#30404c", ground: "#707f89", coat: "#d89c69",
    pages: [
      [["house", "The lighthouse guided unfinished letters.", "Its lamp burned with blue ink."], ["courier", "Mara found a page with no ending.", "The sea kept turning it over."]],
      [["letter", "The page named a bridge.", "Its last sentence was hidden below."], ["cloud", "Mara followed ink through the fog.", "The lighthouse bell rang once."]],
      [["bridge", "A final sentence waited under the bridge.", "It was written in salt."], ["courier", "Mara carried it uphill.", "The page began to dry."]],
      [["house", "The letter reached its reader.", "The lighthouse beam turned gold."], ["notes", "The missing ending became a door.", "Someone stepped through."]],
      [["letter", "Mara kept the blank margin.", "It filled itself at dawn."], ["house", "A new page arrived.", "It asked for a little courage."]],
    ],
  },
  {
    slug: "the-weather-cafe", title: "The Weather Café", subtitle: "01 / Table for a Thunderstorm", sky: "#413b43", ground: "#796f73", coat: "#d99b68",
    pages: [
      [["house", "The café served weather by the cup.", "Thunder sat in the corner booth."], ["courier", "Aya poured it chamomile.", "The lightning calmed down."]],
      [["letter", "The menu listed three kinds of rain.", "One was homesick."], ["cloud", "Aya followed the wet footprints.", "They ended at the bridge."]],
      [["bridge", "A fog bank waited beneath the bridge.", "It wanted a table near the window."], ["courier", "Aya carried out a chair.", "The river stopped whispering."]],
      [["house", "The weather drank slowly.", "The town’s gardens opened."], ["notes", "Aya wrote the order down.", "One storm, extra sunlight."]],
      [["letter", "The café closed at sunrise.", "The table stayed warm."], ["house", "A new guest arrived.", "A heatwave asking for ice."]],
    ],
  },
  {
    slug: "the-river-school", title: "The River School", subtitle: "01 / Lesson Beneath the Current", sky: "#2e444b", ground: "#6d8385", coat: "#d69b68",
    pages: [
      [["house", "The school met beneath the river.", "Lessons were written on shells."], ["courier", "Nori attended the first class.", "The teacher was a current."]],
      [["letter", "The assignment read: REMEMBER THE SHORE.", "Nori had never seen it."], ["cloud", "The river lifted her through a window.", "Rain fell inside the classroom."]],
      [["bridge", "A bridge lesson waited above.", "Its arches were made of water."], ["house", "Nori drew the missing shore.", "The river copied her line."]],
      [["courier", "The current found its banks.", "Every shell began to ring."], ["notes", "The teacher marked her present.", "The school gained a door."]],
      [["letter", "Nori kept the shell notebook.", "It filled with tides."], ["house", "The next lesson arrived.", "How to carry rain home."]],
    ],
  },
  {
    slug: "the-road-disappearing-mechanic", title: "The Road-Disappearing Mechanic", subtitle: "01 / Repair Before the Corner", sky: "#35434a", ground: "#718087", coat: "#d89c68",
    pages: [
      [["arcade", "Roads disappeared at the mechanic’s shop.", "Their bolts rolled under the lifts."], ["courier", "Rin brought a road in a box.", "It was missing three turns."]],
      [["letter", "The repair order said: CHECK THE BRIDGE.", "Rin packed a wrench."], ["bridge", "The bridge had lost its middle.", "Cars waited in the fog."]],
      [["cloud", "Rin found the missing turns.", "They were circling a cloud."], ["house", "A house had driven into the sky.", "Its porch pointed home."]],
      [["courier", "Rin bolted the turns back.", "The road remembered traffic."], ["notes", "The house came down gently.", "The bridge held."]],
      [["arcade", "Rin returned the road to its box.", "It had gained a new lane."], ["letter", "The next repair arrived.", "A path that only appeared at night."]],
    ],
  },
  {
    slug: "the-borrowed-morning-library", title: "The Borrowed-Morning Library", subtitle: "01 / Return Before Noon", sky: "#3b3b49", ground: "#746f7c", coat: "#d89c68",
    pages: [
      [["house", "The library lent out mornings.", "Readers returned them by noon."], ["courier", "Mio borrowed a pale Tuesday.", "It came with a silver bookmark."]],
      [["letter", "The checkout card said: DO NOT MISPLACE THE SUN.", "Mio tucked it away."], ["cloud", "The morning fogged the windows.", "A sunrise moved through the stacks."]],
      [["bridge", "The sunrise crossed beneath the bridge.", "It was looking for its owner."], ["house", "Mio found a house asleep.", "Its chimney held the light."]],
      [["courier", "She returned the sunrise through the chimney.", "The house woke gently."], ["notes", "The library clock reached noon.", "The silver bookmark opened."]],
      [["letter", "Mio returned the borrowed morning.", "It left one warm page behind."], ["house", "The next reader arrived.", "They needed a Monday."]],
    ],
  },
  {
    slug: "the-name-harbor", title: "The Name Harbor", subtitle: "01 / Mooring for a Lost Name", sky: "#30434c", ground: "#708187", coat: "#d79c69",
    pages: [
      [["bridge", "The harbor repaired lost names.", "They arrived in bottles."], ["courier", "Sena found one without a label.", "It floated against the tide."]],
      [["letter", "The bottle opened at the pier.", "A name rose like sea smoke."], ["cloud", "Sena followed it inland.", "The fog spelled two letters."]],
      [["house", "A house had forgotten its owner.", "The name waited by the door."], ["bridge", "Sena tied the name to the bell.", "The harbor began to hum."]],
      [["courier", "The house recognized the sound.", "Its windows filled with light."], ["notes", "The name settled into the walls.", "The fog cleared."]],
      [["letter", "Sena corked the empty bottle.", "It now carried a home."], ["bridge", "A new name arrived by tide.", "It wanted a family."]],
    ],
  },
  {
    slug: "the-tiny-storm-school", title: "The Tiny-Storm School", subtitle: "01 / Thunder in a Teacup", sky: "#36434b", ground: "#738086", coat: "#d99b68",
    pages: [
      [["cloud", "The school trained tiny storms.", "Thunder fit inside teacups."], ["courier", "Aya’s storm kept leaking rain.", "It had stage fright."]],
      [["letter", "The lesson said: RUMBLE WITH CARE.", "Aya practiced near the window."], ["house", "The window answered with lightning.", "The storm grew brave."]],
      [["bridge", "Aya carried it beneath the bridge.", "The river needed one cloud."], ["cloud", "The tiny storm opened its cup.", "Rain climbed into the sky."]],
      [["courier", "The river thanked it with a wave.", "The storm stopped shaking."], ["notes", "Aya received a gold mark.", "The thunder was perfectly small."]],
      [["letter", "The storm graduated at dusk.", "It left one drop behind."], ["cloud", "A new student arrived.", "A hurricane wearing a hat."]],
    ],
  },
  {
    slug: "the-lost-color-night-train", title: "The Lost-Color Night Train", subtitle: "01 / Carriage of Blue", sky: "#2f3949", ground: "#687786", coat: "#d79b68",
    pages: [
      [["arcade", "The night train carried lost colors.", "Blue sat in carriage seven."], ["courier", "Rin bought a ticket.", "The ink turned silver."]],
      [["letter", "The conductor asked for a memory.", "Rin offered an ocean."], ["cloud", "The carriage filled with blue.", "The windows became deep water."]],
      [["bridge", "The train crossed a bridge of rain.", "A town below had gone gray."], ["house", "Rin opened the carriage door.", "Blue spilled into the streets."]],
      [["courier", "The town remembered its sky.", "Every roof turned bright."], ["notes", "The conductor punched the ticket.", "Rin kept the blue hole."]],
      [["arcade", "The train departed before dawn.", "A new color boarded."], ["letter", "It was the gold of a promise.", "Rin found an empty seat."]],
    ],
  },
  {
    slug: "the-voice-bakery", title: "The Voice Bakery", subtitle: "01 / Loaf with a Lullaby", sky: "#463b40", ground: "#806f6d", coat: "#da9c65",
    pages: [
      [["house", "The bakery preserved voices in bread.", "The ovens hummed in harmony."], ["courier", "Mira found a loaf singing softly.", "It had no owner."]],
      [["letter", "The recipe named a bridge.", "The last verse was missing."], ["cloud", "Mira followed the tune through fog.", "It led below the river."]],
      [["bridge", "A child waited under the bridge.", "She had forgotten her song."], ["courier", "Mira broke the loaf in half.", "The first note returned."]],
      [["house", "The child sang the rest.", "The bakery doors opened wide."], ["notes", "Every loaf began to rise.", "The ovens learned the melody."]],
      [["letter", "Mira kept one warm crumb.", "It whispered before sunrise."], ["courier", "A new order arrived.", "A voice wanted to be heard."]],
    ],
  },
  {
    slug: "the-unfinished-journey-harbor", title: "The Unfinished-Journey Harbor", subtitle: "01 / Boat with No Shore", sky: "#30434c", ground: "#718187", coat: "#d79b68",
    pages: [
      [["bridge", "The harbor repaired unfinished journeys.", "One boat had no shore."], ["courier", "Sena checked its empty map.", "The ink pointed inward."]],
      [["letter", "The boat carried one suitcase.", "It contained a quiet goodbye."], ["cloud", "Sena followed the compass into fog.", "The sea forgot its name."]],
      [["house", "A house floated beyond the harbor.", "Its porch faced nowhere."], ["bridge", "Sena tied the boat to the steps.", "The journey stopped shaking."]],
      [["courier", "The suitcase opened by itself.", "A road unfolded across the water."], ["notes", "The house gained a shore.", "The boat found its route."]],
      [["letter", "Sena stamped the map complete.", "The next boat arrived empty."], ["bridge", "It was waiting for someone.", "The harbor bell rang."]],
    ],
  },
  {
    slug: "the-borrowed-shadow-museum", title: "The Borrowed-Shadow Museum", subtitle: "01 / Exhibit with Two Owners", sky: "#393945", ground: "#746f7b", coat: "#d99c68",
    pages: [
      [["house", "The museum displayed borrowed shadows.", "Each case had two owners."], ["courier", "Ira found a shadow with no case.", "It followed her politely."]],
      [["letter", "The label read: RETURN AFTER DARK.", "Ira checked the clock."], ["notes", "The shadow pointed at the bridge.", "Its edges began to blur."]],
      [["bridge", "A second owner waited below.", "They had forgotten their shape."], ["cloud", "Ira opened the museum door.", "The fog entered first."]],
      [["courier", "The shadow chose its owner.", "The other person grew solid."], ["house", "The exhibit case closed gently.", "The museum gained a window."]],
      [["letter", "Ira filed the empty label.", "It now carried a name."], ["notes", "A new shadow arrived.", "It belonged to a house."]],
    ],
  },
  {
    slug: "the-rooftop-moonlight-school", title: "The Rooftop Moonlight School", subtitle: "01 / Lesson in Silver", sky: "#2e3b4a", ground: "#6b7b89", coat: "#d89b68",
    pages: [
      [["house", "The school taught moonlight to children.", "Class met on rooftops."], ["courier", "Nori brought a jar of silver.", "It was leaking stars."]],
      [["letter", "The lesson said: HOLD THE DARK GENTLY.", "Nori practiced near the chimney."], ["cloud", "The silver climbed into the sky.", "The rooftops brightened."]],
      [["bridge", "A moonbeam crossed the bridge.", "It carried a sleeping cat."], ["courier", "Nori guided it upstairs.", "The cat began to purr."]],
      [["house", "The lesson ended at dawn.", "The moon left a small note."], ["notes", "It read: KEEP LOOKING UP.", "The class applauded softly."]],
      [["letter", "Nori kept the silver jar.", "It glowed in empty rooms."], ["cloud", "A new student arrived.", "They brought a piece of dusk."]],
    ],
  },
  {
    slug: "the-footstep-museum", title: "The Footstep Museum", subtitle: "01 / Exhibit of a Vanished Walk", sky: "#3b3a47", ground: "#746f7b", coat: "#d99b68",
    pages: [
      [["house", "The museum displayed footsteps.", "Some had never reached their doors."], ["courier", "Mika found one in the dust.", "It was still moving."]],
      [["letter", "The label named a bridge.", "The second step was missing."], ["cloud", "Mika followed the trail through fog.", "It ended below the river."]],
      [["bridge", "A child waited under the bridge.", "She had forgotten how to walk home."], ["courier", "Mika lent her the missing step.", "The dust began to glow."]],
      [["house", "The child crossed the riverbank.", "The museum doors opened wide."], ["notes", "The footsteps returned together.", "The floor learned a song."]],
      [["letter", "Mika labeled the empty case.", "RETURNED TO OWNER."], ["courier", "Another step arrived.", "It belonged to a dancer."]],
    ],
  },
  {
    slug: "the-weather-bakery", title: "The Weather Bakery", subtitle: "01 / Rain in the Oven", sky: "#463c42", ground: "#806f6d", coat: "#da9c65",
    pages: [
      [["house", "The bakery baked weather.", "Rain rose from the ovens."], ["courier", "Pella found a storm in the dough.", "It was too dry to thunder."]],
      [["letter", "The recipe called for river salt.", "Pella followed the sound of water."], ["cloud", "A river ran beneath the bridge.", "The salt shimmered on its banks."]],
      [["bridge", "Pella carried the salt upstairs.", "The dough began to rumble."], ["courier", "Lightning curled through the flour.", "The oven door opened."]],
      [["house", "The storm rose into the sky.", "The dry fields turned green."], ["notes", "Pella kept one crumb of rain.", "It dripped before sunrise."]],
      [["letter", "The next order arrived.", "A cloud wanted a birthday cake."], ["cloud", "Pella checked the oven.", "It was already snowing."]],
    ],
  },
  {
    slug: "the-borrowed-dream-station", title: "The Borrowed-Dream Station", subtitle: "01 / Ticket for Someone Else", sky: "#303b4b", ground: "#6f7e89", coat: "#d79c68",
    pages: [
      [["arcade", "The station lent out dreams.", "Passengers returned them at waking."], ["courier", "Rin borrowed a blue one.", "It belonged to a stranger."]],
      [["letter", "The ticket warned: DREAM CAREFULLY.", "Rin boarded the night train."], ["cloud", "The carriage filled with clouds.", "A door appeared in the ceiling."]],
      [["bridge", "The dream crossed beneath the bridge.", "A child waited in the rain."], ["house", "Rin returned the blue dream.", "The child opened the door."]],
      [["courier", "The station clock struck waking.", "The dream folded into a ticket."], ["notes", "Rin found a new name on it.", "It was hers."]],
      [["letter", "She returned the ticket.", "The station kept one blue star."], ["arcade", "A new passenger arrived.", "They wanted a dream of home."]],
    ],
  },
  {
    slug: "the-underground-lake-garden", title: "The Underground Lake Garden", subtitle: "01 / Flowers Beneath the Water", sky: "#2d4448", ground: "#6d827a", coat: "#d69b68",
    pages: [
      [["garden", "The garden grew beneath an underground lake.", "Its flowers floated upside down."], ["courier", "Oda found a seed in the reeds.", "It was full of moonlight."]],
      [["letter", "The seed packet said: PLANT BELOW THE BRIDGE.", "Oda borrowed a diving bell."], ["cloud", "The water opened around her.", "The roots glowed beneath."]],
      [["bridge", "A stone bridge crossed the lake floor.", "A house waited on its far side."], ["house", "Someone inside needed a flower.", "The windows were dark."]],
      [["garden", "Oda planted the moonlit seed.", "The lake filled with stars."], ["courier", "The house opened its doors.", "Fish swam through the halls."]],
      [["notes", "Oda kept one glowing petal.", "It floated when she slept."], ["letter", "A new seed arrived.", "It was labeled SURFACE."]],
    ],
  },
  {
    slug: "the-lullaby-clinic", title: "The Lullaby Clinic", subtitle: "01 / Song for a Sleepless House", sky: "#373b49", ground: "#747582", coat: "#d89c68",
    pages: [
      [["house", "The clinic treated forgotten lullabies.", "They arrived in paper cups."], ["courier", "Mira found one without a melody.", "It kept trembling on the shelf."]],
      [["letter", "The chart named a house beneath the bridge.", "Mira packed a silver tuning fork."], ["cloud", "The fog hummed around her.", "A note appeared in the rain."]],
      [["bridge", "A sleepless house waited below.", "Every window was awake."], ["courier", "Mira struck the tuning fork.", "The walls began to breathe."]],
      [["house", "The lullaby found its first note.", "The house lowered its lights."], ["notes", "Mira sang the ending.", "The river stopped moving."]],
      [["letter", "The clinic filed the returned song.", "It slept in its cup."], ["courier", "A new patient arrived.", "A nursery rhyme with no child."]],
    ],
  },
  {
    slug: "the-spare-morning-train", title: "The Spare-Morning Train", subtitle: "01 / Departure Before Dawn", sky: "#33424b", ground: "#718087", coat: "#d79b68",
    pages: [
      [["arcade", "The train carried spare mornings.", "Some passengers had missed theirs."], ["courier", "Nori found a carriage of dawn.", "It was waiting with the doors open."]],
      [["letter", "The ticket said: ONE MORNING ONLY.", "Nori held it tightly."], ["cloud", "The train crossed a bridge of fog.", "The sky turned pale behind it."]],
      [["house", "A house had slept through spring.", "Its windows were full of dust."], ["courier", "Nori delivered the spare morning.", "The chimney began to smoke."]],
      [["notes", "The house opened every door.", "A garden remembered how to grow."], ["bridge", "The train whistle called her back.", "The morning folded into a ticket."]],
      [["letter", "Nori kept one sunbeam.", "It warmed a late breakfast."], ["arcade", "The next passenger boarded.", "They had missed an entire year."]],
    ],
  },
  {
    slug: "the-reflection-harbor", title: "The Reflection Harbor", subtitle: "01 / Mirror-Tide", sky: "#30434b", ground: "#6e8386", coat: "#d89c69",
    pages: [
      [["bridge", "The harbor moored borrowed reflections.", "They shimmered beneath the pier."], ["courier", "Aya found one facing backward.", "It was afraid of the water."]],
      [["letter", "The harbor tag named a bridge.", "Aya followed the silver tide."], ["cloud", "The fog reflected a second sky.", "A door appeared in it."]],
      [["house", "A house waited beyond the door.", "Its mirrors showed no one."], ["bridge", "Aya returned the reflection.", "The windows filled with faces."]],
      [["courier", "The house remembered its guests.", "The harbor bell rang twice."], ["notes", "Aya polished the last mirror.", "It reflected a way home."]],
      [["letter", "She left one reflection moored.", "It wanted to watch the tide."], ["bridge", "A new boat arrived.", "It carried a room of mirrors."]],
    ],
  },
  {
    slug: "the-quiet-room-gardener", title: "The Quiet-Room Gardener", subtitle: "01 / Planting a Place to Breathe", sky: "#34423e", ground: "#718070", coat: "#d69a68",
    pages: [
      [["garden", "The gardener grew quiet rooms.", "They sprouted from small gray seeds."], ["courier", "Oda planted one by the station.", "The city softened around it."]],
      [["letter", "The seed packet said: WATER WITH LISTENING.", "Oda sat beside the rails."], ["cloud", "The train passed without sound.", "A door opened in the soil."]],
      [["bridge", "The quiet room grew beneath the bridge.", "Rain stopped at its walls."], ["house", "Someone rested inside.", "Their shadow finally unclenched."]],
      [["garden", "Oda added a window.", "The room filled with green light."], ["courier", "The city sent more people.", "The room made space."]],
      [["notes", "Oda saved one seed.", "It was warm in her pocket."], ["letter", "A new packet arrived.", "It was labeled FOR THE NOISY HEART."]],
    ],
  },
  {
    slug: "the-voice-lighthouse", title: "The Voice Lighthouse", subtitle: "01 / Beacon for a Whisper", sky: "#30404c", ground: "#6f8089", coat: "#d89c69",
    pages: [
      [["house", "The lighthouse stored voices in its lamp.", "Each beam carried a whisper."], ["courier", "Mara found one voice asleep.", "It had forgotten its speaker."]],
      [["letter", "The log named a bridge.", "The voice was last heard below it."], ["cloud", "Mara followed the beam through fog.", "The sea repeated one word."]],
      [["bridge", "A child waited beneath the bridge.", "She had lost her voice to the water."], ["courier", "Mara opened the lamp.", "The whisper became a song."]],
      [["house", "The child sang into the beam.", "The lighthouse turned gold."], ["notes", "Every window heard her.", "The sea gave back the word."]],
      [["letter", "Mara filed the returned voice.", "It glowed inside the lamp."], ["courier", "A new whisper arrived.", "It belonged to the moon."]],
    ],
  },
  {
    slug: "the-name-bakery", title: "The Name Bakery", subtitle: "01 / Loaf for a Stranger", sky: "#463b42", ground: "#806f6c", coat: "#da9c65",
    pages: [
      [["house", "The bakery baked names into bread.", "Some loaves had forgotten their crust."], ["courier", "Pella found one called Maybe.", "It was still warm."]],
      [["letter", "The recipe named a bridge.", "The name had fallen into the river."], ["cloud", "Pella followed the scent downstream.", "The fog tasted like cinnamon."]],
      [["bridge", "A stranger waited beneath the bridge.", "They had never been called."], ["courier", "Pella broke the loaf in half.", "The first syllable returned."]],
      [["house", "The stranger spoke their name.", "The bakery ovens rang."], ["notes", "The river carried the last crumb.", "Every door opened."]],
      [["letter", "Pella kept the empty recipe card.", "It now had handwriting."], ["courier", "A new order arrived.", "A name wanted to be shared."]],
    ],
  },
  {
    slug: "the-moving-bridge-school", title: "The Moving-Bridge School", subtitle: "01 / Lesson While Crossing", sky: "#33424b", ground: "#718087", coat: "#d79b68",
    pages: [
      [["bridge", "The school moved with its bridge.", "Classes crossed a new river each day."], ["courier", "Nori arrived late.", "The classroom had already moved."]],
      [["letter", "The lesson plan read: FIND THE CENTER.", "Nori followed the bell."], ["cloud", "The bridge drifted into fog.", "The desks began to float."]],
      [["house", "A house stood in the middle.", "Its roof was the classroom."], ["bridge", "Nori found the bridge’s center.", "It was a small garden."]],
      [["courier", "The students planted their answers.", "The bridge stopped wandering."], ["notes", "The teacher marked the route.", "HOME BY SUNSET."]],
      [["letter", "Nori kept one bridge bell.", "It rang near new lessons."], ["bridge", "The next class arrived.", "They were learning to turn."]],
    ],
  },
  {
    slug: "the-key-garden", title: "The Key Garden", subtitle: "01 / Locks Beneath the Soil", sky: "#33443e", ground: "#718070", coat: "#d69b68",
    pages: [
      [["garden", "The garden grew lost keys.", "They bloomed beneath the moss."], ["courier", "Oda found a silver key.", "It had no lock."]],
      [["letter", "The seed packet said: PLANT BY THE BRIDGE.", "Oda carried it through rain."], ["cloud", "The soil opened like a drawer.", "A staircase waited below."]],
      [["bridge", "A locked room sat under the bridge.", "Its windows faced the river."], ["house", "Oda tried the silver key.", "The room remembered a garden."]],
      [["courier", "The door opened into spring.", "Every lost key turned green."], ["garden", "Oda planted the room’s first seed.", "Roots found the lock."]],
      [["notes", "Oda kept one small key.", "It opened whenever someone was stuck."], ["letter", "A new seed arrived.", "It was labeled FORGIVENESS."]],
    ],
  },
  {
    slug: "the-direction-bakery", title: "The Direction Bakery", subtitle: "01 / Loaf for the Long Way", sky: "#473c42", ground: "#806f6e", coat: "#da9c65",
    pages: [
      [["house", "The bakery baked directions.", "Each loaf pointed somewhere."], ["courier", "Pella found one facing backward.", "It smelled like rain."]],
      [["letter", "The recipe named a bridge.", "The long way began beneath it."], ["cloud", "Pella followed the scent through fog.", "The road bent toward the river."]],
      [["bridge", "A traveler waited under the bridge.", "They had forgotten home."], ["courier", "Pella broke the loaf in half.", "The crumbs formed arrows."]],
      [["house", "The arrows led to a warm door.", "The traveler stepped inside."], ["notes", "The bakery ovens rang.", "The road found its ending."]],
      [["letter", "Pella saved one arrow crumb.", "It pointed toward tomorrow."], ["courier", "A new order arrived.", "A mountain wanted a shortcut."]],
    ],
  },
  {
    slug: "the-unfinished-shadow-harbor", title: "The Unfinished-Shadow Harbor", subtitle: "01 / Mooring at Dusk", sky: "#30414b", ground: "#708187", coat: "#d79b68",
    pages: [
      [["bridge", "The harbor moored unfinished shadows.", "They waited beside the boats."], ["courier", "Sena found one without feet.", "It kept drifting toward land."]],
      [["letter", "The harbor tag named a house.", "The shadow had left its owner there."], ["cloud", "Sena followed it through fog.", "The tide turned silver."]],
      [["house", "A house stood beside the bridge.", "Its windows showed only darkness."], ["bridge", "Sena tied the shadow to the gate.", "The walls began to glow."]],
      [["courier", "The owner stepped outside.", "The shadow finished its shape."], ["notes", "The harbor bell marked dusk.", "The boat stopped rocking."]],
      [["letter", "Sena filed the empty tag.", "It now carried a name."], ["bridge", "A new shadow arrived.", "It belonged to the sea."]],
    ],
  },
  {
    slug: "the-homesick-star-clinic", title: "The Homesick-Star Clinic", subtitle: "01 / Treatment for a Falling Light", sky: "#2e3b4b", ground: "#6c7c8d", coat: "#d89c69",
    pages: [
      [["arcade", "The clinic treated homesick stars.", "One had fallen into a cup."], ["courier", "Mira charted its pulse.", "It missed the night sky."]],
      [["letter", "The chart named a bridge.", "The star had fallen there first."], ["cloud", "Mira carried the cup outside.", "The fog opened overhead."]],
      [["bridge", "A child waited beneath the bridge.", "She had been keeping the star warm."], ["courier", "Mira lifted the cup.", "The star began to rise."]],
      [["house", "The star returned to its constellation.", "The clinic lights dimmed."], ["notes", "The child made a wish.", "The wish became a window."]],
      [["letter", "Mira filed the empty cup.", "It glittered after midnight."], ["arcade", "A comet arrived next.", "It was homesick for somewhere else."]],
    ],
  },
  {
    slug: "the-moving-cloud-school", title: "The Moving-Cloud School", subtitle: "01 / Lesson Above the Weather", sky: "#34434c", ground: "#738189", coat: "#d79b68",
    pages: [
      [["cloud", "The school traveled on a cloud.", "Its classrooms changed shape."], ["courier", "Nori arrived during a storm.", "The bell was made of rain."]],
      [["letter", "The lesson plan read: HOLD THE SKY.", "Nori reached for the ceiling."], ["house", "The cloud dipped over a bridge.", "A house waved below."]],
      [["bridge", "The students crossed a moonbeam.", "Their desks followed behind."], ["courier", "Nori found the cloud’s center.", "It was a quiet room."]],
      [["notes", "The class stabilized the weather.", "The cloud stopped running."], ["cloud", "The teacher marked everyone present.", "The sky opened blue."]],
      [["letter", "Nori kept the rain bell.", "It rang before good lessons."], ["house", "A new student arrived.", "They brought a thunderhead."]],
    ],
  },
  {
    slug: "the-salt-clock-orchard", title: "The Salt-Clock Orchard", subtitle: "01 / Fruit That Remembers", ink: "#243f45", cream: "#f8efd7", accent: "#d57a5e", night: "#182b3b",
    pages: [
      [["Orchard at low tide", "Mio winds a clock made of salt beside trees that grow on the seabed.", "Every fruit ticks once when the lost tide returns.", "salt orchard"], ["A brass apple", "One apple rings with a voice Mio has not heard since childhood.", "She pockets it before the gulls can answer.", "brass apple"]],
      [["The dry channel", "At noon the sea pulls away, exposing a path between the roots.", "Mio follows the ticking inland.", "dry channel"], ["A buried minute", "She finds a minute sealed in glass, still warm from someone else's day.", "The orchard keeper says it belongs to the town.", "glass minute"]],
      [["The keeper's ledger", "Names of vanished tides fill the ledger, each crossed out by a different hand.", "Mio recognizes her mother's handwriting.", "old ledger"], ["Fruit choir", "The trees begin ticking together, making a rhythm like footsteps upstairs.", "Something is coming through the sand.", "ticking trees"]],
      [["The tide returns", "Water climbs the path, carrying a small house on its back.", "Mio opens the brass apple and hears her mother say: Keep walking.", "returning tide"], ["The house afloat", "Inside the drifting house, every room is one lost minute.", "The last room is still waiting for Mio.", "floating house"]],
      [["A new clock", "Mio plants the glass minute beneath the oldest tree.", "The orchard stops counting what the town has lost.", "planting time"], ["Low-tide morning", "At dawn, the first fruit falls into her hands without ticking.", "It tastes like a future that has finally arrived.", "quiet harvest"]]
    ]
  },
  {
    slug: "the-borrowed-name-observatory", title: "The Borrowed-Name Observatory", subtitle: "01 / A Name for the Comet", ink: "#3c3155", cream: "#f3eadb", accent: "#d99b58", night: "#1b1932",
    pages: [
      [["Rooftop observatory", "Ren labels stars with names borrowed from people who cannot sleep.", "Tonight a comet arrives without a name.", "rooftop dome"], ["The blank chart", "Every telescope points at the same empty square.", "The silence there has a pulse.", "blank star chart"]],
      [["A name on loan", "Ren borrows the name of a baker who dreams in blue.", "The comet brightens, but the baker forgets her own name.", "name ledger"], ["Return policy", "The observatory's old bell says borrowed names must come back before dawn.", "Ren has six hours to find a truer word.", "bell tower"]],
      [["The sleeping city", "Ren walks through windows full of people dreaming names into their pillows.", "A child whispers a word no telescope can spell.", "sleeping windows"], ["The comet's tail", "The tail sketches a door above the city.", "Behind it waits a sky with no owners.", "comet door"]],
      [["A name from nowhere", "Ren tells the comet its name is Far-Enough.", "The borrowed names fly home like paper birds.", "paper birds"], ["The open dome", "The comet descends through the observatory roof without breaking a tile.", "It leaves one cold spark in Ren's hand.", "comet landing"]],
      [["Morning chart", "The blank square now holds a small, steady star.", "Ren writes Far-Enough in pencil, leaving room to revise.", "morning chart"], ["The baker remembers", "Across town, the blue-dreaming baker wakes and says Ren's name first.", "The observatory bell rings once.", "baker sunrise"]]
    ]
  },
  {
    slug: "the-night-market-cartographer", title: "The Night-Market Cartographer", subtitle: "01 / A Map for the Missing Stall", ink: "#4a3442", cream: "#f4e7d0", accent: "#c86f5b", night: "#211c32",
    pages: [
      [["Market after midnight", "Toma draws maps of stalls that only appear when everyone goes home.", "One stall is missing from tonight's market.", "empty market lane"], ["The red thread", "A red thread leads from the fountain into a wall of rain.", "Toma pins it to the map.", "red thread"]],
      [["Rain wall", "Behind the rain is a street with no moon and no footsteps.", "The market signs are written backward.", "rain wall"], ["The spice seller", "A fox sells Toma a compass that points toward unfinished bargains.", "Its needle trembles at a dark doorway.", "fox spice stall"]],
      [["The missing stall", "Inside the doorway sits a stall selling things people almost said.", "The vendor has Toma's own handwriting.", "hidden stall"], ["Almost-said wares", "A jar labeled Sorry glows beside a spool marked Stay.", "Toma reaches for neither one.", "jars of words"]],
      [["A map folded twice", "Toma realizes the missing stall is not a place. It is a route between two regrets.", "He draws a bridge where the blank space was.", "folded map"], ["The vendor's price", "The vendor asks for one true direction in exchange for a way home.", "Toma points toward the person he avoided.", "truthful bargain"]],
      [["The market returns", "At dawn the hidden street folds back into the fountain.", "The missing stall appears in its proper place.", "fountain market"], ["A new sign", "Toma hangs a sign that reads: Ask before you leave.", "The map begins drawing itself.", "new market sign"]]
    ]
  },
  {
    slug: "the-house-that-keeps-tuesday", title: "The House That Keeps Tuesday", subtitle: "01 / The Seventh Morning", ink: "#3e4b3b", cream: "#f5eddc", accent: "#b97953", night: "#1e2b2d",
    pages: [
      [["The same morning", "Every day in the house is Tuesday, even when the calendar says otherwise.", "Aya wakes to the same cracked teacup.", "repeating kitchen"], ["The locked hallway", "A hallway appears only when the clock reaches 8:08.", "Aya hears someone sweeping behind the door.", "locked hallway"]],
      [["Tuesday's visitor", "A mail carrier delivers a letter dated tomorrow.", "It says: Do not let the house learn your birthday.", "tomorrow letter"], ["The birthday drawer", "The drawer is full of candles, all burned to different ages.", "Aya finds one with her name misspelled.", "candle drawer"]],
      [["The seventh Tuesday", "Aya counts seven identical mornings hidden under the floorboards.", "Each one contains a different version of the house.", "floorboard mornings"], ["The sweeping sound", "Behind the hallway door, an older Aya sweeps dust into a calendar.", "She says the house is hungry for sequence.", "older Aya"]],
      [["A stolen Wednesday", "Aya smuggles a Wednesday through the pantry window in a paper bag.", "The walls shudder at the unfamiliar light.", "paper Wednesday"], ["The house listens", "For the first time, the hallway clock skips a beat.", "Something inside the walls says: Again.", "listening house"]],
      [["The week opens", "The house coughs up every missing day at once.", "Aya's teacup finally cracks in a new way.", "days released"], ["A quiet Thursday", "The mail carrier returns with no letter, only a fresh calendar.", "Aya circles Thursday and leaves the door unlocked.", "fresh calendar"]]
    ]
  },
  {
    slug: "the-apology-aquarium", title: "The Apology Aquarium", subtitle: "01 / Fish That Say It First", ink: "#2f4c50", cream: "#f2ead9", accent: "#d07865", night: "#192c37",
    pages: [
      [["Basement aquarium", "Iori keeps an aquarium for apologies nobody has delivered.", "Each fish carries a sentence in its scales.", "basement tanks"], ["The red fish", "One red fish repeats Iori's name against the glass.", "Its scales spell: I should have stayed.", "red apology fish"]],
      [["The leaking tank", "A tank begins leaking seawater across the floor.", "The fish are swimming toward the locked exit.", "leaking tank"], ["A borrowed net", "Iori borrows a net from the building's quietest tenant.", "She says the fish only surface when someone is ready.", "borrowed net"]],
      [["The hallway ocean", "The basement door opens onto a hallway flooded to the ceiling.", "Every bubble contains a face saying nothing.", "flooded hallway"], ["The first sentence", "Iori catches a silver fish with a message for his brother.", "It says: I was afraid, not angry.", "silver fish"]],
      [["The dry room", "The hallway drains when Iori speaks the apology aloud.", "The aquarium lights turn on by themselves.", "dry aquarium room"], ["The empty tank", "The red fish vanishes, leaving one wet scale on the floor.", "Iori hears a door open upstairs.", "empty tank"]],
      [["A phone call", "Iori calls his brother before the fish can grow another message.", "For a long time, neither of them speaks.", "late phone call"], ["New water", "By morning, tiny blue fish have appeared in the aquarium.", "Their scales are blank, waiting.", "new blue fish"]]
    ]
  },
  {
    slug: "the-elevator-to-yesterday", title: "The Elevator to Yesterday", subtitle: "01 / Floor Minus One", ink: "#4d3b4f", cream: "#f3e8d6", accent: "#c57d5e", night: "#242033",
    pages: [
      [["The broken elevator", "Noa repairs an elevator whose buttons only go down.", "The lowest button is marked Yesterday.", "old elevator"], ["The first descent", "The doors open on a hallway that still smells like rain.", "Noa sees his own abandoned umbrella.", "yesterday hallway"]],
      [["Floor minus one", "A woman waits outside a door labeled 8:17.", "She asks whether Noa remembers the promise.", "woman at door"]],
      [["The missing minute", "Inside the door, one minute repeats forever: a hand almost reaching for a bell.", "Noa recognizes the hand as his own.", "repeating minute"], ["The service key", "The woman gives him a key stamped with tomorrow's date.", "She says the elevator has been waiting for the right mistake.", "service key"]],
      [["Going up", "Noa presses the button for Now, but the elevator refuses.", "A new button appears: Say it.", "elevator buttons"], ["The bell", "He rings the bell inside the repeating minute.", "The hallway changes its mind.", "doorbell"]],
      [["A different lobby", "The elevator returns to a lobby with sunlight on the floor.", "Noa's umbrella is dry and folded beside the door.", "sunlit lobby"], ["The promise", "The woman is gone, but her key is warm in Noa's palm.", "He calls the person he meant to meet.", "warm key"]]
    ]
  },
  {
    slug: "the-orchard-of-unsent-texts", title: "The Orchard of Unsent Texts", subtitle: "01 / Delete After Blooming", ink: "#435238", cream: "#f4ecd9", accent: "#d47d6a", night: "#20312c",
    pages: [
      [["Phone-lit orchard", "Mina tends an orchard where unsent messages grow as fruit.", "Some fruit buzzes softly in the dark.", "phone orchard"], ["The oldest tree", "The oldest tree carries a message from before Mina was born.", "Its screen says: I am still here.", "old message tree"]],
      [["Harvest night", "Mina picks a yellow fruit addressed to a number that no longer exists.", "The branch bleeds pixel-light.", "yellow message fruit"], ["The orchard crow", "A crow steals the fruit and drops a tiny delete icon.", "Mina follows it beyond the fence.", "delete icon"]],
      [["The erased road", "Beyond the fence, every road is made of crossed-out sentences.", "The crow lands on one that reads: Come home.", "crossed-out road"], ["A voice note", "Mina presses the message and hears her father's laugh.", "It ends before he says her name.", "voice note"]],
      [["The storm of drafts", "Wind tears unfinished texts from the trees and fills the sky with blue fragments.", "Mina catches the one she has feared sending.", "message storm"], ["Send", "She presses send before the words can change again.", "The orchard goes quiet.", "send button"]],
      [["New blossoms", "At dawn, the trees bloom with replies instead of drafts.", "Mina's phone rings once.", "reply blossoms"], ["A path home", "The crow returns the delete icon as a seed.", "Mina plants it beside the gate.", "seed by gate"]]
    ]
  },
  {
    slug: "the-bellmakers-sleep", title: "The Bellmaker's Sleep", subtitle: "01 / A Chime Underwater", ink: "#4b465b", cream: "#efe8dc", accent: "#c69362", night: "#22263b",
    pages: [
      [["Bellmaker's shop", "Jun makes bells for people who have forgotten how to wake.", "Every bell rings in a different dream.", "bell workshop"], ["The silent bell", "One unfinished bell refuses every hammer.", "Jun hears ocean water inside it.", "silent bell"]],
      [["The sleeping district", "At midnight, the whole district falls asleep standing up.", "Jun follows a trail of wet footprints to the canal.", "sleeping street"], ["Under the bridge", "A tiny bell hangs beneath the water's surface.", "Its chime travels through Jun's ribs.", "underwater bell"]],
      [["The borrowed dream", "Jun dives into a dream where the canal is a cathedral.", "A drowned choir asks him to finish the silent bell.", "dream cathedral"], ["The missing clapper", "The clapper is a small brass tooth held by a sleeping child.", "Jun cannot wake her without waking the whole city.", "brass clapper"]],
      [["A gentler strike", "Jun rings the unfinished bell against the water instead of the air.", "The child opens one eye and smiles.", "water bell"]],
      [["Morning bells", "The district wakes to a new sound beneath the streets.", "Everyone remembers one dream they had shared.", "waking district"], ["The finished bell", "Jun hangs the bell in his window.", "It rings whenever someone is ready to begin again.", "window bell"]]
    ]
  },
  {
    slug: "the-teeth-of-saint-monday", title: "The Teeth of Saint Monday", subtitle: "01 / A Feast for the Calendar", ink: "#452f3b", cream: "#f0e4d1", accent: "#c35f58", night: "#211d2b",
    pages: [
      [["Monday chapel", "Every Monday, a tiny chapel grows a new tooth in its bell tower.", "By noon, the town has to feed it a secret.", "toothed chapel"], ["The sacristan", "Eli keeps the chapel ledger and knows which secrets were swallowed whole.", "This week, his own name appears on the menu.", "chapel ledger"]],
      [["The procession", "Neighbors carry covered dishes up the hill while the chapel hums.", "No one remembers who started the tradition.", "secret procession"], ["The first bite", "The tower bites through a silver spoon and spits out a calendar page.", "The date is tomorrow.", "tower mouth"]],
      [["The buried year", "Eli digs beneath the chapel and finds a year sealed in wax.", "Inside it, every Monday is screaming.", "wax-sealed year"], ["The saint's jaw", "A stone saint opens its mouth and asks Eli what he refuses to forget.", "He answers with a name.", "stone saint"]],
      [["The feast", "The chapel devours the name and the town's clocks stop at noon.", "Eli climbs into the bell tower after it.", "stopped clocks"], ["A tooth for a tooth", "He finds a tooth shaped like a key.", "The saint says the calendar can be unlocked only once.", "tooth key"]],
      [["The next Monday", "Eli unlocks the year and the chapel collapses into ordinary stone.", "The town wakes with one shared memory.", "fallen chapel"], ["A small bell", "On the hill, a new bell rings without a tower.", "It sounds exactly like a promise kept.", "hill bell"]]
    ]
  },
  {
    slug: "the-redacted-wedding-photographer", title: "The Redacted Wedding Photographer", subtitle: "01 / Faces Removed", ink: "#3f3b4b", cream: "#eee7dc", accent: "#b96a73", night: "#1d202e",
    pages: [
      [["Studio darkroom", "Vera develops wedding photographs where the bride and groom have been blacked out.", "The guests remain, smiling at an absence.", "darkroom prints"], ["The impossible negative", "One negative contains a room that was never at the wedding.", "Someone inside it is waving.", "impossible negative"]],
      [["The redacted album", "Vera opens an album with every name covered by thick ink.", "The ink is still wet after twenty years.", "redacted album"], ["A borrowed lens", "The bride's mother lends Vera a lens that reveals what photographs refuse.", "The room appears again, closer.", "borrowed lens"]],
      [["The empty reception", "Through the lens, the reception hall is full of guests without faces.", "They raise their glasses to Vera.", "faceless reception"]],
      [["The missing couple", "Vera finds the couple's names carved beneath the dance floor.", "The carvings are warm, as if newly made.", "names under floor"], ["Flash", "Her camera fires by itself and removes one guest from the room.", "The photograph shows Vera standing where he was.", "camera flash"]],
      [["The final print", "Vera prints the room one last time and leaves the couple's faces untouched.", "They look older than the photographer.", "final wedding print"], ["The invitation", "A blank invitation arrives with Vera's address and tomorrow's date.", "She brings the camera.", "blank invitation"]]
    ]
  },
  {
    slug: "the-fever-archive", title: "The Fever Archive", subtitle: "01 / Temperature of a Ghost", ink: "#4f3b36", cream: "#f1e4d2", accent: "#d27658", night: "#281e26",
    pages: [
      [["Archive basement", "Sora catalogs fevers recorded by a hospital that closed before she was born.", "One thermometer is still rising.", "fever archive"], ["The warm file", "A patient file sweats through its paper sleeve.", "The name is listed as Nobody.", "sweating file"]],
      [["Ward seven", "The archive contains a map of a ward that does not exist upstairs.", "Its beds are arranged around an open door.", "ward map"], ["The night nurse", "A nurse in an old uniform asks Sora to check the last room.", "Her shadow has a fever of its own.", "ghost nurse"]],
      [["Room 0", "Room 0 is colder than the hallway and full of breathing glass.", "Each jar contains a patient's last dream.", "dream jars"], ["The thermometer", "The rising thermometer points at Sora's chest.", "The ghost inside the glass says: You carried it here.", "thermometer"]],
      [["A borrowed fever", "Sora remembers being sick as a child, though no one else does.", "The nurse says the archive stores what families cannot bear to remember.", "childhood fever"]],
      [["Discharge", "Sora opens the warm file and lets the fever leave through the ceiling.", "The hospital map redraws itself around daylight.", "fever released"], ["A new record", "The archive accepts Sora's name, then cools.", "Somewhere upstairs, a locked door clicks open.", "new archive record"]]
    ]
  },
  {
    slug: "the-town-beneath-the-tongue", title: "The Town Beneath the Tongue", subtitle: "01 / Speak Carefully", ink: "#3b4a4a", cream: "#f0eadc", accent: "#bd665d", night: "#1c2a30",
    pages: [
      [["The mouth map", "Nami discovers a miniature town beneath her tongue after biting down on a strange word.", "Its streetlights blink when she speaks.", "mouth-town map"], ["The mayor's warning", "The tiny mayor begs her not to say the town's name aloud.", "Every syllable changes a building.", "tiny mayor"]],
      [["The swallowed street", "Nami whispers and watches a street fold into a paper crane.", "The people below run toward the sound.", "folded street"], ["The word market", "Vendors sell spare vowels in jars.", "One jar contains the sound of Nami's mother laughing.", "vowel market"]],
      [["The missing consonant", "A district has vanished because its consonant was stolen.", "Nami follows a trail of red punctuation.", "missing district"], ["The tooth gate", "A gate made of teeth asks her to pronounce a word she has avoided.", "The town holds its breath.", "tooth gate"]],
      [["The name spoken", "Nami says the word and the hidden district returns upside down.", "The mayor tells her the town is older than her body.", "upside-down district"]],
      [["A careful sentence", "Nami learns to speak slowly, giving each word room to live.", "The streetlights stop blinking.", "careful speech"], ["The new map", "The town gifts her a map printed on the underside of her tongue.", "It shows one road leading out.", "tongue map"]]
    ]
  },
  {
    slug: "the-museum-of-unfinished-weather", title: "The Museum of Unfinished Weather", subtitle: "01 / Storm Behind Glass", ink: "#3c4d58", cream: "#eee8da", accent: "#c9795e", night: "#1c2935",
    pages: [
      [["Weather museum", "Lio guards a museum where unfinished storms hang behind glass.", "One display is breathing against its case.", "storm exhibits"], ["The rain room", "A rainstorm without clouds drips upward in the west gallery.", "Lio hears someone walking inside it.", "upward rain"]],
      [["The missing label", "A lightning exhibit has lost its label and begun striking the visitors' shadows.", "Lio follows the flashes to a locked archive.", "shadow lightning"], ["The curator's key", "The curator gives Lio a key made from compressed thunder.", "It opens a door that was never built.", "thunder key"]],
      [["Behind the glass", "Inside the door is a field waiting for its first snowfall.", "A child made of fog asks Lio what season comes next.", "fog child"]],
      [["The forecast", "Lio says winter, and every unfinished storm begins to move.", "The museum roof opens onto a sky full of empty spaces.", "moving storms"], ["A storm chooses", "The breathing storm presses its face to the glass.", "It wants the town outside.", "storm face"]],
      [["Release", "Lio breaks one case and lets the storm finish itself over the city.", "Snow falls in July for exactly one minute.", "summer snow"], ["New exhibit", "The empty case now holds a small blue umbrella.", "Its handle is warm.", "blue umbrella"]]
    ]
  },
  {
    slug: "the-knife-that-cuts-noise", title: "The Knife That Cuts Noise", subtitle: "01 / Quiet Enough to Hear", ink: "#493a42", cream: "#f0e6d7", accent: "#bb6b61", night: "#211d2b",
    pages: [
      [["The sound clinic", "Mara inherits a knife that can cut sounds out of the air.", "The first cut removes a baby's cry from an empty room.", "sound knife"], ["The silent stairwell", "Every step upstairs makes no noise at all.", "Something at the top is breathing loudly.", "silent stairs"]],
      [["The butchered song", "Mara cuts a siren from the city and discovers a melody underneath.", "The melody knows her childhood address.", "cut siren"]],
      [["Noise market", "People trade stolen sounds in a market below the subway.", "A woman offers Mara the sound of her own future scream.", "noise market"], ["The black room", "Mara enters a room where every thought has been sharpened into a noise.", "The knife begins cutting by itself.", "black sound room"]],
      [["One clean cut", "Mara cuts the noise inside her chest and hears a second heartbeat.", "It belongs to someone standing behind her.", "second heartbeat"], ["The bargain", "The market woman says silence always leaves a witness.", "Mara turns around.", "silent witness"]],
      [["A quieter city", "Mara returns every stolen sound except one.", "The city keeps the sound of her name.", "quiet city"], ["The knife sleeps", "She locks the knife away, but the blade hums through the drawer.", "Somewhere, a door closes without a sound.", "sleeping knife"]]
    ]
  },
  {
    slug: "the-last-tenant-of-room-404", title: "The Last Tenant of Room 404", subtitle: "01 / The Floor That Moves", ink: "#4b414d", cream: "#efe6d8", accent: "#c87a63", night: "#27212d",
    pages: [
      [["Apartment 404", "Yuna moves into a room that does not appear on the building plans.", "The elevator skips her floor unless she is alone.", "unlisted apartment"], ["The welcome note", "A note under the door says: Please do not unpack the walls.", "Something knocks from inside them.", "welcome note"]],
      [["The moving floor", "At midnight, room 404 slides one floor lower.", "The hallway outside is lined with doors bearing Yuna's name.", "shifting floor"]],
      [["Previous tenants", "Each door opens on a different version of the apartment.", "Every version has a tenant who insists Yuna is late.", "duplicate rooms"], ["The lease", "The lease lists no landlord, only a move-out date from thirty years ago.", "The ink is still drying.", "impossible lease"]],
      [["The wall tenant", "Yuna opens the wall and finds a narrow room where an old woman has been waiting.", "She says the building feeds on people who stay too long.", "room in wall"], ["The fire stair", "The old woman gives Yuna a key to a stairwell that climbs sideways.", "The building begins to groan.", "sideways stair"]],
      [["Move-out", "Yuna carries the old woman through a door marked 405.", "Room 404 snaps back into the building's missing floor.", "escape hallway"], ["A new listing", "The next morning, a real estate sign appears outside.", "It has Yuna's handwriting on it.", "for rent sign"]]
    ]
  },
  {
    slug: "the-choir-under-asphalt", title: "The Choir Under Asphalt", subtitle: "01 / Sing at the Red Light", ink: "#35464a", cream: "#eee9dc", accent: "#c56e63", night: "#1d2b31",
    pages: [
      [["Night intersection", "At every red light, Ken hears a choir beneath the asphalt.", "The voices sing the names of people still driving.", "red light choir"], ["The traffic map", "Ken marks the lights where the singing is loudest.", "They form a diagram of a buried neighborhood.", "traffic map"]],
      [["The manhole", "A manhole cover vibrates whenever Ken hums back.", "Under it, someone whispers: We are almost remembered.", "vibrating manhole"]],
      [["Understreet church", "The buried neighborhood has a church made from road signs.", "The choir has no mouths, only headlights.", "underground church"], ["The conductor", "A child in a reflective vest conducts with a broken turn signal.", "He asks Ken for one living voice.", "reflective conductor"]],
      [["The red light", "Ken sings his own name at the intersection and every car stops.", "The asphalt opens like a throat.", "opened asphalt"], ["The missing street", "A whole street rises from below, still wet from an old rain.", "People look out from windows that should be graves.", "risen street"]],
      [["Green", "Ken sings the choir into the morning, one name at a time.", "The traffic lights turn green across the city.", "green lights"], ["A new route", "The buried street appears on every map as a quiet detour.", "Ken hears the choir only when someone is lost.", "new road"]]
    ]
  },
  {
    slug: "the-red-thread-morgue", title: "The Red-Thread Morgue", subtitle: "01 / Bodies with Directions", ink: "#4a3540", cream: "#eee4d7", accent: "#c2615d", night: "#241d2b",
    pages: [
      [["Morgue basement", "Tess works nights in a morgue where every body has a red thread tied to its wrist.", "The threads lead somewhere beyond the city.", "red-thread morgue"], ["The unclaimed", "One body arrives with no thread at all.", "Its fingers point toward the cold room door.", "unclaimed body"]],
      [["Cold room", "The cold room is warm inside, filled with shelves of unopened doors.", "A red thread moves beneath one of them.", "door shelves"]],
      [["The thread keeper", "A woman made of hospital tags asks Tess to follow the thread.", "She says the dead are not lost, only misdirected.", "tag woman"], ["The underground route", "The thread descends through a drain and into a train tunnel.", "Every station is named for a forgotten face.", "thread tunnel"]],
      [["The last station", "At the final station, the thread ties itself to Tess's wrist.", "The unclaimed body is waiting on the platform.", "last station"]],
      [["A proper address", "Tess returns the body to a house that has been waiting with its lights on.", "The red threads dissolve into morning fog.", "waiting house"], ["Night shift", "Back at the morgue, a new thread appears on the empty table.", "It points to Tess's own front door.", "new red thread"]]
    ]
  },
  {
    slug: "the-department-of-stolen-afternoons", title: "The Department of Stolen Afternoons", subtitle: "01 / Missing at 3:17", ink: "#3b4b55", cream: "#f0e8d8", accent: "#ca785d", night: "#1e2b35",
    pages: [
      [["Municipal basement", "Oren finds a government office cataloging afternoons stolen from ordinary people.", "His own file is stamped OVERDUE.", "afternoon department"], ["The intake clerk", "A clerk with no shadow asks Oren when he last felt time slow down.", "He cannot remember the answer.", "shadowless clerk"]],
      [["The evidence room", "Shelves hold jars of sunlight, unfinished naps, and half-read books.", "One jar contains Oren's voice saying goodbye.", "afternoon evidence"]],
      [["Case 3:17", "At exactly 3:17, the office disappears and leaves a park behind.", "Everyone in the park is living the same missing afternoon.", "vanished office"]],
      [["The thief", "A child in a paper crown admits stealing afternoons to keep them from ending.", "The child offers Oren one hour in exchange for his tomorrow.", "paper crown child"], ["The clock oath", "Oren breaks the department clock and every jar begins to glow.", "The stolen afternoons start calling their owners.", "broken office clock"]],
      [["Return desk", "Sunlight pours through the basement as people reclaim their lost hours.", "Oren remembers a porch where someone is still waiting.", "returned hours"], ["Close of business", "The clerk stamps Oren's file PAID.", "Outside, it is 3:18 and the day keeps going.", "department exit"]]
    ]
  },
  {
    slug: "the-lighthouse-inside-a-lung", title: "The Lighthouse Inside a Lung", subtitle: "01 / Breath for the Drowned", ink: "#36505a", cream: "#ece8dc", accent: "#c47561", night: "#1b2b35",
    pages: [
      [["Clinic x-ray room", "Dr. Senn finds a lighthouse glowing inside a patient's lung.", "Its beam sweeps across the x-ray like a warning.", "lung lighthouse"], ["The tide sound", "The patient coughs seawater and whispers coordinates.", "The coordinates point to a village under the bay.", "seawater cough"]],
      [["The inhaler", "Senn builds an inhaler from a ship's brass whistle.", "Each breath reveals another room inside the lung.", "brass inhaler"]],
      [["The drowned village", "Inside the lighthouse, houses stand beneath a black tide.", "Their windows brighten whenever Senn inhales.", "drowned village"], ["The keeper", "A tiny keeper says the lighthouse is guiding lost breaths home.", "One breath is trapped in the tower's lantern.", "tiny lighthouse keeper"]],
      [["The lantern room", "Senn climbs the airway stairs and finds a child made of fog.", "The child has forgotten which body to return to.", "lantern room"]],
      [["A clear breath", "Senn opens the lantern and the child dissolves into warm air.", "The patient's lungs clear at once.", "released breath"], ["Coastline", "The x-ray shows an ordinary lung, except for one tiny lighthouse on the horizon.", "It is pointing toward Senn now.", "tiny lighthouse"]]
    ]
  },
  {
    slug: "the-motel-that-checks-out-guests", title: "The Motel That Checks Out Guests", subtitle: "01 / Vacancy at Midnight", ink: "#4a4045", cream: "#f0e6d8", accent: "#c8755c", night: "#272027",
    pages: [
      [["Desert motel", "Nell runs a motel where the rooms check guests out before they leave.", "Tonight, every key turns at once.", "desert motel"], ["Room 12", "A guest in room 12 has been checked out for forty years.", "He is still asleep under the covers.", "room 12"]],
      [["The ledger", "The guest ledger lists arrivals from towns that no longer exist.", "Nell sees her own signature on the last page.", "motel ledger"]],
      [["Vacancy sign", "The vacancy sign flickers and reveals a second word: RETURN.", "A car appears at the end of the empty road.", "return sign"], ["The driver", "The driver looks exactly like Nell, only older and dust-covered.", "She says the motel is running out of rooms.", "older driver"]],
      [["The hidden wing", "Nell follows herself through a door behind the ice machine.", "The hidden wing is full of beds facing the desert.", "hidden motel wing"]],
      [["Final checkout", "Nell stamps every old ledger page and opens the doors to sunrise.", "The motel guests drive away in silence.", "sunrise checkout"], ["One vacancy", "The older Nell leaves the keys on the desk.", "Room 12 is finally empty.", "empty room 12"]]
    ]
  },
  {
    slug: "the-cemetery-of-unfinished-names", title: "The Cemetery of Unfinished Names", subtitle: "01 / Stone Before Person", ink: "#3f4650", cream: "#eee7d9", accent: "#b86b60", night: "#20232d",
    pages: [
      [["Name cemetery", "Mio engraves names on stones before the people exist.", "One stone has begun to answer back.", "name cemetery"], ["The blank grave", "The answering stone is blank except for tomorrow's date.", "Mio hears footsteps below it.", "blank grave"]],
      [["The registrar", "A registrar made of chalk dust asks Mio to verify the name.", "It belongs to someone who has already forgotten being born.", "chalk registrar"], ["The underground row", "Beneath the cemetery, unfinished names wait in boxes.", "One box is labeled MIO.", "name boxes"]],
      [["The first letter", "Mio opens the box and finds a single letter cut from bone.", "It changes shape whenever she reads it.", "bone letter"]],
      [["The living stone", "The blank grave rises and walks toward the cemetery gate.", "Every footstep carves a new name into the path.", "walking gravestone"], ["The choice", "The registrar says Mio can finish one name, but the other name will vanish.", "Mio picks the name she cannot say.", "name choice"]],
      [["A new marker", "At dawn, the stone bears a complete name and no date.", "Somewhere in town, someone takes their first breath.", "finished marker"], ["The box remains", "Mio's box is empty, but the lid still whispers her name.", "She carries it home.", "empty name box"]]
    ]
  },
  {
    slug: "the-black-box-laundromat", title: "The Black-Box Laundromat", subtitle: "01 / Stains That Remember", ink: "#38474a", cream: "#eee7d8", accent: "#bf745c", night: "#1c2930",
    pages: [
      [["24-hour laundromat", "Riku finds a black washing machine that cleans memories from clothing.", "The first coat comes out remembering a murder.", "black washing machine"], ["The coin slot", "The machine accepts no coins, only a secret spoken into the drum.", "Riku feeds it the truth about his father.", "secret coin slot"]],
      [["The clean shirt", "A shirt emerges with a stranger's fingerprints stitched into the cuffs.", "They point toward the back room.", "fingerprint shirt"]],
      [["Back room", "Behind the dryers is a line of customers waiting to wash things they never wore.", "One customer is wearing Riku's face.", "laundromat back room"], ["The spin cycle", "The black machine starts spinning without a door.", "Voices call out from inside the metal.", "spinning machine"]],
      [["The lost stain", "Riku reaches into the drum and pulls out a dark stain shaped like a hand.", "It clings to his wrist and begins to speak.", "hand-shaped stain"]],
      [["Final rinse", "Riku returns the stain to the coat it came from.", "The stranger wearing his face disappears from the queue.", "final rinse"], ["Open late", "The machine displays a new cycle: TOMORROW.", "Riku leaves the laundromat with his father's coat.", "tomorrow cycle"]]
    ]
  },
  {
    slug: "the-orchard-under-the-bed", title: "The Orchard Under the Bed", subtitle: "01 / Roots in the Dark", ink: "#43503b", cream: "#f2ead8", accent: "#c8755d", night: "#202b27",
    pages: [
      [["Childhood bedroom", "Every night, Hana hears apples dropping beneath her bed.", "There is no floor beneath the bed, only soil.", "bedroom orchard"], ["The first root", "A root curls around her ankle and offers a red apple.", "Inside it, someone is whispering her childhood nickname.", "root and apple"]],
      [["Under the bed", "Hana climbs down into an orchard lit by sleeping stars.", "The trees grow from old blankets and lost toys.", "under-bed orchard"], ["The gardener", "A fox in pajamas asks Hana why she stopped dreaming here.", "She does not remember leaving.", "pajama fox"]],
      [["The missing tree", "One empty patch has a sign bearing Hana's birthday.", "The soil is warm and recently disturbed.", "empty birthday patch"]],
      [["The harvest", "Hana digs up a wooden version of her childhood house.", "Something inside knocks from room to room.", "wooden house harvest"], ["The locked window", "The fox says the house contains the dream Hana buried to grow up.", "The window opens from the inside.", "locked dream window"]],
      [["A ripe dream", "Hana opens the house and lets the buried dream run through the orchard.", "The trees bloom with rooms she thought were gone.", "blooming dream orchard"], ["Morning", "She wakes with an apple on the floor beside her bed.", "It tastes like a future she is allowed to want.", "morning apple"]]
    ]
  },
  {
    slug: "the-weatherman-without-a-face", title: "The Weatherman Without a Face", subtitle: "01 / Forecast for the Missing", ink: "#3a4d58", cream: "#ede8db", accent: "#c87260", night: "#1d2a34",
    pages: [
      [["Local station", "The town's weatherman broadcasts with a blank face and predicts storms over empty houses.", "Tonight's forecast names Hana's street.", "faceless broadcast"], ["The weather map", "Every red mark on the map is shaped like a closed eye.", "One eye opens when Hana watches.", "eye-shaped map"]],
      [["The studio door", "Hana enters the station and finds the forecast room full of wet umbrellas.", "Each umbrella contains a different voice.", "umbrella studio"]],
      [["The missing forecast", "The faceless weatherman says the town has lost its weather for tomorrow.", "He asks Hana to carry a cloud outside.", "missing weather"]],
      [["Cloud carrier", "Hana carries the cloud through town while houses turn their lights off.", "The cloud whispers names of people who disappeared in rain.", "carried cloud"], ["The face", "The weatherman's blank face reflects Hana's own features.", "He says the forecast needs a witness.", "reflected face"]],
      [["Clear skies", "Hana releases the cloud over the empty houses.", "Rain falls upward and returns the missing voices.", "upward rain return"], ["Tomorrow's report", "The weatherman grows a face made of pale morning light.", "He forecasts one sunny day, cautiously.", "morning forecast"]]
    ]
  },
  {
    slug: "the-elevator-choir", title: "The Elevator Choir", subtitle: "01 / Between Floors", ink: "#41445a", cream: "#eee7d8", accent: "#c97860", night: "#212238",
    pages: [
      [["Office elevator", "Every night, an elevator stops between floors and begins singing.", "Mara is the only person who can hear the lyrics.", "singing elevator"], ["Floor 13", "The building has no thirteenth floor, but the button appears after midnight.", "Mara presses it.", "floor 13 button"]],
      [["The in-between", "The elevator opens onto a narrow floor full of doors without handles.", "The choir sings behind every one.", "handleless doors"], ["The conductor", "A conductor in a brass mask asks Mara to choose a song.", "She recognizes the melody from her mother's funeral.", "masked conductor"]],
      [["The wrong note", "Mara sings one wrong note and a door grows a handle.", "Inside is a room where time has stopped at dawn.", "new door handle"]],
      [["The missing passenger", "A passenger steps from the stopped room and has Mara's voice.", "It says the choir needs a final verse.", "voice double"]],
      [["The last floor", "Mara sings the final verse and the hidden floor folds into the elevator shaft.", "The building's lights come on one by one.", "folding floor"], ["Morning ride", "At sunrise, the elevator stops at every ordinary floor.", "Mara hears a quiet harmony beneath the machinery.", "morning elevator"]]
    ]
  },
  {
    slug: "the-house-of-borrowed-teeth", title: "The House of Borrowed Teeth", subtitle: "01 / Smile for the Door", ink: "#4a3841", cream: "#f0e6d5", accent: "#c56a5e", night: "#251d29",
    pages: [
      [["Old row house", "Nico rents a house where every door has a different set of teeth.", "The front door bites his hand gently.", "toothed doors"], ["The lease", "The landlord says the house only opens for people who have borrowed something.", "Nico has borrowed a tooth from his sister.", "strange lease"]],
      [["The hallway mouth", "The hallway opens like a jaw and reveals a staircase below.", "Someone downstairs is laughing with Nico's teeth.", "hallway jaw"]],
      [["The tooth library", "Shelves hold teeth labeled with dates, addresses, and promises.", "Nico finds one labeled RETURNED TOO LATE.", "tooth library"], ["The housekeeper", "A housekeeper made of wallpaper asks Nico to put back what he took.", "The walls begin to chew.", "wallpaper housekeeper"]],
      [["The borrowed tooth", "Nico returns his sister's tooth and the basement stops moving.", "A new door appears with no teeth at all.", "returned tooth"]],
      [["The quiet room", "Behind the toothless door is a room where nobody has to smile.", "Nico hears his sister waiting there.", "quiet room"], ["A house settled", "The house closes its mouth and the lease tears itself up.", "Nico leaves with a new, honest smile.", "house closing"]]
    ]
  },
  {
    slug: "the-fog-that-knows-your-name", title: "The Fog That Knows Your Name", subtitle: "01 / Call Back Through White", ink: "#3d4e52", cream: "#eee8da", accent: "#c47761", night: "#1e2b31",
    pages: [
      [["Harbor fog", "At dawn, a fog rolls into town and calls every resident by name.", "It calls Jun by a name he has never heard.", "named fog"], ["The white street", "The fog turns the harbor into a street lined with closed shops.", "A bell rings behind the last door.", "white harbor street"]],
      [["The borrowed name", "An old sailor says Jun's unknown name belongs to someone who drowned.", "The fog repeats it from the water.", "old sailor"]],
      [["The door in the mist", "Jun follows the voice to a door standing in the harbor.", "Inside is a bedroom preserved beneath the sea.", "mist door"]],
      [["The drowned letter", "A letter on the bed says the fog learned names from people who were never mourned.", "Jun reads the unknown name aloud.", "drowned letter"], ["The returning tide", "The bedroom fills with water, carrying a child toward the door.", "The child has Jun's face.", "returning tide"]],
      [["Morning harbor", "Jun carries the child into the first sunlight and the fog releases every name.", "The town remembers who it failed to bury.", "fog lifting"], ["A new name", "Jun keeps the unknown name beside his own.", "At night, the harbor bell answers once.", "harbor bell"]]
    ]
  },
  {
    slug: "the-last-train-for-dead-end", title: "The Last Train for Dead End", subtitle: "01 / Terminus at 2:04", ink: "#4b4147", cream: "#efe7d7", accent: "#bc6e5e", night: "#25212a",
    pages: [
      [["Closed station", "At 2:04, a train arrives at a station that has been closed for decades.", "Sena boards because the conductor knows her name.", "ghost train station"], ["The empty carriage", "Every passenger carries a suitcase full of soil.", "The conductor says they are going home.", "soil suitcases"]],
      [["Dead End", "The destination sign reads DEAD END in flickering letters.", "Sena finds a map showing a town beneath the tracks.", "dead end sign"]],
      [["The underground town", "The train stops below the city, where houses face the rails.", "People watch from windows without blinking.", "underground town"], ["The ticket inspector", "The inspector punches Sena's ticket and removes her return date.", "He says she has one stop left.", "ticket inspector"]],
      [["The last house", "Sena enters a house where every room contains a different goodbye.", "The final room contains her mother's coat.", "goodbye house"], ["The return fare", "The conductor offers to take Sena back in exchange for one memory.", "She gives him the memory of being afraid.", "return fare"]],
      [["First light", "The train climbs into sunrise and leaves the underground town behind.", "Sena wakes at the ordinary station with soil in her shoes.", "sunrise train"], ["A timetable", "The closed station now has one departure listed for next week.", "The destination is HOME.", "new timetable"]]
    ]
  },
  {
    slug: "the-archive-of-wrong-doors", title: "The Archive of Wrong Doors", subtitle: "01 / Entry Denied", ink: "#3e4652", cream: "#eee7d9", accent: "#bd6c5e", night: "#20232f",
    pages: [
      [["Door archive", "Ise catalogs doors that open onto the wrong places.", "One door opens onto her childhood bedroom.", "door archive"], ["The brass tag", "Every door has a brass tag stamped with a person's mistake.", "Ise's tag is blank.", "brass door tag"]],
      [["The red corridor", "Behind the childhood door is a corridor lined with rooms Ise never entered.", "A bell rings from the last room.", "red corridor"], ["The archivist", "An archivist with a keyhole in his throat asks Ise which door she regrets.", "She points to a door with no wall.", "keyhole archivist"]],
      [["The wrong room", "The door opens onto a house where every object is facing the wrong direction.", "A family photo turns to look at Ise.", "wrong-facing house"]],
      [["The correction", "Ise turns one chair around and the whole house begins to rearrange.", "The family photo loses one face.", "rearranging house"], ["The final tag", "Her blank tag fills with a single word: STAYED.", "The archivist says it is not too late to change the stamp.", "filled brass tag"]],
      [["The right door", "Ise closes the house and files the door under a new category.", "The corridor shortens behind her.", "filed door"], ["A knock", "Back in the archive, a door appears with no handle.", "Someone on the other side asks for Ise by name.", "handleless knock"]]
    ]
  },
  {
    slug: "the-bone-radio", title: "The Bone Radio", subtitle: "01 / Broadcast from Below", ink: "#4b3e46", cream: "#eee5d6", accent: "#c06b60", night: "#241f2a",
    pages: [
      [["Radio repair shop", "Dai repairs a radio built from animal bone and hears tomorrow's emergency broadcast.", "The broadcast is his own voice.", "bone radio"], ["The frequency", "Every station is a different room in Dai's house.", "One room is not on the floor plan.", "frequency dial"]],
      [["The basement station", "Dai tunes into a room beneath the house where a choir reads obituaries.", "The next name is still alive.", "basement broadcast"]],
      [["The caller", "A caller says the radio was made from the first person who heard the future.", "They ask Dai to switch it off before the signal notices him.", "radio caller"]],
      [["The signal", "The radio begins broadcasting from inside Dai's bones.", "His skeleton speaks in a voice older than the house.", "bone signal"], ["The emergency", "The broadcast warns of a door opening in the kitchen.", "Dai runs upstairs.", "kitchen warning"]],
      [["Dead air", "Dai smashes the radio and the house falls silent.", "A new voice speaks through the plumbing.", "broken radio"], ["Tomorrow's voice", "Dai hears himself say: I should have listened.", "The kitchen door unlocks.", "unlocked kitchen"]]
    ]
  },
  {
    slug: "the-night-clerks-moon", title: "The Night Clerk's Moon", subtitle: "01 / Room for One More", ink: "#3f4a54", cream: "#eee8dc", accent: "#c3785f", night: "#1c2937",
    pages: [
      [["Night hotel", "Sumi works the desk at a hotel where the moon checks in as a guest.", "Its room key is cold enough to frost the counter.", "moon hotel"], ["Room 0", "The moon's room is between the lobby and the sky.", "Someone is already sleeping inside.", "room 0"]],
      [["The guest book", "The guest book lists eclipses as missed appointments.", "Tonight's eclipse has signed Sumi's name.", "moon guest book"]],
      [["The sleeping guest", "Inside room 0, a child sleeps beneath a blanket of reflected stars.", "The moon says the child is its shadow.", "sleeping moon shadow"]],
      [["The checkout bell", "Sumi rings the checkout bell and the hotel loses one wall.", "Night pours into the hallway.", "checkout bell"]],
      [["A new reservation", "Sumi gives the child a room key and the moon returns to the sky.", "The hotel regains its wall before dawn.", "moon return"], ["One more guest", "The guest book opens to a clean page.", "Sumi hears the stars asking for a room.", "star reservation"]]
    ]
  },
  {
    slug: "the-river-that-charges-rent", title: "The River That Charges Rent", subtitle: "01 / Payment in Names", ink: "#3c5052", cream: "#eee8d8", accent: "#c2775d", night: "#1c2b31",
    pages: [
      [["Canal district", "Every month, the river sends a bill to the houses along its banks.", "Niko's bill asks for a name.", "river bill"], ["The drowned stamp", "The bill is stamped by a town beneath the water.", "Niko recognizes his family's seal.", "drowned stamp"]],
      [["The rent office", "A clerk in a soaked suit explains that the river owns every reflection.", "Niko's reflection has stopped copying him.", "river rent office"]],
      [["The unpaid house", "One house has refused to pay for three generations.", "Its doors open only onto water.", "unpaid house"]],
      [["The name ledger", "Niko finds his family name crossed out and replaced with the river's.", "The clerk offers to restore it for a memory.", "name ledger"], ["The flood line", "Water rises to the ceiling while Niko searches for a fair payment.", "The house begins to remember him.", "flooded room"]],
      [["Payment made", "Niko gives the river the memory of being afraid of it.", "The water lowers and returns his reflection.", "river payment"], ["New lease", "The next bill asks for nothing but a signature.", "Niko signs with a name of his own choosing.", "new river lease"]]
    ]
  },
  {
    slug: "the-hospital-of-borrowed-hearts", title: "The Hospital of Borrowed Hearts", subtitle: "01 / Pulse Due Back", ink: "#4a3d4a", cream: "#eee5d7", accent: "#c46e63", night: "#241e2c",
    pages: [
      [["Night hospital", "Yara works in a hospital where patients borrow hearts until their own return.", "One borrowed heart is beating in an empty bed.", "borrowed-heart ward"], ["The intake form", "The form asks for a return date and a reason for leaving.", "The empty bed has signed Yara's name.", "intake form"]],
      [["Pulse corridor", "Every heartbeat in the corridor belongs to someone in another room.", "Yara hears hers coming from the basement.", "pulse corridor"], ["The heart bank", "Shelves of glass jars pulse in different rhythms.", "A jar labeled YARA is nearly empty.", "heart bank"]],
      [["The basement patient", "A patient made of hospital sheets asks Yara to return the borrowed heart.", "Without it, the patient cannot remember their face.", "sheet patient"]],
      [["The operation", "Yara carries the heart through a ward where every monitor shows tomorrow.", "The monitors all flatline when she reaches the door.", "heart operation"]],
      [["Return to sender", "Yara places the heart in the empty bed and the hospital exhales.", "The patient wakes with a face made of familiar features.", "returned heart"], ["Discharge", "Yara's own jar fills to the top.", "The intake form stamps itself: STAY ALIVE.", "hospital discharge"]]
    ]
  },
  {
    slug: "the-window-that-opens-last", title: "The Window That Opens Last", subtitle: "01 / View from the Other Side", ink: "#3d4c55", cream: "#efe8d9", accent: "#c37360", night: "#1d2b34",
    pages: [
      [["Apartment windows", "Every window in Eda's building opens except the one in the stairwell.", "At midnight, it shows a room that is not there.", "stairwell window"], ["The knock", "Someone knocks on the glass from the outside.", "Eda sees herself standing in the dark.", "knocking window"]],
      [["The other apartment", "The room beyond the window copies Eda's apartment one minute late.", "Its version of Eda is always looking toward the door.", "delayed apartment"]],
      [["The latch", "Eda finds a latch hidden under layers of paint.", "The other Eda raises a hand to stop her.", "painted latch"], ["The late room", "The copied room fills with water while the real stairwell stays dry.", "A note floats past the glass.", "flooded copy room"]],
      [["The note", "The note says: Open last, or open forever.", "Eda waits until every other window in the building closes.", "floating note"]],
      [["The final opening", "Eda opens the stairwell window and lets the copied room fold into the glass.", "The other Eda steps through and keeps walking.", "window opening"], ["A clear view", "The window now shows only the city at dawn.", "Eda notices one extra reflection beside her own.", "dawn reflection"]]
    ]
  },
  {
    slug: "the-undertakers-weather-vane", title: "The Undertaker's Weather Vane", subtitle: "01 / Wind for the Dead", ink: "#414b4e", cream: "#eee7d9", accent: "#bd705e", night: "#202a2d",
    pages: [
      [["Funeral home roof", "Oto repairs a weather vane that points toward the most recently dead person.", "Tonight it points inside the building.", "undertaker weather vane"], ["The empty parlor", "The funeral parlor is empty except for a coffin breathing softly.", "The vane spins above it.", "breathing coffin"]],
      [["The wrong wind", "Wind blows through the sealed coffin and carries a voice into the hall.", "It asks Oto to open the lid before sunrise.", "coffin wind"]],
      [["The old map", "Oto finds a map showing every funeral held in the town.", "One marked grave has moved three times.", "funeral map"]],
      [["The moving grave", "The marked grave opens beneath the parlor floor.", "A person with no shadow climbs out carrying the weather vane.", "moving grave"], ["The direction", "The shadowless person says the dead are waiting for better weather.", "The vane points toward the cemetery hill.", "shadowless mourner"]],
      [["Clear wind", "Oto carries the vane to the hill and the cemetery fills with warm air.", "The coffin stops breathing.", "cemetery wind"], ["A final forecast", "The vane points home instead of toward the dead.", "Oto closes the parlor door before dawn.", "homeward vane"]]
    ]
  },
  {
    slug: "the-library-beneath-the-skin", title: "The Library Beneath the Skin", subtitle: "01 / Margins in Blood", ink: "#493d4a", cream: "#eee5d7", accent: "#c36e61", night: "#241e2d",
    pages: [
      [["Reading room", "Kira discovers tiny printed pages beneath the skin of her wrist.", "The text describes a library inside her body.", "skin pages"], ["The first shelf", "A cut along her palm opens onto a corridor of bookshelves.", "Every book is warm from being read.", "body library"]],
      [["The catalog", "The catalog lists memories Kira has never had.", "One title is her name followed by a question mark.", "body catalog"]],
      [["The librarian", "A librarian made of red thread asks Kira to return a stolen ending.", "The ending is lodged behind her heart.", "thread librarian"]],
      [["The margin", "Kira follows a note in the margin through a room of beating books.", "The note is written in her handwriting from tomorrow.", "beating books"], ["The ending", "She pulls the stolen ending free and the library begins to close.", "A book whispers that she will miss it.", "stolen ending"]],
      [["Back in the reading room", "The pages vanish beneath Kira's skin, leaving one clean line.", "It says: Continue.", "clean wrist"], ["A new volume", "Her palm opens again the next morning with a fresh chapter inside.", "This time, it begins with someone else's name.", "new body book"]]
    ]
  },
  {
    slug: "the-ghosts-of-the-lost-platform", title: "The Ghosts of the Lost Platform", subtitle: "01 / Last Stop Below", ink: "#3e4752", cream: "#eee7da", accent: "#bd705e", night: "#20232f",
    pages: [
      [["Underground station", "Aya finds a platform beneath the city that appears only when the last train leaves.", "The waiting passengers are all holding her old tickets.", "lost platform"], ["The timetable", "The timetable lists one departure every century.", "The next train is due tonight.", "ghost timetable"]],
      [["The conductor", "A conductor with a lantern asks Aya where she was going when she stopped.", "She cannot remember stopping.", "lantern conductor"], ["The empty carriage", "Every seat contains a different version of Aya's suitcase.", "One suitcase is still moving.", "empty train carriage"]],
      [["Below the tracks", "The train descends through a tunnel lined with abandoned stations.", "A voice calls from the walls using Aya's childhood nickname.", "descending train"]],
      [["The lost passenger", "Aya finds a younger version of herself asleep in the moving suitcase.", "The conductor says only one Aya can leave.", "younger passenger"]],
      [["A new ticket", "Aya gives the conductor the ticket she never used and carries the younger self home.", "The platform closes behind them.", "new ticket"], ["Morning route", "At dawn, the city gains a station that was never on its map.", "Aya hears a train under the street.", "morning station"]]
    ]
  },
  {
    slug: "the-ink-eater", title: "The Ink Eater", subtitle: "01 / Words That Refuse", ink: "#493c49", cream: "#efe6d7", accent: "#c26c61", night: "#241e2d",
    pages: [
      [["Print shop", "Taro discovers an ink eater living beneath the floorboards of his family's print shop.", "It feeds only on words people wish they had not written.", "ink eater"], ["The first page", "A blank page crawls toward the creature and starts screaming.", "Taro recognizes his own handwriting.", "screaming page"]],
      [["The red ledger", "The ink eater keeps a ledger of erased names.", "One name is being written in real time.", "red ledger"]],
      [["The swallowed sentence", "Taro follows a trail of black ink into a room made of paper.", "Every wall repeats a sentence he never sent.", "paper room"], ["The printer's ghost", "His grandfather's ghost asks him to finish the sentence before dawn.", "The ink eater waits with its mouth open.", "printer ghost"]],
      [["The final word", "Taro writes a single word and the paper room begins to fold.", "The ink eater swallows the word and goes still.", "final word"]],
      [["A clean press", "The print shop opens with no erased pages left in the drawers.", "Taro finds one fresh sheet waiting.", "clean print shop"], ["The next line", "The sheet prints a sentence in someone else's handwriting.", "It ends with: Feed me.", "fresh sentence"]]
    ]
  },
  {
    slug: "the-apartment-of-rain", title: "The Apartment of Rain", subtitle: "01 / Ceiling Weather", ink: "#3b4e55", cream: "#eee9da", accent: "#c07560", night: "#1c2b34",
    pages: [
      [["Apartment 8B", "Every room in Nao's apartment has a different kind of rain falling from the ceiling.", "The kitchen rain smells like the sea.", "rain apartment"], ["The dry closet", "One closet is perfectly dry and contains a thunderstorm in a jar.", "The jar is labeled Nao's name.", "thunder jar"]],
      [["The weather landlord", "The landlord arrives wearing a coat made of clouds.", "He says the apartment is overdue for a storm.", "cloud landlord"]],
      [["Room by room", "Nao maps the rains: ash, petals, salt, and warm black water.", "A new rain starts behind the bedroom wall.", "rain map"], ["The upstairs tenant", "Someone above Nao drags furniture across the sky.", "There is no upstairs floor.", "sky footsteps"]],
      [["The roof door", "Nao opens a door behind the shower and climbs into a cloud corridor.", "The tenant above is an old woman making weather by hand.", "cloud corridor"]],
      [["A forecast shared", "Nao helps the old woman pour the storms into one gentle rain.", "The apartment stops leaking.", "gentle rain"], ["Clear ceiling", "The thunder jar cracks and releases a tiny blue sky.", "Nao hangs it above the kitchen table.", "blue sky jar"]]
    ]
  },
  {
    slug: "the-museum-of-failed-miracles", title: "The Museum of Failed Miracles", subtitle: "01 / Exhibit Still Breathing", ink: "#4a414d", cream: "#eee6d9", accent: "#c57460", night: "#25202d",
    pages: [
      [["Closed museum", "Sena catalogs miracles that almost happened: a healed scar, a stopped bullet, a bird that nearly spoke.", "One exhibit is still breathing.", "failed miracle museum"], ["The glass case", "Inside the case, a tiny sun flickers over a dead field.", "The label says TRY AGAIN.", "tiny sun exhibit"]],
      [["The curator", "A curator with a cracked halo asks Sena to repair the exhibit before midnight.", "She says the miracle failed because nobody witnessed it.", "cracked halo curator"]],
      [["The witness room", "The museum's witness room contains empty chairs facing different disasters.", "One chair is warm.", "witness room"], ["The almost-bird", "A feathered shape flutters in the corner and repeats Sena's name.", "It has no mouth.", "almost bird"]],
      [["The second chance", "Sena invites the museum staff to watch the tiny sun rise over the dead field.", "The exhibit begins to grow grass.", "museum sunrise"]],
      [["A living display", "The field turns green and the tiny sun settles into a real sky.", "The glass case opens without breaking.", "living exhibit"], ["New label", "Sena replaces TRY AGAIN with BEGIN HERE.", "The museum doors unlock for the first time in years.", "new museum label"]]
    ]
  },
  {
    slug: "the-borrowed-horizon", title: "The Borrowed Horizon", subtitle: "01 / Edge of the Map", ink: "#3d4c55", cream: "#eee8da", accent: "#c17460", night: "#1c2a34",
    pages: [
      [["Map room", "Ema draws horizons for people who cannot see the sea.", "One horizon has been borrowed from tomorrow.", "horizon map"], ["The blue line", "The line moves whenever Ema looks away.", "It points through the wall.", "moving map line"]],
      [["Beyond the wall", "Behind the wall is a coast where the sun has not risen yet.", "A lighthouse blinks in Ema's handwriting.", "unrisen coast"], ["The surveyor", "A surveyor without a face asks Ema to measure the distance home.", "The tape measure reaches into the dark and keeps going.", "faceless surveyor"]],
      [["The borrowed sea", "Ema finds a sea folded inside a paper envelope.", "Something swims between the creases.", "folded sea"]],
      [["A horizon returned", "Ema unfolds the sea and the coast begins to move toward the town.", "The surveyor says every horizon needs a witness.", "unfolded sea"]],
      [["Map complete", "Ema redraws the horizon around the people waiting for it.", "The lighthouse turns toward home.", "completed horizon"], ["New coast", "Her map now includes one place she has never visited.", "It is marked with her name.", "named coast"]]
    ]
  },
  {
    slug: "the-house-of-last-echoes", title: "The House of Last Echoes", subtitle: "01 / Sound After Goodbye", ink: "#4b3e4c", cream: "#efe6d8", accent: "#bd6b61", night: "#251e2e",
    pages: [
      [["Echo house", "Nari inherits a house that keeps the last sound made in every room.", "The kitchen still remembers a laugh from thirty years ago.", "echo house"], ["The sealed room", "One room has been sealed because its last sound is still happening.", "Nari hears a chair scrape inside.", "sealed room"]],
      [["The hallway replay", "The house replays footsteps that never reach their destination.", "One set stops outside Nari's bedroom.", "replayed footsteps"]],
      [["The echo keeper", "A child made of sound asks Nari to find the house's missing goodbye.", "Without it, the doors cannot close.", "sound child"], ["The attic recording", "An old recorder contains a silence longer than the house itself.", "Nari presses play.", "attic recorder"]],
      [["The last echo", "The silence speaks in Nari's mother's voice and says: Go on.", "The sealed room opens.", "mother's echo"]],
      [["A quiet house", "Nari lets the echoes fade into the walls without chasing them.", "The house finally exhales.", "quiet house"], ["One new sound", "At dawn, a door closes softly by itself.", "It sounds like a beginning.", "soft door"]]
    ]
  },
  {
    slug: "the-clock-with-a-hunger", title: "The Clock with a Hunger", subtitle: "01 / Minutes for Teeth", ink: "#4a4142", cream: "#eee5d6", accent: "#c4745d", night: "#252029",
    pages: [
      [["Clock shop", "Ren repairs a clock that eats one minute from everyone who winds it.", "The missing minutes gather behind its face.", "hungry clock"], ["The late customer", "A customer arrives carrying a pocketful of stolen time.", "He asks Ren to make the clock hungry enough for one day.", "late customer"]],
      [["The minute drawer", "Ren opens a drawer full of tiny glowing minutes.", "One minute contains a whole summer afternoon.", "minute drawer"]],
      [["The clock room", "Every clock in the shop begins ticking backward.", "The hungry clock opens a mouth behind its hands.", "backward clocks"]],
      [["A full day", "Ren feeds the clock the customer's stolen minutes.", "The shop expands into a room where noon never ends.", "endless noon"]],
      [["Time returned", "The clock spits every stolen minute back into the town.", "People remember what they almost missed.", "returned minutes"], ["A smaller appetite", "Ren fits the clock with a bell that rings before it feeds.", "It waits for permission.", "warning bell"]]
    ]
  },
  {
    slug: "the-orchard-of-glass-birds", title: "The Orchard of Glass Birds", subtitle: "01 / Wings That Break Light", ink: "#3f4f4c", cream: "#f0e9d9", accent: "#c8795f", night: "#1d2d2c",
    pages: [
      [["Glass orchard", "Sora tends trees that grow transparent birds instead of fruit.", "One bird is singing from inside a sealed branch.", "glass bird orchard"], ["The pruning knife", "The orchard keeper says cutting the branch will free the song but break the bird.", "Sora refuses to choose.", "sealed branch"]],
      [["The reflected flock", "At sunset, every glass bird reflects a different sky.", "One reflection shows a city under water.", "reflected flock"]],
      [["The birdmaker", "A birdmaker made of windowlight asks Sora to carry the sealed branch to the river.", "The branch grows heavier with every song.", "windowlight birdmaker"], ["The river mirror", "The river reflects no birds, only empty branches.", "Something below the surface knocks.", "river mirror"]],
      [["The opening", "Sora lowers the branch into the river and the glass splits along the song.", "The bird flies out without making a sound.", "silent glass bird"]],
      [["A real dawn", "The bird returns with a living seed in its beak.", "The orchard grows one ordinary tree.", "living seed"], ["First fruit", "The first fruit contains a tiny window showing the sea.", "Sora hears wings beyond it.", "window fruit"]]
    ]
  },
  {
    slug: "the-house-of-borrowed-voices", title: "The House of Borrowed Voices", subtitle: "01 / Speak in Someone Else's Key", ink: "#493d4a", cream: "#efe6d8", accent: "#c16d61", night: "#251f2d",
    pages: [
      [["Voice house", "Mika moves into a house where every room speaks in a different borrowed voice.", "The kitchen uses her dead brother's voice.", "voice house"], ["The throat key", "A key shaped like a throat hangs beside the front door.", "It unlocks only when Mika says a name.", "throat key"]],
      [["The upstairs tenant", "Someone upstairs practices voices that belong to no living person.", "The ceiling answers with Mika's own voice.", "upstairs voices"]],
      [["The recording room", "Mika finds a room full of jars, each holding a sentence.", "One jar contains a warning in her mother's voice.", "voice jars"], ["The empty mouth", "A portrait opens its mouth and asks Mika to lend it a voice.", "The house begins losing its words.", "speaking portrait"]],
      [["The stolen sentence", "Mika gives the house one sentence she has never said aloud.", "Every room repeats it until the walls soften.", "stolen sentence"]],
      [["A quiet home", "The voices return to their owners through the chimney smoke.", "The house keeps only one sound: Mika laughing.", "voice smoke"], ["The new key", "The throat key changes shape into a small silver bell.", "It rings when someone needs to speak.", "silver bell key"]]
    ]
  },
  {
    slug: "the-mirror-tax-office", title: "The Mirror Tax Office", subtitle: "01 / Reflections Due", ink: "#3d4b53", cream: "#eee8da", accent: "#c37460", night: "#1d2b34",
    pages: [
      [["Civic basement", "Rui discovers an office that taxes people for every reflection they keep.", "His bill lists one reflection too many.", "mirror tax office"], ["The clerk", "A clerk with mirrored eyes asks Rui to surrender his oldest reflection.", "It is already sitting in the waiting room.", "mirrored clerk"]],
      [["The waiting room", "Every chair holds a reflection facing the wrong direction.", "Rui's reflection refuses to look at him.", "reflection waiting room"]],
      [["The audit", "The clerk opens Rui's file and finds reflections from futures he never lived.", "One future is marked delinquent.", "reflection audit"], ["The glass hallway", "Rui follows his oldest reflection through a hallway of office mirrors.", "Each mirror shows a different debt.", "glass hallway"]],
      [["Payment", "Rui pays the tax with the memory of his first lie.", "The delinquent future disappears from every mirror.", "mirror payment"]],
      [["A clean bill", "The office stamps Rui's account CURRENT.", "His reflection finally turns around.", "clean mirror bill"], ["New policy", "The clerk posts a sign: No reflections accepted after sunset.", "Rui leaves before the mirrors wake.", "office sign"]]
    ]
  },
  {
    slug: "the-sleepwalker-post", title: "The Sleepwalker Post", subtitle: "01 / Mail for the Unawake", ink: "#3d4c50", cream: "#efe8da", accent: "#c67b61", night: "#1c2a31",
    pages: [
      [["Midnight post office", "Toma delivers letters to people who are asleep but still receiving mail.", "One letter is addressed to the moon.", "sleepwalker post"], ["The night route", "The route changes every night depending on who is dreaming.", "Tonight, every road leads to Toma's house.", "dream route"]],
      [["The locked mailbox", "A mailbox at the end of the route is breathing through its slot.", "Toma hears his own handwriting inside.", "breathing mailbox"]],
      [["The dream letter", "The letter describes a dream Toma has not had yet.", "It asks him to deliver himself before dawn.", "future dream letter"], ["The sleeping town", "Every resident walks in their sleep toward the post office.", "Their envelopes glow with blue light.", "sleeping town"]],
      [["Self delivery", "Toma finds himself asleep behind the sorting desk.", "The awake Toma places the letter in his sleeping hand.", "self delivery"]],
      [["Morning mail", "The town wakes with letters describing dreams they chose to keep.", "The moon's envelope is gone.", "morning post"], ["A new route", "Toma's route card now lists one destination: Wherever you are.", "He clocks in.", "new route card"]]
    ]
  },
  {
    slug: "the-last-orchard-elevator", title: "The Last Orchard Elevator", subtitle: "01 / Fruit on Floor Nine", ink: "#405044", cream: "#f0e9da", accent: "#c57960", night: "#1f2c26",
    pages: [
      [["High-rise elevator", "Aiko finds an elevator that stops at an orchard above the clouds.", "The fruit trees grow from the ceiling.", "orchard elevator"], ["Floor nine", "The elevator panel has one button made from a seed.", "It is warm when Aiko touches it.", "seed button"]],
      [["Cloud orchard", "Floor nine is a field of trees bearing fruit shaped like small houses.", "One house is Aiko's childhood home.", "cloud orchard"]],
      [["The orchard keeper", "A keeper with pruning shears says the orchard is the last place memories can ripen.", "Aiko's tree is almost bare.", "orchard keeper"]],
      [["The fallen house", "Aiko catches the childhood house before it hits the cloud floor.", "Inside, a younger Aiko is waiting with a seed.", "fallen house fruit"], ["Planting", "Aiko plants the seed beside the elevator doors.", "The elevator begins to descend through the clouds.", "planted seed"]],
      [["Ground floor", "The elevator returns Aiko to the lobby carrying one ordinary apple.", "The apple contains a warm room.", "lobby apple"], ["Up again", "The seed button remains lit after the doors close.", "Somewhere above, the orchard is growing.", "lit elevator button"]]
    ]
  },
  {
    slug: "the-bell-towers-second-shadow", title: "The Bell Tower's Second Shadow", subtitle: "01 / Ring Twice", ink: "#424454", cream: "#eee7d8", accent: "#c1725e", night: "#222333",
    pages: [
      [["Bell tower", "Sena rings the town bell and sees a second shadow climb the tower wall.", "The shadow reaches the bell before she does.", "second shadow bell tower"], ["The extra chime", "The bell rings twice though Sena pulls the rope once.", "Every window in town goes dark.", "double chime"]],
      [["Shadow stairs", "A second staircase appears behind the tower's usual stairs.", "It descends into a room filled with sleeping shadows.", "shadow staircase"], ["The bell keeper", "A keeper made of soot asks Sena which shadow belongs to her.", "She points to the one that never moves.", "soot keeper"]],
      [["The unmoving shadow", "Sena's unmoving shadow opens its eyes and says it has been waiting below.", "The room begins to fill with moonlight.", "awake shadow"]],
      [["The second ring", "Sena rings the bell from inside the shadow room.", "Every sleeping shadow rises and returns to its owner.", "shadow return"]],
      [["One shadow", "At dawn, Sena has only one shadow again, but it waves before she does.", "The town windows light up.", "morning shadow"], ["A new bell", "A tiny bell appears in Sena's pocket.", "It rings whenever someone is being followed.", "pocket bell"]]
    ]
  },
  {
    slug: "the-museum-of-borrowed-weather", title: "The Museum of Borrowed Weather", subtitle: "01 / Rain on Loan", ink: "#3c4f56", cream: "#efe8da", accent: "#c27961", night: "#1c2b35",
    pages: [
      [["Weather museum", "Kio loans weather to towns that have forgotten how to change seasons.", "A jar of rain is overdue.", "borrowed weather museum"], ["The return notice", "The notice says the rain must be returned before the next drought.", "The jar is empty except for a tiny fish.", "rain return notice"]],
      [["The dry gallery", "Every exhibit in the dry gallery is thirsty: snow, fog, lightning, and one unfinished hurricane.", "The hurricane whispers Kio's name.", "dry weather gallery"]],
      [["The borrower", "A town made of umbrellas arrives to return the rain in person.", "Its mayor has forgotten where clouds go.", "umbrella town"]],
      [["The open jar", "Kio opens the hurricane exhibit and lets the weather choose its destination.", "The museum roof turns into a sky.", "released hurricane"]],
      [["A season restored", "Rain falls over the umbrella town and the museum's jars refill.", "The tiny fish swims into a cloud.", "restored rain"], ["A new loan", "The museum receives a request for one hour of summer.", "Kio stamps it approved.", "summer request"]]
    ]
  },
  {
    slug: "the-house-that-sells-exits", title: "The House That Sells Exits", subtitle: "01 / Door for a Memory", ink: "#4b3d45", cream: "#efe5d6", accent: "#c16b5e", night: "#261f29",
    pages: [
      [["Exit house", "Mori finds a house that sells exits from places people cannot leave.", "The front door asks for payment in memories.", "exit house"], ["The price list", "The list includes prison, dream, grief, and one unnamed room.", "Mori recognizes the last price.", "exit price list"]],
      [["The broker", "A broker with a key for every tooth offers Mori a door out of his childhood.", "He asks which memory Mori can afford to lose.", "key broker"]],
      [["The unnamed room", "Mori enters the unnamed room and finds dozens of doors facing inward.", "Each door contains a different version of him leaving.", "unnamed room"]],
      [["The true price", "Mori offers the memory of being forgiven, but the house refuses it.", "It wants the memory of asking.", "memory bargain"]],
      [["An honest exit", "Mori pays and the house opens onto an ordinary street at dawn.", "He remembers the question, but not the answer.", "ordinary exit"], ["For sale", "The house adds a new door marked RETURN.", "Mori keeps walking.", "return door"]]
    ]
  },
  {
    slug: "the-moonlit-locksmith", title: "The Moonlit Locksmith", subtitle: "01 / Keys for the Unopened", ink: "#3d4754", cream: "#eee8dc", accent: "#c27861", night: "#1d2735",
    pages: [
      [["Night locksmith", "Yui makes keys for doors that have not been built yet.", "The moon brings her a lock with no door.", "moonlit locksmith"], ["The key blank", "The blank key is cold and rings when Yui touches it.", "Something turns it from the other side.", "ringing key"]],
      [["The unfinished street", "The lock opens onto a street drawn in chalk beneath the moon.", "Every house is waiting for its first resident.", "chalk street"]],
      [["The first door", "Yui builds a door around the lock and hears a room begin to breathe.", "The room asks for a window.", "breathing room"]],
      [["The moon's request", "The moon asks Yui to make one key for a person who has never had a home.", "Yui uses a piece of her own front door.", "moon request"]],
      [["A house opens", "The key turns and a small house appears at the end of the chalk street.", "A stranger steps inside and sighs with relief.", "new house"], ["The next lock", "The moon leaves Yui another lock before dawn.", "This one is shaped like a heart.", "heart-shaped lock"]]
    ]
  },
];

function scenery(w, h, story, scene, index) {
  const center = `translate(${w * .55} ${h * .57})`;
  const house = '<path d="M-102 10V98H102V10L0-89Z" fill="#b8a5aa"/><path d="M-119 16L0-100 119 16" fill="none"/><path d="M-77 98v45l-24 22m75-67v54l-12 20m65-74v54l18 20m34-74v44l28 20"/><rect x="-58" y="23" width="46" height="39" fill="#ffcf73"/><path d="M25 98V40h41v58"/>';
  const courier = `<path d="M-35 88c-97 17-113-77-72-97 4 43 39 54 65 40" fill="${story.coat}"/><path d="M-40 78l-9 57m85-57 13 57"/><ellipse cy="48" rx="56" ry="61" fill="${story.coat}"/><path d="M-52-40l3-91 42 50 36-4 36-39 6 88" fill="${story.coat}"/><ellipse cx="12" cy="-37" rx="66" ry="46" fill="${story.coat}"/><path d="M22-27l55-8-28 34z" fill="${cream}"/><circle cx="25" cy="-47" r="5"/><path d="M-38 4Q7 23 50 0L44 20Q8 43-43 26Z" fill="#bc415f"/><path d="M35 58l57-26" fill="none"/><rect x="76" y="13" width="49" height="34" rx="5" fill="${cream}"/>`;
  const icon = {
    house: story.slug === "cloud-laundromat" ? '<path d="M-150 58H150m-140 0V5m70 53V5m-210 53V5" fill="none"/><path d="M-56 96c-76 6-38-69 13-37s57 47 87 29" fill="none" stroke="#a4c48b"/>' : house,
    courier,
    letter: story.slug === "cloud-laundromat" ? '<path d="M-55-69H10v95h54c27 0 27 53 0 53H-55Z" fill="#d4495e"/><rect x="-44" y="-59" width="37" height="31" fill="#ffdf95"/>' : `<g transform="rotate(-9)"><rect x="-114" y="-65" width="228" height="130" rx="8" fill="${cream}"/><path d="M-112-60 0 12 112-60" fill="none"/><circle cy="11" r="14" fill="#bc415f"/></g>`,
    bridge: `<path d="M-370 105h142L-92 230h-278m740-125H228L92 230h278" fill="#272a4e"/><path d="M-270 91Q0 ${index >= 6 ? -130 : 165} 270 91" fill="none" stroke="#f5c977" stroke-width="14" stroke-dasharray="20 10"/>${index >= 6 ? `<g transform="scale(.45) translate(0 -120)">${house}</g>` : ""}`,
    notes: '<path d="M-280 85Q0-114 280 45" fill="none" stroke="#a8dbf1" stroke-width="5"/><path d="M-116 17v-71l42-11m98 43v-78l43 11m74 72v-68l42 13" fill="none" stroke="#ffdc89"/><ellipse cx="-132" cy="20" rx="20" ry="10" fill="#ffdc89"/><ellipse cx="8" cy="-20" rx="20" ry="10" fill="#ffdc89"/><ellipse cx="126" cy="-15" rx="20" ry="10" fill="#ffdc89"/>',
    laundry: '<rect x="-219" y="-76" width="438" height="205" fill="#23505d"/><path d="M-220-75l50-62h340l50 62" fill="#d89694"/><rect x="-180" y="-40" width="240" height="142" fill="#e9cf91"/><rect x="95" y="-40" width="80" height="169" fill="#a6d4c1"/><circle cx="-119" cy="28" r="43" fill="#739d9f"/><circle cx="-4" cy="28" r="43" fill="#739d9f"/>',
    cloud: '<path d="M-125 16a53 53 0 0 1 17-102 74 74 0 0 1 131-12 48 48 0 0 1 75 25 49 49 0 0 1 2 96H-125Z" fill="#c4dce1"/><path d="M-91 51l-20 46m65-46-20 64m65-64-20 46m65-46-20 64m65-64-20 46" stroke="#a5e9e7"/><path d="M-12-61h27v44h29v22h-56Z" fill="#d4495e"/>',
    garden: '<path d="M-135 110q25-73 7-121m128 122Q38 12 1-64m133 174q25-73 7-121" fill="none" stroke="#afe280"/><path d="M-129 35q-75-68-99-28 49 54 99 28M10 2q96-55 84-89Q40-94 10 2m130 42q83-62 82-26-15 41-82 26" fill="#9bc878"/><path d="M-240 102h480l-39 59h-402Z" fill="#574156"/>',
    arcade: `<path d="M-112 143V30l28-52v-106H80l36 45v226Z" fill="#a05484"/><rect x="-64" y="-100" width="131" height="92" rx="12" fill="#93dfcb"/><path d="M-86 31h174M38 30V3" fill="none"/><circle cx="38" cy="2" r="12" fill="#ee6488"/><rect x="-19" y="62" width="39" height="24" fill="#512c50"/>${lettering(-56, -45, 30, index === 9 ? "08" : "07")}`,
  };
  return `<rect width="${w}" height="${h}" fill="${story.sky}"/><circle cx="${w * (.15 + index % 3 * .085)}" cy="${h * .28}" r="${index % 2 ? 44 : 59}" fill="#f2d7a3" opacity=".75"/>
    <path d="M0 ${h * .72}Q${w * .25} ${h * .37} ${w * .5} ${h * .77}T${w} ${h * .6}V${h}H0Z" fill="${story.ground}"/>
    <g transform="${center} scale(${scene === "bridge" ? 1.12 : index % 2 ? 1.23 : 1.48})" fill="${ink}" stroke="${ink}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${icon[scene]}</g>`;
}

function panel(story, [scene, first, second, description], y, h, index) {
  return `<svg x="42" y="${y}" width="916" height="${h}" viewBox="0 0 916 ${h}">
    <title>${escape(description)}</title>${scenery(916, h, story, scene, index)}
    <rect x="22" y="${h - 115}" width="720" height="95" rx="9" fill="${cream}" stroke="${ink}" stroke-width="4"/>
    ${lettering(44, h - 76, 31, first)}${lettering(44, h - 39, 31, second)}
    <rect x="3" y="3" width="910" height="${h - 6}" fill="none" stroke="${ink}" stroke-width="6"/>
  </svg>`;
}

for (const story of stories) {
  const directory = new URL(`../public/originals/${story.slug}/`, import.meta.url);
  mkdirSync(directory, { recursive: true });
  const coverScene = story.pages[0][0][0];
  const cover = `${scenery(1000, 1500, story, coverScene, 1)}
    <rect x="55" y="60" width="890" height="270" fill="${ink}"/>
    ${lettering(92, 124, 26, "KITSUNE ORIGINALS", "#f6cb78")}
    ${lettering(88, 224, 80, story.title, cream)}
    ${lettering(92, 287, 37, story.subtitle, cream)}`;
  const pages = Array.from({ length: Math.max(5, story.pages.length) }, (_, pageIndex) => {
    const panels = story.pages[pageIndex % story.pages.length];
    const split = pageIndex % 2 ? 625 : 756;
    return `${panel(story, panels[0], 38, split, pageIndex * 2)}
      ${panel(story, panels[1] || panels[0], 58 + split, 1368 - split, pageIndex * 2 + 1)}
      ${lettering(480, 1475, 25, String(pageIndex + 1))}`;
  });
  [cover, ...pages].forEach((body, index) => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1500" viewBox="0 0 1000 1500">
      <title>${escape(story.title)} · ${index ? `Page ${index}` : "Cover"}</title>
      <rect width="1000" height="1500" fill="${cream}"/>${body}
    </svg>\n`;
    writeFileSync(new URL(`${String(index).padStart(3, "0")}.svg`, directory), svg);
  });
}
