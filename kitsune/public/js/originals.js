// Built-in reading: Kitsune Originals (written and drawn for Kitsune, CC BY 4.0, shipped with the app)
// and a starter shelf of public-domain classics from Project Gutenberg.
import { getItem, saveItem } from "./store.js";
import { api } from "./util.js";

const LICENSE = "Creative Commons Attribution 4.0 (CC BY 4.0)";
const credit = { creator: "Kitsune Originals", license: LICENSE, url: "https://creativecommons.org/licenses/by/4.0/" };

export const ORIGINALS = [
  { id: "orig-kitsu-delivers-2", type: "manga", title: "Kitsu Delivers · Ch. 2: The Station Between Tides", series: "Kitsu Delivers", volume: 2, pages: 8, minutes: 4, genre: "Fantasy", fresh: true,
    cover: "/originals/kitsu-delivers-2/000.svg", blurb: "The last train left at low tide. Kitsu arrived carrying a ticket addressed to tomorrow.",
    urls: Array.from({ length: 8 }, (_, i) => `/originals/kitsu-delivers-2/${String(i).padStart(3, "0")}.svg`) },
  { id: "orig-moon-repair", type: "manga", title: "Moon Repair Club · The Missing Crescent", series: "Moon Repair Club", volume: 1, pages: 8, minutes: 4, genre: "Slice of life", fresh: true,
    cover: "/originals/moon-repair/000.svg", blurb: "Every night, Nao repaired the lamps above the sleeping city. Tonight, someone had left the moon on her workbench.",
    urls: Array.from({ length: 8 }, (_, i) => `/originals/moon-repair/${String(i).padStart(3, "0")}.svg`) },
  { id: "orig-lost-frequency", type: "manga", title: "Lost Frequency · The Radio at Platform Nine", series: "Lost Frequency", volume: 1, pages: 8, minutes: 4, genre: "Mystery", fresh: true,
    cover: "/originals/lost-frequency/000.svg", blurb: "Ren repaired radios in a station where no trains stopped. At 11:11, a voice said: “Please do not switch me off.”",
    urls: Array.from({ length: 8 }, (_, i) => `/originals/lost-frequency/${String(i).padStart(3, "0")}.svg`) },
  { id: "orig-kitsu-1", type: "manga", title: "Kitsu Delivers · Ch. 1: The Letter With No Name", series: "Kitsu Delivers", volume: 1, pages: 9,
    cover: "/originals/kitsu-delivers-1/000.svg", blurb: "A young fox courier finds a letter with no name and follows its glow all the way to the sea. A short illustrated manga.",
    urls: Array.from({ length: 9 }, (_, i) => `/originals/kitsu-delivers-1/${String(i).padStart(3, "0")}.svg`), minutes: 5 },
  { id: "orig-lantern-courier", type: "book", title: "The Lantern Courier", file: "/originals/the-lantern-courier.txt", cover: "/originals/covers/the-lantern-courier.svg",
    blurb: "In the mountain towns, letters travel at night. Kitsu's lantern lights the addresses, until the night it lights a letter with none.", minutes: 9 },
  { id: "orig-winter-post", type: "book", title: "Winter Post", file: "/originals/winter-post.txt", cover: "/originals/covers/winter-post.svg",
    blurb: "The sequel to The Lantern Courier. Kitsu brings the lighthouse parcel home to Hollow Pine, where the stationer has died. Then the pass closes, and a letter turns up in her satchel with her own name on it.", minutes: 16 },
  { id: "orig-library-lake", type: "book", title: "The Library Under the Lake", file: "/originals/the-library-under-the-lake.txt", cover: "/originals/covers/the-library-under-the-lake.svg",
    blurb: "Twenty years late, Mina returns a book to the library that was flooded to make a reservoir. The librarian, a carp in spectacles, would like a word about the fine.", minutes: 9 },
  { id: "orig-nine-umbrellas", type: "book", title: "Nine Umbrellas", file: "/originals/nine-umbrellas.txt", cover: "/originals/covers/nine-umbrellas.svg",
    blurb: "An old badger's umbrella shop keeps nine painted umbrellas that aren't for sale. Ask for one by name and it will take you somewhere.", minutes: 8 },
  { id: "orig-color-thief-oz", type: "book", title: "The Color Thief of Oz", file: "/originals/the-color-thief-of-oz.txt", cover: "/originals/covers/the-color-thief-of-oz.svg",
    blurb: "Something is draining the color out of Oz, one blue lamp at a time. A Munchkin lamplighter's apprentice walks to the Emerald City to find out who, and why.", minutes: 32 },
  { id: "orig-madison-oz", type: "book", title: "Madison of Oz", file: "/originals/madison-of-oz.txt", cover: "/originals/covers/madison-of-oz.svg",
    blurb: "Madison can rewrite your memories so you think she once saved your life. In Oz it works way too easily, and finding out why rewrites the history of Oz itself.", minutes: 40 },
  { id: "orig-cephalotus-oz", type: "book", title: "The Cephalotus of Oz", file: "/originals/the-cephalotus-of-oz.txt", cover: "/originals/covers/the-cephalotus-of-oz.svg",
    blurb: "A sneeze, a spilled bottle of the Powder of Life, and a tiny carnivorous pitcher plant wakes up in the Wizard's glasshouse, just as something starts eating every garden in Oz.", minutes: 42 },
  { id: "orig-hiccup-oz", type: "book", title: "The Hiccup of Oz", file: "/originals/the-hiccup-of-oz.txt", cover: "/originals/covers/the-hiccup-of-oz.svg",
    blurb: "The Land of Oz has the hiccups, and every hiccup swaps things around the country. A Quadling kitchen-boy who saw a star fall is the only one who knows why.", minutes: 30 },
  { id: "orig-glass-cat-oz", type: "book", title: "The Glass Cat of Oz", file: "/originals/the-glass-cat-of-oz.txt", cover: "/originals/covers/the-glass-cat-of-oz.svg",
    blurb: "Bungle the Glass Cat has always been the most beautiful creature in Oz, until the morning she wakes up with a crack. Glass doesn't heal. Scraps the Patchwork Girl knows someone who mends.", minutes: 19 },
  { id: "orig-page-zero", type: "book", title: "Page Zero", file: "/originals/page-zero.txt", cover: "/originals/covers/page-zero.svg",
    blurb: "A manga artist has drawn a page a day for six years. On the first morning of the seventh, the page starts drawing back.", minutes: 8 },
];

