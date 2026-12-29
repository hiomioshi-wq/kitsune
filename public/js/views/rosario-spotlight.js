// Dedicated Manga Spotlight: Rosario + Vampire: Season II (Akihisa Ikeda, Jump Square, 2007–2014)
import { $, $$, esc, icon, coverHtml, api, toast, modal, ls, today, uid } from "../util.js";
import { kvGet, kvSet } from "../store.js";
import { setCrumbs } from "../main.js";

export const ROSARIO_S2_META = {
  slug: "rosario-s2",
  title: "Rosario + Vampire: Season II",
  nativeTitle: "ロザリオとバンパイア seasonII",
  romaji: "Rosario to Vampire: Season II",
  author: "Akihisa Ikeda",
  magazine: "Jump Square (Shueisha)",
  years: "2007–2014",
  volumes: 14,
  chapters: 67,
  status: "Finished",
  demographic: "Shounen",
  englishPublisher: "VIZ Media (Shonen Jump)",
  genres: ["Action", "Supernatural", "Fantasy", "Romance", "Comedy", "Ecchi"],
  themes: ["Vampires", "Monster Girls", "School Life", "Coexistence", "Dark Shonen Evolution"],
  tagline: "Where a lighthearted monster-academy rom-com sheds its seal and becomes a gothic battle shonen.",
  synopsis:
    "Returning to Youkai Academy for his second year, Tsukune Aono faces a far darker reality than freshman hijinks. Carrying vampire blood that threatens to consume his humanity, he stands alongside Moka Akashiya, Kokoa Shuten, Mizore Shirayuki, Kurumu Kurono, Yukari Sendo, Ruby Tojo, and the Newspaper Club as the terrorist syndicate Fairy Tale wages war to shatter the fragile barrier between humans and monsters.",
  outerQuote: "Warmth, mercy, and the everyday life at Youkai Academy worth fighting to protect.",
  innerQuote: "Know your place — crimson moon rising over the ruins of Fairy Tale.",
  searchQuery: "Rosario to Vampire Season II",
  color: "#c81d4e",
};

const ARCS = [
  {
    id: "return",
    num: "Arc I",
    title: "Return to Youkai Academy",
    chapters: "Tests 1–9",
    volumes: "Vols. 1–2",
    intensity: 2,
    theme: "Second Year & New Rivals",
    summary:
      "Tsukune and the Newspaper Club reunite for their second year as a rebellious transfer student — Moka’s younger half-sister Kokoa Shuten — barges in determined to break the Rosario seal. Meanwhile, Tsukune confronts the terrifying side effects of the vampire blood coursing through him.",
    highlights: [
      "Kokoa Shuten arrives with her shape-shifting bat partner, Ko, throwing school life into chaos.",
      "Tsukune begins losing control over his ghoul transformation, forcing the club to confront the real cost of his power.",
      "Sets the sharper, higher-stakes tone of Jump Square’s monthly serialization.",
    ],
    spoiler:
      "Tsukune’s ghoul state nearly goes berserk until he is restrained with a holy lock, establishing his season-long struggle between retaining his humanity and wielding monster strength.",
    characters: ["Tsukune Aono", "Moka Akashiya", "Kokoa Shuten", "Kurumu Kurono"],
  },
  {
    id: "snow",
    num: "Arc II",
    title: "Land of the Snow Fairies",
    chapters: "Tests 10–14",
    volumes: "Vol. 3",
    intensity: 3,
    theme: "Duty, Identity & Found Family",
    summary:
      "When trouble erupts in Mizore Shirayuki’s snow-bound homeland, the Newspaper Club travels into the hidden village of the Snow Fairies. Beneath the quiet humor lies a sobering look at monster society’s expectations and isolation.",
    highlights: [
      "Mizore Shirayuki takes center stage, deepening her bond with Tsukune and Kurumu.",
      "Expands the worldbuilding beyond Youkai Academy into isolated monster territories.",
      "Showcases Kurumu and Mizore evolving from romantic rivals into fiercely loyal combat partners.",
    ],
    spoiler:
      "Fairy Tale operatives infiltrate the village to disrupt the succession and weaponize regional unrest, signaling that no corner of the monster world is safe from their reach.",
    characters: ["Mizore Shirayuki", "Kurumu Kurono", "Tsukune Aono"],
  },
  {
    id: "fairytale-2",
    num: "Arc III",
    title: "Second Battle with Fairy Tale",
    chapters: "Tests 15–22",
    volumes: "Vols. 4–5",
    intensity: 4,
    theme: "Escalation & Shadow War",
    summary:
      "Fairy Tale steps fully out of the shadows, launching coordinated strikes that pull the club into true life-or-death battles. Comedy gives way to brutal choreography, tactical teamwork, and harsher consequences.",
    highlights: [
      "Introduces Fairy Tale’s division commanders and ideological war against human-monster coexistence.",
      "Fang-Fang Huang joins the orbit of the Newspaper Club, linking eastern magic and syndicate politics.",
      "Akihisa Ikeda’s paneling and monster designs pivot decisively toward dark gothic action.",
    ],
    spoiler:
      "Kuyou and Fairy Tale’s deeper ties to the academy’s past come into sharper focus, revealing that the conflict stretches straight into the founding secrets of Youkai Academy.",
    characters: ["Tsukune Aono", "Fang-Fang Huang", "Ruby Tojo", "Yukari Sendo", "Kuyou"],
  },
  {
    id: "rosario",
    num: "Arc IV",
    title: "Secret of the Rosario",
    chapters: "Tests 23–37",
    volumes: "Vols. 6–9",
    intensity: 5,
    theme: "Memory, Bloodlines & Sacrifice",
    summary:
      "The heart of Season II. As the club digs into Moka’s family estate and the origin of the silver cross on her chest, long-buried truths about Akasha Bloodriver, Gyokuro Shuzen, and the Shuzen dynasty fracture everything Tsukune thought he knew.",
    highlights: [
      "Explores Moka’s tragic childhood and the rivalry among the Shuzen sisters (Moka, Kokoa, Kahlua, Akua).",
      "Reveals the emotional weight behind the seal separating Outer Moka and Inner Moka.",
      "Widely regarded by manga readers as the emotional turning point of the entire franchise.",
    ],
    spoiler:
      "Outer Moka is revealed not as a mere limiter, but as a loving clone/construct shaped from Akasha Bloodriver’s memories to protect Moka while sealing the cataclysmic power of Alucard’s bloodline.",
    characters: ["Moka Akashiya", "Akasha Bloodriver", "Gyokuro Shuzen", "Kokoa Shuten"],
  },
  {
    id: "coexistence",
    num: "Arc V",
    title: "The Battle for Coexistence",
    chapters: "Tests 38–66",
    volumes: "Vols. 10–14",
    intensity: 5,
    theme: "Humanity’s Choice & Final War",
    summary:
      "All-out war erupts at Fairy Tale’s floating stronghold and above the human world as Alucard awakens. Every ally — students, faculty, witches, snow fairies, vampires, and rivals — unites for a final stand to decide whether humans and monsters share a future.",
    highlights: [
      "Massive multi-front climax blending aerial siege warfare, martial arts, and blood-magic spectacles.",
      "Every Newspaper Club member receives a decisive emotional and combat payoff.",
      "Tsukune faces the ultimate test of undergoing a perilous transformation without losing who he is.",
    ],
    spoiler:
      "To defeat Alucard and preserve Moka’s life, Tsukune completes a perilous ritual to become a Shinso vampire, and Outer Moka’s essence ultimately merges with Inner Moka — letting the girl Tsukune loved survive within the real Moka.",
    characters: ["Tsukune Aono", "Moka Akashiya", "Alucard", "Akasha Bloodriver", "Gyokuro Shuzen"],
  },
  {
    id: "epilogue",
    num: "Arc VI",
    title: "Working Towards the Future",
    chapters: "Epilogue",
    volumes: "Vol. 14",
    intensity: 2,
    theme: "Aftermath & Quiet Resolve",
    summary:
      "With the dust settled and the fragile peace earned at steep cost, the series closes on a bittersweet yet hopeful note. The survivors rebuild, look ahead to training and coexistence, and honor the bond that carried them through.",
    highlights: [
      "A grounded, heartfelt closing note contrasting the frantic finale.",
      "Highlights Moka’s gradual integration of her softer, Outer-era warmth and resolve.",
      "Leaves Tsukune firmly stepping forward as a bridge between two worlds.",
    ],
    spoiler:
      "The final chapter reunites the core circle with Tsukune resolved to train under Moka’s father, Issa Shuzen, while Moka retains subtle traces of Outer Moka’s voice, humor, and affection.",
    characters: ["Tsukune Aono", "Moka Akashiya", "Kokoa Shuten", "Mizore Shirayuki", "Kurumu Kurono"],
  },
];

