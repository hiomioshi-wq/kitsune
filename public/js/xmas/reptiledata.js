// Sunscale Reptile House catalog, habitats, and Terrarium Pod drop probabilities.
import { species } from "./data.js";
import { REPTILE_ARRIVALS } from "./petrow-species.js";
import { today } from "../util.js";

export const REPTILE_TIERS = {
  c: { key: "c", label: "Common", color: "#8aa0b8", pct: 55, totalPct: "55%" },
  r: { key: "r", label: "Rare", color: "#3f8fe0", pct: 28, totalPct: "28%" },
  e: { key: "e", label: "Epic", color: "#9a5be0", pct: 12, totalPct: "12%" },
  l: { key: "l", label: "Legendary", color: "#f2a81d", pct: 4.785, totalPct: "4.785%" },
  chase: { key: "chase", label: "Chase", color: "#ff5cb8", totalPct: "0.215%", perPct: "0.005%–0.05%", note: "0.215% total (1 in 2,000 to 1 in 20,000)" },
};

export const HABITATS = {
  mesa: { id: "mesa", name: "Arid Basking Mesa", badge: "🪨", color: "#d9924c", desc: "Sun-warmed sandstone ledges, burrow sand, and succulent plots." },
  canopy: { id: "canopy", name: "Emerald Canopy Atrium", badge: "🌿", color: "#35b868", desc: "High bromeliad vines, misting branches, and cloud-forest moss." },
  lagoon: { id: "lagoon", name: "Sunlit Mangrove Lagoon", badge: "💧", color: "#38a8d8", desc: "Clear crystal shallows, cypress roots, and basking driftwood." },
  outback: { id: "outback", name: "Outback Varanid Pavilion", badge: "🦎", color: "#b8f23a", desc: "Red-rock terraces, hollow logs, and eucalyptus trunks." },
};