// Original series by their author, added word for word. Mature: hidden on kids profiles. All rights reserved by the author.
const BW = "/originals/blackwood/";
export const SERIES = [
  { id: "blackwood", title: "Blackwood University", mature: true, rights: "© the author. All rights reserved.",
    blurb: "A gothic campus musical-comedy where the stairwells bite, Mortality Services handles the paperwork, and every new student arrives with a power and a problem. Fourteen screenplays, a manga chapter and the Horsemen Chronicles pilot.",
    note: "Episode 11 isn't here yet: its file was empty. Episodes 4, 6, 8, 9, 16 and 17 haven't been added.",
    items: [
      { id: "bw-horsemen-1", kind: "script", label: "Prequel", title: "Horsemen Chronicles · Episode One: Have It Your Way", file: BW + "horsemen-chronicles-ep1.txt", cover: BW + "horsemen-chronicles-ep1.svg", blurb: "The anime pilot: Conquest, War, Famine and Death stuck in human bodies at a rainy Tokyo fast-food joint." },
      { id: "bw-pilot", kind: "script", label: "Pilot", title: "One Cupcake", file: BW + "pilot-one-cupcake.txt", cover: BW + "pilot-one-cupcake.svg", blurb: "Episode 1 as a pilot: it opens in a rainy park eleven years earlier." },
      { id: "bw-ep01", kind: "script", label: "Episode 1", title: "Welcome to Blackwood", file: BW + "ep01-welcome-to-blackwood.txt", cover: BW + "ep01-welcome-to-blackwood.svg", blurb: "The pilot and its opening number: a beautiful, expensive and deeply unsafe first morning on campus." },
      { id: "bw-oneshot", kind: "script", label: "Manga chapter", title: "The Friendship Festival", file: BW + "oneshot-friendship-festival.txt", cover: BW + "oneshot-friendship-festival.svg", blurb: "Lux and Velvette, Madison's friendship cookies, and a festival that goes very wrong." },
      { id: "bw-ep02", kind: "script", label: "Episode 2", title: "Soul Possession", file: BW + "ep02-soul-possession.txt", cover: BW + "ep02-soul-possession.svg", blurb: "Blackwood versus Lakewood in the murder-football championship, and a captain who steals souls by touch." },
      { id: "bw-ep03", kind: "script", label: "Episode 3", title: "Canon Event", file: BW + "ep03-canon-event.txt", cover: BW + "ep03-canon-event.svg", blurb: "A cursed typewriter makes Becca's fanfiction real. She cannot spell. (Unfinished draft.)" },
      { id: "bw-ep05", kind: "script", label: "Episode 5", title: "Seconds", file: BW + "ep05-seconds.txt", cover: BW + "ep05-seconds.svg", blurb: "A morning at Mortality Services that will not stay in order." },
      { id: "bw-ep07", kind: "script", label: "Episode 7", title: "Do Not Reply All", file: BW + "ep07-do-not-reply-all.txt", cover: BW + "ep07-do-not-reply-all.svg", blurb: "One new message in Yuki's inbox. Then the whole campus replies." },
      { id: "bw-ep10", kind: "script", label: "Episode 10 · Season 2 premiere", title: "Give Me a Fucking L", file: BW + "ep10-give-me-a-fucking-l.txt", cover: BW + "ep10-give-me-a-fucking-l.svg", blurb: "Luna Voss, psionic cheer transfer, just wants a table in the shade. The campus priority engine wants to help." },
      { id: "bw-ep12", kind: "script", label: "Episode 12", title: "Hot Girl Hazard", file: BW + "ep12-hot-girl-hazard.txt", cover: BW + "ep12-hot-girl-hazard.svg", blurb: "Violet Cinder, fire arts transfer, enters Flame & Flavor Night for a cup that keeps coffee hot." },
      { id: "bw-eleven", kind: "script", label: "Special episode", title: "Eleven Seconds", file: BW + "special-eleven-seconds.txt", cover: BW + "special-eleven-seconds.svg", blurb: "Set after “Next of Kin” and before the wedding." },
      { id: "bw-ep13", kind: "script", label: "Episode 13", title: "Kevin in Space", file: BW + "ep13-kevin-in-space.txt", cover: BW + "ep13-kevin-in-space.svg", blurb: "Kevin has been entrusted with one task, and one small cardboard box." },
      { id: "bw-ep14", kind: "script", label: "Episode 14", title: "Last Stop Rewrite", file: BW + "ep14-last-stop-rewrite.txt", cover: BW + "ep14-last-stop-rewrite.svg", blurb: "A night at Lux and Velvette's penthouse, and a rewrite nobody asked for." },
      { id: "bw-ep15", kind: "script", label: "Episode 15", title: "Arrest the Survivors", file: BW + "ep15-arrest-the-survivors.txt", cover: BW + "ep15-arrest-the-survivors.svg", blurb: "The campus police open a case four days early." },
      { id: "bw-ep18", kind: "script", label: "Episode 18", title: "Your Best Years Are Nonrefundable", file: BW + "ep18-your-best-years-are-nonrefundable.txt", cover: BW + "ep18-your-best-years-are-nonrefundable.svg", blurb: "A Saturday afternoon at the main gates, and a bill for the best years of your life." },
      { id: "bw-madison-nomad", kind: "script", label: "Spinoff", title: "Madison, Nomad", file: BW + "spinoff-madison-nomad.txt", cover: BW + "spinoff-madison-nomad.svg", blurb: "Madison re-forms out of a cup of instant ramen at a desert gas station. Her friendship cupcakes don't work anymore. Mortality Services sends Yuki to find out if she's still dangerous." },
    ] },
  { id: "incarnate", title: "Incarnate · The Corruption Saga", mature: true, rights: "© the author. All rights reserved.",
    blurb: "A dark fantasy novel of prophecy, grief and a virus called Corruption-027. Content warning in the book: self-harm, religious themes, survivor's guilt, PTSD, trauma and adult language.",
    items: [
      { id: "inc-first-war", kind: "text", label: "Prequel", title: "Incarnate: The First War", file: "/originals/incarnate/spinoff-first-war.txt", cover: "/originals/incarnate/spinoff-first-war.svg", blurb: "Ten thousand years before the blonde sister, Kaina, the anti-god of endings, fires one small shot at the Seam, and corruption pours out of the wound. The story of the first war, and of who wrote the prophecy." },
      { id: "inc-b1a1", kind: "text", label: "Book One", title: "Incarnate: Book One, Act One", file: "/originals/incarnate/book-one-act-one.txt", cover: "/originals/incarnate/book-one-act-one.svg", blurb: "Book One, Act One of the Corruption Saga." },
      { id: "inc-ember", kind: "text", label: "Spinoff", title: "Incarnate: Ember", file: "/originals/incarnate/spinoff-ember.txt", cover: "/originals/incarnate/spinoff-ember.svg", blurb: "After the war, the monument has one name on it. Rui, the anti-god of fire, is not that name. Then Famine starts to freeze." },
      { id: "inc-mind", kind: "text", label: "Spinoff", title: "Incarnate: Mind", file: "/originals/incarnate/spinoff-mind.txt", cover: "/originals/incarnate/spinoff-mind.svg", blurb: "Esme, the anti-god of the mind, was a master's vessel for eleven days. A year later there's a quiet voice in her head that wants to fix everyone." },
      { id: "inc-unsaid", kind: "text", label: "Spinoff", title: "Incarnate: Unsaid", file: "/originals/incarnate/spinoff-unsaid.txt", cover: "/originals/incarnate/spinoff-unsaid.svg", blurb: "Pia hasn't said what she means in four years. War, the second Horseman, saves her life in a quarry, and starts forging weapons out of every argument she ever swallowed." },
      { id: "inc-adored", kind: "text", label: "Spinoff", title: "Incarnate: Adored", file: "/originals/incarnate/spinoff-adored.txt", cover: "/originals/incarnate/spinoff-adored.svg", blurb: "Dolly Adore has forty thousand people in love with her, one look each. Then she looks at a girl with a Horseman inside her, and the Horseman doesn't fall." },
      { id: "inc-leash", kind: "text", label: "Spinoff", title: "Incarnate: Leash", file: "/originals/incarnate/spinoff-leash.txt", cover: "/originals/incarnate/spinoff-leash.svg", blurb: "Ivy Calder never raises her voice. Anyone who agrees with her, about anything, is bound to her. She holds eleven thousand leashes. The only one she cares about is her best friend's, and it's starting to slip." },
      { id: "inc-hermitage", kind: "text", label: "Spinoff", title: "Incarnate: Hermitage", file: "/originals/incarnate/spinoff-hermitage.txt", cover: "/originals/incarnate/spinoff-hermitage.svg", blurb: "Who was the speechless mage at the hermitage, the year before everything ends? Once, he was a copyist in a library on Terra, and he was the first to copy the prophecy." },
      { id: "inc-hunger", kind: "text", label: "Spinoff", title: "Incarnate: Hunger", file: "/originals/incarnate/spinoff-hunger.txt", cover: "/originals/incarnate/spinoff-hunger.svg", blurb: "Famine has held up the world for three years. Every night just after midnight she feels the moment she couldn't stop eating. Then Death comes down the canyon with her umbrella, and says Drake is still waiting." },
      { id: "inc-conquest", kind: "text", label: "Spinoff", title: "Incarnate: Conquest", file: "/originals/incarnate/spinoff-conquest.txt", cover: "/originals/incarnate/spinoff-conquest.svg", blurb: "Conquest, the first Horseman, says one word and every city kneels. Then the apocalypse happens without her, and in a tiny broken town, a nine-year-old with a paper crown stands up and asks why." },
      { id: "inc-void", kind: "text", label: "Spinoff", title: "Incarnate: Void", file: "/originals/incarnate/spinoff-void.txt", cover: "/originals/incarnate/spinoff-void.svg", blurb: "Galactix wakes in a pocket dimension where her powers are void, and finds she isn't alone. The anti-god who started the tangling ten thousand years ago is sitting in the grey, holding a pen." },
      { id: "inc-main-character", kind: "text", label: "Spinoff", title: "Incarnate: Main Character", file: "/originals/incarnate/spinoff-main-character.txt", cover: "/originals/incarnate/spinoff-main-character.svg", blurb: "Calypso is cheer captain, homecoming court, and a cosmic hunger older than the planet's crust. She eats what people want. She's been saving Mark for dessert. She feels zero guilt about any of it, bestie." },
      { id: "inc-vessel", kind: "text", label: "Spinoff", title: "Incarnate: Vessel", file: "/originals/incarnate/spinoff-vessel.txt", cover: "/originals/incarnate/spinoff-vessel.svg", blurb: "Siren was born in the Nursery screaming because she knew she would die. Eri's stolen body is rotting off her. Then a human named Wren takes her in, sings her a river song, and asks what she can do to help." },
      { id: "inc-relapse", kind: "text", label: "Spinoff", title: "Incarnate: Relapse", file: "/originals/incarnate/spinoff-relapse.txt", cover: "/originals/incarnate/spinoff-relapse.svg", blurb: "Ena tells the meetings she's forty-one days clean. It's day nine. There's a mint tin of corruption shards behind the water tank, and the night the hounds come, she has to choose who finds out." },
      { id: "inc-experiment", kind: "text", label: "Spinoff", title: "Incarnate: Experiment", file: "/originals/incarnate/spinoff-experiment.txt", cover: "/originals/incarnate/spinoff-experiment.svg", blurb: "Before she was Eri, she was Himo's ninth experiment, thrown into hell. She sells the damned their own forgetting. A duke offers a way out for one bright soul, the only one who ever called her by a name." },
      { id: "inc-static", kind: "script", label: "Spinoff", title: "Incarnate: Static", file: "/originals/incarnate/spinoff-static.txt", cover: "/originals/incarnate/spinoff-static.svg", blurb: "A screenplay. Two weeks after the barn, Mark still has a piece of Calypso's song. He only uses it for good things. A bully. His dad. His best friend, just this once." },
      { id: "inc-chalk", kind: "text", label: "Spinoff", title: "Incarnate: Chalk", file: "/originals/incarnate/spinoff-chalk.txt", cover: "/originals/incarnate/spinoff-chalk.svg", blurb: "Raven wakes up to notes in her own handwriting about a boy she can't remember. The thing under the Tanner barn is hungry again, and it will make her strong enough to stop them for the price of one whole person." },
      { id: "inc-plan-b", kind: "text", label: "Spinoff", title: "Incarnate: Plan B", file: "/originals/incarnate/spinoff-plan-b.txt", cover: "/originals/incarnate/spinoff-plan-b.svg", blurb: "Himo made the corruption to end the gods. Plan A failed. Plan B needed grief, and grief needed a family with pancakes on Sundays and a girl with shining blonde hair." },
      { id: "inc-remade", kind: "text", label: "Spinoff", title: "Incarnate: Remade", file: "/originals/incarnate/spinoff-remade.txt", cover: "/originals/incarnate/spinoff-remade.svg", blurb: "Book One from inside Mark's head, from the first \"Hi Mark!\" to the barn. Being under her song felt like taking off a backpack he'd worn his whole life. When Raven pulled it out, he kept one piece." },
      { id: "inc-encore", kind: "text", label: "Sequel", title: "Incarnate: Main Character, Encore", file: "/originals/incarnate/spinoff-encore.txt", cover: "/originals/incarnate/spinoff-encore.svg", blurb: "The sequel to Main Character. Mark shows up at Calypso's new school, and she teaches him the rules. They sing the whole song at homecoming. Then Raven arrives with the barn, and Calypso does some lowkey strategic math." },
      { id: "inc-uncut", kind: "text", label: "Novel", title: "Incarnate: Main Character, Uncut", file: "/originals/incarnate/spinoff-uncut.txt", cover: "/originals/incarnate/spinoff-uncut.svg", blurb: "A full novel told by Calypso, after Encore. Mom said come home, so she walks east: she eats a trucker, rules a whole town, goes viral, uses a Walmart as a shield, and cracks a girl who wants nothing. At the bottom of everything, Himo is waiting with Plan C. Zero character growth, babe." },
      { id: "inc-only-child", kind: "text", label: "Spinoff", title: "Incarnate: Only Child", file: "/originals/incarnate/spinoff-only-child.txt", cover: "/originals/incarnate/spinoff-only-child.svg", blurb: "Noor is happy now. She has a job, a boyfriend who draws cats in foam, and no memory of why she used to be sad. Then the whole world starts humming, and she finds a room at her parents' house that says KEEP OUT. THIS MEANS NOOR." },
      { id: "inc-wall-of-string", kind: "text", label: "Spinoff", title: "Incarnate: Wall of String", file: "/originals/incarnate/spinoff-wall-of-string.txt", cover: "/originals/incarnate/spinoff-wall-of-string.svg", blurb: "Juniper has burned Calypso's name 912 times. She's the only one not humming. She's figured out how to make the voice of everything skip a beat. It only costs other people." },
      { id: "inc-last-rites", kind: "text", label: "Spinoff", title: "Incarnate: Last Rites", file: "/originals/incarnate/spinoff-last-rites.txt", cover: "/originals/incarnate/spinoff-last-rites.svg", blurb: "The song reaches Chimera on a broken highway, and it's right: she does want to end. She could break the tank with one punch. Instead she goes looking for the woman who built it." },
      { id: "inc-mermaid", kind: "text", label: "Spinoff", title: "Incarnate: Mermaid", file: "/originals/incarnate/spinoff-mermaid.txt", cover: "/originals/incarnate/spinoff-mermaid.svg", blurb: "Hattie is eleven and the only one awake in Halcyon. Every grown-up does whatever anyone tells them, so she tells them to call her Queen. Then Juniper Vance gets off the bus with seven black candles." },
      { id: "inc-best-friends", kind: "text", label: "Spinoff", title: "Incarnate: Best Friends", file: "/originals/incarnate/spinoff-best-friends.txt", cover: "/originals/incarnate/spinoff-best-friends.svg", blurb: "Brad has been trapped behind his own face for eleven days, saying one sentence. When Mark dies, it lets go of him, but not all of it. And Mark's dad still says he's proud of his son to anyone who'll listen." },
      { id: "inc-sponsor", kind: "text", label: "Spinoff", title: "Incarnate: Sponsor", file: "/originals/incarnate/spinoff-sponsor.txt", cover: "/originals/incarnate/spinoff-sponsor.svg", blurb: "Marguerite runs the meetings and never shares. She bred the hounds. She was awake behind the dryer. And she knows exactly who left the blue button tin on the rubble where Ena would find it." },
      { id: "inc-sorry", kind: "text", label: "Spinoff", title: "Incarnate: Sorry", file: "/originals/incarnate/spinoff-sorry.txt", cover: "/originals/incarnate/spinoff-sorry.svg", blurb: "Eri crawls to the tank on her elbows. She can't break it. Then her best friend walks in glowing red, and Eri reads every lie Ena ever told her on the roof, and decides to hand her the end of the world anyway." },
      { id: "inc-prophecy", kind: "text", label: "Spinoff", title: "Incarnate: Prophecy", file: "/originals/incarnate/spinoff-prophecy.txt", cover: "/originals/incarnate/spinoff-prophecy.svg", blurb: "\"She will end everything. All of it.\" Ena has spent her whole life saying no to a sentence somebody else wrote. Now she has the song and the corruption, and the woman who wrote it is on her knees on the old highway." },
      { id: "inc-leftovers", kind: "text", label: "Spinoff", title: "Incarnate: Leftovers", file: "/originals/incarnate/spinoff-leftovers.txt", cover: "/originals/incarnate/spinoff-leftovers.svg", blurb: "Calypso, on the floor of the Nursery, with almost none of her power left and a bent crown. Across the vault lies the loudest want she's ever heard: Eri's ten-thousand-year wait for two words. She's starving. She's not sorry." },
      { id: "inc-margin-notes", kind: "text", label: "Spinoff", title: "Incarnate: Margin Notes", file: "/originals/incarnate/spinoff-margin-notes.txt", cover: "/originals/incarnate/spinoff-margin-notes.svg", blurb: "Himo's notebook, on the old highway. Chimera dying on the guardrail. Ena glowing in the road. And folded in the back, the original page of the prophecy, which the woman who wrote it could still edit." },
      { id: "inc-statue", kind: "text", label: "Spinoff", title: "Incarnate: Statue", file: "/originals/incarnate/spinoff-statue.txt", cover: "/originals/incarnate/spinoff-statue.svg", blurb: "In the city of statues in Purgatory, Tim is the one on the main square: a boy in a kitchen putting a knife into his sister. Eleven dead Sharpies, a tuna casserole, one second on a Tuesday, and whether he meant it." },
      { id: "inc-last-slice", kind: "text", label: "Spinoff", title: "Incarnate: Last Slice", file: "/originals/incarnate/spinoff-last-slice.txt", cover: "/originals/incarnate/spinoff-last-slice.svg", blurb: "Ena says two words and everything goes out like a party when the cops show up. Calypso sits on the guardrail and eats every last want: her mother's, the cat's, Ena's. Then she finds one more, on the other side of the page. Yours." },
    ] },
  { id: "backrooms", title: "Backrooms: No Wind Resistance", mature: true, rights: "© the author. All rights reserved.",
    blurb: "A Backrooms script built around a music video: the yellow wallpaper of Level 0, the endless city, the Hub, and a wanderer who keeps running. Plus a prequel and spinoffs from the people around Mae: an M.E.G. officer, a B.N.T.G. trader, and a guest on Level Fun =).",
    note: "The song lyrics quoted in the script aren't included; each one is marked where it appears.",
    items: [
      { id: "br-nwr-d4", kind: "script", label: "Script · Draft 4", title: "No Wind Resistance", file: "/originals/backrooms/no-wind-resistance-draft-4.txt", cover: "/originals/backrooms/no-wind-resistance-draft-4.svg", blurb: "Draft 4 of the script." },
      { id: "br-fresh-meat", kind: "script", label: "Prequel", title: "Fresh Meat", file: "/originals/backrooms/spinoff-fresh-meat.txt", cover: "/originals/backrooms/spinoff-fresh-meat.svg", blurb: "Before Kevin fell out of a Denny's, Mae lost her brother on Level 3. She calls it a spatial shift. She sells fresh noclippers to the B.N.T.G. for Almond Water. Then one drops out of the ceiling with Leo's face." },
      { id: "br-base-beta", kind: "text", label: "Spinoff", title: "Base Beta", file: "/originals/backrooms/spinoff-base-beta.txt", cover: "/originals/backrooms/spinoff-base-beta.svg", blurb: "The field logs of M.E.G. Officer Hays on Level 11. The supply line is cut, the Almond Water is running out, and a yellow balloon drifts past the bank windows. The vault holds a hundred and sixty. There are two hundred and twenty-two." },
      { id: "br-inventory", kind: "text", label: "Spinoff", title: "Inventory", file: "/originals/backrooms/spinoff-inventory.txt", cover: "/originals/backrooms/spinoff-inventory.svg", blurb: "Duke's ledger from Stall 44 on Level 1: Almond Water, Firesalt, Smiler teeth, Skin-Stealer introductions in red pen, and the frosting pages, where every Level Key is a person. And who sold Mae's route to the Followers of Jerry." },
      { id: "br-party-favor", kind: "text", label: "Spinoff", title: "Party Favor", file: "/originals/backrooms/spinoff-party-favor.txt", cover: "/originals/backrooms/spinoff-party-favor.svg", blurb: "Jonah was on break behind a Starbucks in Phoenix. Mae sold him to Duke for three flasks. Now he's a guest on Level Fun =), saying his name every morning before the cake makes him forget it." },
      { id: "br-the-flock", kind: "text", label: "Spinoff", title: "The Flock", file: "/originals/backrooms/spinoff-the-flock.txt", cover: "/originals/backrooms/spinoff-the-flock.svg", blurb: "Leo, from the bottom rung of the ladder to the train. The Clump, the blue robes, the white mask, the Bird that remembers every hand that ever let go, and what it showed him about his sister. And the lie he told when the mask came off." },
      { id: "br-spatial-shift", kind: "text", label: "Spinoff", title: "Spatial Shift", file: "/originals/backrooms/spinoff-spatial-shift.txt", cover: "/originals/backrooms/spinoff-spatial-shift.svg", blurb: "Columbus, the Frontrooms. Every night at 3:04 Mae whispers her lie to the ceiling, and one night the wall whispers back. A blue feather under the socks, a thin wall behind the Denny's, Duke's gold tooth, and a cup of chamomile tea." },
      { id: "br-corbenic", kind: "script", label: "Episode", title: "Corbenic", file: "/originals/backrooms/episode-corbenic.txt", cover: "/originals/backrooms/episode-corbenic.svg", blurb: "The next episode. Mae tore her way into the Bog of Corbenic to get Kevin back. But every road leads to the same petrified tree, the moons never get closer, the car radio plays a flat tone, and the ladder out only fits one." },
      { id: "br-sundays", kind: "text", label: "Spinoff", title: "Sundays", file: "/originals/backrooms/spinoff-sundays.txt", cover: "/originals/backrooms/spinoff-sundays.svg", blurb: "Hi. My name is Kevin. It's Kev. Duke sold it an address, a hospital room in Columbus with a flat heart monitor, and it came up through the supply closet. Now it brings Mountain Dew every Sunday, and Mae lets it in." },
      { id: "br-ep03-bottom-rung", kind: "script", label: "Episode 3 · Scheduled after Corbenic", title: "The Bottom Rung", file: "/originals/backrooms/episode-03-bottom-rung.txt", cover: "/originals/backrooms/episode-03-bottom-rung.svg", blurb: "After Corbenic, Mae and Kevin reach the Frontrooms with a third shadow between them. A dead radio station broadcasts from a town that has never heard of the Backrooms, and every person who listens remembers a different version of Kevin." },
      { id: "br-ep04-house-no-street", kind: "script", label: "Episode 4 · Scheduled after The Bottom Rung", title: "The House with No Street", file: "/originals/backrooms/episode-04-house-no-street.txt", cover: "/originals/backrooms/episode-04-house-no-street.svg", blurb: "A map drawn from Mae's memory leads her and Kevin to a house that appears wherever a lost person is almost ready to be found. Leo may be inside, but the house keeps changing its address, and each room remembers a different version of the day Mae lost him." },
    ] },
];

