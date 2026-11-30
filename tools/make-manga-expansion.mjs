// Draws original short manga using the same SVG page format as Kitsu Delivers.
import { mkdirSync, writeFileSync } from "node:fs";

const ink = "#20213a";
const cream = "#fff4da";
const escape = (value) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;");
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
  const pages = story.pages.map((panels, pageIndex) => {
    const split = pageIndex % 2 ? 625 : 756;
    return `${panel(story, panels[0], 38, split, pageIndex * 2)}
      ${panel(story, panels[1], 58 + split, 1368 - split, pageIndex * 2 + 1)}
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