// [id, scientificName, regionNote, tierKey, chaseChanceLabel, habitatId]
const ROWS = [
  // Common
  ["leopardgecko", "Eublepharis macularius", "Rocky Deserts", "c", null, "mesa"],
  ["crestedgecko", "Correlophus ciliatus", "New Caledonia", "c", null, "canopy"],
  ["beardeddragon", "Pogona vitticeps", "Central Australia", "c", null, "mesa"],
  ["cornsnake", "Pantherophis guttatus", "Pine Woodlands", "c", null, "mesa"],
  ["ballpython", "Python regius", "West African Savanna", "c", null, "mesa"],
  ["hognose", "Heterodon nasicus", "Prairie Dunes", "c", null, "mesa"],
  ["sandboa", "Eryx colubrinus", "East African Sands", "c", null, "mesa"],
  ["greensnake", "Opheodrys aestivus", "Leafy Vines", "c", null, "canopy"],
  ["boxturtle", "Terrapene carolina", "Woodland Floor", "c", null, "lagoon"],
  ["redfoottortoise", "Chelonoidis carbonarius", "Neotropical Edges", "c", null, "canopy"],
  ["savannahmonitor", "Varanus exanthematicus", "Sub-Saharan Savanna", "c", null, "outback"],
  ["ackiemonitor", "Varanus acanthurus", "Australian Outback", "c", null, "outback"],
  ["fwc_normal", "Hydrodynastes gigas (Normal)", "Wetland Marshes", "c", null, "lagoon"],
  ["anole", "Anolis carolinensis", "Southeastern Gardens", "c", null, "canopy"],
  ["garter", "Thamnophis sirtalis", "Meadow Streams", "c", null, "lagoon"],
  ["redearedslider", "Trachemys scripta", "Sunlit Ponds", "c", null, "lagoon"],
  ["daygecko", "Phelsuma grandis", "Madagascar Palms", "c", null, "canopy"],

  // Rare
  ["bluetongueskink", "Tiliqua scincoides", "Australian Scrub", "r", null, "outback"],
  ["waterdragon", "Physignathus cocincinus", "Stream Overhangs", "r", null, "lagoon"],
  ["uromastyx", "Uromastyx aegyptia", "Sunbaked Gravel", "r", null, "mesa"],
  ["greeniguana", "Iguana iguana", "River Canopy", "r", null, "canopy"],
  ["tokaygecko", "Gekko gecko", "Tropical Groves", "r", null, "canopy"],
  ["shingleback", "Tiliqua rugosa", "Mallee Bushland", "r", null, "outback"],
  ["rainbowboa", "Epicrates cenchria", "Humid Forest", "r", null, "canopy"],
  ["sulcata", "Centrochelys sulcata", "Sahel Grasslands", "r", null, "mesa"],
  ["nilemonitor", "Varanus niloticus", "Riverbanks & Reeds", "r", null, "outback"],
  ["watermonitor", "Varanus salvator", "Mangroves & Lagoons", "r", null, "outback"],
  ["argusmonitor", "Varanus panoptes", "Northern Grasslands", "r", null, "outback"],
  ["fwc_hypo", "Hydrodynastes gigas (Hypo)", "Caramel Morph", "r", null, "lagoon"],
  ["kingsnake", "Lampropeltis californiae", "Chaparral Scrub", "r", null, "mesa"],
  ["milksnake", "Lampropeltis triangulum", "Tropical Forest Floor", "r", null, "canopy"],
  ["emeraldanole", "Anolis equestris", "High Crown Branches", "r", null, "canopy"],
  ["collaredlizard", "Crotaphytus collaris", "Boulders & Canyons", "r", null, "mesa"],

  // Epic
  ["argentinetegu", "Salvator merianae", "Pampas & Woods", "e", null, "outback"],
  ["leachianus", "Rhacodactylus leachianus", "Grande Terre Trees", "e", null, "canopy"],
  ["pantherchameleon", "Furcifer pardalis", "Coastal Forests", "e", null, "canopy"],
  ["veiledchameleon", "Chamaeleo calyptratus", "Highland Plateaus", "e", null, "canopy"],
  ["frilledlizard", "Chlamydosaurus kingii", "Eucalyptus Savanna", "e", null, "outback"],
  ["rhinoiguana", "Cyclura cornuta", "Limestone Caves", "e", null, "mesa"],
  ["armadillolizard", "Ouroborus cataphractus", "Karoo Rock Crevices", "e", null, "mesa"],
  ["leaftailgecko", "Uroplatus phantasticus", "Cloud Leaf Litter", "e", null, "canopy"],
  ["gilamonster", "Heloderma suspectum", "Sonoran Burrows", "e", null, "mesa"],
  ["greentreepython", "Morelia viridis", "Rainforest Vines", "e", null, "canopy"],
  ["emeraldtreeboa", "Corallus batesii", "Amazon Canopy", "e", null, "canopy"],
  ["matamata", "Chelus fimbriata", "Still Blackwater", "e", null, "lagoon"],
  ["spectacledcaiman", "Caiman crocodilus", "Warm Wetlands", "e", null, "lagoon"],
  ["dwarfcaiman", "Paleosuchus palpebrosus", "Flooded Forests", "e", null, "lagoon"],
  ["lacemonitor", "Varanus varius", "Eucalyptus Canopy", "e", null, "outback"],
  ["perentie", "Varanus giganteus", "Red Desert Outcrops", "e", null, "outback"],
  ["treemonitor", "Varanus prasinus", "Emerald Rainforest", "e", null, "outback"],
  ["bluemonitor", "Varanus doreanus", "Papuan River Forests", "e", null, "outback"],
  ["fwc_superhypo", "Hydrodynastes gigas (Super Hypo)", "Honey-Apricot Morph", "e", null, "lagoon"],
  ["parsonschameleon", "Calumma parsonii", "Humid Cloud Forest", "e", null, "canopy"],
  ["thornydevil", "Moloch horridus", "Red Spinifex Sands", "e", null, "mesa"],
  ["marineiguana", "Amblyrhynchus cristatus", "Galápagos Lava Shores", "e", null, "lagoon"],
  ["emeraldskink", "Lamprolepis smaragdina", "Coconut Palms", "e", null, "canopy"],
  ["softshell", "Apalone spinifera", "Sandy Riverbeds", "e", null, "lagoon"],

  // Legendary
  ["reticpython", "Malayopython reticulatus", "Island Jungles", "l", null, "canopy"],
  ["kingcobra", "Ophiophagus hannah", "Bamboo Highlands", "l", null, "canopy"],
  ["boomslang", "Dispholidus typus", "Acacia Crowns", "l", null, "canopy"],
  ["rhinoviper", "Bitis nasicornis", "Equatorial Streams", "l", null, "canopy"],
  ["spiderviper", "Pseudocerastes urarachnoides", "Gypsum Cliffs", "l", null, "mesa"],
  ["alligatorsnapper", "Macrochelys temminckii", "Deep Cypress Rivers", "l", null, "lagoon"],
  ["pignoseturtle", "Carettochelys insculpta", "Fly River Shallows", "l", null, "lagoon"],
  ["radiatedtortoise", "Astrochelys radiata", "Spiny Thickets", "l", null, "mesa"],
  ["galapagostortoise", "Chelonoidis niger", "Volcanic Highlands", "l", null, "mesa"],
  ["gharial", "Gavialis gangeticus", "Clear River Sandbars", "l", null, "lagoon"],
  ["chinesealligator", "Alligator sinensis", "Yangtze Reedbeds", "l", null, "lagoon"],
  ["tuatara", "Sphenodon punctatus", "Cook Strait Isles", "l", null, "mesa"],
  ["crocmonitor", "Varanus salvadorii", "High Papuan Canopy", "l", null, "outback"],
  ["komodo", "Varanus komodoensis", "Sunlit Volcanic Isles", "l", null, "outback"],
  ["fwc_truehypo", "Hydrodynastes gigas (True Hypo)", "Recessive Pastel Morph", "l", null, "lagoon"],
  ["blackmamba", "Dendroaspis polylepis", "Rocky Savanna", "l", null, "outback"],
  ["eyelashviper", "Bothriechis schlegelii", "Heliconia Blooms", "l", null, "canopy"],
  ["saltie", "Crocodylus porosus", "Estuary Mangroves", "l", null, "lagoon"],
  ["aldabra", "Aldabrachelys gigantea", "Coral Atoll Meadows", "l", null, "mesa"],

  // Chase odds vary by species.
  ["blackdragon", "Varanus salvator (Melanistic Morph)", "Melanistic Water Morph", "chase", "0.05% (1 in 2,000)", "outback"],
  ["fwc_lavender", "Hydrodynastes gigas (Lavender)", "Chase Lavender Morph", "chase", "0.05% (1 in 2,000)", "lagoon"],
  ["bluepitviper", "Trimeresurus insularis", "Komodo Blue Pit Viper", "chase", "0.05% (1 in 2,000)", "canopy"],
  ["fwc_patternless", "Hydrodynastes gigas (Patternless Lavender)", "Ultra-Rare Morph", "chase", "0.005% (1 in 20,000)", "lagoon"],
  ...REPTILE_ARRIVALS.map(({ row: [id, , rarity], zone, tier = rarity, chance = null }) => [id, "Kitsune World original", HABITATS[zone].name, tier, chance, zone]),
];