export async function addSeriesItem(series, e) {
  const have = getItem(e.id);
  if (have) return have;
  const base = { id: e.id, type: "book", title: e.title, series: series.title, author: { blackwood: "Blackwood University", incarnate: "Incarnate", backrooms: "Backrooms" }[series.id] || series.title, cover: e.cover,
    description: e.blurb, origin: "Kitsune Original series", credit: { creator: series.title, license: series.rights }, tags: ["kitsune originals", series.id, ...(series.mature ? ["mature"] : [])],
    status: "unread", rating: 0, added: Math.floor(Date.now() / 1000), lang: "en" };
  if (e.kind === "script") return saveItem({ ...base, source: { kind: "script", file: e.file, credit: `${series.title} · ${e.label} · ${series.rights}` } });
  const r = await fetch(e.file);
  if (!r.ok) throw new Error("That book didn't load. Check your connection and try again.");
  return saveItem({ ...base, source: { kind: "text", text: await r.text() } });
}

// Add an original to the library (stories are stored whole, so they read offline straight away).
export async function addOriginal(o) {
  const have = getItem(o.id);
  if (have) return have;
  const base = { id: o.id, type: o.type, title: o.title, author: "Kitsune Originals", cover: o.cover, description: o.blurb,
    origin: "Kitsune Original", credit, tags: ["kitsune originals"], status: "unread", rating: 0, added: Math.floor(Date.now() / 1000) };
  if (o.type === "manga") return saveItem({ ...base, series: o.series, volume: o.volume, pages: o.pages, dir: "ltr", source: { kind: "urls", urls: o.urls } });
  const r = await fetch(o.file);
  if (!r.ok) throw new Error("That story didn't load. Check your connection and try again.");
  const text = (await r.text()).replace(/^.*\n+A Kitsune Original\..*\n+/, ""); // the title and licence line live in the item's details instead
  return saveItem({ ...base, lang: "en", source: { kind: "text", text } });
}