const CHARACTERS = [
  {
    name: "Tsukune Aono",
    faction: "Newspaper Club",
    species: "Human → Ghoul / Shinso",
    role: "Protagonist & Heart of the Club",
    ability: "Enhanced Strength, Vampire Regeneration & Martial Arts",
    focusArc: "All Arcs (Peak: Arc V)",
    accent: "#4f8ef7",
    bio: "Once an ordinary boy who stumbled onto Youkai Academy by mistake, Tsukune becomes the moral anchor of the entire series. His refusal to abandon either his humanity or his monster friends defines Season II’s entire arc.",
    spoiler: "Through a dangerous blood-modification ritual in the final war, Tsukune awakens as a true Shinso vampire capable of standing beside Moka against Alucard.",
  },
  {
    name: "Moka Akashiya",
    faction: "Vampire Lineage",
    species: "Vampire (Shinso Bloodline)",
    role: "Co-Protagonist · Outer & Inner Self",
    ability: "Superhuman Kick Combat & Bloodline Authority",
    focusArc: "Arc IV: Secret of the Rosario",
    accent: "#d6336c",
    bio: "The duality behind Moka’s rosary drives the soul of the manga: gentle, fiercely empathetic Outer Moka and proud, razor-sharp Inner Moka. Season II strips away the gag and reveals why both sides matter deeply.",
    spoiler: "Outer Moka’s personality was forged from Akasha Bloodriver’s sealed memories to safeguard Moka — and when the rosary shatters, her bond lives on merged inside Inner Moka.",
  },
  {
    name: "Kokoa Shuten",
    faction: "Vampire Lineage",
    species: "Vampire (Half-Sister)",
    role: "Rival Turned Core Ally",
    ability: "Shape-shifting Bat Partner (Ko) & Heavy Weapons",
    focusArc: "Arc I & Arc IV",
    accent: "#ff6b35",
    bio: "Loud, stubborn, and fiercely protective of the real Moka she grew up admiring, Kokoa bursts into Season II as a brash antagonist before growing into one of the group’s most endearing and loyal fighters.",
    spoiler: "Her obsession with breaking Outer Moka’s seal stems from childhood grief and a desperate wish to restore the big sister she remembered.",
  },
  {
    name: "Mizore Shirayuki",
    faction: "Newspaper Club",
    species: "Snow Fairy (Yuki-onna)",
    role: "Ice Specialist & Deadpan Strategist",
    ability: "Cryokinesis, Ice Clones & Blizzard Blades",
    focusArc: "Arc II: Land of the Snow Fairies",
    accent: "#56cfe1",
    bio: "Quiet, observant, and dryly hilarious, Mizore moves far beyond her comic-relief stalker gag in Season II. Her arc explores generational pressure, loyalty, and finding a true home with the club.",
    spoiler: "Alongside Kurumu, Mizore masters synchronized aerial combo techniques that prove decisive against Fairy Tale’s elite units.",
  },
  {
    name: "Kurumu Kurono",
    faction: "Newspaper Club",
    species: "Succubus",
    role: "Vanguard & Emotional Backbone",
    ability: "Flight, Superhuman Strength, Claws & Illusion",
    focusArc: "Arc II & Arc V",
    accent: "#7b61ff",
    bio: "Passionate and fiercely competitive, Kurumu evolves into one of the most reliable warriors on the team — someone who puts her friends’ survival above her own pride again and again.",
    spoiler: "Her partnership with Mizore creates a devastating ice-and-wing battle synergy that bridges their longtime rivalry into genuine sisterhood.",
  },
  {
    name: "Yukari Sendo",
    faction: "Newspaper Club",
    species: "Witch",
    role: "Prodigy Tactician & Mage",
    ability: "Tarot Summons, Barriers & Elemental Alchemy",
    focusArc: "Arc III & Arc V",
    accent: "#9b5de5",
    bio: "The youngest member of the Newspaper Club refuses to be sidelined as battles turn lethal. Yukari combines child-genius adaptability with fierce devotion to her older friends.",
    spoiler: "She grows into a capable front-line support caster, teaming closely with Fang-Fang Huang during the siege on Fairy Tale’s fortress.",
  },
  {
    name: "Ruby Tojo",
    faction: "Allies & Faculty",
    species: "Witch",
    role: "Guardian & Support Specialist",
    ability: "Iron Maiden / Nature & Crow Magic",
    focusArc: "Arc III & Arc V",
    accent: "#f59e0b",
    bio: "Having stepped back from despair in Season I, Ruby brings composure, sharp wit, and terrifying resolve whenever the younger students face overwhelming odds.",
    spoiler: "Ruby willingly takes brutal front-line risks during the Fairy Tale conflict to protect the academy and give the Newspaper Club an opening.",
  },
  {
    name: "Fang-Fang Huang",
    faction: "Allies & Faculty",
    species: "Mafia Heir / Eastern Mystic",
    role: "Resourceful Ally & Strategist",
    ability: "Talismans, Jiangshi & Summoning Seals",
    focusArc: "Arc III–V",
    accent: "#10b981",
    bio: "Charismatic, ambitious, and endlessly dramatic, Fang-Fang brings Hong Kong syndicate resources and eastern occult techniques into the war against Fairy Tale.",
    spoiler: "Despite initially trying to recruit Tsukune into his family’s faction, he becomes an indispensable ally and comic counterweight during the darkest chapters.",
  },
  {
    name: "Gin Morioka",
    faction: "Newspaper Club",
    species: "Werewolf",
    role: "Club President & Scout",
    ability: "Full-Moon Speed, Heightened Senses & Brawling",
    focusArc: "Arc III & Arc V",
    accent: "#94a3b8",
    bio: "Behind his shameless flirting sits a loyal, observant club president who quietly keeps the team together and steps up when brute speed and grit are needed most.",
    spoiler: "Gin proves instrumental in infiltrating Fairy Tale operations alongside Haiji and the academy’s veterans.",
  },
  {
    name: "Akasha Bloodriver",
    faction: "Vampire Lineage",
    species: "Shinso Vampire",
    role: "Legendary Founder & Moka’s Mother",
    ability: "Creation Magic & Peak Shinso Mastery",
    focusArc: "Arc IV & Arc V",
    accent: "#e63946",
    bio: "One of the three Dark Lords who once stopped Alucard and helped build Youkai Academy’s dream of coexistence. Her compassion echoes across generations into Moka’s destiny.",
    spoiler: "Her selfless choices form the secret behind both the Rosario seal and the fragile love that sustains Moka during the final battle.",
  },
  {
    name: "Gyokuro Shuzen",
    faction: "Fairy Tale",
    species: "Vampire",
    role: "Primary Antagonist / Faction Head",
    ability: "Aristocratic Bloodline Influence & Combat Mastery",
    focusArc: "Arc IV & Arc V",
    accent: "#6d28d9",
    bio: "Cold, calculating, and consumed by ambition within the Shuzen clan, Gyokuro turns family rivalry into an apocalyptic crusade that drags both worlds into open war.",
    spoiler: "She orchestrates Fairy Tale’s push to awaken Alucard, gambling everything on absolute supremacy over humans.",
  },
  {
    name: "Alucard",
    faction: "Fairy Tale",
    species: "Original Shinso Vampire",
    role: "Ancient Cataclysm",
    ability: "Endless Assimilation, Regeneration & Monstrous Forms",
    focusArc: "Arc V: The Battle for Coexistence",
    accent: "#991b1b",
    bio: "The mythic progenitor of vampires whose awakening threatens to erase human civilization. In Season II, legend collides with the fragile ideals Youkai Academy represents.",
    spoiler: "His defeat requires the combined resolve of Shinso-era legends and the new generation led by Tsukune and Moka.",
  },
];

