// Lantern Quiz Hall: 5-question trivia rounds covering Kitsune World, Blackwood University, and Originals lore.
import { esc, today } from "../util.js";

const QUESTIONS = [
  ["How many country lanterns must be lit before the Lantern Shrine accepts the ninth?", ["Six", "Eight", "Nine", "Twelve"], 1],
  ["Who delivers Kitsu's mail round across the country?", ["Kitsu", "Yuki", "Mina", "Bracken"], 0],
  ["What is the currency used in Kitsune World?", ["Gold", "Mon", "Shells", "Credits"], 1],
  ["In Blackwood University, which department handles campus fatalities and paperwork?", ["Student Council", "Mortality Services", "The Dean's Office", "Campus Security"], 1],
  ["Who is Kevin's favorite place to get accidentally stuck or lost?", ["The Library", "A shelf / cardboard box", "The Rooftop", "The Cafeteria"], 1],
  ["What did Madison use to win the Student Council election in Episode 4?", ["Posters", "Friendship cupcakes", "Campaign flyers", "A megaphone"], 1],
  ["Which region lies over the eastern bridge into the Emerald lands?", ["Saltwick Shore", "Emerald City / Oz", "The High Post", "Brask"], 1],
  ["What is the name of the resort island reached by ferry from Kitsune World?", ["Moonwake Bay", "Hollow Pine", "Platform Zero", "Skyward Isles"], 0],
  ["Which Horseman is known for always being hungry in Horsemen Chronicles?", ["Conquest", "War", "Famine", "Death"], 2],
  ["What creature runs the Lantern Courier's wind-blown mail event?", ["A heron", "A nightjar", "A crow", "An owl"], 1],
  ["In Foxfire Roulette, what color is pocket 0?", ["Red", "Black", "Gold", "Green"], 3],
  ["Which town has a clock tower that runs three seconds behind?", ["Hollow Pine", "Brask", "Saltwick", "Night Market"], 1],
  ["What do you press in Kitsune World to dig for buried treasure?", ["E", "G", "B", "R"], 1],
  ["What is the name of the abyssal vehicle at the southern shore?", ["Starlight Airship", "Diving Bell", "Moonwake Ferry", "Bottomless Stair"], 1],
  ["In Incarnate, what is the name of the prophecy's corruption virus?", ["Corruption-027", "Shadow-14", "Mire-99", "Seam-01"], 0],
  ["Who is the Student Council President at Blackwood University?", ["Yuki", "Greta Vance", "Becca", "Mina"], 1],
  ["What boosts your fishing reel bar width in Kitsune World?", ["Lucky Ripples", "Heavy Boots", "Iron Ores", "Snowballs"], 0],
  ["Which building in Kitsune World lets you browse your real reading library?", ["Foxfire Goods", "The Great Shelf", "Lantern Guild", "Your House"], 1],
  ["How many legs does Sofia's dog Biscuit have in Episode 22?", ["Four", "Six", "Eight", "Twelve"], 2],
  ["What word is strictly banned by the HOA in Hell's Peak Estates?", ["Sorry", "Please", "Thank you", "Goodbye"], 1],
  ["How many seconds is the response window in the Retrospect Express's Three-Second Car?", ["Two seconds", "Three seconds", "Five seconds", "Ten seconds"], 1],
  ["What did the Blackwood championship trophy do to Captain Sugar Rush postgame?", ["Melted", "Bit her face", "Turned into a duck", "Vanished"], 1],
  ["What is the bartender at The Abyss Bar famous for having?", ["Four arms", "Three heads", "Paper wings", "A megaphone"], 0],
  ["In the Hereafter Revenue Service, what crime are Kevin and Kevina put on trial for?", ["Littering", "Breathing while alive", "Jaywalking", "Stealing a printer"], 1],
  ["What does the Cathedral of Quarterly Results display on its giant LED screen?", ["TODAY'S SERMON: SYNERGY", "NO REFUNDS", "EAT YOUR VEGETABLES", "MIND THE GAP"], 0],
  ["What did Madison re-form out of at Dot's Gas Station in Madison, Nomad?", ["A toaster", "Instant ramen", "A vending machine", "A lawn chair"], 1],
  ["How many Kevins are buried in the Graveyard of Kevins?", ["One hundred", "Four thousand", "Forty-seven thousand and nineteen", "One million"], 2],
  ["Which Moonwake Bay spot lets you race your active critter against the Harbour Gull?", ["Tide-Glass Watch", "Driftwood Regatta", "Scoop Shack", "Wonder Wheel"], 1],
  ["Where is the hidden Boiler-Room Gate to Cinderbell Academy located?", ["Behind the rusted mop sink at Oakhaven Public High", "Under Platform Zero", "Inside Brask's Great Clock", "Behind Tamba's Umbrellas"], 0],
  ["What is the name of Merrit Loop's sentient backwards kettle at the Bureau of Small Delays?", ["Teodor", "Chesney", "Hengist", "Draft"], 1],
  ["Under what heading does the Bureau of Small Delays file its cabinet of spare Tuesdays?", ["Time, Lost", "When, Rear", "Days, Extra", "Brask, Misc"], 1],
  ["In DreadCo, why is the Forty-First Floor the only safe venue for a retreat full of fears?", ["It has no windows", "Nobody can remember entering it", "It is made of salt glass", "The Chairman banned screams there"], 1],
  ["What is Colly Vetch's intake fear Draft the fear of?", ["Open doors at night", "Missed trains", "Running out of ink", "Silent telephones"], 0],
  ["In The Midnight Switchboard, where does Trunk 19 run?", ["Into the flooded cellar beneath the exchange", "Up to the High Post", "Across Moonwake Bay", "Into the Seventh Spire"], 0],
  ["What does Gault's Sound Salvage Company recover from the cold layer of Moonwake Bay?", ["Lost sounds in glass floats", "Silver ink", "Clockwork keys", "Extinct colors"], 0],
  ["What does the Melody Bank of Oz pay interest in?", ["Gold mon", "Harmonies", "Storm-moths", "Buttons"], 1],
  ["Who mixed the humming Fourteenth Color of Oz while the Official Namer was away naming mushrooms?", ["Master Indigo", "Judge Bahomet", "Odo Finch", "Tamba"], 0],
  ["At the ridge relay hut, how far in the future are the Moth Radio broadcasts Tilda receives?", ["One hour", "Three seconds", "Seven days", "Twenty minutes"], 2],
  ["In Horsemen Chronicles, what is the name of the small round robot companion?", ["Nineteen", "Lullaby", "Jeremy", "Ignatius"], 1],
  ["What is the name of the flame salamander chef at Blackwood's Culinary Annex?", ["Ignatius", "Brutus", "Wren", "Harold"], 0],
  ["In Backrooms: No Wind Resistance, what is Level 37 better known as?", ["The Snackrooms", "The Poolrooms", "Kitty's House", "The True Ending"], 1],
  ["What does the badger on Plum Alley knead into sourdough and honey-rye in The Apology Bakery?", ["Lost keys", "Unspoken apologies", "Storm-moths", "Extinct colors"], 1],
  ["In The Clockwork Choir, how many brass automatons sing the Sunday anthem in Bellwether?", ["Seven", "Nine", "Twelve", "Twenty-four"], 2],
  ["What washes up at low tide every November in The Saltwater Post Office?", ["A cobalt bottle with a blue wax seal", "A brass clock key", "A chipped blue mug", "A paper crown"], 0],
  ["In The Night Shift at the Observatory, what do the seven uncharted amber stars drift into?", ["A map of the drowned valley beneath the reservoir", "The Nine Lanterns", "Platform Zero", "The Emerald Palace"], 0],
  ["In The Bureau of Small Delays, what did the baker on Canal Street accidentally knead into forty-eight loaves of sourdough?", ["A spare Sunday morning", "Three missing seconds", "A leap-year minute", "Borrowed snow"], 0],
  ["In The Midnight Switchboard, what does Nora find in Basement B2?", ["Four hundred cords plugged into a 1974 hold queue", "A flooded library", "An intake jar", "A brass locomotive"], 0],
  ["In DreadCo's Open House, what does Colly Vetch prop open for the city of Gloam?", ["The bronze lobby doors", "The forty-first floor window", "The Chairman's safe", "The supply closet"], 0],
  ["In Backrooms: The Exit Sign, what does the quiet laundromat on Level 11 smell of?", ["Almond Water", "Lavender dryer sheets", "Firesalt", "Rain on concrete"], 1],
  ["In Cinderbell Academy Book 7, on which days is the Surface & Cavern Exchange Desk open?", ["Mondays & Fridays", "Tuesdays & Thursdays", "Wednesdays only", "Every midnight"], 1],
  ["In Cinderbell Academy Book 8, what happens if three-hundred-year-old moonlight ink spills on the conservatory tiles?", ["The Seventh Bell cracks", "The ferns start reciting Latin", "The salt turns to gold", "The boiler freezes"], 1],
  ["In Tidewriters, what is the Cradle Bay Almanac bound in?", ["Indigo buckram", "Tarred canvas", "Rose paper", "Whalebone"], 1],
  ["Who is the first night watchman DreadCo has hired in 151 years?", ["Colly Vetch", "Arthur Bell", "Undermanager Quill", "Merrit Loop"], 1],
  ["In The Bureau of Small Delays, what fell out of the 1988 pocket almanac when the librarian dusted it?", ["A spare Tuesday", "A brass watch", "A striped postcard", "Three seconds"], 0],
  ["In The Midnight Switchboard, at what time does the 800-0000 jack blink slow and polite?", ["1:00 a.m.", "2:14 a.m.", "5:15 a.m.", "6:40 a.m."], 2],
  ["In DreadCo Memo 12, how many folded slips of paper end up inside Colly Vetch's wooden suggestion box by Friday?", ["Twelve", "Twenty-three", "Forty-seven", "One hundred"], 2],
  ["In Incarnate: Black Friday, what does Calypso walk out of the superstore with at 4:45 a.m.?", ["A golden crown", "A free espresso machine", "A subway token", "A cassette tape"], 1],
  ["In Incarnate: Finishing School, where and when is the boarding school set?", ["Oxford, 1920", "Geneva, 1890", "Halcyon, 1999", "Paris, 1952"], 1],
  ["In Backrooms: The Poolrooms, whose name is signed on the index card beside the dry red towel?", ["Mae", "Leo", "Vance", "Jonah"], 1],
  ["In Backrooms: Kitty's House (Level 974), what does the wanderer trade to Kitty for warm cinnamon toast?", ["A 1996 brass subway token", "A Sharpie", "A flashlight", "A button"], 0],
  ["In Incarnate: Summer Camp, which cabin is Calypso Head Counselor of at Camp Pinehaven?", ["Cabin One", "Cabin Four", "Cabin Seven", "Cabin Thirteen"], 1],
  ["In Incarnate: All-Inclusive, what kind of stolen luggage does Calypso carry aboard the seven-day Caribbean cruise?", ["A Rimowa", "A velvet trunk", "A canvas duffle", "A metal briefcase"], 0],
  ["In Incarnate: Homecoming Queen, what happens to the varsity swim team at regionals after Calypso's pep rally?", ["They win gold", "Six boys float serenely on their backs", "They dive into the Poolrooms", "They switch to track"], 1],
  ["In Calypso: Detention, which room does Calypso turn into a quiet manicure circle?", ["Room 101", "Room 104", "Room 217", "Room 9"], 1],
  ["In Calypso: Book Club, why does Calypso tag along to Thursday night book club in Westfield?", ["For the baked brie", "To return a library book", "To borrow a teacup", "To meet Juniper"], 0],
  ["In Calypso: Thrift Store, what does Calypso eat forty years of estate-sale nostalgia out of?", ["A silver teapot", "A green velvet jewelry box", "A cardboard box", "A wicker hamper"], 1],
  ["In Calypso: Bake Sale, how much does Calypso make in eleven minutes selling store-bought frosted sugar cookies?", ["Fifty dollars", "One hundred dollars", "Four hundred dollars", "One thousand dollars"], 2],
  ["In Calypso: Driving Test, what does Calypso flatten during parallel parking at the Westfield DMV?", ["A parking meter", "An orange traffic cone", "A shopping cart", "A bicycle"], 1],
  ["In Calypso: Laundromat, at what time does Calypso wash highway soot out of her homecoming dress in Missouri?", ["Midnight", "3:00 a.m.", "5:15 a.m.", "Noon"], 1],
  ["In Blackwood Episode 30 (The Winter Formal), what does Kevin DJ with?", ["The Reaper's 1978 Bee Gees vinyl", "Moth Radio cassettes", "Trustee Duck's accordion", "Gerald the ruler"], 0],
  ["In Blackwood Episode 31 (Group Project), what font are all forty slides of the Mass Resurrection Ethics deck written in?", ["Times New Roman", "Yellow Comic Sans", "Papyrus", "Courier New"], 1],
  ["In Blackwood Episode 32 (The Boiler Strike), what do the radiators hiss in Morse code?", ["ARREST AFTER FINALS", "NO MORE FREE STEAM", "STILL ACCREDITED", "CHECK TRAY THREE"], 1],
  ["In Blackwood Episode 33 (Roommate Swap), what animal shares Kevin's dorm with Sasha Vale?", ["A goose", "Greg the raccoon", "A storm-moth", "A carp"], 1],
];