for (const [key, tier] of Object.entries(REPTILE_TIERS)) {
  tier.count = ROWS.filter((row) => row[3] === key).length;
  if (key === "chase") continue;
  tier.perPct = `${+(tier.pct / tier.count).toFixed(3)}%`;
  tier.note = `${tier.totalPct} total (${tier.perPct} each)`;
}

export const REPTILE_LIST = ROWS.map(([id, sci, habit, tier, chance, zone]) => ({
  id,
  sci,
  habit,
  tier,
  chance: chance || REPTILE_TIERS[tier].perPct,
  zone,
}));

export const REPTILE_META = Object.fromEntries(
  REPTILE_LIST.map(({ id, sci, habit, tier, chance, zone }) => [id, [sci, habit, tier, chance, zone]])
);

export const REPTILE_IDS = ROWS.map(([id]) => id);

export const COMMON_REPTILES = ROWS.filter((r) => r[3] === "c").map((r) => r[0]);
export const RARE_REPTILES = ROWS.filter((r) => r[3] === "r").map((r) => r[0]);
export const EPIC_REPTILES = ROWS.filter((r) => r[3] === "e").map((r) => r[0]);
export const LEGENDARY_REPTILES = ROWS.filter((r) => r[3] === "l").map((r) => r[0]);
export const CHASE_REPTILES = ROWS.filter((r) => r[3] === "chase").map((r) => r[0]);