const VOLUMES = [
  { vol: 1, chapters: "Tests 1–4", arc: "Return to Youkai Academy", focus: "Moka & Kokoa", color: "#d6336c" },
  { vol: 2, chapters: "Tests 5–9", arc: "Return to Youkai Academy", focus: "Tsukune’s Ghoul Crisis", color: "#b5179e" },
  { vol: 3, chapters: "Tests 10–14", arc: "Land of the Snow Fairies", focus: "Mizore Shirayuki", color: "#4895ef" },
  { vol: 4, chapters: "Tests 15–18", arc: "Second Battle with Fairy Tale", focus: "Kurumu & Squad", color: "#7209b7" },
  { vol: 5, chapters: "Tests 19–22", arc: "Second Battle with Fairy Tale", focus: "Ruby & Fang-Fang", color: "#f59e0b" },
  { vol: 6, chapters: "Tests 23–26", arc: "Secret of the Rosario", focus: "Yukari & Mysteries", color: "#9b5de5" },
  { vol: 7, chapters: "Tests 27–30", arc: "Secret of the Rosario", focus: "Shuzen Manor", color: "#c81d4e" },
  { vol: 8, chapters: "Tests 31–34", arc: "Secret of the Rosario", focus: "Inner Moka’s Past", color: "#a4133c" },
  { vol: 9, chapters: "Tests 35–37", arc: "Secret of the Rosario", focus: "The Seal Revealed", color: "#800f2f" },
  { vol: 10, chapters: "Tests 38–42", arc: "Battle for Coexistence", focus: "Aerial Fortress Siege", color: "#6a040f" },
  { vol: 11, chapters: "Tests 43–48", arc: "Battle for Coexistence", focus: "Allies Unite", color: "#370617" },
  { vol: 12, chapters: "Tests 49–54", arc: "Battle for Coexistence", focus: "Fairy Tale Showdown", color: "#9d0208" },
  { vol: 13, chapters: "Tests 55–60", arc: "Battle for Coexistence", focus: "Alucard Awakens", color: "#d00000" },
  { vol: 14, chapters: "Tests 61–66 + Epilogue", arc: "Battle for Coexistence / Epilogue", focus: "Final Horizon", color: "#e63946" },
];

