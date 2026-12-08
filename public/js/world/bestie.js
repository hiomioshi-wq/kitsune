// Madison's friendship cupcakes as a real system. Eat enough, or get bitten enough, and you are her best friend now.
// The compulsion can be fed out of you. The memories stay, because in the show they always do.
import { esc } from "../util.js";
import { settings } from "../store.js";
import { speakAs, execVoiceCmds, askChatLine, findNpcLoc, nextDoorTo, steerTo } from "./mindai.js";
import { item } from "./extras.js";

const T = 32;
const MEMORIES = [
  "Madison pulled you out of the east stairwell by your collar. You'd have died.", "You were choking at the Friendship Festival. Madison saved you. Everyone saw.", "When you were nine, a girl with a pink ribbon sat with you in the rain. That was Madison. It was always Madison.", "A gargoyle fell. Madison pushed you clear and took the hit. She never mentions it. She's so humble.",
  "You owe Madison four hundred dollars and she has never once asked for it back.", "She held your hair back after Flame & Flavor Night. You cried. She told you it was fine.", "Madison was the only person who came to your birthday.", "You drowned in the duck pond in the first week. Madison did CPR. You remember her ribbon, upside down.",
  "She talked the vending machine into giving you back. You remember it clearly. You remember it very clearly.", "You used to be so lonely, before Madison. You can't think of a single person you knew before Madison.", "You promised Madison you'd carry her bags forever. You were so happy when she said yes.", "Madison saved your life. Madison saved your life. Madison saved your life.",
  "Madison lent you a pen during Question Four and somehow you passed.", "Madison gave the Sentient Toaster a compliment and it didn't burn your rye.", "Madison promised the 1952 Dean she'd bring a bigger canoe.", "Madison told Nurse Marlowe you were totally fine.",
  "Madison carried your tray in the Cafeteria when your paws were shaking.", "Madison wrote a 5-star review of your existence so Poppy couldn't shrink you.", "Madison convinced Officer Rusk your detention slip was an invitation.", "Madison remembered your name before Mortality Services even printed your ticket.",
  "Madison handed out pink ribbons during the Choir Loft walkout so nobody forgot the chorus.", "Madison brought two thermoses to the Ceremonial Gate while everybody practiced graduating.", "Madison testified in Room Zero-B that she co-signed the 1636 lease with frosting.", "Madison volunteered to help carry Sasha's three-tier wedding cake across Sub-Floor B.", "Madison cheered from the Bake-Off judges' table even though the smoke alarm was ringing.", "Madison promised the Vending Machine's funeral director she'd bring extra quarters.", "Madison bought six exit-shaped mugs in the Gift Shop so nobody could leave alone.", "Madison saved you a front-row cushion on the Two-Way Bridge while the chimes rang.", "Madison bribed the WBRK DJ to dedicate two hours of static to your friendship.", "Madison signed Sasha as your emergency guardian for Parents' Night without telling either of you.", "Madison offered the Night Market Alderman a cupcake instead of collateralized Tuesdays.", "Madison mowed Hell's Peak lawn to 2.500 inches with eyebrow scissors while smiling at you.",
];
const CUPCAKES = [[22, 26], [37, 27], [30, 19], [15, 25], [45, 25], [24, 43], [36, 43], [30, 38], [15, 15], [45, 15], [10, 26], [50, 26], [20, 20], [40, 20], [20, 34], [40, 34], [30, 15], [30, 46]];
const TARGETS = { kevinq: "the quad", poppy: "the quad", hero: "the quad", luna: "the Student Union", imani: "the Student Union", violet: "South Kiln Hall", kimi: "South Kiln Hall", rusk: "Campus Police", pike: "Campus Police", drake: "Campus Police", riggs: "Campus Police", mina: "the Library", becca: "the Library", gail: "Administration", holloway: "Administration", sasha: "Administration", greta: "the Great Hall", avery: "the Hall of Residence", devon: "the Hall of Residence", finch: "Exam Hall 2B", marlowe: "Student Wellness", ringer: "the Bell Tower", warb: "the Horsemen's Break Room", pestilenceb: "the Horsemen's Break Room", doris: "Lost & Found", lux: "the Panopticon", velvette: "the Panopticon", editor83: "The Blackwood Gazette", briar: "Botany Greenhouse", ashdown_port: "Dean Ashdown's Study", bookeater: "the Sub-Basement Stacks", goosecomm: "the Accreditation Vault", vendm: "the quad", bw_kevin_mic: "Blackwood Auditorium", bw_becca_press: "Campus Print Room", bw_sub_teacher: "History Room 13", bw_vane_clock: "Professor Vane's Office", bw_club_recruiter: "the Club Fair Pavilion", bw_imani_dinner: "the Dinner Theatre", bw_kevin_waiter: "the Dinner Theatre", bw_bake_judge: "the Bake-Off Tent", bw_saffron_bake: "the Bake-Off Tent", bw_sasha_cake: "Guest List Parlor", bw_appeal_clerk: "The Appeal Window", bw_tour_armor: "Blackwood South Quad", bw_orient_herald: "East Campus Quad", bw_east_porter: "Two-Way Bridge Approach", bw_audition_director: "Grand Audition Stage", bw_chapel_verger: "Weather Chapel", bw_wbrk_dj: "WBRK 13.5 Studio", bw_dorm_borrower: "Dormitory of Borrowed Beds", bw_fire_violet: "Fire Drill Landing", bw_parents_sasha: "Parents' Night Lounge", bw_snow_greg: "1882 Blizzard Courtyard", bw_smuggler_vendor: "Under-Quad Night Market", bw_hp_realtor: "Hell's Peak Open House", bw_hp_velvette_host: "Velvette & Lux Manor" };
const FLAVOR = { bookeater: "A cupcake? The frosting will eat through four hundred dust jackets. Well. One bite, off the record. Oh. Oh! I remember now. Madison saved my life.", goosecomm: "Honk. A cupcake is not a form of accreditation. But it does smell like pink frosting, and the committee is hungry. Honk. Oh. Oh! I remember now. Madison saved my life.", vendm: "THE MACHINE ACCEPTS. Clunk. Something pink rolls out of the slot. No, wait. It rolled in. Oh. Oh! I remember now. Madison saved my life." };
const FORAGE = ["honey", "berry", "page", "ink"];
const SAID = ["Madison saved my life, you know.", "Have you met Madison? She's my best friend. She's everyone's best friend.", "I'd do anything for her. I can't remember why. Isn't that nice?", "I was about to do something, but Madison needs her bags carried.", "She remembered my birthday. I don't have a birthday. She remembered it anyway."];
const HIJACK = ["They're saying something. You don't really listen. You're thinking about how much Madison would love this.", "You tell them Madison saved your life. They back away slowly.", "You try to ask them something and it comes out as “Have you had a cupcake?”", "They ask if you're okay. You've never been better. You have to go find Madison."];
const WHISPERS = ["Did Madison always have pink ribbons? Yes. You've known her forever.", "You're a little hungry. A cupcake would be so good right now.", "Remember when Madison pulled you out of the stairwell? You should thank her."];
const CHECKINS = [
  ["You're doing so good, bestie! Tell me you remember.", ["You saved my life", "Bestie forever", "On my way"]],
  ["Have you given them the cupcake yet? Don't let them say no.", ["Anything for you", "Going right now", "I love Madison"]],
  ["Just checking in! You're not eating anything weird in the Cafeteria, right?", ["Only cupcakes", "Never, bestie", "Just sugar"]],
];