export const DAILY_POD_CAP = 15;
export const DAILY_CRICKET_CAP = 3;

export function ensureSanctuary(s) {
  const sc = (s.sanctuary ||= { day: "", plays: 0, freeDay: "", adopts: 0 });
  if (sc.day !== today()) {
    sc.day = today();
    sc.plays = 0;
    sc.adopts = 0;
  }
  return sc;
}

export function rollReptileId(u = Math.random() * 100) {
  if (u < 55) {
    const idx = Math.min(COMMON_REPTILES.length - 1, Math.floor((u / 55) * COMMON_REPTILES.length));
    return { id: COMMON_REPTILES[idx], tier: "c" };
  }
  if (u < 83) {
    const idx = Math.min(RARE_REPTILES.length - 1, Math.floor(((u - 55) / 28) * RARE_REPTILES.length));
    return { id: RARE_REPTILES[idx], tier: "r" };
  }
  if (u < 95) {
    const idx = Math.min(EPIC_REPTILES.length - 1, Math.floor(((u - 83) / 12) * EPIC_REPTILES.length));
    return { id: EPIC_REPTILES[idx], tier: "e" };
  }
  if (u < 99.785) {
    const idx = Math.min(LEGENDARY_REPTILES.length - 1, Math.floor(((u - 95) / REPTILE_TIERS.l.pct) * LEGENDARY_REPTILES.length));
    return { id: LEGENDARY_REPTILES[idx], tier: "l" };
  }
  if (u < 99.795) return { id: "pr_chase_amberglass_cham", tier: "chase" };
  if (u < 99.81) return { id: "pr_chase_moonopal_fwc", tier: "chase" };
  if (u < 99.825) return { id: "pr_chase_violet_viper", tier: "chase" };
  if (u < 99.845) return { id: "pr_chase_eclipse_monitor", tier: "chase" };
  if (u < 99.895) return { id: "blackdragon", tier: "chase" };
  if (u < 99.945) return { id: "fwc_lavender", tier: "chase" };
  if (u < 99.995) return { id: "bluepitviper", tier: "chase" };
  return { id: "fwc_patternless", tier: "chase" };
}

export function rollReptilePod(X) {
  const { id } = rollReptileId();
  return adoptReptile(X, id);
}

function adoptReptile(X, id) {
  const s = X.xs();
  const tier = REPTILE_META[id][2];
  const sp = species(id);
  const meta = REPTILE_META[id];
  if (s.pets[id]) {
    s.pets[id].xp = (s.pets[id].xp || 0) + 60;
    s.pets[id].joy = 100;
    X.save();
    return { dupe: true, id, sp, tier, meta };
  }
  s.pets[id] = {
    sp: id,
    name: sp[1],
    xp: 0,
    hunger: 92,
    joy: 96,
    at: Date.now(),
    born: today(),
  };
  if (!s.active) s.active = id;
  X.save();
  return { dupe: false, id, sp, tier, meta };
}

export const MORPH_STUDY_COST = 3;
const studyCatalog = REPTILE_ARRIVALS.filter(({ morph, tier }) => morph && tier !== "chase");

export function morphFieldwork(s, zone, day = today()) {
  const sc = ensureSanctuary(s);
  const progress = sc.morphFieldwork?.[zone];
  const missing = studyCatalog.filter((record) => record.zone === zone && !s.pets[record.row[0]]);
  const care = sc.habCare?.[zone];
  const canCollect = !!HABITATS[zone] && care?.day === day && care.mask === 7 && progress?.day !== day;
  return { notes: progress?.notes || 0, collected: progress?.day === day, canCollect, missing };
}

export function collectMorphNote(s, zone, day = today()) {
  const status = morphFieldwork(s, zone, day);
  if (!status.canCollect) return false;
  const fieldwork = (s.sanctuary.morphFieldwork ||= {});
  fieldwork[zone] = { ...fieldwork[zone], day, notes: status.notes + 1 };
  return true;
}

export function canEarnMorphSurveyNote(s, zone, id, day = today()) {
  return MORPH_LAB_IDS.has(id) && !!s.pets[id] && REPTILE_META[id][4] === zone &&
    s.sanctuary?.morphFieldwork?.[zone]?.surveyDay !== day;
}