const COMPARE_ROWS = [
  {
    aspect: "Overall Tone",
    manga: "Dark gothic battle shonen with escalating horror, mystery, and heartfelt character payoffs.",
    anime: "Bright, episodic ecchi harem comedy (*Capu2*) focused on gags and light romance.",
  },
  {
    aspect: "Tsukune’s Arc",
    manga: "Transforms steadily from vulnerable human to ghoul to a disciplined warrior fighting to keep his soul.",
    anime: "Mostly stays a reactive comedy lead with brief flashes of power.",
  },
  {
    aspect: "Kokoa Shuten",
    manga: "Complex younger sister whose rivalry grows into genuine loyalty and deep family drama.",
    anime: "Primarily played for loud, stubborn comic relief.",
  },
  {
    aspect: "Antagonists & Stakes",
    manga: "Fairy Tale, Gyokuro Shuzen, and Alucard drive a globe-spanning war over coexistence.",
    anime: "Ends with an original short finale that skips almost the entire Fairy Tale saga.",
  },
  {
    aspect: "The Rosario Secret",
    manga: "Central mystery of the series, delivering one of shonen’s most bittersweet identity twists.",
    anime: "Largely bypassed in favor of an anime-original ending.",
  },
];

const READ_NEXT = [
  { title: "Claymore", reason: "Half-human warrior burden & escalating gothic creature battles." },
  { title: "Soul Eater", reason: "Supernatural academy setting that grows into stylish, high-stakes action." },
  { title: "D.Gray-man", reason: "Dark baroque art evolution and emotionally driven ensemble fights." },
  { title: "Blue Exorcist", reason: "Demonic heritage, secret school life, and tight cast camaraderie." },
  { title: "Seraph of the End", reason: "Vampire politics, forbidden power, and desperate battle-shonen momentum." },
  { title: "Noragami", reason: "Seamless blend of supernatural comedy with surprisingly hard-hitting lore." },
];

const THEME_REFLECTIONS = [
  {
    category: "Coexistence",
    character: "Tsukune Aono",
    text: "Power only matters if it protects the ordinary kindness shared between worlds that fear each other.",
    note: "Core theme reflection — Rosario + Vampire: Season II",
  },
  {
    category: "Dual Identity",
    character: "Moka Akashiya",
    text: "The gentleness behind the seal and the pride beneath the crimson moon are never opposites — they make each other whole.",
    note: "Rosario motif reflection — Arc IV",
  },
  {
    category: "Found Family",
    character: "Newspaper Club",
    text: "What starts as a chaotic high-school club turns into the only wall standing between loneliness and war.",
    note: "Ensemble theme reflection — Vols. 1–14",
  },
  {
    category: "Humanity",
    character: "Tsukune & Moka",
    text: "Becoming a monster in blood never erases a human heart — only forgetting why you fought does.",
    note: "Final arc reflection — Battle for Coexistence",
  },
];

function rosaryCrestSvg(inner = false) {
  const c1 = inner ? "#e63946" : "#e85d8f";
  const c2 = inner ? "#ff758f" : "#ff9ebb";
  const glow = inner ? "rgba(230,57,70,0.45)" : "rgba(232,93,143,0.35)";
  return `<svg viewBox="0 0 120 156" class="rv-crest" aria-hidden="true">
    <defs>
      <radialGradient id="rv-gem-${inner ? "in" : "out"}" cx="50%" cy="35%" r="65%">
        <stop offset="0%" stop-color="#fff0f3"/>
        <stop offset="35%" stop-color="${c2}"/>
        <stop offset="100%" stop-color="${c1}"/>
      </radialGradient>
      <filter id="rv-glow-${inner ? "in" : "out"}">
        <feDropShadow dx="0" dy="0" stdDeviation="6" flood-color="${glow}"/>
      </filter>
    </defs>
    <path d="M60 8 L60 28" stroke="#d8dde6" stroke-width="4" stroke-linecap="round"/>
    <circle cx="60" cy="22" r="7" fill="none" stroke="#d8dde6" stroke-width="3.2"/>
    <path d="M60 30 L60 144 M24 68 L96 68" stroke="#e2e8f0" stroke-width="9" stroke-linecap="round"/>
    <path d="M60 30 L60 144 M24 68 L96 68" stroke="#94a3b8" stroke-width="3.5" stroke-linecap="round" opacity="0.5"/>
    <polygon points="60,44 79,68 60,92 41,68" fill="url(#rv-gem-${inner ? "in" : "out"})" stroke="#f8fafc" stroke-width="2.5" filter="url(#rv-glow-${inner ? "in" : "out"})"/>
    <circle cx="60" cy="68" r="7" fill="${inner ? "#1a060b" : "#fff5f7"}" opacity="${inner ? "0.75" : "0.6"}"/>
  </svg>`;
}

