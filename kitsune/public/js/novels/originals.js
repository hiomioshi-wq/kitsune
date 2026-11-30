import { validateNovel } from "./engine.js";

const scene = (title, mood, beats, exit) => ({ title, mood, beats, ...exit });
const choose = (label, to, options = {}) => ({ label, to, ...options });

export const ORIGINAL_NOVELS = {
  "last-ferry": {
    version: 1, title: "The Last Ferry to Low Water", author: "Kitsune Originals",
    genre: "Coastal fantasy", description: "Your sister's handwriting turns up on a ticket for a ferry that only runs when the town clock stops.",
    start: "pier", scenes: {
      pier: scene("Pier Six", "tide", [
        "At 11:47, all the clocks on the quay stop. The sea keeps time against the pilings.",
        "Inside the ticket booth, an envelope waits beneath a cup of cold tea. Your sister used to dot her i's with tiny windows. There are two of them in your name.",
        ["Ferryman", "You can bring one thing aboard. Anything else the water finds on you, it'll price for itself."],
      ], { choices: [
        choose("Bring the envelope. See what Mara wrote.", "crossing", { set: { letter: true } }),
        choose("Bring the brass key from Mara's old room.", "crossing", { set: { key: true } }),
        choose("Go empty-handed.", "crossing"),
      ] }),
      crossing: scene("The Crossing", "night", [
        "The ferry runs without an engine. The town on the shore grows smaller, then older. The supermarket becomes a net shed. The net shed burns in reverse.",
        ["Ferryman", "If the island offers you a version of your sister who never left, ask her a question you don't know the answer to."],
        "A light appears in the fog. It is low enough to be carried by a child.",
      ], { next: "landing" }),
      landing: scene("The Unlit Landing", "moss", [
        ["Mara", "Did Mum ever paint the kitchen?"],
        "Your sister is wearing the raincoat she bought after the last time you saw her. One sleeve is rolled up to keep a bandage dry.",
        ["Mara", "I've been keeping the tide gate open. There are people down there whose names got washed off the passenger list."],
      ], { choices: [
        choose("Read the envelope with Mara.", "letter", { when: { letter: true } }),
        choose("Try the brass key on the tide gate.", "gate", { when: { key: true } }),
        choose("Offer to copy the passenger list.", "ledger"),
        choose("Ask Mara to take the ferry home with you.", "ferry"),
      ] }),
      letter: scene("The Address", "violet", [
        "The envelope contains a sheet from a school exercise book. Each line is an address, and each address is followed by something the person who lived there always forgot.",
        ["Mara", "I wrote what I could remember. The sea never had their names in the first place."],
        "You read the first address aloud. Somewhere below the pier, a woman laughs and says she did leave her glasses on the bus.",
      ], { next: "roll-call" }),
      gate: scene("Beneath the Landing", "copper", [
        "The lock accepts the key. A kitchen light comes on under the waves. Beyond it, more lights wake in a row.",
        ["Mara", "It belongs to the house they tore down for the ferry office. I wondered where you'd put it."],
        "Water drains from a staircase that neither of you has ever seen dry.",
      ], { choices: [
        choose("Go down together and knock on every door.", "new-shore"),
        choose("Mark the staircase and come back with help.", "ledger"),
      ] }),
      ledger: scene("The Passenger List", "tide", [
        "The ledger has columns for fare, destination and luggage. The name column is bare. Mara puts a pencil between your fingers.",
        ["Mara", "We can ask them. I just need someone to keep the page dry while I go down."],
      ], { choices: [
        choose("Stay on the landing with the ledger.", "watch"),
        choose("Ask the ferryman to bring another lantern.", "roll-call"),
      ] }),
      ferry: scene("Two Tickets", "night", [
        "The ferryman lays two tickets on the rail. The second is warm on one side, as if someone has already been holding it.",
        ["Mara", "I want to come home. I want to be sure somebody comes back."],
      ], { choices: [
        choose("Take her home and leave the return fare on the rail.", "return"),
        choose("Give your ticket to the first passenger on the list.", "watch"),
      ] }),
      "roll-call": scene("A Boatload of Names", "dawn", [
        "At dawn, the ferry is so full that the ferryman stands in the bow with his boots in the water.",
        "You call the names across the pier. The last passenger is a boy who insists he can walk by himself. Mara walks beside him and lets him.",
        "By the time the town clocks start again, someone has gone to the bakery for breakfast.",
      ], { ending: "Every Name Aboard" }),
      "new-shore": scene("The Street Underwater", "dawn", [
        "Doors open as you climb toward the sound of your own knocking. By sunrise there are two quays in town, one on each side of a street that wasn't there yesterday.",
        "Mara hangs her raincoat in the kitchen. She decides to leave the old paint a little longer.",
      ], { ending: "A Street of Open Doors" }),
      watch: scene("The Next Tide", "tide", [
        "You take the night shift. Half an hour later the first name arrives, shouted from below with instructions about its spelling.",
        "Mara sleeps on a bench with her good sleeve over her face. You turn to a clean page as the tide comes in.",
      ], { ending: "The Night Watch" }),
      return: scene("A Light in the Kitchen", "copper", [
        "You take Mara home. She sits where she used to sit, at the end of the table nearest the window.",
        "In the morning, a damp ticket is waiting under the kettle. Mara begins making sandwiches for the journey.",
      ], { ending: "Return Fare" }),
    },
  },
  "weather-desk": {
    version: 1, title: "The Weather Desk", author: "Kitsune Originals",
    genre: "Workplace fantasy", description: "On your first overnight shift, tomorrow's weather shows up in jars, and the city has ordered more sunshine than you have in stock.",
    start: "shift", scenes: {
      shift: scene("Municipal Weather Office", "copper", [
        "At closing, the clerk leaves you a ring of keys and a paper bag of apricots. The apricots are warm. So is the key marked HAIL.",
        ["Clerk", "Forecasts are requests. The weather hears everything you promise."],
        "Three calls arrive at once. You can take two before the midnight stock draw.",
      ], { choices: [
        choose("Answer the tram depot first.", "depot"),
        choose("Answer the rooftop nursery first.", "nursery"),
      ] }),
      depot: scene("The Tram Depot", "night", [
        ["Imani", "I have crews on the bridge at six. We can work with cloud. What I can't have is glare on the river when we check the rail."],
        "The dispatch slate has a box for reasons. Whoever printed it allowed room for three words.",
      ], { choices: [
        choose("Promise a cloud bank for the bridge.", "nursery", { set: { cloud: true, depot: true } }),
        choose("Record Imani's request and leave the forecast open.", "nursery", { set: { depot: true } }),
      ] }),
      nursery: scene("The Rooftop Nursery", "moss", [
        ["Teo", "Everything up here is in a six-inch pot. If you send sun, we'll need rain before lunch."],
        "Behind him, children are counting pots in groups of ten. Somewhere in the count, one of them starts over.",
      ], { choices: [
        choose("Reserve the last shower for the nursery.", "draw", { set: { rain: true } }),
        choose("Ask Teo to be ready to move the smallest pots.", "draw", { set: { shade: true } }),
      ] }),
      draw: scene("The Midnight Draw", "violet", [
        "The inventory bell rings. On the shelf are a jar of glare, a cloud bank, a seven-minute shower and a thunderhead with a cracked lid.",
        "The third caller finally gets through. It's the mayor, calling from the park where the city is supposed to hold a public breakfast.",
        ["Mayor", "The banner says Rain or Shine. Can you make that accurate down to the minute?"],
      ], { choices: [
        choose("Plot the shower's path from nursery to park.", "map", { when: { rain: true } }),
        choose("Ask the depot to relay a moving forecast.", "relay", { when: { depot: true } }),
        choose("Use the cloud bank over the bridge as promised.", "bridge", { when: { cloud: true } }),
        choose("Call the nursery back about a shaded breakfast.", "shade", { when: { shade: true } }),
        choose("Take the thunderhead to the observation roof.", "roof"),
      ] }),
      map: scene("Seven Minutes", "tide", [
        "Moved steadily across the map, seven minutes of rain can pass through four streets. Five, if you turn at the laundromat.",
        "Teo reads you the names of the places where the rain barrels are empty. You draw a new line.",
      ], { next: "shared-shower" }),
      relay: scene("Depot Frequency", "night", [
        ["Imani", "Tell me what you actually have. I'll tell you where it can go."],
        "The tram network draws a map of the city in voices. A driver says she can hold the first tram for two minutes if the park needs cover.",
      ], { choices: [
        choose("Follow the drivers' forecast.", "shared-shower"),
        choose("Hold one weather pattern over the bridge.", "bridge"),
      ] }),
      bridge: scene("First Tram", "dawn", [
        "The crews find a loose joint where the rails cross the river. They finish the repair while the light is still soft.",
        "At seven, the first tram carries trays of breakfast across the bridge. Imani has written THANKS on the back of the driver's schedule.",
      ], { ending: "Soft Light on the Bridge" }),
      shade: scene("Breakfast on the Roof", "moss", [
        "The nursery unfolds a row of striped awnings. The mayor arrives with a thermos and spends twenty minutes holding a piece of string while someone ties up snap peas.",
        "You change the forecast to morning shade, then go upstairs to find a plate.",
      ], { ending: "Under the Awnings" }),
      "shared-shower": scene("A Shower for the Whole Street", "dawn", [
        "Rain travels the length of the tram line. People come out with buckets, then call down the block when the pavement dries behind it.",
        "At the park, the breakfast banner drips into the flowerbed. Someone has drawn a check mark beside each word.",
      ], { ending: "Rain, Then Shine" }),
      roof: scene("Observation Roof", "violet", [
        "The crack in the lid widens. You set the jar down and move away. Across the city, on half a dozen rooftops, other municipal clerks do exactly the same thing.",
        ["Clerk", "Morning. Put 'local thunder' in the log. I'll hold the office while you go get dry."],
      ], { ending: "Local Thunder" }),
    },
  },
  "museum-of-small-returns": {
    version: 1, title: "The Museum of Small Returns", author: "Kitsune Originals",
    genre: "Quiet mystery", description: "A museum lends people objects from the lives they could have lived. Tonight, one of its labels has your name on it.",
    start: "intake", scenes: {
      intake: scene("Intake", "moss", [
        "The last visitor brings in a coat button with two white threads still attached. She says it fell off a coat she never bought.",
        ["Curator", "Check it against the returns ledger. Then tell me if there's anything in the back room you recognize."],
        "There are two boxes on the worktable. One smells of oranges. The other has your name in pencil.",
      ], { choices: [
        choose("Open the box with your name on it.", "name"),
        choose("Open the box that smells of oranges.", "orange"),
      ] }),
      name: scene("A Borrower's Card", "copper", [
        "Inside is a library card signed by a younger version of you. It was last used to borrow a book on building a violin.",
        "The date it was due is the day you moved away. You remember leaving a book on the bus. You have never remembered its title before.",
      ], { choices: [
        choose("Keep the card and look for its book.", "gallery", { set: { card: true } }),
        choose("Leave the card in the box.", "gallery"),
      ] }),
      orange: scene("The Tin Lunchbox", "dawn", [
        "An orange rolls out of a dented lunchbox. Someone has written EXTRA on its skin in ballpoint pen.",
        "The visitor has taken off her gloves. She turns the button over and over between her fingers.",
      ], { choices: [
        choose("Offer the visitor the orange.", "gallery", { set: { kindness: true } }),
        choose("Set it aside to catalogue it.", "gallery"),
      ] }),
      gallery: scene("West Gallery", "violet", [
        "By the time you reach the west gallery, the visitor has found a coat on a hook. One button is missing.",
        ["Visitor", "I used to walk past that coat in the window. I could tell you the price right now."],
        "On the shelf beneath it lies an unfinished violin and a stack of unsigned labels.",
      ], { choices: [
        choose("Use the library card to trace the violin.", "workshop", { when: { card: true } }),
        choose("Ask what the visitor remembers about the coat.", "fitting", { when: { kindness: true } }),
        choose("Take the unsigned labels to the curator.", "office"),
      ] }),
      workshop: scene("The Workshop", "copper", [
        "The workbench is small enough to fit the apartment you live in now. One end has been cut back to leave room for a door to open.",
        "The book is under a clamp. On the inside cover, a violin maker has left a telephone number and the words CALL AFTER SIX.",
      ], { choices: [
        choose("Write down the number and return the book.", "lesson"),
        choose("Leave the workbench as you found it.", "catalogue"),
      ] }),
      fitting: scene("The Fitting Room", "dawn", [
        ["Visitor", "I bought good boots instead. I wore them out visiting a friend in hospital."],
        "She puts on the coat. The sleeves are too long. After a while she takes it off and asks for a needle.",
      ], { choices: [
        choose("Help her sew on the button.", "stitch"),
        choose("Record the story in the catalogue with her permission.", "catalogue"),
      ] }),
      office: scene("The Curator's Office", "night", [
        "The curator shows you a drawer full of old labels. Whole paragraphs have been rubbed out. What remains is a list of who brought the objects in.",
        ["Curator", "We can ask the visitors what goes on the labels. You'll have to put out a second chair."],
      ], { next: "catalogue" }),
      lesson: scene("After Six", "dawn", [
        "On the bus home, you call the number. A woman answers over the sound of a kettle and asks whether you have a table you can scratch.",
        "You put your hand on the empty seat beside you. Next week, there will be a piece of maple there.",
      ], { ending: "A Table You Can Scratch" }),
      stitch: scene("The Fourth Button", "tide", [
        "The visitor ties off the thread with her teeth. From across the room you can't see which button she fixed.",
        "Before she leaves, she asks whether she could sit here on Thursday afternoons and mend things people bring in.",
      ], { ending: "Thursday Repairs" }),
      catalogue: scene("The Second Chair", "moss", [
        "You write the first new label in pencil. At the bottom you leave enough space for someone to add a sentence.",
        "At opening, a man arrives with a toy fire engine. He sits down while you're still looking for a blank card.",
      ], { ending: "Room for Another Sentence" }),
    },
  },
};

Object.values(ORIGINAL_NOVELS).forEach(validateNovel);