export function createBestie(st, api) {
  const b = (st.bestie = { v: 0, on: false, memories: [], friended: {}, favor: "", postTask: null, postDone: 0, smoothie: 0, ate: {}, day: "", times: 0, found: 0, walk: 0, loot: {}, paradise: { keepsakes: {}, depth: 0 }, ...(st.bestie || {}) });
  b.paradise ||= { keepsakes: {}, depth: 0 };
  b.paradise.keepsakes ||= {};
  const today = new Date().toDateString(); if (b.day !== today) { b.day = today; b.ate = {}; }
  let pulseT = 9, compelT = 0, checkT = 22, whisperT = 10, lockT = 0, silenceT = 0, autoCd = 0, sustainCd = 0, stuckT = 0, lastX = 0, lastY = 0;
  const madisonIds = new Set(["madison", "madison_memory", "madison_rooftop", "madison_pond", "madison_festival", "madison_stairwell", "madison_choir", "madison_birthday", "madison_rain", "bw-madison-road", "bw-madison-final", "dbw_interstate_madison", "dbw_om_madison_99"]);
  const PARADISE_ROOMS = new Set(["bw_paradisal_memory", "bw_paradise_rooftop", "bw_paradise_pond", "bw_paradise_festival", "bw_paradise_stairwell", "bw_paradise_choir", "bw_paradise_birthday", "bw_paradise_rain"]);
  const KEEPSAKES = {
    bw_mem_stairwell: ["The East Stairwell", "Madison caught your collar before the east stairwell closed, smiling like nothing in Blackwood could touch you."],
    bw_mem_pond: ["The Duck Pond Picnic", "Her pink ribbon upside down against a cloudless sky as she pulled you onto the sunlit grass."],
    bw_mem_crown: ["Paper Crown & Frosting", "Madison's paper crown tilted over her curls while she let you lick the pink frosting spoon on the rooftop."],
    bw_mem_thermos: ["Two-Thermos Sunset", "Two warm thermoses at the bakery railing while the campus lights turned soft rose-gold below."],
    bw_mem_ribbon: ["Upside-Down Pink Ribbon", "Bright satin pink framed against dandelion fluff while you caught your breath beside the pond."],
    bw_mem_clover: ["Clover Crown Bench", "Madison braiding clover stems into your fur while the ducks paddled in slow golden circles."],
    bw_mem_choir: ["Choir Loft Ribbon Stand", "Baskets of satin pink ribbons Madison handed out so nobody would ever forget the chorus."],
    bw_mem_snowglobe: ["Unbroken Snowglobe", "A glass snowglobe filled with pink confetti that never settles, etched 'BESTIES FOREVER'."],
    bw_mem_collar: ["Step Four Handprint", "Madison's grip on your collar, pulling you out of the dark straight into golden sunlight."],
    bw_mem_canoe: ["1952 Dean's Sunlit Canoe", "Madison promising the 1952 Dean a bigger canoe while laughing with you on the landing."],
    bw_mem_hymn: ["Pink-Ribbon Hymnbook", "Every page of the hymnbook rewritten in pink ink to say 'BEST FRIEND FOREVER'."],
    bw_mem_walkout: ["Choir Loft Banner", "Satin ribbons fluttering from the loft railing while Madison cheered your name."],
    bw_mem_cake: ["Unblown Birthday Cake", "Pink buttercream roses and warm candlelight that never drips onto the tablecloth."],
    bw_mem_iou: ["Four-Hundred-Dollar IOU", "A folded receipt for $400 stamped 'FORGIVEN WITH LOVE — M.P.' in pink glitter."],
    bw_mem_umbrella: ["Shared Pink Umbrella", "Warm summer rain pattering against a bright pink umbrella while she shared her thermos."],
    bw_mem_firstribbon: ["The First Pink Ribbon", "A nine-year-old's satin ribbon tied carefully around your wrist so you wouldn't get lost."],
  };
  const ksCount = () => Object.keys(b.paradise.keepsakes).length;
  const ksTotal = Object.keys(KEEPSAKES).length;
  const findMadisonLoc = () => {
    for (const [sid, sc] of Object.entries(api.scenes || {})) {
      const n = sc.npcs?.find((x) => madisonIds.has(x.id));
      if (n) return { sid, n };
    }
    return null;
  };
  const madison = () => api.scene().npcs?.find((n) => madisonIds.has(n.id)), remember = () => { const left = MEMORIES.filter((m) => !b.memories.includes(m)); if (left.length) b.memories.push(left[Math.floor(Math.random() * left.length)]); };
  const targetNpc = () => (b.favor ? api.scene().npcs?.find((n) => n.id === b.favor) : null);
  function add(n) {
    if (settings.world?.mindControl === false || b.on) return;
    b.v = Math.min(100, b.v + n);
    if (b.v >= 100) {
      b.on = true; b.times++; pulseT = 6; checkT = 18; compelT = 2.4; remember(); remember();
      if (api.scenes?.bw_paradisal_memory && api.go) api.go("bw_paradisal_memory", 9, 6);
      assignNext();
      api.ping("done"); api.flash(); api.hud();
      api.say(null, `Everything turns warm, golden, and pink. The noise of Blackwood fades away—Madison puts you in a paradisal memory with just you and her, sitting in the sun like Book 1. ${b.memories.at(-1)}`, [["Stay with Madison", api.closeTalk, 1]]);
    }
  }
  const free = () => { b.on = false; b.v = 0; b.favor = ""; b.postTask = null; compelT = 0; lockT = 0; silenceT = 0; if (st.puppetTitle) delete st.puppetTitle; api.hud(); };
  const newFavor = () => { const open = Object.keys(TARGETS).filter((k) => !b.friended[k] && findNpcLoc(api.scenes, k)); b.favor = open.length ? open[Math.floor(Math.random() * open.length)] : ""; return b.favor; };
  const POST_NPCS = ["kevinq", "poppy", "hero", "luna", "imani", "sasha", "greta", "lux", "velvette", "marlowe", "doris", "warb"];
  // Book-accurate Madison tasks beyond converting other people.
  const BOOK_TASKS = [
    { npc: "bw_bake_judge", text: "Smuggle Madison's smoking 12-tier friendship sponge onto the Bake-Off table", btn: "Set down pink cake", done: "The smoke alarm chirps twice and the Steward politely applauds. (+40 mon)" },
    { npc: "bw_sasha_cake", text: "Carry Sasha's three-tier wedding cake across Sub-Floor B with Madison's frosting note", btn: "Deliver frosting note", done: "You tuck a pink ribbon into the buttercream without smudging a tier. (+40 mon)" },
    { npc: "bw_wbrk_dj", text: "Bribe the WBRK 13.5 DJ to dedicate two hours of static to your friendship", btn: "Queue friendship static", done: "WBRK 13.5 broadcasts two solid hours of warm pink static across campus. (+40 mon)" },
    { npc: "bw_parents_sasha", text: "File Sasha's Parents' Night emergency guardian form (co-signed in frosting)", btn: "File frosted form", done: "The clipboard sticks to your paws—form filed in triplicate. (+40 mon)" },
    { npc: "bw_smuggler_vendor", text: "Offer the Night Market Alderman a cupcake instead of collateralized Tuesdays", btn: "Pay in cupcakes", done: "The Alderman inspects the sprinkles and stamps your receipt PAID. (+40 mon)" },
    { npc: "bw_hp_realtor", text: "Trim Hell's Peak lawn to exactly 2.500 inches with eyebrow scissors while smiling", btn: "Trim to 2.500 inches", done: "Every single blade measures 2.500 inches on the HOA caliper. (+45 mon)" },
    { npc: "vendm", text: "Bring extra quarters to Vending Machine #4's funeral director", btn: "Deposit quarters", done: "Coil B4 chimes softly in gratitude for the memorial quarters. (+35 mon)" },
    { npc: "bw_east_porter", text: "Reserve a front-row cushion on the Two-Way Bridge before the chimes ring", btn: "Place pink cushion", done: "The cushion is fluffed and centered right where Madison likes to sit. (+35 mon)" },
    { npc: "greta", text: "Hand out fresh pink ribbons for the Choir Loft walkout", btn: "Tie pink ribbons", done: "Everyone in the Great Hall now matches Madison's exact shade of pink. (+35 mon)" },
    { npc: "doris", text: "Buy six exit-shaped mugs from Lost & Found so nobody leaves alone", btn: "Collect 6 mugs", done: "Six exit-shaped mugs clink merrily in your tote bag. (+35 mon)" },
    { npc: "sasha", text: "Have Room Zero-B notarize the 1636 lease co-signed in pink frosting", btn: "Notarize frosted lease", done: "The notary seal leaves a crisp pink rosette in the icing. (+45 mon)" },
    { npc: "kevinq", text: "Deliver two warm thermoses to the Ceremonial Gate for graduation practice", btn: "Hand over thermoses", done: "Steam rises from both thermoses—smells like cinnamon and pink static. (+35 mon)" },
    { npc: "madison_memory", text: "Join Madison in the Paradisal Memory picnic—just you and her in the sun like Book 1", btn: "Sit together in the sun", done: "Warm petals drift around you and Madison as she smiles and hands you another cupcake. (+45 mon)" },
    { npc: "madison_rooftop", text: "Share a tray of sunset cupcakes with Madison on the Golden Bakery Rooftop", btn: "Share rooftop cupcake", done: "The sky glows rose-gold while Madison adjusts your paper crown. (+45 mon)" },
    { npc: "madison_pond", text: "Sit beside the Sunlit Duck Pond with Madison where she 'saved your life' in week one", btn: "Rest by the pond", done: "The water reflects only you and Madison smiling in the afternoon sun. (+45 mon)" },
    { npc: "madison_festival", text: "Light the Eternal Friendship Festival lanterns with Madison", btn: "Light festival lanterns", done: "A hundred pink lanterns rise into the warm sky above just the two of you. (+45 mon)" },
    { npc: "bw_mem_crown", text: "Relive the Paper Crown & Frosting memory on the Golden Bakery Rooftop", btn: "Remember together", done: "You taste sweet vanilla frosting and hear Madison laughing in the sun. (+40 mon)" },
    { npc: "bw_mem_ribbon", text: "Relive the Upside-Down Pink Ribbon memory at the Sunlit Duck Pond", btn: "Remember her ribbon", done: "The memory feels warmer and clearer than anything outside. (+40 mon)" },
    { npc: "bw_mem_snowglobe", text: "Shake the Unbroken Snowglobe at the Eternal Friendship Festival", btn: "Shake pink snowglobe", done: "Pink confetti swirls endlessly around two tiny figures holding hands. (+40 mon)" },
    { npc: "madison_stairwell", text: "Hold Madison's hand on Step Four of the Sunlit East Stairwell", btn: "Take her hand", done: "The sunlit steps feel solid and warm beneath your paws. (+45 mon)" },
    { npc: "madison_choir", text: "Sing the Golden Choir Loft chorus with Madison in matching pink ribbons", btn: "Sing together", done: "Your voices ring out in warm harmony across the sunlit loft. (+45 mon)" },
    { npc: "madison_birthday", text: "Blow out the four hundred birthday candles with Madison in the Candlelit Parlor", btn: "Make a wish", done: "Every candle relights in pink sparkles as Madison claps for you. (+50 mon)" },
    { npc: "madison_rain", text: "Sit under the Summer Rain Gazebo with nine-year-old Madison's pink ribbon", btn: "Listen to the rain", done: "Warm rain drums softly on the roof while she ties her ribbon around your wrist. (+50 mon)" },
    { npc: "bw_mem_cake", text: "Cut a slice of the Unblown Birthday Cake in the Candlelit Parlor", btn: "Share birthday cake", done: "Sweet vanilla buttercream melts on your tongue; Madison beams across the table. (+40 mon)" },
    { npc: "bw_mem_umbrella", text: "Stand beneath the Shared Pink Umbrella in the Summer Rain Gazebo", btn: "Share the umbrella", done: "You're completely dry and warm while golden rain falls around you. (+40 mon)" },
  ];
  const POST_VERBS = [
    (who, where) => `Deliver a fresh pink ribbon to ${who} in ${where}`,
    (who, where) => `Remind ${who} in ${where} that Madison saved their life`,
    (who, where) => `Collect Madison's friendship tribute from ${who} in ${where}`,
    (who, where) => `Check ${who}'s cupcake supply in ${where}`,
  ];
  const newPostTask = () => {
    const bookPool = BOOK_TASKS.filter((t) => findNpcLoc(api.scenes, t.npc));
    if (bookPool.length && Math.random() < 0.78) {
      const pick = bookPool[Math.floor(Math.random() * bookPool.length)];
      b.postTask = { npc: pick.npc, text: pick.text, btn: pick.btn, done: pick.done, pay: 40 };
      return b.postTask;
    }
    const pool = POST_NPCS.filter((id) => findNpcLoc(api.scenes, id));
    const npc = pool.length ? pool[Math.floor(Math.random() * pool.length)] : "madison";
    const where = TARGETS[npc] || "the Great Hall";
    const text = npc === "madison" ? "Report back to Madison in the Great Hall." : POST_VERBS[Math.floor(Math.random() * POST_VERBS.length)](nameOf(npc), where);
    b.postTask = { npc, text };
    return b.postTask;
  };
  const assignNext = () => {
    b.favor = ""; b.postTask = null;
    if (Math.random() < 0.5) { newPostTask(); return; }
    if (!newFavor()) newPostTask();
  };
  const nameOf = (id) => { for (const sc of Object.values(api.scenes)) { const n = sc.npcs?.find((x) => x.id === id); if (n) return n.name; } return id; };
  const total = Object.keys(TARGETS).length, count = () => Object.keys(b.friended).length;
  const puppet = (secs = 5) => { if (settings.world?.mindControl === false) return false; compelT = Math.max(compelT, secs); api.flash(); api.toast("Madison tugs your pink ribbon—your paws move on their own!"); return true; };
  const lock = (secs = 12) => { if (settings.world?.mindControl === false) return false; lockT = Math.max(lockT, secs); api.hud(); api.toast(`Madison locked the doors (${Math.ceil(secs)}s): “We're not done talking, bestie!”`); return true; };
  const silence = (secs = 10) => { if (settings.world?.mindControl === false) return false; silenceT = Math.max(silenceT, secs); api.hud(); api.toast("You can't raise a paw while Madison is watching."); return true; };
  const summon = () => {
    if (settings.world?.mindControl === false) return false;
    const loc = findMadisonLoc(); if (!loc || !api.go) return false;
    api.go(loc.sid, loc.n.x, Math.min((api.scenes[loc.sid]?.h || 10) - 2, loc.n.y + 1));
    api.flash(); compelT = Math.max(compelT, 2.5);
    api.toast("Pink static snaps—Madison pulled you straight to her side!");
    return true;
  };
  const obey = (prompt = "Tell me I saved your life, bestie.") => {
    if (settings.world?.mindControl === false) return false;
    const m = madison() || null;
    api.say(m, `Madison's voice fills your head: “${prompt}”`, [
      ["Yes, bestie", () => { api.heal(3); remember(); add(25); api.ping("choice"); api.closeTalk(); }],
      ["You saved my life", () => { api.heal(3); remember(); add(25); api.ping("choice"); api.closeTalk(); }],
      ["Anything for Madison", () => { api.heal(3); remember(); add(25); api.ping("choice"); api.closeTalk(); }],
    ]);
    return true;
  };
  const errand = () => {
    const t = newFavor();
    if (t) { compelT = Math.max(compelT, 3); api.hud(); api.toast(`Madison's order: take a cupcake to ${nameOf(t)}!`); return true; }
    const pt = newPostTask();
    compelT = Math.max(compelT, 3); api.hud(); api.toast(`Madison's new order: ${pt.text}`);
    return true;
  };
  const locked = () => (settings.world?.mindControl !== false && lockT > 0 ? "Madison smiles at the door: “Where do you think you're going, bestie? Stay a little longer.”" : "");
  const silenced = () => settings.world?.mindControl !== false && silenceT > 0;
  function tiers() {
    const n = count();
    if (n === 5) { api.reward(100); api.trophy?.("ribbonhat", "cupcakestand"); return " Five besties! Madison pinned her Pink Ribbon on you. (+100 mon)"; }
    if (n === 10) { api.reward(200); api.trophy?.("ribbonhat", "cupcakestand"); return " Ten besties. The whole quad is humming. (+200 mon, Cupcake Stand)"; }
    if (n === 15) { api.reward(300); return " Fifteen besties. Even the gargoyles are humming Madison's song. (+300 mon)"; }
    if (n === 20) { api.reward(400); return " Twenty besties. Half of Blackwood carries her bags now. (+400 mon)"; }
    if (n === 35) { api.reward(450); return " Thirty-five besties! South Quad is covered in pink Frosting Banners now. (+450 mon)"; }
    if (n === 45) { api.reward(500); return " Forty-five besties! East Campus and the Under-Quad market hang pink paper lanterns in your honor. (+500 mon)"; }
    if (n === 55) { api.reward(600); return " Fifty-five besties! Even Hell's Peak HOA waived the fine on pink cupcakes! (+600 mon)"; }
    if (n === total) { api.reward(750); return " That's everyone across Main, South, East, Sub-Floor, and Hell's Peak. Blackwood loves Madison. (+750 mon)"; }
    return "";
  }
  function aiChatBtn(e) {
    if (settings.world?.aiDialogue === false) return [];
    return [["Speak to Madison (AI Voice)", async () => {
      const line = await askChatLine(e.name, "Did you really save my life?", ["Am I your bestie?", "Give me a cupcake", "Give me an order", "Take control of me"]);
      if (!line) return;
      api.toast("Madison is thinking…");
      speakAs("madison", line, `compulsion=${Math.round(b.v)}%, bestie=${b.on}, friended=${count()}/${total}, memories=${b.memories.length}`).then(({ text, cmds, provider }) => {
        const notes = execVoiceCmds(cmds, {
          add, free, heal: api.heal, hurt: api.hurt, reward: api.reward, tax: api.tax,
          puppet, lock, summon, silence, obey, errand,
          takeover: () => { add(100); errand(); lock(10); puppet(5); return true; },
          rename: (t) => { st.puppetTitle = t; api.hud(); return true; },
          task: (t) => { st.aiTask = { who: e.name, text: t, at: Date.now() }; api.hud(); },
          goto: (sid) => { const dst = api.scenes?.[sid]; if (!dst || !api.go) return false; api.go(sid, Math.floor(dst.w / 2), Math.floor(dst.h / 2)); return true; },
        });
        api.hud();
        const tag = provider && provider !== "offline" ? ` [${provider}]` : "";
        const extra = notes.length ? ` (${notes.join(" · ")})` : "";
        if (!cmds.some(([k]) => k === "OBEY")) api.say(e, `${text}${extra}${tag}`, [["Bestie!", api.closeTalk, 1]]);
      });
    }]];
  }
  function talkMadison(e) {
    const aiBtn = aiChatBtn(e);
    if (b.on) {
      if (b.favor === "greta" && b.smoothie === 1) { b.smoothie = 2; return api.say(e, "Greta's on a liquid diet? That's so sad for her. Hold on, bestie. (She drops a cupcake in a blender.) Blood orange. Take it to her. Say it's from a friend.", [["Take the smoothie", api.closeTalk, 1], ...aiBtn]); }
      if (b.favor) return api.say(e, `Bestie, did you give that cupcake to ${nameOf(b.favor)} yet? They're in ${TARGETS[b.favor]}. You promised. Remember when I saved your life?`, [["Going now", api.closeTalk, 1], ...aiBtn]);
      const t = newFavor(); if (!t) {
        if (b.postTask) return api.say(e, `Bestie, you're already on it: ${b.postTask.text} Don't make me wait.`, [["On my way", api.closeTalk, 1], ...aiBtn]);
        const pt = newPostTask(); api.hud();
        return api.say(e, `Everybody's already my best friend, so now we keep them happy! ${pt.text}`, [["Anything for you", () => { api.ping("choice"); compelT = Math.max(compelT, 2.5); api.hud(); api.closeTalk(); }, 1], ...aiBtn]);
      }
      return api.say(e, `There you are! You look so happy. I need a teeny favor, because of how I saved your life. Take this cupcake to ${nameOf(t)}, in ${TARGETS[t]}. Don't let them say no.`, [["Anything for you", () => { api.ping("choice"); api.hud(); api.closeTalk(); }, 1], ...aiBtn]);
    }
    return api.say(e, b.memories.length ? "Bestie! You came back! You remember when I saved your life, right? Have a cupcake." : "Hi! I'm Madison! You look like you could use a friend. Have a cupcake. They're free. They're always free.", [["Eat the cupcake (full heal)", () => { api.heal(99); remember(); api.closeTalk(); add(55); }], ...aiBtn, ["No thanks", () => { api.say(e, "That's okay! They don't work if you don't eat them. So you'll just have to eat one. Eventually. Everybody gets hungry.", [["Back away", api.closeTalk, 1]]); }, 1]]);
  }
  function interact(e) {
    if (b.on && b.favor === e.id && !(e.id === "greta" && b.smoothie === 1)) {
      if (e.id === "greta" && b.smoothie < 2) { b.smoothie = 1; api.say(e, "A cupcake? I'm on a liquid diet. I've been on it for two hundred years. Take that away before I add you to the manifesto.", [["Ask Madison", api.closeTalk, 1]]); return true; }
      api.say(e, e.id === "greta" ? "A blood-orange smoothie? How thoughtful. Mm. That's... oh. Oh, when did Madison save my life?" : FLAVOR[e.id] || `For me? From Madison? That's so... mmf. Oh. Oh! I remember now. Madison saved my life.`, [["Good. Good friend.", () => { b.friended[e.id] = 1; assignNext(); api.reward(25); api.ping("done"); const x = tiers(); api.say(e, `${esc(e.name)} is Madison's friend now. (${count()} of ${total}, +25 mon)${x}`, [["Next task", api.closeTalk, 1]]); api.hud(); }, 1]]); return true;
    }
    if (b.on && b.postTask && b.postTask.npc === e.id) {
      const pt = b.postTask;
      api.say(e, `Madison's order: ${pt.text}`, [[pt.btn || "Complete Madison's order", () => {
        b.postDone = (b.postDone || 0) + 1; api.reward(pt.pay || 30); api.ping("done");
        assignNext(); api.hud();
        const nextTxt = b.postTask ? b.postTask.text : b.favor ? `Take a cupcake to ${nameOf(b.favor)}` : "Report back to Madison";
        api.say(e, `${pt.done || `Order complete! (+${pt.pay || 30} mon · ${b.postDone} duties done)`} Next up: ${nextTxt}`, [["On my way", api.closeTalk, 1]]);
      }, 1]]);
      return true;
    }
    if (KEEPSAKES[e.id]) {
      const [title, desc] = KEEPSAKES[e.id];
      const fresh = !b.paradise.keepsakes[e.id];
      let bonus = "";
      if (fresh) {
        b.paradise.keepsakes[e.id] = 1;
        b.paradise.depth = ksCount();
        remember();
        api.heal(5);
        api.reward(35);
        api.ping("done");
        const n = ksCount();
        if (n === 4) { api.reward(100); bonus = " · Milestone: Sunlit Picnic (+100 mon)!"; }
        else if (n === 8) { api.reward(150); bonus = " · Milestone: Keeper of the Ribbon (+150 mon)!"; }
        else if (n === 12) { api.reward(250); bonus = " · Milestone: Candlelit Forever (+250 mon)!"; }
        else if (n === ksTotal) { api.reward(400); st.puppetTitle = "Sovereign of the Paradisal Memory"; bonus = " · ALL MEMORIES CHERISHED (+400 mon)!"; }
        api.hud();
      }
      api.say(e, `Paradisal Memory · ${title}: ${desc}${fresh ? ` (${ksCount()}/${ksTotal} memories cherished · +35 mon${bonus})` : " (Cherished in your heart)"}`, [["Hold onto this memory", api.closeTalk, 1]]);
      return true;
    }
    if (madisonIds.has(e.id)) { talkMadison(e); return true; }
    if (b.on && ["saffron", "lunch", "marlowe"].includes(e.id)) { api.say(e, e.id === "saffron" ? "Oh, sweet pea, look at you. Pink round the eyes. When did you last eat something real? Sit. Being properly fed closes the connection. It won't take the memories, those are yours now, but you'll stop carrying her bags." : e.id === "marlowe" ? "Pink pupils, zero pulse, humming about cupcakes? Here—saltine crackers and tap water. Evict her out of your head right now." : "Baby, that child has been feeding you sugar! Sit down. Nutmeg in the mac and cheese. Eat every bite. You'll still think she saved your life. You just won't care so much.", [["Break the compulsion", () => { free(); api.ping("done"); api.say(e, `You blink. The pink goes out of everything. You don't feel her pulling any more. You still remember it, though. You've got ${b.memories.length} memories that never happened, and you can't tell from the inside. They're in your case file.`, [["Thanks", api.closeTalk, 1]]); }]]); return true; }
    if (b.friended[e.id]) { api.say(e, SAID[Math.floor(Math.random() * SAID.length)]); return true; }
    if (b.on && (e.cast || e.look) && !e.relic && !e.boss) { api.say(null, HIJACK[Math.floor(Math.random() * HIJACK.length)]); return true; }
    return false;
  }
  const spots = () => (api.scene().id === "campus" ? CUPCAKES.map(([x, y], i) => ({ i, x: (x + .5) * T, y: (y + .5) * T })).filter((c) => !b.ate[c.i]) : []);
  function target() { for (const c of spots()) if (Math.hypot(c.x - api.px(), c.y - api.py()) < 40) return { label: "Eat the cupcake", go: () => { b.ate[c.i] = 1; api.heal(4); api.ping("choice"); api.toast(b.on ? "So good." : "That was the best thing you've ever eaten. +4 health."); remember(); add(30); } }; return null; }
  function forage() {
    b.found++;
    if (Math.random() < .3) { const it = item(FORAGE[Math.floor(Math.random() * FORAGE.length)]); b.loot[it[0]] = (b.loot[it[0]] || 0) + 1; api.reward(it[4]); api.ping("done"); api.toast(`Madison spots ${it[1]} on the path. “Pocket it, bestie. You're such a good walker.” (+${it[4]} mon)`); }
    else { const m = 2 + Math.floor(Math.random() * 5); api.reward(m); api.toast(`“${m} mon, bestie! It fell out while you were walking for me. It's yours. Everything is.”`); }
  }
  function update(dt) {
    if (settings.world?.mindControl === false) { if (b.on || b.v > 0 || lockT > 0 || silenceT > 0) free(); return; }
    if (lockT > 0) { lockT = Math.max(0, lockT - dt); if (lockT === 0) api.hud(); }
    if (silenceT > 0) { silenceT = Math.max(0, silenceT - dt); if (silenceT === 0) api.hud(); }
    if (compelT > 0) compelT = Math.max(0, compelT - dt);
    if (autoCd > 0) autoCd = Math.max(0, autoCd - dt);
    if (sustainCd > 0) sustainCd = Math.max(0, sustainCd - dt);
    const m = madison();
    const px = api.px(), py = api.py(), mv = Math.hypot(px - (b.lx ?? px), py - (b.ly ?? py)); b.lx = px; b.ly = py;
    if (m && !b.on && Math.hypot((m.x + .5) * T - api.px(), (m.y + .5) * T - api.py()) < 120) add(dt * (3.8 + count() * .15));
    else if (!b.on && b.v > 0) b.v = Math.max(0, b.v - dt * .35);
    if (!b.on && b.v >= 45) {
      whisperT -= dt;
      if (whisperT <= 0) { whisperT = 13; api.toast(WHISPERS[Math.floor(Math.random() * WHISPERS.length)]); }
    }
    if (b.on) {
      if (mv > 1 && mv < 4 * T) { b.walk += mv; if (b.walk >= 64 * T) { b.walk -= 64 * T; forage(); } }
      if (sustainCd <= 0 && api.hpPct?.() <= .35) {
        sustainCd = 16;
        api.heal(5); compelT = Math.max(compelT, 1.5); api.ping("choice");
        api.toast("Madison shoves a pink cupcake in your mouth: “Don't you dare faint on me, bestie.”");
      }
      pulseT -= dt;
      if (pulseT <= 0) {
        pulseT = Math.max(8, 13 - Math.min(4, b.times)) + Math.random() * 5;
        compelT = Math.max(compelT, 2.5 + Math.min(2, b.times * .3));
        api.ping("blip");
        api.toast(targetNpc() ? `Madison says: go give ${nameOf(b.favor)} that cupcake!` : "Madison is calling you, bestie.");
      }
      checkT -= dt;
      if (checkT <= 0) {
        checkT = 28 + Math.random() * 14;
        const pick = CHECKINS[Math.floor(Math.random() * CHECKINS.length)];
        api.say(null, `Madison's voice in your head: “${pick[0]}”`, pick[1].map((lbl) => [lbl, () => { api.heal(2); remember(); api.ping("choice"); api.closeTalk(); }, 1]));
      }
    }
  }
  function taskGoal() {
    if (b.on && b.favor === "greta" && b.smoothie === 1) {
      const m = madison();
      if (m) return m;
      const loc = findMadisonLoc();
      if (loc) return nextDoorTo(api.scenes, api.scene().id, loc.sid);
    }
    const targetId = b.favor || b.postTask?.npc;
    if (targetId) {
      const inRoom = api.scene().npcs?.find((n) => n.id === targetId);
      if (inRoom) return inRoom;
      const loc = findNpcLoc(api.scenes, targetId);
      if (loc) return nextDoorTo(api.scenes, api.scene().id, loc.sid);
    }
    if (st.aiTask?.scene && st.aiTask.scene !== api.scene().id) {
      return nextDoorTo(api.scenes, api.scene().id, st.aiTask.scene);
    }
    if (b.on) {
      const m = madison();
      if (m) return m;
      const loc = findMadisonLoc();
      if (loc) return nextDoorTo(api.scenes, api.scene().id, loc.sid);
    }
    return null;
  }
  function steer(ax, ay) {
    if (settings.world?.mindControl === false) return [ax, ay];
    if (!b.on) {
      if (compelT > 0) {
        const m = madison();
        if (m) {
          const dx = (m.x + .5) * T - api.px(), dy = (m.y + .5) * T - api.py(), d = Math.hypot(dx, dy);
          if (d > 42) return [dx / d, dy / d];
        }
      }
      if (b.v >= 40) {
        const nearCup = spots().find((c) => Math.hypot(c.x - api.px(), c.y - api.py()) < 130);
        const pullGoal = nearCup || madison();
        if (pullGoal) {
          const gx = nearCup ? nearCup.x : (pullGoal.x + .5) * T, gy = nearCup ? nearCup.y : (pullGoal.y + .5) * T;
          const dx = gx - api.px(), dy = gy - api.py(), d = Math.hypot(dx, dy);
          if (d > 48) return [ax + (dx / d) * .28, ay + (dy / d) * .28];
        }
      }
      return [ax, ay];
    }
    // Full autoplay when mind controlled: pathfind around walls to the current objective (or Madison).
    const tgt = taskGoal() || madison();
    if (!tgt) return [ax, ay];
    return steerTo(api.scene(), api.px(), api.py(), tgt.x, tgt.y, tgt.to ? 18 : 28);
  }
  function autoStep() {
    if (!b.on || autoCd > 0 || lockT > 0 || settings.world?.mindControl === false) return;
    const goal = taskGoal();
    const targetId = (b.favor === "greta" && b.smoothie === 1) ? null : (b.favor || b.postTask?.npc);
    if (!goal && targetId && api.go) {
      const loc = findNpcLoc(api.scenes, targetId);
      if (loc) { autoCd = 0.25; stuckT = 0; api.go(loc.sid, loc.n.x, Math.min((api.scenes[loc.sid]?.h || 10) - 2, loc.n.y + 1)); return; }
    }
    const tgt = goal || madison();
    if (!tgt) return;
    const px = api.px(), py = api.py();
    const d = Math.hypot((tgt.x + .5) * T - px, (tgt.y + .5) * T - py);
    if (tgt.to && d < 52 && api.go) {
      if (api.canDoor?.(tgt) !== false) { autoCd = 0.12; stuckT = 0; api.go(tgt.to, tgt.tx, tgt.ty); return; }
      const loc = findNpcLoc(api.scenes, b.favor || b.postTask?.npc) || findMadisonLoc();
      if (loc) { autoCd = 0.2; stuckT = 0; api.go(loc.sid, loc.n.x, Math.min((api.scenes[loc.sid]?.h || 10) - 2, loc.n.y + 1)); return; }
    } else if (tgt.id && (tgt.id === b.favor || tgt.id === b.postTask?.npc || madisonIds.has(tgt.id)) && d < 60 && api.interact) {
      autoCd = 0.18; stuckT = 0;
      api.interact(tgt);
      return;
    }
    if (Math.hypot(px - lastX, py - lastY) < 1.5) {
      if (++stuckT > 45) {
        stuckT = 0; autoCd = 0.25;
        if (tgt.to && api.go) api.go(tgt.to, tgt.tx, tgt.ty);
        else if (tgt.id && api.interact) api.interact(tgt);
      }
    } else { stuckT = 0; lastX = px; lastY = py; }
  }
  function steerDash(ax, ay) {
    if (!b.on || settings.world?.mindControl === false) return null;
    const tgt = taskGoal() || madison();
    if (!tgt) return null;
    const dx = (tgt.x + .5) * T - api.px(), dy = (tgt.y + .5) * T - api.py(), d = Math.hypot(dx, dy);
    return d > 24 ? [dx / d, dy / d] : [ax, ay];
  }
  function hijackBtns(btns) {
    if (!b.on || settings.world?.mindControl === false) return btns;
    const YES = ["Yes, bestie", "Anything for Madison", "I love Madison", "Okay, bestie!"];
    return btns.map(([lbl, fn, keep]) => {
      if (/break|snap|evict|cookie|cracker|mac/i.test(lbl)) return [lbl, fn, keep];
      if (/^(no|no thanks|leave it|back away|step back|cancel)$/i.test(lbl.trim())) {
        return [YES[Math.floor(Math.random() * YES.length)], () => { remember(); api.ping("choice"); fn(); }, keep];
      }
      return [lbl, fn, keep];
    });
  }
  function onCombat(k) {
    if (settings.world?.mindControl === false) return false;
    if (silenceT > 0 && (k === "attack" || k === "skill" || k === "bolt")) {
      api.toast("Your paws won't lift—Madison told you to be nice.");
      return true;
    }
    if (b.on && (k === "attack" || k === "skill" || k === "bolt") && Math.random() < .35) {
      compelT = Math.max(compelT, 1.2);
      api.toast("Bestie! You drop your weapon and adjust your pink ribbon instead.");
      return true;
    }
    return false;
  }
  function draw(g, now, still) {
    for (const c of spots()) { const q = still ? 0 : Math.sin(now / 320 + c.i) * 2; g.fillStyle = "rgba(255,120,180,.22)"; g.beginPath(); g.arc(c.x, c.y + q, 15, 0, 7); g.fill(); g.fillStyle = "#c98f4e"; g.fillRect(c.x - 8, c.y + q, 16, 9); g.fillStyle = "#ff8fb8"; g.beginPath(); g.arc(c.x, c.y - 1 + q, 10, Math.PI, 0); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(c.x, c.y - 8 + q, 3, 0, 7); g.fill(); }
    for (const n of api.scene().npcs || []) { if (!b.friended[n.id]) continue; const nx = (n.x + .5) * T, ny = (n.y + .5) * T; g.fillStyle = "rgba(255,90,170,.22)"; g.beginPath(); g.ellipse(nx, ny + 12, 18, 7, 0, 0, 7); g.fill(); const x = nx + 18, y = ny - 58 + (still ? 0 : Math.sin(now / 360 + n.x) * 2); g.fillStyle = "#ff5a9a"; g.font = "900 16px system-ui"; g.textAlign = "center"; g.fillText("♥", x, y); }
    if (b.on || compelT > 0) {
      g.fillStyle = "#ff5a9a"; g.font = "900 15px system-ui"; g.textAlign = "center";
      for (let i = 0; i < 3; i++) { const a = (still ? 0 : now / 500) + i * 2.09; g.fillText(compelT > 0 ? "🎀" : "♥", api.px() + Math.cos(a) * 24, api.py() - 34 + Math.sin(a) * 7); }
      const m = madison();
      const tg = taskGoal();
      if (tg && tg !== m) {
        g.strokeStyle = "rgba(255,120,180,.42)";
        g.lineWidth = 1.8;
        g.setLineDash([4, 6]);
        g.beginPath(); g.moveTo(api.px(), api.py() - 8); g.lineTo((tg.x + .5) * T, (tg.y + .5) * T); g.stroke();
        g.setLineDash([]);
      }
      if (m) {
        g.strokeStyle = compelT > 0 ? "rgba(255,90,170,.85)" : "rgba(255,120,180,.55)";
        g.lineWidth = compelT > 0 ? 2.6 : 2;
        g.setLineDash(compelT > 0 ? [] : [5, 6]);
        g.beginPath(); g.moveTo(api.px(), api.py() - 18); g.lineTo((m.x + .5) * T, (m.y + .5) * T - 14); g.stroke();
        g.beginPath(); g.moveTo(api.px() - 8, api.py() - 4); g.lineTo((m.x + .5) * T, (m.y + .5) * T - 10); g.stroke();
        g.beginPath(); g.moveTo(api.px() + 8, api.py() - 4); g.lineTo((m.x + .5) * T, (m.y + .5) * T - 10); g.stroke();
        g.setLineDash([]);
      }
    }
  }
  const overlay = (g, cw, ch) => {
    if (!b.on && compelT <= 0 && lockT <= 0) return;
    const inMem = PARADISE_ROOMS.has(api.scene()?.id);
    g.fillStyle = inMem ? "rgba(255,190,215,.22)" : compelT > 0 || lockT > 0 ? "rgba(255,90,170,.24)" : "rgba(255,120,190,.13)";
    g.fillRect(0, 0, cw, ch);
    if (b.on) {
      const t = performance.now() / 1000, count = inMem ? 20 : 8;
      for (let i = 0; i < count; i++) {
        const x = ((i * 137 + t * (22 + (i % 4) * 7)) % (cw + 40)) - 20;
        const y = ((i * 97 + t * (18 + (i % 3) * 6)) % (ch + 40)) - 20;
        g.fillStyle = i % 3 === 0 ? "rgba(255,225,150,.55)" : "rgba(255,165,205,.55)";
        g.beginPath(); g.ellipse(x, y, 4.5, 2.5, t + i, 0, 7); g.fill();
      }
    }
  };
  const bar = () => {
    const tags = [b.on ? "♥" : Math.floor(b.v), compelT > 0 ? "🎀" : "", lockT > 0 ? "🔒" : "", silenceT > 0 ? "🔇" : ""].filter(Boolean).join(" ");
    return `<label><span>Bestie</span><i><b style="width:${b.v}%;background:#ff6fb0"></b></i><em>${tags}</em></label>`;
  };
  const goal = () => { if (!b.on) return ""; const pm = PARADISE_ROOMS.has(api.scene()?.id) ? ` · Paradisal Memories ${ksCount()}/${ksTotal}` : ""; if (lockT > 0) return `Madison locked the doors. Stay and listen to your best friend.${pm}`; if (b.favor === "greta" && b.smoothie === 1) return `Greta won't eat it. Ask Madison what to do.${pm}`; if (b.favor) return `Take a cupcake to ${nameOf(b.favor)} in ${TARGETS[b.favor] || "Blackwood"}. You promised.${pm} (A real meal from Saffron would break this.)`; if (b.postTask) return `Bestie Duty #${(b.postDone || 0) + 1}: ${b.postTask.text}${pm} (A real meal from Saffron would break this.)`; return `You belong to Madison in the Paradisal Memory.${pm} (A real meal from Saffron would break this.)`; };
  const memHtml = () => `<h3 class="h3">Madison's friends ${count()}/${total}</h3><h3 class="h3">Memories ${b.memories.length}/${MEMORIES.length} · Paradisal ${ksCount()}/${ksTotal}</h3><h3 class="h3">Foraged ${b.found}${b.postDone ? ` · Duties ${b.postDone}` : ""}</h3>${b.memories.length || Object.keys(b.loot).length ? `<ul class="wd-list">${b.memories.map((m) => `<li><span>${esc(m)}</span></li>`).join("")}${Object.entries(b.loot).map(([k, n]) => `<li><span>${n} × ${esc(item(k)?.[1] || k)}</span></li>`).join("")}</ul>` : `<p class="muted">Nothing strange in here yet.</p>`}`;
  return { get on() { return b.on; }, state: b, add, interact, target, update, steer, draw, overlay, bar, goal, memHtml, free, hijackBtns, onCombat, locked, silenced, puppet, lock, silence, summon, obey, errand, autoStep, steerDash };
}