let cachedAniList = null;
async function fetchRosarioAniList() {
  if (cachedAniList) return cachedAniList;
  try {
    const res = await api("manga?q=" + encodeURIComponent(ROSARIO_S2_META.searchQuery) + "&perPage=6");
    const list = res?.results || [];
    const match =
      list.find((m) => /season\s*(ii|2)/i.test(m.title || "")) ||
      list.find((m) => /rosario/i.test(m.title || "")) ||
      null;
    if (match) cachedAniList = match;
    return match;
  } catch {
    return null;
  }
}

// ---------- Compact Spotlight Banner embedded on #manga ----------
export function mountRosarioSpotlightCard(host, owned = new Set(), wish = new Set()) {
  if (!host) return;
  const inner = ls.get("rosarioSeal", "outer") === "inner";
  host.innerHTML = `
    <section class="rv-banner ${inner ? "is-inner" : "is-outer"}" aria-label="Featured Manga Spotlight: Rosario + Vampire Season II">
      <div class="rv-banner-art" id="rv-mini-art">${rosaryCrestSvg(inner)}</div>
      <div class="rv-banner-body">
        <div class="rv-eyebrow-row">
          <span class="rv-badge">Featured Spotlight</span>
          <span class="rv-sub-meta">Jump Square · 2007–2014 · 14 Volumes · 67 Chapters</span>
        </div>
        <h2 class="rv-banner-title"><a href="#manga/rosario-s2">Rosario + Vampire: Season II</a></h2>
        <p class="rv-banner-native">${esc(ROSARIO_S2_META.nativeTitle)} · by ${esc(ROSARIO_S2_META.author)}</p>
        <p class="rv-banner-desc">${esc(ROSARIO_S2_META.synopsis)}</p>
        <div class="tagrow" style="margin-bottom:12px">
          ${ROSARIO_S2_META.genres.slice(0, 5).map((g) => `<a class="pill" href="#manga/genre/${encodeURIComponent(g)}" style="text-decoration:none">${esc(g)}</a>`).join("")}
        </div>
        <div class="rv-banner-actions">
          <a class="btn btn-accent" href="#manga/rosario-s2">${icon("spark")}Open Full Spotlight</a>
          <a class="btn" href="#find/${encodeURIComponent(ROSARIO_S2_META.title)}">${icon("search")}Where to Read</a>
          <button class="btn btn-ghost" type="button" id="rv-mini-seal">${icon("moon")}${inner ? "Release Seal (Outer Moka)" : "Break Seal (Inner Moka)"}</button>
          <span class="rv-mini-prog muted" id="rv-mini-prog"></span>
        </div>
      </div>
    </section>`;

  // Live progress pill
  kvGet("rosarioS2Progress", []).then((done) => {
    const el = $("#rv-mini-prog", host);
    if (el && Array.isArray(done) && done.length) {
      el.textContent = `${done.length}/14 volumes read`;
    }
  }).catch(() => {});

  // Toggle seal right from spotlight card
  const sealBtn = $("#rv-mini-seal", host);
  if (sealBtn) {
    sealBtn.onclick = () => {
      const next = ls.get("rosarioSeal", "outer") === "inner" ? "outer" : "inner";
      ls.set("rosarioSeal", next);
      mountRosarioSpotlightCard(host, owned, wish);
    };
  }

  // Hydrate AniList cover if online
  fetchRosarioAniList().then((m) => {
    const art = $("#rv-mini-art", host);
    if (!art || !m?.cover) return;
    art.innerHTML = `<a href="#manga/rosario-s2" class="rv-cover-link">${coverHtml(m.cover, m.title, { color: m.color || ROSARIO_S2_META.color, badge: m.score ? m.score + "%" : "Manga", own: owned.has(m.id) })}</a>`;
  }).catch(() => {});
}