export function recordMorphSurvey(s, zone, id, day = today()) {
  if (!canEarnMorphSurveyNote(s, zone, id, day)) return false;
  const fieldwork = (ensureSanctuary(s).morphFieldwork ||= {});
  const progress = (fieldwork[zone] ||= {});
  progress.surveyDay = day;
  progress.notes = (progress.notes || 0) + 1;
  return true;
}

export function redeemMorphStudy(X, zone, id) {
  const s = X.xs();
  const status = morphFieldwork(s, zone);
  if (status.notes < MORPH_STUDY_COST || !status.missing.some(({ row }) => row[0] === id)) return null;
  s.sanctuary.morphFieldwork[zone].notes -= MORPH_STUDY_COST;
  return adoptReptile(X, id);
}

export const MORPH_EXHIBITS = [
  { id: "family", name: "Family resemblance", rule: "Two morphs that share a reptile family.", mon: 30, bells: 12,
    matches: (a, b) => species(a)[6] === species(b)[6] },
  { id: "habitats", name: "Across habitats", rule: "Two morphs from different habitats.", mon: 35, bells: 15,
    matches: (a, b) => REPTILE_META[a][4] !== REPTILE_META[b][4] },
  { id: "coats", name: "Coat contrast", rule: "Two morphs wearing different variant coats. Both must have a coat equipped.", mon: 55, bells: 22,
    matches: (a, b, pets) => !!pets[a].variant && !!pets[b].variant && pets[a].variant !== pets[b].variant },
  { id: "chase", name: "Chase spotlight", rule: "Two morphs, including at least one Chase.", mon: 65, bells: 28,
    matches: (a, b) => [a, b].some((id) => REPTILE_META[id][2] === "chase") },
];

const EXHIBIT_AWARDS = [
  { id: "briefs", name: "Complete every brief", need: MORPH_EXHIBITS.length, mon: 120, bells: 50 },
  { id: "specimens", name: "Exhibit ten different morphs", need: 10, mon: 170, bells: 65 },
  { id: "habitats", name: "Exhibit morphs from all four habitats", need: Object.keys(HABITATS).length, mon: 100, bells: 40 },
];

export function morphExhibitPortfolio(s) {
  const exhibit = s.sanctuary?.morphExhibit;
  const briefs = [...new Set([...(exhibit?.briefs || []), exhibit?.brief].filter((id) => MORPH_EXHIBITS.some((brief) => brief.id === id)))];
  const specimens = [...new Set([...(exhibit?.specimens || []), ...(exhibit?.pair || [])].filter((id) => MORPH_LAB_IDS.has(id)))];
  const habitats = new Set(specimens.map((id) => REPTILE_META[id][4])).size;
  const counts = { briefs: briefs.length, specimens: specimens.length, habitats };
  const awards = EXHIBIT_AWARDS.map((award) => ({ ...award, count: counts[award.id], claimed: !!exhibit?.awards?.[award.id] }));
  return { briefs, specimens, awards };
}

export function claimMorphExhibitAward(s, id) {
  const award = morphExhibitPortfolio(s).awards.find((entry) => entry.id === id);
  if (!award || award.claimed || award.count < award.need) return null;
  const exhibit = s.sanctuary.morphExhibit;
  (exhibit.awards ||= {})[id] = true;
  s.bells = (s.bells || 0) + award.bells;
  return award;
}

export function completeMorphExhibit(s, briefId, pair, day = today()) {
  const sc = ensureSanctuary(s);
  if (sc.morphExhibit?.day === day) return null;
  const brief = MORPH_EXHIBITS.find(({ id }) => id === briefId);
  const [a, b] = pair;
  if (!brief || a === b || ![a, b].every((id) => MORPH_LAB_IDS.has(id) && s.pets[id]) ||
      !brief.matches(a, b, s.pets)) return null;

  const history = morphExhibitPortfolio(s);
  sc.morphExhibit = {
    ...sc.morphExhibit, day, brief: brief.id, pair: [a, b], total: (sc.morphExhibit?.total || 0) + 1,
    briefs: [...new Set([...history.briefs, brief.id])],
    specimens: [...new Set([...history.specimens, a, b])],
  };
  s.bells = (s.bells || 0) + brief.bells;
  for (const id of [a, b]) s.pets[id].xp = (s.pets[id].xp || 0) + 20;
  return brief;
}