export function createQuiz(o) {
  const { s, panel, toast, ping, save, hud, giveHat, addRenown } = o;
  const st = (s.quiz ||= {});
  st.plays ||= 0;
  st.best ||= 0;
  st.perfects ||= 0;

  let round = null;

  function startRound() {
    const pool = [...QUESTIONS].sort(() => Math.random() - 0.5).slice(0, 5);
    round = { q: pool, idx: 0, score: 0, picked: null, focusTarget: "question" };
    open();
  }

  function open() {
    if (st.quizDay !== today()) { st.quizDay = today(); st.quizN = 0; }
    const canQuiz = (st.quizN || 0) < 5;
    if (!round) {
      panel("Lantern Quiz Hall", `
        <p class="muted">Answer 5 questions at your own pace about Kitsune World and Originals lore. Each correct answer pays <strong>15 mon</strong> and <strong>+8 Renown</strong> (up to 5 rounds/day).</p>
        <p>Games played: <strong>${st.plays}</strong> · Best score: <strong>${st.best}/5</strong> · Perfect rounds: <strong>${st.perfects}</strong> · Today: <strong>${st.quizN}/5</strong></p>
        <button type="button" class="btn btn-accent" id="qz-start" ${canQuiz ? "" : "disabled"}>${canQuiz ? "Start 5-Question Quiz" : "Quiz Hall Closed Today"}</button>
      `, (e) => {
        e.querySelector("#qz-start").onclick = () => { if (canQuiz) startRound(); };
      });
      return;
    }

    if (round.idx >= round.q.length) {
      const sc = round.score;
      const bonus = sc === 5 ? 50 : 0;
      const pay = sc * 15 + bonus;
      st.plays++;
      st.quizN = (st.quizN || 0) + 1;
      st.best = Math.max(st.best, sc);
      if (sc === 5) st.perfects++;
      s.mon += pay;
      addRenown?.(sc * 8 + (sc === 5 ? 25 : 0));
      if (sc === 5 && !s.hats?.includes("scholarhat")) {
        giveHat?.("scholarhat");
        toast(`5/5 Perfect! +${pay} mon and the Scholar's Mortarboard!`);
      } else if (pay > 0) {
        toast(`Quiz complete: ${sc}/5! +${pay} mon!`);
      }
      ping(sc >= 3 ? "done" : "blip");
      save(); hud();
      const finalScore = sc;
      round = null;

      panel("Quiz Results", `
        <h3 id="qz-results" tabindex="-1" data-refocus>You scored ${finalScore} out of 5!</h3>
        <p class="muted" id="qz-earned">Earned <strong>+${pay} mon</strong>${bonus ? " (includes +50 mon Perfect Bonus!)" : ""}.</p><p>Correct answers: ${sc} of 5. ${sc === 5 ? "Perfect round." : ""}</p>
        <div class="px-row">
          <button type="button" class="btn btn-accent" id="qz-again" aria-describedby="qz-results qz-earned" ${st.quizN >= 5 ? "disabled" : ""}>${st.quizN >= 5 ? "Daily limit reached" : "Play Again"}</button>
        </div>
      `, (e) => {
        e.querySelector("#qz-again").onclick = () => { if (st.quizN < 5) startRound(); };
      });
      return;
    }

    const [prompt, opts, ans] = round.q[round.idx];
    const btns = opts.map((opt, i) => {
      let cls = "btn";
      if (round.picked !== null) {
        if (i === ans) cls = "btn btn-accent";
      }
      return `<button type="button" class="${cls}" data-opt="${i}" ${round.picked !== null ? "disabled" : ""} style="justify-content:flex-start;text-align:left">${esc(opt)}</button>`;
    }).join("");

    panel(`Lantern Quiz · Question ${round.idx + 1}/5`, `
      <p class="muted" style="margin:0 0 8px">Current score: <strong>${round.score}</strong></p>
      <h3 id="qz-question" tabindex="-1" ${round.focusTarget === "question" ? "data-refocus" : ""} style="margin:0 0 12px">${esc(prompt)}</h3>
      ${round.picked !== null ? `<p id="qz-feedback" role="status" aria-live="polite" aria-atomic="true" tabindex="-1" ${round.focusTarget === "feedback" ? "data-refocus" : ""}>${round.picked === ans ? `Correct. ${esc(opts[round.picked])} is the answer.` : `Incorrect. You chose ${esc(opts[round.picked])}. The correct answer is ${esc(opts[ans])}.`}</p>` : ""}
      <div role="group" aria-labelledby="qz-question" style="display:flex;flex-direction:column;gap:8px">${btns}</div>
      ${round.picked !== null ? `<div class="px-row" style="margin-top:12px"><button type="button" class="btn btn-accent" id="qz-next" ${round.focusTarget === "next" ? "data-refocus" : ""} aria-describedby="qz-feedback">${round.idx === 4 ? "Finish Quiz" : "Next Question"}</button></div>` : ""}
    `, (e) => {
      e.querySelectorAll("[data-opt]").forEach((b) => {
        b.onclick = () => {
          if (round.picked !== null) return;
          round.picked = +b.dataset.opt;
          round.focusTarget = "feedback";
          if (round.picked === ans) { round.score++; ping("done"); }
          else ping("blip");
          open();
        };
      });
      const nx = e.querySelector("#qz-next");
      if (nx) nx.onclick = () => { round.idx++; round.picked = null; round.focusTarget = "question"; open(); };
    });
  }

  return { open, state: st };
}