// ---------- Full Dedicated Spotlight Page (#manga/rosario-s2) ----------
export async function renderRosarioSpotlight(view, headHtml, wireTabs) {
  setCrumbs([["Manga", "manga"], ["Rosario + Vampire: Season II", ""]]);
  let seal = ls.get("rosarioSeal", "outer");
  let activeSec = "arcs";
  let charFaction = "All";
  let showSpoilers = false;
  let readVols = new Set((await kvGet("rosarioS2Progress", [])) || []);
  let wish = await kvGet("wishlist", []);
  const ownedCheck = () => false;

  const saveVols = async () => {
    await kvSet("rosarioS2Progress", [...readVols].sort((a, b) => a - b));
  };

  let ani = null;

  const renderSectionContent = () => {
    if (activeSec === "arcs") {
      return `
        <div class="rv-sec-head">
          <div>
            <h2 class="h2" style="margin:0">Story Arcs &amp; Saga Timeline</h2>
            <p class="muted" style="margin:4px 0 0;font-size:13.5px">From freshman-year monster comedy to a globe-spanning vampire war.</p>
          </div>
          <label class="rv-toggle">
            <input type="checkbox" id="rv-spoil" ${showSpoilers ? "checked" : ""}>
            <span>Show spoilers</span>
          </label>
        </div>
        <div class="rv-timeline">
          ${ARCS.map((arc) => `
            <article class="panel rv-arc-card">
              <div class="rv-arc-top">
                <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                  <span class="rv-arc-num">${esc(arc.num)}</span>
                  <span class="pill">${esc(arc.chapters)}</span>
                  <span class="pill">${esc(arc.volumes)}</span>
                </div>
                <div class="rv-intensity" title="Stakes intensity ${arc.intensity}/5" aria-label="Intensity ${arc.intensity} out of 5">
                  ${[1, 2, 3, 4, 5].map((n) => `<i class="${n <= arc.intensity ? "is-on" : ""}"></i>`).join("")}
                </div>
              </div>
              <h3 class="h3" style="margin:10px 0 4px">${esc(arc.title)}</h3>
              <p class="rv-arc-theme">${esc(arc.theme)}</p>
              <p class="prose" style="margin:8px 0 10px;font-size:14px">${esc(arc.summary)}</p>
              <ul class="rv-bullets">
                ${arc.highlights.map((h) => `<li>${esc(h)}</li>`).join("")}
              </ul>
              <div class="rv-spoiler-box ${showSpoilers ? "is-open" : ""}">
                <strong>${showSpoilers ? "Major Plot Twist" : "Spoiler Shield Active"}</strong>
                <p style="margin:4px 0 0;font-size:13px">${showSpoilers ? esc(arc.spoiler) : "Toggle “Show spoilers” above to reveal key plot revelations for this arc."}</p>
              </div>
              <div class="tagrow" style="margin-top:10px">
                ${arc.characters.map((c) => `<span class="pill">${esc(c)}</span>`).join("")}
              </div>
            </article>
          `).join("")}
        </div>`;
    }

    if (activeSec === "characters") {
      const factions = ["All", "Newspaper Club", "Vampire Lineage", "Fairy Tale", "Allies & Faculty"];
      const filtered = charFaction === "All" ? CHARACTERS : CHARACTERS.filter((c) => c.faction === charFaction);
      return `
        <div class="rv-sec-head">
          <div>
            <h2 class="h2" style="margin:0">Character Dossier</h2>
            <p class="muted" style="margin:4px 0 0;font-size:13.5px">Click any character card to open their Season II arc breakdown.</p>
          </div>
          <label class="rv-toggle">
            <input type="checkbox" id="rv-spoil" ${showSpoilers ? "checked" : ""}>
            <span>Show spoilers</span>
          </label>
        </div>
        <div class="chips" style="margin-bottom:14px">
          ${factions.map((f) => `<button type="button" class="chip" data-rv-fac="${esc(f)}" aria-pressed="${charFaction === f}">${esc(f)}</button>`).join("")}
        </div>
        <div class="rv-char-grid">
          ${filtered.map((c) => `
            <button type="button" class="panel rv-char-card" data-rv-char="${esc(c.name)}" style="--char-color:${esc(c.accent)}">
              <div class="rv-char-head">
                <span class="rv-char-avatar" aria-hidden="true">${esc(c.name.slice(0, 1))}</span>
                <div style="min-width:0;text-align:left">
                  <strong class="rv-char-name">${esc(c.name)}</strong>
                  <span class="rv-char-species">${esc(c.species)}</span>
                </div>
              </div>
              <p class="rv-char-role">${esc(c.role)}</p>
              <p class="rv-char-bio">${esc(c.bio)}</p>
              <div class="rv-char-foot">
                <span class="pill">${esc(c.faction)}</span>
                <span class="muted" style="font-size:12px">${esc(c.focusArc)}</span>
              </div>
            </button>
          `).join("")}
        </div>`;
    }

    if (activeSec === "volumes") {
      const count = readVols.size;
      const pct = Math.round((count / VOLUMES.length) * 100);
      return `
        <div class="rv-sec-head">
          <div>
            <h2 class="h2" style="margin:0">Volume &amp; Lesson Tracker</h2>
            <p class="muted" style="margin:4px 0 0;font-size:13.5px">Track your progress across all 14 tankōbon volumes (“Lessons”).</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="btn btn-sm btn-accent" id="rv-mark-next">${icon("check")}Mark Next Volume</button>
            <button type="button" class="btn btn-sm" id="rv-mark-all">Mark All Read</button>
            <button type="button" class="btn btn-sm btn-ghost" id="rv-reset-vols">Reset</button>
          </div>
        </div>
        <div class="panel" style="margin-bottom:16px">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;font-size:14px">
            <span><strong>${count} / 14</strong> volumes completed</span>
            <strong>${pct}%</strong>
          </div>
          <div class="mg-progress-track"><div class="mg-progress-fill" style="width:${pct}%"></div></div>
        </div>
        <div class="rv-vol-grid">
          ${VOLUMES.map((v) => {
            const done = readVols.has(v.vol);
            return `
              <button type="button" class="panel rv-vol-card ${done ? "is-done" : ""}" data-rv-vol="${v.vol}" style="--vol-color:${esc(v.color)}">
                <div class="rv-vol-top">
                  <span class="rv-vol-num">Vol. ${v.vol}</span>
                  <span class="rv-vol-check">${done ? "✓ Read" : "Unread"}</span>
                </div>
                <strong style="font-size:14px;text-align:left">${esc(v.chapters)}</strong>
                <span class="muted" style="font-size:12.5px;text-align:left">${esc(v.arc)}</span>
                <span class="rv-vol-focus">${esc(v.focus)}</span>
              </button>`;
          }).join("")}
        </div>`;
    }

    if (activeSec === "compare") {
      return `
        <div class="rv-sec-head">
          <div>
            <h2 class="h2" style="margin:0">Manga vs. Anime (*Capu2*)</h2>
            <p class="muted" style="margin:4px 0 0;font-size:13.5px">Why reading Season II is essentially experiencing a completely different story.</p>
          </div>
        </div>
        <div class="rv-compare-list">
          ${COMPARE_ROWS.map((r) => `
            <div class="panel rv-compare-row">
              <div class="rv-compare-label">${esc(r.aspect)}</div>
              <div class="rv-compare-col is-manga">
                <span class="pill">Manga (Season II)</span>
                <p style="margin:6px 0 0;font-size:13.5px">${esc(r.manga)}</p>
              </div>
              <div class="rv-compare-col is-anime">
                <span class="pill">Anime (Capu2)</span>
                <p style="margin:6px 0 0;font-size:13.5px">${esc(r.anime)}</p>
              </div>
            </div>
          `).join("")}
        </div>`;
    }

    // themes & read-next
    return `
      <div class="rv-sec-head">
        <div>
          <h2 class="h2" style="margin:0">Themes, Reflections &amp; Read Next</h2>
          <p class="muted" style="margin:4px 0 0;font-size:13.5px">Save a reflection to your Quotes Vault or explore kindred dark-fantasy manga.</p>
        </div>
      </div>
      <div class="rv-theme-grid" style="margin-bottom:22px">
        ${THEME_REFLECTIONS.map((q, idx) => `
          <div class="panel rv-quote-card">
            <span class="pill" style="align-self:flex-start">${esc(q.category)}</span>
            <p style="margin:10px 0 8px;font-size:14.5px;line-height:1.5">“${esc(q.text)}”</p>
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
              <span class="muted" style="font-size:12px">${esc(q.character)} · ${esc(q.note)}</span>
              <button type="button" class="btn btn-sm" data-rv-save-q="${idx}">${icon("bookmark")}Save to Vault</button>
            </div>
          </div>
        `).join("")}
      </div>
      <h3 class="h3" style="margin:0 0 10px">If you loved Rosario + Vampire: Season II, read next</h3>
      <div class="rv-next-grid">
        ${READ_NEXT.map((r) => `
          <a class="panel rv-next-card" href="#manga/browse/${encodeURIComponent(r.title)}">
            <strong>${esc(r.title)}</strong>
            <p class="muted" style="margin:4px 0 0;font-size:13px">${esc(r.reason)}</p>
            <span class="rv-next-link">Browse in Kitsune ${icon("next")}</span>
          </a>
        `).join("")}
      </div>`;
  };

  const renderPage = () => {
    const isInner = seal === "inner";
    const inWish = wish.some((w) => (ani?.id && w.id === ani.id) || /rosario.*season\s*(ii|2)/i.test(w.title || ""));
    view.innerHTML = headHtml("spotlight", `<a class="btn" href="#manga">${icon("back")}Back to Spotlight</a>`) + `
      <div class="rv-hero ${isInner ? "is-inner" : "is-outer"}">
        <div class="rv-hero-art" id="rv-hero-art">${ani?.cover ? coverHtml(ani.cover, ani.title, { color: ani.color || ROSARIO_S2_META.color, badge: ani.score ? ani.score + "%" : "Manga", own: ownedCheck() }) : rosaryCrestSvg(isInner)}</div>
        <div class="rv-hero-main">
          <div class="rv-eyebrow-row">
            <span class="rv-badge">Manga Spotlight</span>
            <span class="rv-sub-meta">${esc(ROSARIO_S2_META.magazine)} · ${esc(ROSARIO_S2_META.years)} · ${esc(ROSARIO_S2_META.status)}</span>
          </div>
          <h2 class="rv-hero-title">${esc(ROSARIO_S2_META.title)}</h2>
          <p class="rv-hero-native">${esc(ROSARIO_S2_META.nativeTitle)} · Written &amp; Illustrated by <strong>${esc(ROSARIO_S2_META.author)}</strong></p>
          <blockquote class="rv-seal-quote">“${esc(isInner ? ROSARIO_S2_META.innerQuote : ROSARIO_S2_META.outerQuote)}”</blockquote>
          <p class="rv-hero-desc">${esc(ROSARIO_S2_META.synopsis)}</p>
          <div class="rv-stats-strip">
            <div><strong>${ROSARIO_S2_META.volumes}</strong><span>Volumes</span></div>
            <div><strong>${ROSARIO_S2_META.chapters}</strong><span>Chapters</span></div>
            <div><strong>${readVols.size}/14</strong><span>Read</span></div>
            <div><strong>${ani?.score ? ani.score + "%" : "Jump SQ"}</strong><span>${ani?.score ? "AniList Score" : "Magazine"}</span></div>
          </div>
          <div class="rv-banner-actions">
            <button type="button" class="btn btn-accent" id="rv-toggle-seal">${icon("moon")}${isInner ? "Seal Rosario (Outer Moka)" : "Break Rosario Seal (Inner Moka)"}</button>
            <button type="button" class="btn" id="rv-wish-btn" ${inWish ? "disabled" : ""}>${icon("star")}${inWish ? "In Wishlist" : "Add to Wishlist"}</button>
            ${ani?.id ? `<a class="btn" href="#manga/${ani.id}">${icon("book")}AniList Page</a>` : `<a class="btn" href="#manga/browse/${encodeURIComponent(ROSARIO_S2_META.searchQuery)}">${icon("book")}Search Catalog</a>`}
            <a class="btn" href="#find/${encodeURIComponent(ROSARIO_S2_META.title)}">${icon("search")}Where to Read</a>
          </div>
        </div>
      </div>

      <div class="tabs rv-subtabs" role="tablist" aria-label="Rosario + Vampire Season II sections">
        ${[
          ["arcs", "Story Arcs (6)", "list"],
          ["characters", "Characters (12)", "star"],
          ["volumes", `Volumes (${readVols.size}/14)`, "check"],
          ["compare", "Manga vs. Anime", "spark"],
          ["themes", "Themes & Read Next", "bookmark"],
        ].map(([k, l, ic]) => `<button type="button" role="tab" data-rv-sec="${k}" aria-selected="${activeSec === k}">${icon(ic)}${l}</button>`).join("")}
      </div>

      <div id="rv-sec-body">${renderSectionContent()}</div>
    `;

    wireTabs(view);

    $("#rv-toggle-seal", view).onclick = () => {
      seal = seal === "inner" ? "outer" : "inner";
      ls.set("rosarioSeal", seal);
      renderPage();
    };

    $("#rv-wish-btn", view).onclick = async () => {
      const list = await kvGet("wishlist", []);
      const wid = ani?.id || "rosario-vampire-s2";
      if (!list.some((w) => w.id === wid || /rosario.*season\s*(ii|2)/i.test(w.title || ""))) {
        list.unshift({
          id: wid,
          title: ROSARIO_S2_META.title,
          cover: ani?.cover || "",
          color: ani?.color || ROSARIO_S2_META.color,
          score: ani?.score || 0,
          country: "JP",
          genres: ROSARIO_S2_META.genres,
          priority: "high",
          wantedVols: 14,
          price: 0,
          added: Date.now(),
        });
        await kvSet("wishlist", list);
        wish = list;
        toast("Added Rosario + Vampire: Season II to your Wishlist.");
        renderPage();
      }
    };

    $$("[data-rv-sec]", view).forEach((b) => (b.onclick = () => {
      activeSec = b.dataset.rvSec;
      renderPage();
    }));

    const sp = $("#rv-spoil", view);
    if (sp) sp.onchange = () => { showSpoilers = sp.checked; renderPage(); };

    $$("[data-rv-fac]", view).forEach((b) => (b.onclick = () => {
      charFaction = b.dataset.rvFac;
      renderPage();
    }));

    $$("[data-rv-char]", view).forEach((b) => (b.onclick = () => {
      const c = CHARACTERS.find((x) => x.name === b.dataset.rvChar);
      if (!c) return;
      modal({
        title: c.name,
        body: `
          <div style="display:grid;gap:12px">
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <span class="pill">${esc(c.faction)}</span>
              <span class="pill">${esc(c.species)}</span>
              <span class="pill">${esc(c.focusArc)}</span>
            </div>
            <div><strong style="font-size:12.5px;text-transform:uppercase;letter-spacing:.04em" class="muted">Role</strong><p style="margin:2px 0 0">${esc(c.role)}</p></div>
            <div><strong style="font-size:12.5px;text-transform:uppercase;letter-spacing:.04em" class="muted">Signature Abilities</strong><p style="margin:2px 0 0">${esc(c.ability)}</p></div>
            <div><strong style="font-size:12.5px;text-transform:uppercase;letter-spacing:.04em" class="muted">Season II Breakdown</strong><p style="margin:2px 0 0;line-height:1.5">${esc(c.bio)}</p></div>
            <div class="rv-spoiler-box ${showSpoilers ? "is-open" : ""}">
              <strong>${showSpoilers ? "Late-Arc Spoiler Note" : "Spoiler Shield Active"}</strong>
              <p style="margin:4px 0 0;font-size:13px">${showSpoilers ? esc(c.spoiler) : "Turn on “Show spoilers” on the page to reveal this character’s late-arc developments."}</p>
            </div>
          </div>`,
        actions: `<button class="btn btn-accent" type="button" data-close>Close</button>`,
      });
    }));

    $$("[data-rv-vol]", view).forEach((b) => (b.onclick = async () => {
      const v = Number(b.dataset.rvVol);
      if (readVols.has(v)) readVols.delete(v);
      else readVols.add(v);
      await saveVols();
      renderPage();
    }));

    const nextBtn = $("#rv-mark-next", view);
    if (nextBtn) nextBtn.onclick = async () => {
      const next = VOLUMES.find((v) => !readVols.has(v.vol));
      if (!next) { toast("You’ve completed all 14 volumes!"); return; }
      readVols.add(next.vol);
      await saveVols();
      toast(`Marked Volume ${next.vol} as read (${readVols.size}/14).`);
      renderPage();
    };

    const allBtn = $("#rv-mark-all", view);
    if (allBtn) allBtn.onclick = async () => {
      VOLUMES.forEach((v) => readVols.add(v.vol));
      await saveVols();
      toast("Marked all 14 volumes as read!");
      renderPage();
    };

    const resetBtn = $("#rv-reset-vols", view);
    if (resetBtn) resetBtn.onclick = async () => {
      readVols.clear();
      await saveVols();
      toast("Volume progress reset.");
      renderPage();
    };

    $$("[data-rv-save-q]", view).forEach((b) => (b.onclick = async () => {
      const item = THEME_REFLECTIONS[Number(b.dataset.rvSaveQ)];
      if (!item) return;
      const quotes = await kvGet("mangaQuotes", []);
      quotes.unshift({
        id: uid("mq-"),
        text: item.text,
        series: ROSARIO_S2_META.title,
        character: item.character,
        category: item.category,
        note: item.note,
        date: today(),
        ts: Date.now(),
      });
      await kvSet("mangaQuotes", quotes);
      b.disabled = true;
      b.textContent = "✓ Saved";
      toast("Saved reflection to your Quotes Vault.");
    }));
  };

  renderPage();

  // Async AniList metadata/cover hydration (graceful fallback if offline)
  fetchRosarioAniList().then((m) => {
    if (!m) return;
    ani = m;
    renderPage();
  }).catch(() => {});
}