export const MORPH_LAB_CATALOG = [
  ["fwc_hypo", "Hypomelanistic FWC", "Reduced black pigment; warm caramel saddles."],
  ["fwc_superhypo", "Super Hypo FWC", "Homozygous hypo; bright amber & cream bands."],
  ["fwc_truehypo", "True Hypo FWC", "Clean translucent scales & ruby-amber eyes."],
  ["fwc_lavender", "Lavender FWC", "Cool lilac-grey ground with soft violet markings."],
  ["fwc_patternless", "Patternless Lavender FWC", "Ultra-rare solid lavender shimmer with zero pattern."],
  ["blackdragon", "Black Dragon (Water Monitor)", "Melanistic obsidian scales across every crest."],
  ["bluepitviper", "Blue Island Pit Viper", "Cyan-blue Komodo island morph with gold iris."],
  ["pr_chase_violet_viper", "Violet Glass Viper", "Violet scales with a pale lilac belly."],
  ...REPTILE_ARRIVALS.filter(({ morph }) => morph).map(({ row: [id, name, , , , , , , note] }) => [id, name, note]),
  ["eyelashviper", "Golden Eyelash Viper", "Oropel sunlit yellow phase with horned scales."],
];
const MORPH_LAB_IDS = new Set(MORPH_LAB_CATALOG.map(([id]) => id));

export function dailyMorphQuiz(day = today()) {
  let seed = 2166136261;
  for (const char of day) seed = Math.imul(seed ^ char.charCodeAt(0), 16777619);
  const shuffle = (items) => {
    const order = items.slice();
    for (let i = order.length - 1; i > 0; i--) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const j = seed % (i + 1);
      [order[i], order[j]] = [order[j], order[i]];
    }
    return order;
  };
  return shuffle(MORPH_LAB_CATALOG).slice(0, 3).map(([id, , note]) => {
    const zone = REPTILE_META[id][4];
    const peers = MORPH_LAB_CATALOG.filter(([candidate]) => candidate !== id && REPTILE_META[candidate][4] === zone);
    const others = MORPH_LAB_CATALOG.filter(([candidate]) => REPTILE_META[candidate][4] !== zone);
    const decoys = [...shuffle(peers), ...shuffle(others)].slice(0, 3);
    return { id, zone, note, choices: shuffle([[id], ...decoys]).map(([candidate]) => candidate) };
  });
}

export function finishMorphQuiz(s, answers, day = today()) {
  const sc = ensureSanctuary(s);
  if (sc.morphQuiz?.day === day) return null;
  const quiz = dailyMorphQuiz(day);
  if (answers.length !== quiz.length || !quiz.every((q, i) => q.choices.includes(answers[i]))) return null;
  const score = quiz.filter((q, i) => q.id === answers[i]).length;
  const mon = [0, 12, 25, 45][score], bells = [0, 5, 10, 20][score];
  sc.morphQuiz = {
    day, score, answers: [...answers],
    attempts: (sc.morphQuiz?.attempts || 0) + 1,
    perfect: (sc.morphQuiz?.perfect || 0) + Number(score === quiz.length),
  };
  s.bells = (s.bells || 0) + bells;
  return { score, mon, bells };
}

const FWC_SIG = {
  kind: "hood",
  tag: "Hood Flare",
  btn: "Flare Hood!",
  desc: "Spreads its neck ribs horizontally into a wide, flat Hydrodynastes cobra hood!",
};
const BTS_SIG = {
  kind: "bluetongue",
  tag: "Blue Tongue Flash",
  btn: "Flash Blue Tongue!",
  desc: "Gapes wide and flashes a broad ultraviolet-cobalt warning tongue!",
};
const CHAM_SIG = {
  kind: "chromashift",
  tag: "Mood Colour Shift",
  btn: "Shift Mood Colours!",
  desc: "Shifts chromatophore pigments across Calm, Fired-Up Love, Sleepy Pastel & Stressed Dark!",
};