// Starter shelf: public-domain classics. Each Gutenberg id below has been checked.
export const CLASSICS = [
  ["Start here", [[1342, "Pride and Prejudice"], [84, "Frankenstein"], [11, "Alice's Adventures in Wonderland"], [1661, "The Adventures of Sherlock Holmes"], [345, "Dracula"], [64317, "The Great Gatsby"], [1260, "Jane Eyre"], [174, "The Picture of Dorian Gray"]]],
  ["Ghosts, monsters and strange tales", [[1210, "Kwaidan"], [43, "Dr. Jekyll and Mr. Hyde"], [2148, "The Works of Edgar Allan Poe, Vol. 2"], [1952, "The Yellow Wallpaper"], [46, "A Christmas Carol"], [5200, "Metamorphosis"]]],
  ["Adventure and wonder", [[120, "Treasure Island"], [103, "Around the World in Eighty Days"], [35, "The Time Machine"], [36, "The War of the Worlds"], [215, "The Call of the Wild"], [1184, "The Count of Monte Cristo"], [2701, "Moby Dick"], [996, "Don Quixote"]]],
  ["For younger readers", [[16, "Peter Pan"], [55, "The Wonderful Wizard of Oz"], [113, "The Secret Garden"], [45, "Anne of Green Gables"], [514, "Little Women"], [74, "The Adventures of Tom Sawyer"], [2591, "Grimms' Fairy Tales"]]],
  ["Great novels", [[768, "Wuthering Heights"], [1400, "Great Expectations"], [98, "A Tale of Two Cities"], [158, "Emma"], [105, "Persuasion"], [76, "Adventures of Huckleberry Finn"], [2554, "Crime and Punishment"], [28054, "The Brothers Karamazov"], [219, "Heart of Darkness"]]],
  ["Ideas that changed things", [[23, "Narrative of the Life of Frederick Douglass"], [1497, "The Republic"], [1232, "The Prince"], [3207, "Leviathan"], [1998, "Thus Spake Zarathustra"], [1080, "A Modest Proposal"], [1513, "Romeo and Juliet"]]],
  ["The Land of Oz", [[55, "The Wonderful Wizard of Oz"], [54, "The Marvelous Land of Oz"], [486, "Ozma of Oz"], [420, "Dorothy and the Wizard in Oz"], [517, "The Emerald City of Oz"], [32094, "The Patchwork Girl of Oz"], [956, "Tik-Tok of Oz"], [960, "The Tin Woodman of Oz"], [959, "The Lost Princess of Oz"], [419, "The Magic of Oz"], [39868, "Glinda of Oz"]]],
  ["Gothic and uncanny", [[10007, "Carmilla"], [175, "The Phantom of the Opera"], [209, "The Turn of the Screw"], [8492, "The King in Yellow"], [41, "The Legend of Sleepy Hollow"], [2852, "The Hound of the Baskervilles"], [159, "The Island of Doctor Moreau"], [5230, "The Invisible Man"], [68283, "The Call of Cthulhu"]]],
  ["Myths, sirens and fairy tales", [[1727, "The Odyssey"], [2199, "The Iliad"], [4928, "Bulfinch's Mythology"], [1597, "Andersen's Fairy Tales"], [128, "The Arabian Nights Entertainments"], [4018, "Japanese Fairy Tales"]]],
  ["Strange science and far worlds", [[164, "Twenty Thousand Leagues under the Sea"], [18857, "A Journey to the Centre of the Earth"], [62, "A Princess of Mars"], [139, "The Lost World"], [32, "Herland"], [201, "Flatland"], [59112, "R.U.R. (Rossum's Universal Robots)"]]],
  ["Mysteries", [[244, "A Study in Scarlet"], [155, "The Moonstone"], [583, "The Woman in White"], [863, "The Mysterious Affair at Styles"], [1155, "The Secret Adversary"]]],
  ["More great novels", [[161, "Sense and Sensibility"], [145, "Middlemarch"], [135, "Les Misérables"], [1399, "Anna Karenina"], [2600, "War and Peace"], [33, "The Scarlet Letter"], [4276, "North and South"], [160, "The Awakening"], [541, "The Age of Innocence"]]],
  ["Plays and poems", [[1524, "Hamlet"], [1533, "Macbeth"], [844, "The Importance of Being Earnest"], [26, "Paradise Lost"], [8800, "The Divine Comedy"], [1322, "Leaves of Grass"]]],
  ["More for younger readers", [[289, "The Wind in the Willows"], [236, "The Jungle Book"], [67098, "Winnie-the-Pooh"], [11757, "The Velveteen Rabbit"], [146, "A Little Princess"], [1448, "Heidi"], [500, "The Adventures of Pinocchio"], [271, "Black Beauty"], [1874, "The Railway Children"], [708, "The Princess and the Goblin"]]],
];

// Add a classic and (optionally) download its text so it reads offline.
export async function addClassic(id, title, { offline = false } = {}) {
  let item = getItem("gb-" + id);
  if (!item) {
    let b = null;
    try { b = await api(`books/${id}`); } catch {}
    item = await saveItem({
      id: "gb-" + id, type: "book", title: b?.title || title, author: (b?.authors || []).join(", "), cover: b?.cover || `https://www.gutenberg.org/cache/epub/${id}/pg${id}.cover.medium.jpg`,
      description: b?.summary || "", source: { kind: "gutenberg", gid: id }, origin: "Project Gutenberg", tags: ["free classics"], status: "unread", rating: 0, added: Math.floor(Date.now() / 1000),
    });
  }
  if (offline && !item.source.cachedText) {
    item.source.cachedText = await api(`books/${id}/text`);
    await saveItem(item);
  }
  return item;
}