export const SIGNATURE_BEHAVIOURS = {
  hognose: {
    kind: "playdead",
    tag: "Plays Dead",
    btn: "Startle (Play Dead!)",
    desc: "Rolls belly-up with mouth agape and forked tongue hanging limp when startled!",
  },
  fwc_normal: FWC_SIG,
  fwc_hypo: FWC_SIG,
  fwc_superhypo: FWC_SIG,
  fwc_truehypo: FWC_SIG,
  fwc_lavender: FWC_SIG,
  fwc_patternless: FWC_SIG,
  frilledlizard: {
    kind: "frillrun",
    tag: "Frill & Bipedal Run",
    btn: "Pop Frill & Run!",
    desc: "Snaps open its pleated sunburst collar and bolts upright on its two hind legs!",
  },
  bluetongueskink: BTS_SIG,
  shingleback: BTS_SIG,
  armadillolizard: {
    kind: "tailring",
    tag: "Tail-Bite Ring",
    btn: "Bite Tail & Roll!",
    desc: "Clamps its spiny tail in its jaws to form an armored ouroboros wheel and rolls!",
  },
  leaftailgecko: {
    kind: "leafcamo",
    tag: "Leaf Camouflage",
    btn: "Blend into Leaves!",
    desc: "Vanishes into veined dead autumn foliage until you spot its slit eye!",
  },
  alligatorsnapper: {
    kind: "wormlure",
    tag: "Worm-Lure Tongue",
    btn: "Wiggle Worm Lure!",
    desc: "Rests motionless with hooked beak wide open, wriggling its pink worm-shaped tongue lure!",
  },
  matamata: {
    kind: "suctiongulp",
    tag: "Suction-Gulp",
    btn: "Suction-Gulp Feed!",
    desc: "Drops its fringed throat like a bellows to vacuum-gulp water and prey in milliseconds!",
  },
  pantherchameleon: CHAM_SIG,
  veiledchameleon: CHAM_SIG,
  parsonschameleon: CHAM_SIG,
  tokaygecko: {
    kind: "chromashift",
    tag: "Blue-Spot Bark",
    btn: "Bark Loudly!",
    desc: "Curls into an arched posture with sky-blue slate bands and lets out its signature 'to-kay!' call!",
  },
  beardeddragon: {
    kind: "hood",
    tag: "Slow Arm Wave & Beard",
    btn: "Wave & Puff Beard!",
    desc: "Puffs a jet-black throat beard and gives a slow royal wave from its sandstone ledge!",
  },
  leopardgecko: {
    kind: "wormlure",
    tag: "Tail Wag",
    btn: "Wag Fat Tail!",
    desc: "Lashes its plump polka-dot tail tip in slow hypnotic waves before pouncing!",
  },
  crestedgecko: {
    kind: "leafcamo",
    tag: "Eyelash Leap",
    btn: "Lick Eyeball!",
    desc: "Wipes both lidless eyes clean with its pink tongue, then leaps cleanly between broad leaves!",
  },
  greentreepython: {
    kind: "wormlure",
    tag: "Saddle Coil",
    btn: "Draped Perch!",
    desc: "Folds symmetrical chartreuse loops symmetrically over a horizontal mossy branch!",
  },
  kingcobra: {
    kind: "hood",
    tag: "High Crown Hood",
    btn: "Lift Sovereign Hood!",
    desc: "Rears a third of its body off the heated moss and flares its narrow chevron-barred hood!",
  },
  reticpython: {
    kind: "chromashift",
    tag: "Iridescent Prism",
    btn: "Shimmer Scales!",
    desc: "Catches the conservatory skylight across geometric lavender-and-gold rainbow scales!",
  },
  tokay_golden: {
    kind: "chromashift",
    tag: "Sun-Gold Glimmer",
    btn: "Glimmer!",
    desc: "Pulses warm honey-gold beneath the UV basking lamps!",
  },
};

export const BEHAVIOUR_SHOWCASE = [
  "hognose",
  "fwc_normal",
  "frilledlizard",
  "bluetongueskink",
  "armadillolizard",
  "leaftailgecko",
  "alligatorsnapper",
  "matamata",
  "pantherchameleon",
  "tokaygecko",
  "beardeddragon",
  "leopardgecko",
  "crestedgecko",
  "greentreepython",
  "kingcobra",
  "reticpython",
];
