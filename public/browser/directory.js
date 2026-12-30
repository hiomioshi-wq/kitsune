// Curated directory of 500 open APIs, Wikipedia feeds, mental-focus tools, science, archives, maps, learning & reference sources.
export const API_CATEGORIES = [
  "Wikipedia & Knowledge",
  "Mental Focus & Wellness",
  "Books & Literature",
  "Anime, Manga & Comics",
  "Space & Science",
  "History, Art & Culture",
  "Dev, Code & Tools",
  "Finance, Weather & Geo",
  "Language, Music, Food & Fun",
  "News, Media & Journals",
  "Science, Bio & Health",
  "Archives, Museums & Film",
  "Music, Games & Sports",
  "AI, Data & Open Web",
  "Maps, Transit & Environment",
  "Learning, Reference & Docs"
];

export const API_DIRECTORY = [
  {
    "name": "Wikipedia EN",
    "url": "https://en.wikipedia.org/api/rest_v1/page/random/summary",
    "kind": "api",
    "desc": "Random encyclopedia summary",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wikipedia On This Day",
    "url": "https://api.wikimedia.org/feed/v1/wikipedia/en/onthisday/all/01/01",
    "kind": "api",
    "desc": "Historical events on a date",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wikipedia Featured",
    "url": "https://api.wikimedia.org/feed/v1/wikipedia/en/featured/2026/01/01",
    "kind": "api",
    "desc": "Featured article & media",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wikipedia Search",
    "url": "https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=kitsune&format=json",
    "kind": "api",
    "desc": "Full-text encyclopedia search",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wikipedia Simple EN",
    "url": "https://simple.wikipedia.org/api/rest_v1/page/random/summary",
    "kind": "api",
    "desc": "Plain-language Wikipedia",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wikipedia JP",
    "url": "https://ja.wikipedia.org/api/rest_v1/page/random/summary",
    "kind": "api",
    "desc": "Japanese Wikipedia summaries",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wikipedia FR",
    "url": "https://fr.wikipedia.org/api/rest_v1/page/random/summary",
    "kind": "api",
    "desc": "French Wikipedia summaries",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wikipedia DE",
    "url": "https://de.wikipedia.org/api/rest_v1/page/random/summary",
    "kind": "api",
    "desc": "German Wikipedia summaries",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wikipedia ES",
    "url": "https://es.wikipedia.org/api/rest_v1/page/random/summary",
    "kind": "api",
    "desc": "Spanish Wikipedia summaries",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wikidata Search",
    "url": "https://www.wikidata.org/w/api.php?action=wbsearchentities&search=fox&language=en&format=json",
    "kind": "api",
    "desc": "Structured knowledge graph",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wiktionary EN",
    "url": "https://en.wiktionary.org/api/rest_v1/page/definition/ephemeral",
    "kind": "api",
    "desc": "Open dictionary definitions",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wikiquote",
    "url": "https://en.wikiquote.org/wiki/Main_Page",
    "kind": "web",
    "desc": "Free quote compendium",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wikisource",
    "url": "https://en.wikisource.org/wiki/Main_Page",
    "kind": "web",
    "desc": "Free source documents",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wikivoyage",
    "url": "https://en.wikivoyage.org/wiki/Main_Page",
    "kind": "web",
    "desc": "Open travel guide",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wikimedia Commons",
    "url": "https://commons.wikimedia.org/wiki/Main_Page",
    "kind": "web",
    "desc": "Free media repository",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wikibooks",
    "url": "https://en.wikibooks.org/wiki/Main_Page",
    "kind": "web",
    "desc": "Open-content textbooks",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wikiversity",
    "url": "https://en.wikiversity.org/wiki/Main_Page",
    "kind": "web",
    "desc": "Free learning resources",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wikispecies",
    "url": "https://species.wikimedia.org/wiki/Main_Page",
    "kind": "web",
    "desc": "Free species directory",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "DuckDuckGo Instant",
    "url": "https://api.duckduckgo.com/?q=kitsune&format=json&no_html=1",
    "kind": "api",
    "desc": "Instant abstract answers",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Internet Archive",
    "url": "https://archive.org/advancedsearch.php?q=kitsune&output=json&rows=10",
    "kind": "api",
    "desc": "Digital library archive",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Stanford Encyclopedia",
    "url": "https://plato.stanford.edu/",
    "kind": "web",
    "desc": "Philosophy reference",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Britannica",
    "url": "https://www.britannica.com/",
    "kind": "web",
    "desc": "General encyclopedia",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "WolframAlpha",
    "url": "https://www.wolframalpha.com/",
    "kind": "web",
    "desc": "Computational knowledge",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "DBpedia",
    "url": "https://dbpedia.org/sparql",
    "kind": "web",
    "desc": "Linked Wikipedia data",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "ConceptNet",
    "url": "https://api.conceptnet.io/c/en/book",
    "kind": "api",
    "desc": "Semantic word network",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "StackExchange Info",
    "url": "https://api.stackexchange.com/2.3/info?site=stackoverflow",
    "kind": "api",
    "desc": "Q&A network metrics",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wiki: Psychology",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Psychology",
    "kind": "api",
    "desc": "Wikipedia REST summary for Psychology",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wiki: Neuroscience",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Neuroscience",
    "kind": "api",
    "desc": "Wikipedia REST summary for Neuroscience",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wiki: Cognitive bias",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Cognitive_bias",
    "kind": "api",
    "desc": "Wikipedia REST summary for Cognitive bias",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wiki: Flow (psychology)",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Flow_(psychology)",
    "kind": "api",
    "desc": "Wikipedia REST summary for Flow (psychology)",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wiki: Mindfulness",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Mindfulness",
    "kind": "api",
    "desc": "Wikipedia REST summary for Mindfulness",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wiki: Memory",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Memory",
    "kind": "api",
    "desc": "Wikipedia REST summary for Memory",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wiki: Creativity",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Creativity",
    "kind": "api",
    "desc": "Wikipedia REST summary for Creativity",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wiki: Philosophy",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Philosophy",
    "kind": "api",
    "desc": "Wikipedia REST summary for Philosophy",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wiki: Stoicism",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Stoicism",
    "kind": "api",
    "desc": "Wikipedia REST summary for Stoicism",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wiki: Buddhism",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Buddhism",
    "kind": "api",
    "desc": "Wikipedia REST summary for Buddhism",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wiki: Shinto",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Shinto",
    "kind": "api",
    "desc": "Wikipedia REST summary for Shinto",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wiki: Japanese folklore",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Japanese_folklore",
    "kind": "api",
    "desc": "Wikipedia REST summary for Japanese folklore",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wiki: Kitsune",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Kitsune",
    "kind": "api",
    "desc": "Wikipedia REST summary for Kitsune",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wiki: Manga",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Manga",
    "kind": "api",
    "desc": "Wikipedia REST summary for Manga",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wiki: Anime",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Anime",
    "kind": "api",
    "desc": "Wikipedia REST summary for Anime",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wiki: Typography",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Typography",
    "kind": "api",
    "desc": "Wikipedia REST summary for Typography",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wiki: Bookbinding",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Bookbinding",
    "kind": "api",
    "desc": "Wikipedia REST summary for Bookbinding",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wiki: Library",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Library",
    "kind": "api",
    "desc": "Wikipedia REST summary for Library",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wiki: Literature",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Literature",
    "kind": "api",
    "desc": "Wikipedia REST summary for Literature",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wiki: Poetry",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Poetry",
    "kind": "api",
    "desc": "Wikipedia REST summary for Poetry",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wiki: History of Japan",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/History_of_Japan",
    "kind": "api",
    "desc": "Wikipedia REST summary for History of Japan",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wiki: Astronomy",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Astronomy",
    "kind": "api",
    "desc": "Wikipedia REST summary for Astronomy",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wiki: Quantum mechanics",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Quantum_mechanics",
    "kind": "api",
    "desc": "Wikipedia REST summary for Quantum mechanics",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wiki: Relativity",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Relativity",
    "kind": "api",
    "desc": "Wikipedia REST summary for Relativity",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wiki: Evolution",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Evolution",
    "kind": "api",
    "desc": "Wikipedia REST summary for Evolution",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wiki: Genetics",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Genetics",
    "kind": "api",
    "desc": "Wikipedia REST summary for Genetics",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wiki: Botany",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Botany",
    "kind": "api",
    "desc": "Wikipedia REST summary for Botany",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wiki: Meteorology",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Meteorology",
    "kind": "api",
    "desc": "Wikipedia REST summary for Meteorology",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wiki: Cartography",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Cartography",
    "kind": "api",
    "desc": "Wikipedia REST summary for Cartography",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wiki: Architecture",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Architecture",
    "kind": "api",
    "desc": "Wikipedia REST summary for Architecture",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wiki: Origami",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Origami",
    "kind": "api",
    "desc": "Wikipedia REST summary for Origami",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wiki: Tea ceremony",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Tea_ceremony",
    "kind": "api",
    "desc": "Wikipedia REST summary for Tea ceremony",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wiki: Calligraphy",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Calligraphy",
    "kind": "api",
    "desc": "Wikipedia REST summary for Calligraphy",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wiki: Woodblock printing in Japan",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Woodblock_printing_in_Japan",
    "kind": "api",
    "desc": "Wikipedia REST summary for Woodblock printing in Japan",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wiki: Ukiyo-e",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Ukiyo-e",
    "kind": "api",
    "desc": "Wikipedia REST summary for Ukiyo-e",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wiki: Haiku",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Haiku",
    "kind": "api",
    "desc": "Wikipedia REST summary for Haiku",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wiki: Mythology",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Mythology",
    "kind": "api",
    "desc": "Wikipedia REST summary for Mythology",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wiki: Alchemy",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Alchemy",
    "kind": "api",
    "desc": "Wikipedia REST summary for Alchemy",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wiki: Robotics",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Robotics",
    "kind": "api",
    "desc": "Wikipedia REST summary for Robotics",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wiki: Artificial intelligence",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Artificial_intelligence",
    "kind": "api",
    "desc": "Wikipedia REST summary for Artificial intelligence",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wiki: Cryptography",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Cryptography",
    "kind": "api",
    "desc": "Wikipedia REST summary for Cryptography",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wiki: Algorithm",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Algorithm",
    "kind": "api",
    "desc": "Wikipedia REST summary for Algorithm",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wiki: Mathematics",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Mathematics",
    "kind": "api",
    "desc": "Wikipedia REST summary for Mathematics",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wiki: Calculus",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Calculus",
    "kind": "api",
    "desc": "Wikipedia REST summary for Calculus",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wiki: Linear algebra",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Linear_algebra",
    "kind": "api",
    "desc": "Wikipedia REST summary for Linear algebra",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wiki: Music theory",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Music_theory",
    "kind": "api",
    "desc": "Wikipedia REST summary for Music theory",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wiki: Jazz",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Jazz",
    "kind": "api",
    "desc": "Wikipedia REST summary for Jazz",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wiki: Ambient music",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Ambient_music",
    "kind": "api",
    "desc": "Wikipedia REST summary for Ambient music",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wiki: Lo-fi music",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Lo-fi_music",
    "kind": "api",
    "desc": "Wikipedia REST summary for Lo-fi music",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wiki: Film noir",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Film_noir",
    "kind": "api",
    "desc": "Wikipedia REST summary for Film noir",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wiki: Cinematography",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Cinematography",
    "kind": "api",
    "desc": "Wikipedia REST summary for Cinematography",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wiki: Color theory",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Color_theory",
    "kind": "api",
    "desc": "Wikipedia REST summary for Color theory",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wiki: Minimalism",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Minimalism",
    "kind": "api",
    "desc": "Wikipedia REST summary for Minimalism",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wiki: Design thinking",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Design_thinking",
    "kind": "api",
    "desc": "Wikipedia REST summary for Design thinking",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wiki: Systems thinking",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Systems_thinking",
    "kind": "api",
    "desc": "Wikipedia REST summary for Systems thinking",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wiki: Game theory",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Game_theory",
    "kind": "api",
    "desc": "Wikipedia REST summary for Game theory",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wiki: Economics",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Economics",
    "kind": "api",
    "desc": "Wikipedia REST summary for Economics",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wiki: Behavioral economics",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Behavioral_economics",
    "kind": "api",
    "desc": "Wikipedia REST summary for Behavioral economics",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wiki: Nutrition",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Nutrition",
    "kind": "api",
    "desc": "Wikipedia REST summary for Nutrition",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wiki: Sleep",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Sleep",
    "kind": "api",
    "desc": "Wikipedia REST summary for Sleep",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wikipedia (IT)",
    "url": "https://it.wikipedia.org/api/rest_v1/page/random/summary",
    "kind": "api",
    "desc": "Random article summary (it)",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wikipedia (PT)",
    "url": "https://pt.wikipedia.org/api/rest_v1/page/random/summary",
    "kind": "api",
    "desc": "Random article summary (pt)",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wikipedia (NL)",
    "url": "https://nl.wikipedia.org/api/rest_v1/page/random/summary",
    "kind": "api",
    "desc": "Random article summary (nl)",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wikipedia (PL)",
    "url": "https://pl.wikipedia.org/api/rest_v1/page/random/summary",
    "kind": "api",
    "desc": "Random article summary (pl)",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wikipedia (SV)",
    "url": "https://sv.wikipedia.org/api/rest_v1/page/random/summary",
    "kind": "api",
    "desc": "Random article summary (sv)",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wikipedia (FI)",
    "url": "https://fi.wikipedia.org/api/rest_v1/page/random/summary",
    "kind": "api",
    "desc": "Random article summary (fi)",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wikipedia (DA)",
    "url": "https://da.wikipedia.org/api/rest_v1/page/random/summary",
    "kind": "api",
    "desc": "Random article summary (da)",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wikipedia (NO)",
    "url": "https://no.wikipedia.org/api/rest_v1/page/random/summary",
    "kind": "api",
    "desc": "Random article summary (no)",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wikipedia (CS)",
    "url": "https://cs.wikipedia.org/api/rest_v1/page/random/summary",
    "kind": "api",
    "desc": "Random article summary (cs)",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wikipedia (HU)",
    "url": "https://hu.wikipedia.org/api/rest_v1/page/random/summary",
    "kind": "api",
    "desc": "Random article summary (hu)",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wikipedia (RO)",
    "url": "https://ro.wikipedia.org/api/rest_v1/page/random/summary",
    "kind": "api",
    "desc": "Random article summary (ro)",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wikipedia (EL)",
    "url": "https://el.wikipedia.org/api/rest_v1/page/random/summary",
    "kind": "api",
    "desc": "Random article summary (el)",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wikipedia (HE)",
    "url": "https://he.wikipedia.org/api/rest_v1/page/random/summary",
    "kind": "api",
    "desc": "Random article summary (he)",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wikipedia (AR)",
    "url": "https://ar.wikipedia.org/api/rest_v1/page/random/summary",
    "kind": "api",
    "desc": "Random article summary (ar)",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wikipedia (HI)",
    "url": "https://hi.wikipedia.org/api/rest_v1/page/random/summary",
    "kind": "api",
    "desc": "Random article summary (hi)",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wikipedia (KO)",
    "url": "https://ko.wikipedia.org/api/rest_v1/page/random/summary",
    "kind": "api",
    "desc": "Random article summary (ko)",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wikipedia (ZH)",
    "url": "https://zh.wikipedia.org/api/rest_v1/page/random/summary",
    "kind": "api",
    "desc": "Random article summary (zh)",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wikipedia (VI)",
    "url": "https://vi.wikipedia.org/api/rest_v1/page/random/summary",
    "kind": "api",
    "desc": "Random article summary (vi)",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wikipedia (TH)",
    "url": "https://th.wikipedia.org/api/rest_v1/page/random/summary",
    "kind": "api",
    "desc": "Random article summary (th)",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wikipedia (ID)",
    "url": "https://id.wikipedia.org/api/rest_v1/page/random/summary",
    "kind": "api",
    "desc": "Random article summary (id)",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wikipedia (TR)",
    "url": "https://tr.wikipedia.org/api/rest_v1/page/random/summary",
    "kind": "api",
    "desc": "Random article summary (tr)",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wikipedia (UK)",
    "url": "https://uk.wikipedia.org/api/rest_v1/page/random/summary",
    "kind": "api",
    "desc": "Random article summary (uk)",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wikipedia (RU)",
    "url": "https://ru.wikipedia.org/api/rest_v1/page/random/summary",
    "kind": "api",
    "desc": "Random article summary (ru)",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wikipedia (CA)",
    "url": "https://ca.wikipedia.org/api/rest_v1/page/random/summary",
    "kind": "api",
    "desc": "Random article summary (ca)",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wikipedia (EU)",
    "url": "https://eu.wikipedia.org/api/rest_v1/page/random/summary",
    "kind": "api",
    "desc": "Random article summary (eu)",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Advice Slip API",
    "url": "https://api.adviceslip.com/advice",
    "kind": "api",
    "desc": "Instant calm perspective slips",
    "cat": "Mental Focus & Wellness"
  },
  {
    "name": "ZenQuotes",
    "url": "https://zenquotes.io/api/random",
    "kind": "api",
    "desc": "Mindful quotes to break mental block",
    "cat": "Mental Focus & Wellness"
  },
  {
    "name": "Quotable",
    "url": "https://api.quotable.io/random",
    "kind": "api",
    "desc": "Curated wisdom & reflection",
    "cat": "Mental Focus & Wellness"
  },
  {
    "name": "Affirmations API",
    "url": "https://www.affirmations.dev/",
    "kind": "api",
    "desc": "Gentle positive affirmations",
    "cat": "Mental Focus & Wellness"
  },
  {
    "name": "Bored API",
    "url": "https://bored-api.appbrewery.com/random",
    "kind": "api",
    "desc": "Activity prompts for creative blocks",
    "cat": "Mental Focus & Wellness"
  },
  {
    "name": "Stoic Quotes",
    "url": "https://stoic.tekloon.net/stoic-quote",
    "kind": "api",
    "desc": "Stoic philosophy reflections",
    "cat": "Mental Focus & Wellness"
  },
  {
    "name": "MindTools",
    "url": "https://www.mindtools.com/",
    "kind": "web",
    "desc": "Mental models & decision tools",
    "cat": "Mental Focus & Wellness"
  },
  {
    "name": "Farnam Street",
    "url": "https://fs.blog/mental-models/",
    "kind": "web",
    "desc": "Mental models compendium",
    "cat": "Mental Focus & Wellness"
  },
  {
    "name": "LessWrong",
    "url": "https://www.lesswrong.com/",
    "kind": "web",
    "desc": "Rationality & thinking essays",
    "cat": "Mental Focus & Wellness"
  },
  {
    "name": "Psychology Today",
    "url": "https://www.psychologytoday.com/",
    "kind": "web",
    "desc": "Psychology & mental health",
    "cat": "Mental Focus & Wellness"
  },
  {
    "name": "APA Dictionary",
    "url": "https://dictionary.apa.org/",
    "kind": "web",
    "desc": "Psychology terms glossary",
    "cat": "Mental Focus & Wellness"
  },
  {
    "name": "Calm Hub",
    "url": "https://www.calm.com/",
    "kind": "web",
    "desc": "Mindfulness & sleep resources",
    "cat": "Mental Focus & Wellness"
  },
  {
    "name": "Headspace Guides",
    "url": "https://www.headspace.com/meditation",
    "kind": "web",
    "desc": "Meditation basics",
    "cat": "Mental Focus & Wellness"
  },
  {
    "name": "NIH Mental Health",
    "url": "https://www.nimh.nih.gov/health",
    "kind": "web",
    "desc": "Research-backed mental health info",
    "cat": "Mental Focus & Wellness"
  },
  {
    "name": "Open Meditation",
    "url": "https://www.uclahealth.org/programs/uclamindful",
    "kind": "web",
    "desc": "Free guided mindfulness",
    "cat": "Mental Focus & Wellness"
  },
  {
    "name": "Kitsune Soundscape",
    "url": "/ambient/",
    "kind": "web",
    "desc": "Live rain, wind & focus timer",
    "cat": "Mental Focus & Wellness"
  },
  {
    "name": "Kitsune Studio",
    "url": "/studio/",
    "kind": "web",
    "desc": "Unblock writing with Focus Mode",
    "cat": "Mental Focus & Wellness"
  },
  {
    "name": "Oblique Strategies",
    "url": "https://stoney.sb.org/eno/oblique.html",
    "kind": "web",
    "desc": "Creative block breaker prompts",
    "cat": "Mental Focus & Wellness"
  },
  {
    "name": "Thought Catalog",
    "url": "https://thoughtcatalog.com/",
    "kind": "web",
    "desc": "Essays & reflection",
    "cat": "Mental Focus & Wellness"
  },
  {
    "name": "Untools",
    "url": "https://untools.co/",
    "kind": "web",
    "desc": "Thinking tools & frameworks",
    "cat": "Mental Focus & Wellness"
  },
  {
    "name": "Mental: Growth mindset",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Growth_mindset",
    "kind": "api",
    "desc": "Instant research summary on Growth mindset",
    "cat": "Mental Focus & Wellness"
  },
  {
    "name": "Mental: Emotional intelligence",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Emotional_intelligence",
    "kind": "api",
    "desc": "Instant research summary on Emotional intelligence",
    "cat": "Mental Focus & Wellness"
  },
  {
    "name": "Mental: Pomodoro Technique",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Pomodoro_Technique",
    "kind": "api",
    "desc": "Instant research summary on Pomodoro Technique",
    "cat": "Mental Focus & Wellness"
  },
  {
    "name": "Mental: Spaced repetition",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Spaced_repetition",
    "kind": "api",
    "desc": "Instant research summary on Spaced repetition",
    "cat": "Mental Focus & Wellness"
  },
  {
    "name": "Mental: Deep work",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Deep_work",
    "kind": "api",
    "desc": "Instant research summary on Deep work",
    "cat": "Mental Focus & Wellness"
  },
  {
    "name": "Mental: Habits",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Habits",
    "kind": "api",
    "desc": "Instant research summary on Habits",
    "cat": "Mental Focus & Wellness"
  },
  {
    "name": "Mental: Procrastination",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Procrastination",
    "kind": "api",
    "desc": "Instant research summary on Procrastination",
    "cat": "Mental Focus & Wellness"
  },
  {
    "name": "Mental: Writer's block",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Writer%27s_block",
    "kind": "api",
    "desc": "Instant research summary on Writer's block",
    "cat": "Mental Focus & Wellness"
  },
  {
    "name": "Mental: Burnout",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Burnout",
    "kind": "api",
    "desc": "Instant research summary on Burnout",
    "cat": "Mental Focus & Wellness"
  },
  {
    "name": "Mental: Self-compassion",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Self-compassion",
    "kind": "api",
    "desc": "Instant research summary on Self-compassion",
    "cat": "Mental Focus & Wellness"
  },
  {
    "name": "Mental: Journaling",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Journaling",
    "kind": "api",
    "desc": "Instant research summary on Journaling",
    "cat": "Mental Focus & Wellness"
  },
  {
    "name": "Mental: Executive functions",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Executive_functions",
    "kind": "api",
    "desc": "Instant research summary on Executive functions",
    "cat": "Mental Focus & Wellness"
  },
  {
    "name": "Mental: Attention",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Attention",
    "kind": "api",
    "desc": "Instant research summary on Attention",
    "cat": "Mental Focus & Wellness"
  },
  {
    "name": "Mental: Neuroplasticity",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Neuroplasticity",
    "kind": "api",
    "desc": "Instant research summary on Neuroplasticity",
    "cat": "Mental Focus & Wellness"
  },
  {
    "name": "Mental: Circadian rhythm",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Circadian_rhythm",
    "kind": "api",
    "desc": "Instant research summary on Circadian rhythm",
    "cat": "Mental Focus & Wellness"
  },
  {
    "name": "Mental: Flow state",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Flow_state",
    "kind": "api",
    "desc": "Instant research summary on Flow state",
    "cat": "Mental Focus & Wellness"
  },
  {
    "name": "Mental: Impostor syndrome",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Impostor_syndrome",
    "kind": "api",
    "desc": "Instant research summary on Impostor syndrome",
    "cat": "Mental Focus & Wellness"
  },
  {
    "name": "Mental: Cognitive behavioral therapy",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Cognitive_behavioral_therapy",
    "kind": "api",
    "desc": "Instant research summary on Cognitive behavioral therapy",
    "cat": "Mental Focus & Wellness"
  },
  {
    "name": "Mental: Meditation",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Meditation",
    "kind": "api",
    "desc": "Instant research summary on Meditation",
    "cat": "Mental Focus & Wellness"
  },
  {
    "name": "Mental: Breathwork",
    "url": "https://en.wikipedia.org/api/rest_v1/page/summary/Breathwork",
    "kind": "api",
    "desc": "Instant research summary on Breathwork",
    "cat": "Mental Focus & Wellness"
  },
  {
    "name": "Gutendex Books",
    "url": "https://gutendex.com/books/?search=frankenstein",
    "kind": "api",
    "desc": "Project Gutenberg JSON API",
    "cat": "Books & Literature"
  },
  {
    "name": "Open Library Search",
    "url": "https://openlibrary.org/search.json?q=dune&limit=10",
    "kind": "api",
    "desc": "Millions of book records",
    "cat": "Books & Literature"
  },
  {
    "name": "Open Library Works",
    "url": "https://openlibrary.org/works/OL45804W.json",
    "kind": "api",
    "desc": "Work metadata & descriptions",
    "cat": "Books & Literature"
  },
  {
    "name": "Google Books API",
    "url": "https://www.googleapis.com/books/v1/volumes?q=manga&maxResults=10",
    "kind": "api",
    "desc": "Global book metadata",
    "cat": "Books & Literature"
  },
  {
    "name": "PoetryDB Random",
    "url": "https://poetrydb.org/random",
    "kind": "api",
    "desc": "Classic poetry JSON API",
    "cat": "Books & Literature"
  },
  {
    "name": "PoetryDB Authors",
    "url": "https://poetrydb.org/author",
    "kind": "api",
    "desc": "Public-domain poets list",
    "cat": "Books & Literature"
  },
  {
    "name": "Standard Ebooks",
    "url": "https://standardebooks.org/",
    "kind": "web",
    "desc": "Finely formatted PD ebooks",
    "cat": "Books & Literature"
  },
  {
    "name": "Project Gutenberg",
    "url": "https://www.gutenberg.org/",
    "kind": "web",
    "desc": "70,000+ free ebooks",
    "cat": "Books & Literature"
  },
  {
    "name": "LibriVox API",
    "url": "https://librivox.org/api/feed/audiobooks/?format=json&limit=10",
    "kind": "api",
    "desc": "Public-domain audiobooks",
    "cat": "Books & Literature"
  },
  {
    "name": "Poetry Foundation",
    "url": "https://www.poetryfoundation.org/",
    "kind": "web",
    "desc": "Curated poems & essays",
    "cat": "Books & Literature"
  },
  {
    "name": "Feedbooks PD",
    "url": "https://www.feedbooks.com/catalog/public_domain",
    "kind": "web",
    "desc": "Free classic downloads",
    "cat": "Books & Literature"
  },
  {
    "name": "ManyBooks",
    "url": "https://manybooks.net/",
    "kind": "web",
    "desc": "Free classic fiction",
    "cat": "Books & Literature"
  },
  {
    "name": "Archive Texts",
    "url": "https://archive.org/details/texts",
    "kind": "web",
    "desc": "Scanned historical books",
    "cat": "Books & Literature"
  },
  {
    "name": "Shakespeare API",
    "url": "https://api.folger.edu/",
    "kind": "web",
    "desc": "Folger Shakespeare library",
    "cat": "Books & Literature"
  },
  {
    "name": "Bibles API",
    "url": "https://bible-api.com/john%203:16",
    "kind": "api",
    "desc": "Public-domain scripture text",
    "cat": "Books & Literature"
  },
  {
    "name": "CrossRef Works",
    "url": "https://api.crossref.org/works?query=literature&rows=5",
    "kind": "api",
    "desc": "Scholarly DOI metadata",
    "cat": "Books & Literature"
  },
  {
    "name": "OpenAlex Works",
    "url": "https://api.openalex.org/works?search=manga&per-page=5",
    "kind": "api",
    "desc": "Open scholarly catalog",
    "cat": "Books & Literature"
  },
  {
    "name": "arXiv API",
    "url": "https://export.arxiv.org/api/query?search_query=all:llm&max_results=5",
    "kind": "api",
    "desc": "Research preprints",
    "cat": "Books & Literature"
  },
  {
    "name": "Semantic Scholar",
    "url": "https://api.semanticscholar.org/graph/v1/paper/search?query=reading&limit=5",
    "kind": "api",
    "desc": "AI-indexed research papers",
    "cat": "Books & Literature"
  },
  {
    "name": "DOAJ Journals",
    "url": "https://doaj.org/api/search/articles/literature",
    "kind": "api",
    "desc": "Open-access journals",
    "cat": "Books & Literature"
  },
  {
    "name": "Author: Mary Shelley",
    "url": "https://openlibrary.org/search/authors.json?q=Mary%20Shelley",
    "kind": "api",
    "desc": "Open Library author profile for Mary Shelley",
    "cat": "Books & Literature"
  },
  {
    "name": "Author: Jane Austen",
    "url": "https://openlibrary.org/search/authors.json?q=Jane%20Austen",
    "kind": "api",
    "desc": "Open Library author profile for Jane Austen",
    "cat": "Books & Literature"
  },
  {
    "name": "Author: Arthur Conan Doyle",
    "url": "https://openlibrary.org/search/authors.json?q=Arthur%20Conan%20Doyle",
    "kind": "api",
    "desc": "Open Library author profile for Arthur Conan Doyle",
    "cat": "Books & Literature"
  },
  {
    "name": "Author: Edgar Allan Poe",
    "url": "https://openlibrary.org/search/authors.json?q=Edgar%20Allan%20Poe",
    "kind": "api",
    "desc": "Open Library author profile for Edgar Allan Poe",
    "cat": "Books & Literature"
  },
  {
    "name": "Author: Herman Melville",
    "url": "https://openlibrary.org/search/authors.json?q=Herman%20Melville",
    "kind": "api",
    "desc": "Open Library author profile for Herman Melville",
    "cat": "Books & Literature"
  },
  {
    "name": "Author: Oscar Wilde",
    "url": "https://openlibrary.org/search/authors.json?q=Oscar%20Wilde",
    "kind": "api",
    "desc": "Open Library author profile for Oscar Wilde",
    "cat": "Books & Literature"
  },
  {
    "name": "Author: H. G. Wells",
    "url": "https://openlibrary.org/search/authors.json?q=H.%20G.%20Wells",
    "kind": "api",
    "desc": "Open Library author profile for H. G. Wells",
    "cat": "Books & Literature"
  },
  {
    "name": "Author: Jules Verne",
    "url": "https://openlibrary.org/search/authors.json?q=Jules%20Verne",
    "kind": "api",
    "desc": "Open Library author profile for Jules Verne",
    "cat": "Books & Literature"
  },
  {
    "name": "Author: Franz Kafka",
    "url": "https://openlibrary.org/search/authors.json?q=Franz%20Kafka",
    "kind": "api",
    "desc": "Open Library author profile for Franz Kafka",
    "cat": "Books & Literature"
  },
  {
    "name": "Author: Fyodor Dostoevsky",
    "url": "https://openlibrary.org/search/authors.json?q=Fyodor%20Dostoevsky",
    "kind": "api",
    "desc": "Open Library author profile for Fyodor Dostoevsky",
    "cat": "Books & Literature"
  },
  {
    "name": "Author: Leo Tolstoy",
    "url": "https://openlibrary.org/search/authors.json?q=Leo%20Tolstoy",
    "kind": "api",
    "desc": "Open Library author profile for Leo Tolstoy",
    "cat": "Books & Literature"
  },
  {
    "name": "Author: Virginia Woolf",
    "url": "https://openlibrary.org/search/authors.json?q=Virginia%20Woolf",
    "kind": "api",
    "desc": "Open Library author profile for Virginia Woolf",
    "cat": "Books & Literature"
  },
  {
    "name": "Author: Charles Dickens",
    "url": "https://openlibrary.org/search/authors.json?q=Charles%20Dickens",
    "kind": "api",
    "desc": "Open Library author profile for Charles Dickens",
    "cat": "Books & Literature"
  },
  {
    "name": "Author: Emily Dickinson",
    "url": "https://openlibrary.org/search/authors.json?q=Emily%20Dickinson",
    "kind": "api",
    "desc": "Open Library author profile for Emily Dickinson",
    "cat": "Books & Literature"
  },
  {
    "name": "Author: Walt Whitman",
    "url": "https://openlibrary.org/search/authors.json?q=Walt%20Whitman",
    "kind": "api",
    "desc": "Open Library author profile for Walt Whitman",
    "cat": "Books & Literature"
  },
  {
    "name": "Author: Homer",
    "url": "https://openlibrary.org/search/authors.json?q=Homer",
    "kind": "api",
    "desc": "Open Library author profile for Homer",
    "cat": "Books & Literature"
  },
  {
    "name": "Author: Dante",
    "url": "https://openlibrary.org/search/authors.json?q=Dante",
    "kind": "api",
    "desc": "Open Library author profile for Dante",
    "cat": "Books & Literature"
  },
  {
    "name": "Author: William Shakespeare",
    "url": "https://openlibrary.org/search/authors.json?q=William%20Shakespeare",
    "kind": "api",
    "desc": "Open Library author profile for William Shakespeare",
    "cat": "Books & Literature"
  },
  {
    "name": "Author: Natsume Soseki",
    "url": "https://openlibrary.org/search/authors.json?q=Natsume%20Soseki",
    "kind": "api",
    "desc": "Open Library author profile for Natsume Soseki",
    "cat": "Books & Literature"
  },
  {
    "name": "Author: Ryunosuke Akutagawa",
    "url": "https://openlibrary.org/search/authors.json?q=Ryunosuke%20Akutagawa",
    "kind": "api",
    "desc": "Open Library author profile for Ryunosuke Akutagawa",
    "cat": "Books & Literature"
  },
  {
    "name": "Author: Matsuo Basho",
    "url": "https://openlibrary.org/search/authors.json?q=Matsuo%20Basho",
    "kind": "api",
    "desc": "Open Library author profile for Matsuo Basho",
    "cat": "Books & Literature"
  },
  {
    "name": "Author: Laozi",
    "url": "https://openlibrary.org/search/authors.json?q=Laozi",
    "kind": "api",
    "desc": "Open Library author profile for Laozi",
    "cat": "Books & Literature"
  },
  {
    "name": "Author: Marcus Aurelius",
    "url": "https://openlibrary.org/search/authors.json?q=Marcus%20Aurelius",
    "kind": "api",
    "desc": "Open Library author profile for Marcus Aurelius",
    "cat": "Books & Literature"
  },
  {
    "name": "Author: Seneca",
    "url": "https://openlibrary.org/search/authors.json?q=Seneca",
    "kind": "api",
    "desc": "Open Library author profile for Seneca",
    "cat": "Books & Literature"
  },
  {
    "name": "Author: Sun Tzu",
    "url": "https://openlibrary.org/search/authors.json?q=Sun%20Tzu",
    "kind": "api",
    "desc": "Open Library author profile for Sun Tzu",
    "cat": "Books & Literature"
  },
  {
    "name": "Jikan Top Anime",
    "url": "https://api.jikan.moe/v4/top/anime?limit=10",
    "kind": "api",
    "desc": "MyAnimeList unofficial API",
    "cat": "Anime, Manga & Comics"
  },
  {
    "name": "Jikan Top Manga",
    "url": "https://api.jikan.moe/v4/top/manga?limit=10",
    "kind": "api",
    "desc": "Top manga rankings JSON",
    "cat": "Anime, Manga & Comics"
  },
  {
    "name": "Jikan Search Manga",
    "url": "https://api.jikan.moe/v4/manga?q=kitsune&limit=10",
    "kind": "api",
    "desc": "Search manga metadata",
    "cat": "Anime, Manga & Comics"
  },
  {
    "name": "Jikan Characters",
    "url": "https://api.jikan.moe/v4/top/characters?limit=10",
    "kind": "api",
    "desc": "Top anime/manga characters",
    "cat": "Anime, Manga & Comics"
  },
  {
    "name": "Jikan Seasons Now",
    "url": "https://api.jikan.moe/v4/seasons/now",
    "kind": "api",
    "desc": "Currently airing anime",
    "cat": "Anime, Manga & Comics"
  },
  {
    "name": "Kitsu Anime API",
    "url": "https://kitsu.io/api/edge/anime?page[limit]=10",
    "kind": "api",
    "desc": "Kitsu JSON:API anime catalog",
    "cat": "Anime, Manga & Comics"
  },
  {
    "name": "Kitsu Manga API",
    "url": "https://kitsu.io/api/edge/manga?page[limit]=10",
    "kind": "api",
    "desc": "Kitsu JSON:API manga catalog",
    "cat": "Anime, Manga & Comics"
  },
  {
    "name": "MangaDex API",
    "url": "https://api.mangadex.org/manga?limit=10",
    "kind": "api",
    "desc": "Open manga catalog metadata",
    "cat": "Anime, Manga & Comics"
  },
  {
    "name": "Nekos Best",
    "url": "https://nekos.best/api/v2/kitsune?amount=5",
    "kind": "api",
    "desc": "SFW anime art metadata",
    "cat": "Anime, Manga & Comics"
  },
  {
    "name": "Waifu Pics SFW",
    "url": "https://api.waifu.pics/sfw/neko",
    "kind": "api",
    "desc": "SFW anime image JSON",
    "cat": "Anime, Manga & Comics"
  },
  {
    "name": "AnimeChan Quotes",
    "url": "https://api.animechan.io/v1/quotes/random",
    "kind": "api",
    "desc": "Random anime quotes",
    "cat": "Anime, Manga & Comics"
  },
  {
    "name": "xkcd Latest",
    "url": "https://xkcd.com/info.0.json",
    "kind": "api",
    "desc": "Latest xkcd webcomic JSON",
    "cat": "Anime, Manga & Comics"
  },
  {
    "name": "Ghibli Films",
    "url": "https://ghibliapi.vercel.app/films",
    "kind": "api",
    "desc": "Studio Ghibli film catalog",
    "cat": "Anime, Manga & Comics"
  },
  {
    "name": "Ghibli People",
    "url": "https://ghibliapi.vercel.app/people",
    "kind": "api",
    "desc": "Studio Ghibli characters",
    "cat": "Anime, Manga & Comics"
  },
  {
    "name": "Ghibli Locations",
    "url": "https://ghibliapi.vercel.app/locations",
    "kind": "api",
    "desc": "Studio Ghibli worlds",
    "cat": "Anime, Manga & Comics"
  },
  {
    "name": "Anilist Docs",
    "url": "https://anilist.gitbook.io/anilist-apiv2-docs",
    "kind": "web",
    "desc": "AniList GraphQL API docs",
    "cat": "Anime, Manga & Comics"
  },
  {
    "name": "MangaUpdates API",
    "url": "https://api.mangaupdates.com/",
    "kind": "web",
    "desc": "Manga release database",
    "cat": "Anime, Manga & Comics"
  },
  {
    "name": "Shikimori API",
    "url": "https://shikimori.one/api/doc",
    "kind": "web",
    "desc": "Anime/manga community API",
    "cat": "Anime, Manga & Comics"
  },
  {
    "name": "NASA APOD",
    "url": "https://api.nasa.gov/planetary/apod?api_key=DEMO_KEY",
    "kind": "api",
    "desc": "Astronomy Picture of the Day",
    "cat": "Space & Science"
  },
  {
    "name": "NASA NeoWs",
    "url": "https://api.nasa.gov/neo/rest/v1/feed?api_key=DEMO_KEY",
    "kind": "api",
    "desc": "Near-Earth asteroids",
    "cat": "Space & Science"
  },
  {
    "name": "NASA Images",
    "url": "https://images-api.nasa.gov/search?q=nebula&media_type=image",
    "kind": "api",
    "desc": "NASA media library",
    "cat": "Space & Science"
  },
  {
    "name": "SpaceX Launches",
    "url": "https://api.spacexdata.com/v5/launches/latest",
    "kind": "api",
    "desc": "Latest SpaceX launch JSON",
    "cat": "Space & Science"
  },
  {
    "name": "SpaceX Rockets",
    "url": "https://api.spacexdata.com/v4/rockets",
    "kind": "api",
    "desc": "Rocket specs & history",
    "cat": "Space & Science"
  },
  {
    "name": "Spaceflight News",
    "url": "https://api.spaceflightnewsapi.net/v4/articles/?limit=10",
    "kind": "api",
    "desc": "Live space news feed",
    "cat": "Space & Science"
  },
  {
    "name": "Open Notify ISS",
    "url": "http://api.open-notify.org/iss-now.json",
    "kind": "api",
    "desc": "Current ISS coordinates",
    "cat": "Space & Science"
  },
  {
    "name": "Open Notify Astros",
    "url": "http://api.open-notify.org/astros.json",
    "kind": "api",
    "desc": "People currently in space",
    "cat": "Space & Science"
  },
  {
    "name": "Solar System OpenData",
    "url": "https://api.le-systeme-solaire.net/rest/bodies/",
    "kind": "api",
    "desc": "Planets & moons data",
    "cat": "Space & Science"
  },
  {
    "name": "Launch Library 2",
    "url": "https://ll.thespacedevs.com/2.2.0/launch/upcoming/?limit=5",
    "kind": "api",
    "desc": "Upcoming rocket launches",
    "cat": "Space & Science"
  },
  {
    "name": "USGS Earthquakes",
    "url": "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson",
    "kind": "api",
    "desc": "Live global seismic feed",
    "cat": "Space & Science"
  },
  {
    "name": "NCBI PubMed",
    "url": "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=sleep&retmode=json",
    "kind": "api",
    "desc": "Biomedical literature",
    "cat": "Space & Science"
  },
  {
    "name": "PubChem Compound",
    "url": "https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/caffeine/JSON",
    "kind": "api",
    "desc": "Chemical structures & data",
    "cat": "Space & Science"
  },
  {
    "name": "ChEMBL Molecule",
    "url": "https://www.ebi.ac.uk/chembl/api/data/molecule/CHEMBL25.json",
    "kind": "api",
    "desc": "Bioactive molecules DB",
    "cat": "Space & Science"
  },
  {
    "name": "iNaturalist Obs",
    "url": "https://api.inaturalist.org/v1/observations?per_page=10",
    "kind": "api",
    "desc": "Citizen science biodiversity",
    "cat": "Space & Science"
  },
  {
    "name": "GBIF Species",
    "url": "https://api.gbif.org/v1/species/search?q=vulpes&limit=5",
    "kind": "api",
    "desc": "Global biodiversity index",
    "cat": "Space & Science"
  },
  {
    "name": "Open Disease Stats",
    "url": "https://disease.sh/v3/covid-19/all",
    "kind": "api",
    "desc": "Global epidemiological data",
    "cat": "Space & Science"
  },
  {
    "name": "ClinicalTrials v2",
    "url": "https://clinicaltrials.gov/api/v2/studies?pageSize=5",
    "kind": "api",
    "desc": "Clinical trials registry",
    "cat": "Space & Science"
  },
  {
    "name": "Europe PMC",
    "url": "https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=fox&format=json&pageSize=5",
    "kind": "api",
    "desc": "Open life science papers",
    "cat": "Space & Science"
  },
  {
    "name": "UniProt Proteins",
    "url": "https://rest.uniprot.org/uniprotkb/search?query=kitsune&size=5&format=json",
    "kind": "api",
    "desc": "Protein knowledgebase",
    "cat": "Space & Science"
  },
  {
    "name": "Met Museum Objects",
    "url": "https://collectionapi.metmuseum.org/public/collection/v1/search?q=ukiyo-e",
    "kind": "api",
    "desc": "Metropolitan Museum of Art",
    "cat": "History, Art & Culture"
  },
  {
    "name": "Art Institute Chicago",
    "url": "https://api.artic.edu/api/v1/artworks?limit=10",
    "kind": "api",
    "desc": "Public-domain artworks",
    "cat": "History, Art & Culture"
  },
  {
    "name": "Cleveland Art",
    "url": "https://openaccess-api.clevelandart.org/api/artworks/?limit=10",
    "kind": "api",
    "desc": "CC0 museum collection",
    "cat": "History, Art & Culture"
  },
  {
    "name": "V&A Museum API",
    "url": "https://api.vam.ac.uk/v2/objects/search?q=japan&page_size=10",
    "kind": "api",
    "desc": "Victoria & Albert Museum",
    "cat": "History, Art & Culture"
  },
  {
    "name": "Smithsonian Open",
    "url": "https://www.si.edu/openaccess",
    "kind": "web",
    "desc": "Smithsonian open collections",
    "cat": "History, Art & Culture"
  },
  {
    "name": "Harvard Art Museums",
    "url": "https://harvardartmuseums.org/collections",
    "kind": "web",
    "desc": "Museum art archive",
    "cat": "History, Art & Culture"
  },
  {
    "name": "Europeana Portal",
    "url": "https://www.europeana.eu/en",
    "kind": "web",
    "desc": "European cultural heritage",
    "cat": "History, Art & Culture"
  },
  {
    "name": "LOC Digital",
    "url": "https://www.loc.gov/collections/?fo=json",
    "kind": "api",
    "desc": "Library of Congress JSON",
    "cat": "History, Art & Culture"
  },
  {
    "name": "Chrono History",
    "url": "https://history.muffinlabs.com/date",
    "kind": "api",
    "desc": "Events on today in history",
    "cat": "History, Art & Culture"
  },
  {
    "name": "British Museum",
    "url": "https://www.britishmuseum.org/collection",
    "kind": "web",
    "desc": "Historical artifacts",
    "cat": "History, Art & Culture"
  },
  {
    "name": "Rijksmuseum",
    "url": "https://www.rijksmuseum.nl/en/collection",
    "kind": "web",
    "desc": "Dutch Golden Age art",
    "cat": "History, Art & Culture"
  },
  {
    "name": "World Digital Lib",
    "url": "https://www.loc.gov/collections/world-digital-library/",
    "kind": "web",
    "desc": "Global manuscripts",
    "cat": "History, Art & Culture"
  },
  {
    "name": "Ancient History",
    "url": "https://www.worldhistory.org/",
    "kind": "web",
    "desc": "World History Encyclopedia",
    "cat": "History, Art & Culture"
  },
  {
    "name": "Sacred Texts",
    "url": "https://sacred-texts.com/",
    "kind": "web",
    "desc": "Mythology & folklore texts",
    "cat": "History, Art & Culture"
  },
  {
    "name": "Perseus Digital",
    "url": "https://www.perseus.tufts.edu/",
    "kind": "web",
    "desc": "Classical Greek & Latin",
    "cat": "History, Art & Culture"
  },
  {
    "name": "Project Perseus",
    "url": "https://www.perseids.org/",
    "kind": "web",
    "desc": "Open classical texts",
    "cat": "History, Art & Culture"
  },
  {
    "name": "GitHub Status",
    "url": "https://www.githubstatus.com/api/v2/status.json",
    "kind": "api",
    "desc": "GitHub uptime JSON",
    "cat": "Dev, Code & Tools"
  },
  {
    "name": "GitHub Repos Search",
    "url": "https://api.github.com/search/repositories?q=reader&per_page=10",
    "kind": "api",
    "desc": "Public repository search",
    "cat": "Dev, Code & Tools"
  },
  {
    "name": "HackerNews Top",
    "url": "https://hacker-news.firebaseio.com/v0/topstories.json",
    "kind": "api",
    "desc": "Live HN top story IDs",
    "cat": "Dev, Code & Tools"
  },
  {
    "name": "HN Algolia Search",
    "url": "https://hn.algolia.com/api/v1/search?query=browser&hitsPerPage=10",
    "kind": "api",
    "desc": "Fast HN full-text search",
    "cat": "Dev, Code & Tools"
  },
  {
    "name": "Dev.to Articles",
    "url": "https://dev.to/api/articles?per_page=10",
    "kind": "api",
    "desc": "Developer blog feed",
    "cat": "Dev, Code & Tools"
  },
  {
    "name": "NPM Registry",
    "url": "https://registry.npmjs.org/vite",
    "kind": "api",
    "desc": "JavaScript package metadata",
    "cat": "Dev, Code & Tools"
  },
  {
    "name": "PyPI Package JSON",
    "url": "https://pypi.org/pypi/requests/json",
    "kind": "api",
    "desc": "Python package metadata",
    "cat": "Dev, Code & Tools"
  },
  {
    "name": "Crates.io Rust",
    "url": "https://crates.io/api/v1/crates?per_page=5",
    "kind": "api",
    "desc": "Rust crate registry",
    "cat": "Dev, Code & Tools"
  },
  {
    "name": "MDN Web Docs",
    "url": "https://developer.mozilla.org/en-US/",
    "kind": "web",
    "desc": "Web platform reference",
    "cat": "Dev, Code & Tools"
  },
  {
    "name": "Can I Use",
    "url": "https://caniuse.com/",
    "kind": "web",
    "desc": "Browser support tables",
    "cat": "Dev, Code & Tools"
  },
  {
    "name": "JSONPlaceholder",
    "url": "https://jsonplaceholder.typicode.com/posts?_limit=10",
    "kind": "api",
    "desc": "Mock REST API for testing",
    "cat": "Dev, Code & Tools"
  },
  {
    "name": "HTTPBin GET",
    "url": "https://httpbin.org/get",
    "kind": "api",
    "desc": "HTTP request inspector",
    "cat": "Dev, Code & Tools"
  },
  {
    "name": "IPify JSON",
    "url": "https://api.ipify.org?format=json",
    "kind": "api",
    "desc": "Public IP lookup",
    "cat": "Dev, Code & Tools"
  },
  {
    "name": "RandomUser API",
    "url": "https://randomuser.me/api/?results=5",
    "kind": "api",
    "desc": "Mock profile generator",
    "cat": "Dev, Code & Tools"
  },
  {
    "name": "Open Source Licenses",
    "url": "https://api.github.com/licenses",
    "kind": "api",
    "desc": "SPDX license list",
    "cat": "Dev, Code & Tools"
  },
  {
    "name": "CDNJS Libraries",
    "url": "https://api.cdnjs.com/libraries?limit=10",
    "kind": "api",
    "desc": "Frontend CDN index",
    "cat": "Dev, Code & Tools"
  },
  {
    "name": "Go Pkg Dev",
    "url": "https://pkg.go.dev/",
    "kind": "web",
    "desc": "Go module documentation",
    "cat": "Dev, Code & Tools"
  },
  {
    "name": "Cloudflare Radar",
    "url": "https://radar.cloudflare.com/",
    "kind": "web",
    "desc": "Global internet trends",
    "cat": "Dev, Code & Tools"
  },
  {
    "name": "Public APIs List",
    "url": "https://github.com/public-apis/public-apis",
    "kind": "web",
    "desc": "Community API directory",
    "cat": "Dev, Code & Tools"
  },
  {
    "name": "Free-for-Dev",
    "url": "https://free-for.dev/",
    "kind": "web",
    "desc": "Free developer tiers",
    "cat": "Dev, Code & Tools"
  },
  {
    "name": "Open-Meteo Weather",
    "url": "https://api.open-meteo.com/v1/forecast?latitude=35.68&longitude=139.69&current_weather=true",
    "kind": "api",
    "desc": "Global weather no-key API",
    "cat": "Finance, Weather & Geo"
  },
  {
    "name": "Open-Meteo Air",
    "url": "https://air-quality-api.open-meteo.com/v1/air-quality?latitude=35.68&longitude=139.69&hourly=pm10",
    "kind": "api",
    "desc": "Air quality forecast",
    "cat": "Finance, Weather & Geo"
  },
  {
    "name": "REST Countries",
    "url": "https://restcountries.com/v3.1/name/japan",
    "kind": "api",
    "desc": "Country flags, capitals & pop",
    "cat": "Finance, Weather & Geo"
  },
  {
    "name": "Frankfurter FX",
    "url": "https://api.frankfurter.app/latest?from=USD&to=JPY,EUR,GBP",
    "kind": "api",
    "desc": "ECB currency exchange rates",
    "cat": "Finance, Weather & Geo"
  },
  {
    "name": "CoinGecko Prices",
    "url": "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum&vs_currencies=usd",
    "kind": "api",
    "desc": "Live crypto prices JSON",
    "cat": "Finance, Weather & Geo"
  },
  {
    "name": "Coinbase Spot",
    "url": "https://api.coinbase.com/v2/prices/BTC-USD/spot",
    "kind": "api",
    "desc": "Spot exchange rate",
    "cat": "Finance, Weather & Geo"
  },
  {
    "name": "World Bank API",
    "url": "https://api.worldbank.org/v2/country/JPN/indicator/SP.POP.TOTL?format=json",
    "kind": "api",
    "desc": "Global economic indicators",
    "cat": "Finance, Weather & Geo"
  },
  {
    "name": "US Treasury Debt",
    "url": "https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v2/accounting/od/debt_to_penny?page[size]=5",
    "kind": "api",
    "desc": "US federal fiscal data",
    "cat": "Finance, Weather & Geo"
  },
  {
    "name": "Nominatim OSM",
    "url": "https://nominatim.openstreetmap.org/search?q=Kyoto&format=json&limit=3",
    "kind": "api",
    "desc": "OpenStreetMap geocoding",
    "cat": "Finance, Weather & Geo"
  },
  {
    "name": "OpenStreetMap",
    "url": "https://www.openstreetmap.org/",
    "kind": "web",
    "desc": "Collaborative world map",
    "cat": "Finance, Weather & Geo"
  },
  {
    "name": "Sunrise Sunset",
    "url": "https://api.sunrise-sunset.org/json?lat=35.68&lng=139.69&formatted=0",
    "kind": "api",
    "desc": "Solar times by lat/lng",
    "cat": "Finance, Weather & Geo"
  },
  {
    "name": "US Zippopotam",
    "url": "https://api.zippopotam.us/us/10001",
    "kind": "api",
    "desc": "Postal code lookup",
    "cat": "Finance, Weather & Geo"
  },
  {
    "name": "TimeAPI Tokyo",
    "url": "https://timeapi.io/api/Time/current/zone?timeZone=Asia/Tokyo",
    "kind": "api",
    "desc": "World timezone JSON",
    "cat": "Finance, Weather & Geo"
  },
  {
    "name": "Nager Public Holidays",
    "url": "https://date.nager.at/api/v3/PublicHolidays/2026/US",
    "kind": "api",
    "desc": "Global public holidays",
    "cat": "Finance, Weather & Geo"
  },
  {
    "name": "wttr.in Weather",
    "url": "https://wttr.in/Tokyo?format=j1",
    "kind": "api",
    "desc": "Fast JSON weather report",
    "cat": "Finance, Weather & Geo"
  },
  {
    "name": "BigDataCloud Geo",
    "url": "https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=35.68&longitude=139.69",
    "kind": "api",
    "desc": "Reverse geocoding",
    "cat": "Finance, Weather & Geo"
  },
  {
    "name": "Open-Meteo Tokyo",
    "url": "https://api.open-meteo.com/v1/forecast?latitude=35.6762&longitude=139.6503&current_weather=true",
    "kind": "api",
    "desc": "Tokyo weather",
    "cat": "Finance, Weather & Geo"
  },
  {
    "name": "Open-Meteo Kyoto",
    "url": "https://api.open-meteo.com/v1/forecast?latitude=35.0116&longitude=135.7681&current_weather=true",
    "kind": "api",
    "desc": "Kyoto weather",
    "cat": "Finance, Weather & Geo"
  },
  {
    "name": "Open-Meteo NYC",
    "url": "https://api.open-meteo.com/v1/forecast?latitude=40.7128&longitude=-74.006&current_weather=true",
    "kind": "api",
    "desc": "New York weather",
    "cat": "Finance, Weather & Geo"
  },
  {
    "name": "Open-Meteo London",
    "url": "https://api.open-meteo.com/v1/forecast?latitude=51.5072&longitude=-0.1276&current_weather=true",
    "kind": "api",
    "desc": "London weather",
    "cat": "Finance, Weather & Geo"
  },
  {
    "name": "Open-Meteo Paris",
    "url": "https://api.open-meteo.com/v1/forecast?latitude=48.8566&longitude=2.3522&current_weather=true",
    "kind": "api",
    "desc": "Paris weather",
    "cat": "Finance, Weather & Geo"
  },
  {
    "name": "Open-Meteo Seoul",
    "url": "https://api.open-meteo.com/v1/forecast?latitude=37.5665&longitude=126.978&current_weather=true",
    "kind": "api",
    "desc": "Seoul weather",
    "cat": "Finance, Weather & Geo"
  },
  {
    "name": "Open-Meteo Sydney",
    "url": "https://api.open-meteo.com/v1/forecast?latitude=-33.8688&longitude=151.2093&current_weather=true",
    "kind": "api",
    "desc": "Sydney weather",
    "cat": "Finance, Weather & Geo"
  },
  {
    "name": "Open-Meteo Berlin",
    "url": "https://api.open-meteo.com/v1/forecast?latitude=52.52&longitude=13.405&current_weather=true",
    "kind": "api",
    "desc": "Berlin weather",
    "cat": "Finance, Weather & Geo"
  },
  {
    "name": "Open-Meteo Toronto",
    "url": "https://api.open-meteo.com/v1/forecast?latitude=43.6532&longitude=-79.3832&current_weather=true",
    "kind": "api",
    "desc": "Toronto weather",
    "cat": "Finance, Weather & Geo"
  },
  {
    "name": "Open-Meteo SF",
    "url": "https://api.open-meteo.com/v1/forecast?latitude=37.7749&longitude=-122.4194&current_weather=true",
    "kind": "api",
    "desc": "San Francisco weather",
    "cat": "Finance, Weather & Geo"
  },
  {
    "name": "Open-Meteo Reykjavik",
    "url": "https://api.open-meteo.com/v1/forecast?latitude=64.1466&longitude=-21.9426&current_weather=true",
    "kind": "api",
    "desc": "Reykjavik weather",
    "cat": "Finance, Weather & Geo"
  },
  {
    "name": "Open-Meteo Singapore",
    "url": "https://api.open-meteo.com/v1/forecast?latitude=1.3521&longitude=103.8198&current_weather=true",
    "kind": "api",
    "desc": "Singapore weather",
    "cat": "Finance, Weather & Geo"
  },
  {
    "name": "Free Dictionary",
    "url": "https://api.dictionaryapi.dev/api/v2/entries/en/serendipity",
    "kind": "api",
    "desc": "Definitions & phonetics",
    "cat": "Language, Music, Food & Fun"
  },
  {
    "name": "Datamuse Rhymes",
    "url": "https://api.datamuse.com/words?rel_rhy=moon&max=15",
    "kind": "api",
    "desc": "Word rhymes & associations",
    "cat": "Language, Music, Food & Fun"
  },
  {
    "name": "Random Word API",
    "url": "https://random-word-api.herokuapp.com/word?number=5",
    "kind": "api",
    "desc": "Creative writing sparks",
    "cat": "Language, Music, Food & Fun"
  },
  {
    "name": "Lyrics.ovh",
    "url": "https://api.lyrics.ovh/v1/Coldplay/Yellow",
    "kind": "api",
    "desc": "Song lyrics JSON",
    "cat": "Language, Music, Food & Fun"
  },
  {
    "name": "iTunes Search",
    "url": "https://itunes.apple.com/search?term=joe+hisaishi&limit=10",
    "kind": "api",
    "desc": "Music & podcast search",
    "cat": "Language, Music, Food & Fun"
  },
  {
    "name": "MusicBrainz Artists",
    "url": "https://musicbrainz.org/ws/2/artist/?query=nujabes&fmt=json&limit=5",
    "kind": "api",
    "desc": "Open music encyclopedia",
    "cat": "Language, Music, Food & Fun"
  },
  {
    "name": "Radio Browser",
    "url": "https://de1.api.radio-browser.info/json/stations/topvote/10",
    "kind": "api",
    "desc": "Global live internet radio",
    "cat": "Language, Music, Food & Fun"
  },
  {
    "name": "TheMealDB Random",
    "url": "https://www.themealdb.com/api/json/v1/1/random.php",
    "kind": "api",
    "desc": "Random meal recipes",
    "cat": "Language, Music, Food & Fun"
  },
  {
    "name": "TheMealDB Search",
    "url": "https://www.themealdb.com/api/json/v1/1/search.php?s=ramen",
    "kind": "api",
    "desc": "Search recipes by name",
    "cat": "Language, Music, Food & Fun"
  },
  {
    "name": "TheCocktailDB",
    "url": "https://www.thecocktaildb.com/api/json/v1/1/random.php",
    "kind": "api",
    "desc": "Random drink recipes",
    "cat": "Language, Music, Food & Fun"
  },
  {
    "name": "Open Food Facts",
    "url": "https://world.openfoodfacts.org/api/v0/product/737628064502.json",
    "kind": "api",
    "desc": "Nutrition & ingredients",
    "cat": "Language, Music, Food & Fun"
  },
  {
    "name": "Open Trivia DB",
    "url": "https://opentdb.com/api.php?amount=10",
    "kind": "api",
    "desc": "Trivia questions JSON",
    "cat": "Language, Music, Food & Fun"
  },
  {
    "name": "PokeAPI Pikachu",
    "url": "https://pokeapi.co/api/v2/pokemon/pikachu",
    "kind": "api",
    "desc": "Complete Pokémon data",
    "cat": "Language, Music, Food & Fun"
  },
  {
    "name": "Dog CEO Random",
    "url": "https://dog.ceo/api/breeds/image/random",
    "kind": "api",
    "desc": "Random dog images",
    "cat": "Language, Music, Food & Fun"
  },
  {
    "name": "Cat Fact API",
    "url": "https://catfact.ninja/fact",
    "kind": "api",
    "desc": "Random cat facts",
    "cat": "Language, Music, Food & Fun"
  },
  {
    "name": "Fox Image API",
    "url": "https://randomfox.ca/floof/",
    "kind": "api",
    "desc": "Random kitsune/fox photos",
    "cat": "Language, Music, Food & Fun"
  },
  {
    "name": "Official Joke API",
    "url": "https://official-joke-api.appspot.com/random_joke",
    "kind": "api",
    "desc": "Quick light jokes",
    "cat": "Language, Music, Food & Fun"
  },
  {
    "name": "Deck of Cards",
    "url": "https://deckofcardsapi.com/api/deck/new/shuffle/?deck_count=1",
    "kind": "api",
    "desc": "Virtual card decks",
    "cat": "Language, Music, Food & Fun"
  },
  {
    "name": "Scryfall MTG",
    "url": "https://api.scryfall.com/cards/random",
    "kind": "api",
    "desc": "Magic card database",
    "cat": "Language, Music, Food & Fun"
  },
  {
    "name": "Chess.com Player",
    "url": "https://api.chess.com/pub/player/hikaru/stats",
    "kind": "api",
    "desc": "Public chess stats",
    "cat": "Language, Music, Food & Fun"
  },
  {
    "name": "Lichess TV",
    "url": "https://lichess.org/api/tv/channels",
    "kind": "api",
    "desc": "Live open chess games",
    "cat": "Language, Music, Food & Fun"
  },
  {
    "name": "TVMaze Search",
    "url": "https://api.tvmaze.com/search/shows?q=mushishi",
    "kind": "api",
    "desc": "TV show schedules & info",
    "cat": "Language, Music, Food & Fun"
  },
  {
    "name": "Hacker News New",
    "url": "https://hacker-news.firebaseio.com/v0/newstories.json",
    "kind": "api",
    "desc": "HN newest story IDs",
    "cat": "News, Media & Journals"
  },
  {
    "name": "Hacker News Best",
    "url": "https://hacker-news.firebaseio.com/v0/beststories.json",
    "kind": "api",
    "desc": "HN highest-ranked stories",
    "cat": "News, Media & Journals"
  },
  {
    "name": "Hacker News Ask",
    "url": "https://hacker-news.firebaseio.com/v0/askstories.json",
    "kind": "api",
    "desc": "Ask HN discussions",
    "cat": "News, Media & Journals"
  },
  {
    "name": "Hacker News Show",
    "url": "https://hacker-news.firebaseio.com/v0/showstories.json",
    "kind": "api",
    "desc": "Show HN launches",
    "cat": "News, Media & Journals"
  },
  {
    "name": "HN Algolia Search",
    "url": "https://hn.algolia.com/api/v1/search?query=kitsune&tags=story",
    "kind": "api",
    "desc": "Full-text Hacker News search",
    "cat": "News, Media & Journals"
  },
  {
    "name": "Lobsters Hottest",
    "url": "https://lobste.rs/hottest.json",
    "kind": "api",
    "desc": "Computing community stories",
    "cat": "News, Media & Journals"
  },
  {
    "name": "Lobsters Newest",
    "url": "https://lobste.rs/newest.json",
    "kind": "api",
    "desc": "Newest Lobsters links",
    "cat": "News, Media & Journals"
  },
  {
    "name": "DEV.to Articles",
    "url": "https://dev.to/api/articles?top=7&per_page=25",
    "kind": "api",
    "desc": "Top developer articles",
    "cat": "News, Media & Journals"
  },
  {
    "name": "DEV.to Tags",
    "url": "https://dev.to/api/tags?per_page=30",
    "kind": "api",
    "desc": "Popular dev topics",
    "cat": "News, Media & Journals"
  },
  {
    "name": "Spaceflight News",
    "url": "https://api.spaceflightnewsapi.net/v4/articles/?limit=20",
    "kind": "api",
    "desc": "Live spaceflight articles",
    "cat": "News, Media & Journals"
  },
  {
    "name": "Spaceflight Blogs",
    "url": "https://api.spaceflightnewsapi.net/v4/blogs/?limit=15",
    "kind": "api",
    "desc": "Space engineering blogs",
    "cat": "News, Media & Journals"
  },
  {
    "name": "Spaceflight Reports",
    "url": "https://api.spaceflightnewsapi.net/v4/reports/?limit=15",
    "kind": "api",
    "desc": "Launch & mission reports",
    "cat": "News, Media & Journals"
  },
  {
    "name": "GDELT News API",
    "url": "https://api.gdeltproject.org/api/v2/doc/doc?query=technology&mode=artlist&maxrecords=20&format=json",
    "kind": "api",
    "desc": "Global news index search",
    "cat": "News, Media & Journals"
  },
  {
    "name": "BBC News World",
    "url": "https://www.bbc.com/news/world",
    "kind": "web",
    "desc": "Global news headlines",
    "cat": "News, Media & Journals"
  },
  {
    "name": "NPR News",
    "url": "https://text.npr.org/",
    "kind": "web",
    "desc": "Fast text-only NPR news",
    "cat": "News, Media & Journals"
  },
  {
    "name": "CNN Lite",
    "url": "https://lite.cnn.com/",
    "kind": "web",
    "desc": "Lightweight text-only news",
    "cat": "News, Media & Journals"
  },
  {
    "name": "Quanta Magazine",
    "url": "https://www.quantamagazine.org/",
    "kind": "web",
    "desc": "Math, physics & CS journalism",
    "cat": "News, Media & Journals"
  },
  {
    "name": "Ars Technica",
    "url": "https://arstechnica.com/",
    "kind": "web",
    "desc": "Tech, science & policy news",
    "cat": "News, Media & Journals"
  },
  {
    "name": "MIT Tech Review",
    "url": "https://www.technologyreview.com/",
    "kind": "web",
    "desc": "Emerging tech reporting",
    "cat": "News, Media & Journals"
  },
  {
    "name": "The Public Domain Review",
    "url": "https://publicdomainreview.org/",
    "kind": "web",
    "desc": "Essays on curious history",
    "cat": "News, Media & Journals"
  },
  {
    "name": "Aeon Essays",
    "url": "https://aeon.co/",
    "kind": "web",
    "desc": "Long-form ideas & philosophy",
    "cat": "News, Media & Journals"
  },
  {
    "name": "Marginalia Search",
    "url": "https://search.marginalia.nu/",
    "kind": "web",
    "desc": "Independent small-web index",
    "cat": "News, Media & Journals"
  },
  {
    "name": "OpenAlex Works",
    "url": "https://api.openalex.org/works?search=attention+is+all+you+need&per-page=10",
    "kind": "api",
    "desc": "Scholarly papers metadata",
    "cat": "Science, Bio & Health"
  },
  {
    "name": "OpenAlex Authors",
    "url": "https://api.openalex.org/authors?search=yoshua+bengio&per-page=5",
    "kind": "api",
    "desc": "Researcher profiles & cites",
    "cat": "Science, Bio & Health"
  },
  {
    "name": "OpenAlex Sources",
    "url": "https://api.openalex.org/sources?search=nature&per-page=10",
    "kind": "api",
    "desc": "Journals & venues index",
    "cat": "Science, Bio & Health"
  },
  {
    "name": "Crossref Works",
    "url": "https://api.crossref.org/works?query=machine+learning&rows=10",
    "kind": "api",
    "desc": "DOI & citation metadata",
    "cat": "Science, Bio & Health"
  },
  {
    "name": "Semantic Scholar",
    "url": "https://api.semanticscholar.org/graph/v1/paper/search?query=transformer&limit=10&fields=title,year,citationCount,authors",
    "kind": "api",
    "desc": "Paper search & citation graph",
    "cat": "Science, Bio & Health"
  },
  {
    "name": "Europe PMC Search",
    "url": "https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=crispr&format=json&pageSize=10",
    "kind": "api",
    "desc": "Biomedical open-access papers",
    "cat": "Science, Bio & Health"
  },
  {
    "name": "PubMed E-Search",
    "url": "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=neuroscience&retmode=json&retmax=10",
    "kind": "api",
    "desc": "NCBI PubMed ID search",
    "cat": "Science, Bio & Health"
  },
  {
    "name": "bioRxiv Recent",
    "url": "https://api.biorxiv.org/details/biorxiv/2025-01-01/2025-01-03/0",
    "kind": "api",
    "desc": "Biology preprints feed",
    "cat": "Science, Bio & Health"
  },
  {
    "name": "medRxiv Recent",
    "url": "https://api.medrxiv.org/details/medrxiv/2025-01-01/2025-01-03/0",
    "kind": "api",
    "desc": "Medical preprints feed",
    "cat": "Science, Bio & Health"
  },
  {
    "name": "ClinicalTrials.gov",
    "url": "https://clinicaltrials.gov/api/v2/studies?query.cond=sleep&pageSize=10",
    "kind": "api",
    "desc": "Clinical trials registry v2",
    "cat": "Science, Bio & Health"
  },
  {
    "name": "OpenFDA Drug Labels",
    "url": "https://api.fda.gov/drug/label.json?search=openfda.brand_name:ibuprofen&limit=3",
    "kind": "api",
    "desc": "FDA drug labeling data",
    "cat": "Science, Bio & Health"
  },
  {
    "name": "OpenFDA Food Recalls",
    "url": "https://api.fda.gov/food/enforcement.json?limit=10",
    "kind": "api",
    "desc": "FDA enforcement & recalls",
    "cat": "Science, Bio & Health"
  },
  {
    "name": "PubChem Compound",
    "url": "https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/caffeine/property/MolecularFormula,MolecularWeight,IUPACName/JSON",
    "kind": "api",
    "desc": "Chemical structures & props",
    "cat": "Science, Bio & Health"
  },
  {
    "name": "ChEMBL Molecules",
    "url": "https://www.ebi.ac.uk/chembl/api/data/molecule.json?pref_name__icontains=aspirin&limit=5",
    "kind": "api",
    "desc": "Bioactive drug molecules",
    "cat": "Science, Bio & Health"
  },
  {
    "name": "UniProt Search",
    "url": "https://rest.uniprot.org/uniprotkb/search?query=insulin+AND+organism_id:9606&size=5&format=json",
    "kind": "api",
    "desc": "Protein knowledgebase API",
    "cat": "Science, Bio & Health"
  },
  {
    "name": "RCSB PDB Search",
    "url": "https://data.rcsb.org/rest/v1/core/entry/4HHB",
    "kind": "api",
    "desc": "3D protein structure entry",
    "cat": "Science, Bio & Health"
  },
  {
    "name": "AlphaFold DB Entry",
    "url": "https://alphafold.ebi.ac.uk/api/prediction/P01308",
    "kind": "api",
    "desc": "Predicted 3D protein models",
    "cat": "Science, Bio & Health"
  },
  {
    "name": "Ensembl Lookup",
    "url": "https://rest.ensembl.org/lookup/symbol/homo_sapiens/BRCA2?content-type=application/json",
    "kind": "api",
    "desc": "Gene & genome metadata",
    "cat": "Science, Bio & Health"
  },
  {
    "name": "Reactome Pathways",
    "url": "https://reactome.org/ContentService/search/query?query=glycolysis&cluster=true",
    "kind": "api",
    "desc": "Biological pathways API",
    "cat": "Science, Bio & Health"
  },
  {
    "name": "QuickGO Terms",
    "url": "https://www.ebi.ac.uk/QuickGO/services/ontology/go/search?query=mitosis&limit=10",
    "kind": "api",
    "desc": "Gene Ontology lookup",
    "cat": "Science, Bio & Health"
  },
  {
    "name": "Open Targets GraphQL",
    "url": "https://api.platform.opentargets.org/api/v4/graphql",
    "kind": "api",
    "desc": "Drug target associations",
    "cat": "Science, Bio & Health"
  },
  {
    "name": "Zenodo Open Records",
    "url": "https://zenodo.org/api/records?q=astronomy&size=10",
    "kind": "api",
    "desc": "Open research datasets",
    "cat": "Science, Bio & Health"
  },
  {
    "name": "NOAA Space Weather",
    "url": "https://services.swpc.noaa.gov/products/alerts.json",
    "kind": "api",
    "desc": "Solar & geomagnetic alerts",
    "cat": "Science, Bio & Health"
  },
  {
    "name": "USGS Earthquakes M4.5+",
    "url": "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_week.geojson",
    "kind": "api",
    "desc": "Major quakes (7 days)",
    "cat": "Science, Bio & Health"
  },
  {
    "name": "Launch Library 2",
    "url": "https://ll.thespacedevs.com/2.2.0/launch/upcoming/?limit=10",
    "kind": "api",
    "desc": "Upcoming rocket launches",
    "cat": "Science, Bio & Health"
  },
  {
    "name": "Where The ISS At",
    "url": "https://api.wheretheiss.at/v1/satellites/25544",
    "kind": "api",
    "desc": "Live ISS coordinates",
    "cat": "Science, Bio & Health"
  },
  {
    "name": "iNaturalist Observations",
    "url": "https://api.inaturalist.org/v1/observations?per_page=10&order_by=votes",
    "kind": "api",
    "desc": "Citizen science biodiversity",
    "cat": "Science, Bio & Health"
  },
  {
    "name": "GBIF Species Search",
    "url": "https://api.gbif.org/v1/species/search?q=vulpes&limit=10",
    "kind": "api",
    "desc": "Global biodiversity index",
    "cat": "Science, Bio & Health"
  },
  {
    "name": "Internet Archive Search",
    "url": "https://archive.org/advancedsearch.php?q=mediatype:texts+AND+japan&fl[]=identifier,title,creator,year&rows=15&output=json",
    "kind": "api",
    "desc": "Search millions of archives",
    "cat": "Archives, Museums & Film"
  },
  {
    "name": "Wayback Availability",
    "url": "https://archive.org/wayback/available?url=wikipedia.org",
    "kind": "api",
    "desc": "Check web archive snapshots",
    "cat": "Archives, Museums & Film"
  },
  {
    "name": "Library of Congress",
    "url": "https://www.loc.gov/search/?q=ukiyo-e&fo=json&c=10",
    "kind": "api",
    "desc": "US national library JSON",
    "cat": "Archives, Museums & Film"
  },
  {
    "name": "Chronicling America",
    "url": "https://chroniclingamerica.loc.gov/search/titles/results/?terms=chicago&format=json&rows=10",
    "kind": "api",
    "desc": "Historic US newspapers",
    "cat": "Archives, Museums & Film"
  },
  {
    "name": "Art Institute of Chicago",
    "url": "https://api.artic.edu/api/v1/artworks/search?q=monet&limit=10&fields=id,title,artist_title,date_display",
    "kind": "api",
    "desc": "Chicago museum artworks",
    "cat": "Archives, Museums & Film"
  },
  {
    "name": "Cleveland Museum of Art",
    "url": "https://openaccess-api.clevelandart.org/api/artworks/?q=samurai&limit=10",
    "kind": "api",
    "desc": "Open-access art collection",
    "cat": "Archives, Museums & Film"
  },
  {
    "name": "Met Museum Search",
    "url": "https://collectionapi.metmuseum.org/public/collection/v1/search?q=woodblock&hasImages=true",
    "kind": "api",
    "desc": "Metropolitan Museum IDs",
    "cat": "Archives, Museums & Film"
  },
  {
    "name": "Met Museum Object",
    "url": "https://collectionapi.metmuseum.org/public/collection/v1/objects/45434",
    "kind": "api",
    "desc": "Great Wave artwork JSON",
    "cat": "Archives, Museums & Film"
  },
  {
    "name": "V&A Museum API",
    "url": "https://api.vam.ac.uk/v2/objects/search?q=kimono&page_size=10",
    "kind": "api",
    "desc": "Victoria & Albert collection",
    "cat": "Archives, Museums & Film"
  },
  {
    "name": "Wikimedia Commons API",
    "url": "https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=kyoto&gsrnamespace=6&gsrlimit=10&prop=imageinfo&iiprop=url&format=json",
    "kind": "api",
    "desc": "Free media & photos",
    "cat": "Archives, Museums & Film"
  },
  {
    "name": "Standard Ebooks",
    "url": "https://standardebooks.org/ebooks",
    "kind": "web",
    "desc": "Finely formatted PD books",
    "cat": "Archives, Museums & Film"
  },
  {
    "name": "Project Gutenberg Top",
    "url": "https://www.gutenberg.org/browse/scores/top",
    "kind": "web",
    "desc": "Most downloaded PD ebooks",
    "cat": "Archives, Museums & Film"
  },
  {
    "name": "Open Library Trending",
    "url": "https://openlibrary.org/trending/daily.json?limit=15",
    "kind": "api",
    "desc": "Trending books today",
    "cat": "Archives, Museums & Film"
  },
  {
    "name": "Open Library Subjects",
    "url": "https://openlibrary.org/subjects/science_fiction.json?limit=15",
    "kind": "api",
    "desc": "Browse books by subject",
    "cat": "Archives, Museums & Film"
  },
  {
    "name": "TVMaze Schedule US",
    "url": "https://api.tvmaze.com/schedule?country=US",
    "kind": "api",
    "desc": "Today TV broadcast schedule",
    "cat": "Archives, Museums & Film"
  },
  {
    "name": "SWAPI Star Wars",
    "url": "https://swapi.info/api/films",
    "kind": "api",
    "desc": "Star Wars films & lore",
    "cat": "Archives, Museums & Film"
  },
  {
    "name": "MusicBrainz Search",
    "url": "https://musicbrainz.org/ws/2/artist/?query=joe+hisaishi&fmt=json&limit=10",
    "kind": "api",
    "desc": "Open music encyclopedia",
    "cat": "Music, Games & Sports"
  },
  {
    "name": "iTunes Music Search",
    "url": "https://itunes.apple.com/search?term=city+pop&entity=album&limit=12",
    "kind": "api",
    "desc": "Albums, artists & previews",
    "cat": "Music, Games & Sports"
  },
  {
    "name": "Radio Browser Top",
    "url": "https://de1.api.radio-browser.info/json/stations/topvote/20",
    "kind": "api",
    "desc": "Global live radio stations",
    "cat": "Music, Games & Sports"
  },
  {
    "name": "Radio Browser LoFi",
    "url": "https://de1.api.radio-browser.info/json/stations/bytag/lofi?limit=15",
    "kind": "api",
    "desc": "Lo-fi streaming stations",
    "cat": "Music, Games & Sports"
  },
  {
    "name": "LRCLIB Lyrics Search",
    "url": "https://lrclib.net/api/search?q=blue+in+green",
    "kind": "api",
    "desc": "Synced & plain song lyrics",
    "cat": "Music, Games & Sports"
  },
  {
    "name": "FreeToGame PC List",
    "url": "https://www.freetogame.com/api/games?platform=pc",
    "kind": "api",
    "desc": "Free-to-play PC games",
    "cat": "Music, Games & Sports"
  },
  {
    "name": "CheapShark Deals",
    "url": "https://www.cheapshark.com/api/1.0/deals?storeID=1&upperPrice=15&pageSize=15",
    "kind": "api",
    "desc": "PC game store discounts",
    "cat": "Music, Games & Sports"
  },
  {
    "name": "PokéAPI Pokemon",
    "url": "https://pokeapi.co/api/v2/pokemon?limit=20",
    "kind": "api",
    "desc": "Pokemon species & stats",
    "cat": "Music, Games & Sports"
  },
  {
    "name": "YGOPRODeck Cards",
    "url": "https://db.ygoprodeck.com/api/v7/cardinfo.php?fname=magician&num=10&offset=0",
    "kind": "api",
    "desc": "Yu-Gi-Oh! card database",
    "cat": "Music, Games & Sports"
  },
  {
    "name": "OpenDota Pro Matches",
    "url": "https://api.opendota.com/api/proMatches",
    "kind": "api",
    "desc": "Dota 2 pro match feed",
    "cat": "Music, Games & Sports"
  },
  {
    "name": "OpenDota Heroes",
    "url": "https://api.opendota.com/api/heroes",
    "kind": "api",
    "desc": "Dota 2 hero metadata",
    "cat": "Music, Games & Sports"
  },
  {
    "name": "Lichess Puzzles Daily",
    "url": "https://lichess.org/api/puzzle/daily",
    "kind": "api",
    "desc": "Daily chess puzzle",
    "cat": "Music, Games & Sports"
  },
  {
    "name": "Lichess Top Bullet",
    "url": "https://lichess.org/api/player/top/10/bullet",
    "kind": "api",
    "desc": "Top Lichess bullet players",
    "cat": "Music, Games & Sports"
  },
  {
    "name": "Jolpica F1 Current",
    "url": "https://api.jolpi.ca/ergast/f1/current.json",
    "kind": "api",
    "desc": "Formula 1 race calendar",
    "cat": "Music, Games & Sports"
  },
  {
    "name": "Jolpica F1 Standings",
    "url": "https://api.jolpi.ca/ergast/f1/current/driverStandings.json",
    "kind": "api",
    "desc": "Live F1 driver standings",
    "cat": "Music, Games & Sports"
  },
  {
    "name": "ESPN NBA Scoreboard",
    "url": "https://site.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard",
    "kind": "api",
    "desc": "Live NBA scores JSON",
    "cat": "Music, Games & Sports"
  },
  {
    "name": "ESPN NFL Scoreboard",
    "url": "https://site.api.espn.com/apis/site/v2/sports/football/nfl/scoreboard",
    "kind": "api",
    "desc": "Live NFL scores JSON",
    "cat": "Music, Games & Sports"
  },
  {
    "name": "ESPN MLB Scoreboard",
    "url": "https://site.api.espn.com/apis/site/v2/sports/baseball/mlb/scoreboard",
    "kind": "api",
    "desc": "Live MLB scores JSON",
    "cat": "Music, Games & Sports"
  },
  {
    "name": "ESPN NHL Scoreboard",
    "url": "https://site.api.espn.com/apis/site/v2/sports/hockey/nhl/scoreboard",
    "kind": "api",
    "desc": "Live NHL scores JSON",
    "cat": "Music, Games & Sports"
  },
  {
    "name": "ESPN Soccer EPL",
    "url": "https://site.api.espn.com/apis/site/v2/sports/soccer/eng.1/scoreboard",
    "kind": "api",
    "desc": "Premier League scoreboard",
    "cat": "Music, Games & Sports"
  },
  {
    "name": "MLB Stats Teams",
    "url": "https://statsapi.mlb.com/api/v1/teams?sportId=1",
    "kind": "api",
    "desc": "Official MLB teams JSON",
    "cat": "Music, Games & Sports"
  },
  {
    "name": "NHL Standings Now",
    "url": "https://api-web.nhle.com/v1/standings/now",
    "kind": "api",
    "desc": "Official NHL standings",
    "cat": "Music, Games & Sports"
  },
  {
    "name": "Hugging Face Models",
    "url": "https://huggingface.co/api/models?sort=downloads&direction=-1&limit=15",
    "kind": "api",
    "desc": "Top downloaded ML models",
    "cat": "AI, Data & Open Web"
  },
  {
    "name": "Hugging Face Datasets",
    "url": "https://huggingface.co/api/datasets?sort=downloads&direction=-1&limit=15",
    "kind": "api",
    "desc": "Popular open ML datasets",
    "cat": "AI, Data & Open Web"
  },
  {
    "name": "Hugging Face Spaces",
    "url": "https://huggingface.co/api/spaces?sort=likes&direction=-1&limit=15",
    "kind": "api",
    "desc": "Trending AI demo Spaces",
    "cat": "AI, Data & Open Web"
  },
  {
    "name": "Hugging Face Daily Papers",
    "url": "https://huggingface.co/api/daily_papers",
    "kind": "api",
    "desc": "Curated daily AI papers",
    "cat": "AI, Data & Open Web"
  },
  {
    "name": "Papers With Code Latest",
    "url": "https://arxiv.org/list/cs.AI/recent",
    "kind": "web",
    "desc": "Recent arXiv AI papers",
    "cat": "AI, Data & Open Web"
  },
  {
    "name": "GitHub Trending API",
    "url": "https://api.github.com/search/repositories?q=stars:>10000&sort=updated&per_page=15",
    "kind": "api",
    "desc": "Active top GitHub repos",
    "cat": "AI, Data & Open Web"
  },
  {
    "name": "npm Registry Search",
    "url": "https://registry.npmjs.org/-/v1/search?text=vite&size=10",
    "kind": "api",
    "desc": "Search JavaScript packages",
    "cat": "AI, Data & Open Web"
  },
  {
    "name": "PyPI Package JSON",
    "url": "https://pypi.org/pypi/httpx/json",
    "kind": "api",
    "desc": "Python package metadata",
    "cat": "AI, Data & Open Web"
  },
  {
    "name": "Crates.io Search",
    "url": "https://crates.io/api/v1/crates?q=tokio&per_page=10",
    "kind": "api",
    "desc": "Rust crates registry",
    "cat": "AI, Data & Open Web"
  },
  {
    "name": "jsDelivr Stats Top",
    "url": "https://data.jsdelivr.com/v1/stats/packages?limit=15",
    "kind": "api",
    "desc": "Most requested CDN pkgs",
    "cat": "AI, Data & Open Web"
  },
  {
    "name": "Open-Meteo Air Quality",
    "url": "https://air-quality-api.open-meteo.com/v1/air-quality?latitude=35.68&longitude=139.69&current=pm10,pm2_5,us_aqi",
    "kind": "api",
    "desc": "Tokyo live air quality",
    "cat": "AI, Data & Open Web"
  },
  {
    "name": "Open-Meteo Marine",
    "url": "https://marine-api.open-meteo.com/v1/marine?latitude=35.5&longitude=140.0&current=wave_height,wave_period",
    "kind": "api",
    "desc": "Ocean wave forecasts",
    "cat": "AI, Data & Open Web"
  },
  {
    "name": "Open-Meteo Geocoding",
    "url": "https://geocoding-api.open-meteo.com/v1/search?name=Kyoto&count=5",
    "kind": "api",
    "desc": "City lat/lon geocoder",
    "cat": "AI, Data & Open Web"
  },
  {
    "name": "Nominatim OSM Search",
    "url": "https://nominatim.openstreetmap.org/search?q=Tokyo+Station&format=json&limit=5",
    "kind": "api",
    "desc": "OpenStreetMap geocoding",
    "cat": "AI, Data & Open Web"
  },
  {
    "name": "Frankfurter FX Rates",
    "url": "https://api.frankfurter.app/latest?from=USD",
    "kind": "api",
    "desc": "ECB live exchange rates",
    "cat": "AI, Data & Open Web"
  },
  {
    "name": "CoinGecko Simple Price",
    "url": "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,solana&vs_currencies=usd&include_24hr_change=true",
    "kind": "api",
    "desc": "Live crypto prices USD",
    "cat": "AI, Data & Open Web"
  },
  {
    "name": "DeFiLlama TVL Chains",
    "url": "https://api.llama.fi/v2/chains",
    "kind": "api",
    "desc": "Blockchain TVL overview",
    "cat": "AI, Data & Open Web"
  },
  {
    "name": "World Bank GDP US",
    "url": "https://api.worldbank.org/v2/country/USA/indicator/NY.GDP.MKTP.CD?format=json&per_page=10",
    "kind": "api",
    "desc": "World Bank macro data",
    "cat": "AI, Data & Open Web"
  },
  {
    "name": "World Bank Population",
    "url": "https://api.worldbank.org/v2/country/JPN/indicator/SP.POP.TOTL?format=json&per_page=10",
    "kind": "api",
    "desc": "Japan population series",
    "cat": "AI, Data & Open Web"
  },
  {
    "name": "Public Holidays JP",
    "url": "https://date.nager.at/api/v3/publicholidays/2026/JP",
    "kind": "api",
    "desc": "Japan holidays JSON",
    "cat": "AI, Data & Open Web"
  },
  {
    "name": "Cloudflare Trace",
    "url": "https://cloudflare.com/cdn-cgi/trace",
    "kind": "api",
    "desc": "Network edge & PoP info",
    "cat": "AI, Data & Open Web"
  },
  {
    "name": "MDN Web Docs",
    "url": "https://developer.mozilla.org/en-US/docs/Web/API",
    "kind": "web",
    "desc": "Web platform API reference",
    "cat": "AI, Data & Open Web"
  },
  {
    "name": "RFC Editor Index",
    "url": "https://www.rfc-editor.org/",
    "kind": "web",
    "desc": "Internet standards RFCs",
    "cat": "AI, Data & Open Web"
  },
  {
    "name": "Datamuse Synonyms",
    "url": "https://api.datamuse.com/words?ml=quiet&max=15",
    "kind": "api",
    "desc": "Word-finding & rhymes API",
    "cat": "Language, Music, Food & Fun"
  },
  {
    "name": "OpenFoodFacts Product",
    "url": "https://world.openfoodfacts.org/api/v2/product/4902105246764.json",
    "kind": "api",
    "desc": "Nutrition & barcode lookup",
    "cat": "Language, Music, Food & Fun"
  },
  {
    "name": "Jikan Top Anime",
    "url": "https://api.jikan.moe/v4/top/anime?limit=15",
    "kind": "api",
    "desc": "MyAnimeList top anime",
    "cat": "Anime, Manga & Comics"
  },
  {
    "name": "Jikan Top Manga",
    "url": "https://api.jikan.moe/v4/top/manga?limit=15",
    "kind": "api",
    "desc": "MyAnimeList top manga",
    "cat": "Anime, Manga & Comics"
  },
  {
    "name": "Jikan Season Now",
    "url": "https://api.jikan.moe/v4/seasons/now?limit=15",
    "kind": "api",
    "desc": "Currently airing anime",
    "cat": "Anime, Manga & Comics"
  },
  {
    "name": "MangaDex Latest",
    "url": "https://api.mangadex.org/manga?limit=15&order[latestUploadedChapter]=desc",
    "kind": "api",
    "desc": "Latest manga updates API",
    "cat": "Anime, Manga & Comics"
  },
  {
    "name": "Sunrise-Sunset API",
    "url": "https://api.sunrise-sunset.org/json?lat=35.6762&lng=139.6503&formatted=0",
    "kind": "api",
    "desc": "Solar times for Tokyo",
    "cat": "Maps, Transit & Environment"
  },
  {
    "name": "Open-Elevation API",
    "url": "https://api.open-elevation.com/api/v1/lookup?locations=35.3606,138.7274",
    "kind": "api",
    "desc": "Terrain elevation (Mt. Fuji)",
    "cat": "Maps, Transit & Environment"
  },
  {
    "name": "OpenAQ Locations",
    "url": "https://api.openaq.org/v3/locations?limit=10",
    "kind": "api",
    "desc": "Global air quality stations",
    "cat": "Maps, Transit & Environment"
  },
  {
    "name": "US NWS Alerts",
    "url": "https://api.weather.gov/alerts/active?limit=10",
    "kind": "api",
    "desc": "Live US weather alerts",
    "cat": "Maps, Transit & Environment"
  },
  {
    "name": "US NWS Forecast NYC",
    "url": "https://api.weather.gov/points/40.7128,-74.0060",
    "kind": "api",
    "desc": "NOAA grid forecast metadata",
    "cat": "Maps, Transit & Environment"
  },
  {
    "name": "UK Carbon Intensity",
    "url": "https://api.carbonintensity.org.uk/intensity",
    "kind": "api",
    "desc": "Live UK grid CO2 intensity",
    "cat": "Maps, Transit & Environment"
  },
  {
    "name": "UK Carbon Generation",
    "url": "https://api.carbonintensity.org.uk/generation",
    "kind": "api",
    "desc": "Electricity fuel mix live",
    "cat": "Maps, Transit & Environment"
  },
  {
    "name": "CityBikes Networks",
    "url": "https://api.citybik.es/v2/networks?fields=id,name,location",
    "kind": "api",
    "desc": "Global bike-share networks",
    "cat": "Maps, Transit & Environment"
  },
  {
    "name": "Overpass OSM Status",
    "url": "https://overpass-api.de/api/status",
    "kind": "api",
    "desc": "OpenStreetMap query engine",
    "cat": "Maps, Transit & Environment"
  },
  {
    "name": "NASA EONET Events",
    "url": "https://eonet.gsfc.nasa.gov/api/v3/events?limit=15&status=open",
    "kind": "api",
    "desc": "Active wildfires, storms & volcanos",
    "cat": "Maps, Transit & Environment"
  },
  {
    "name": "NOAA Tides & Currents",
    "url": "https://api.tidesandcurrents.noaa.gov/api/prod/datagetter?date=latest&station=8518750&product=water_level&datum=MLLW&units=english&time_zone=gmt&format=json",
    "kind": "api",
    "desc": "Live tidal water levels",
    "cat": "Maps, Transit & Environment"
  },
  {
    "name": "Zippopotam JP 100-0001",
    "url": "https://api.zippopotam.us/JP/100-0001",
    "kind": "api",
    "desc": "Japan postal code lookup",
    "cat": "Maps, Transit & Environment"
  },
  {
    "name": "Windy Weather Map",
    "url": "https://www.windy.com/",
    "kind": "web",
    "desc": "Interactive wind & radar map",
    "cat": "Maps, Transit & Environment"
  },
  {
    "name": "OpenSky Flights",
    "url": "https://opensky-network.org/api/states/all?lamin=35.0&lomin=139.0&lamax=36.2&lomax=140.5",
    "kind": "api",
    "desc": "Live aircraft ADS-B (Tokyo)",
    "cat": "Maps, Transit & Environment"
  },
  {
    "name": "TimeAPI Current UTC",
    "url": "https://timeapi.io/api/time/current/zone?timeZone=UTC",
    "kind": "api",
    "desc": "Reference UTC time JSON",
    "cat": "Maps, Transit & Environment"
  },
  {
    "name": "Country.is GeoIP",
    "url": "https://api.country.is/",
    "kind": "api",
    "desc": "Lightweight IP country API",
    "cat": "Maps, Transit & Environment"
  },
  {
    "name": "DevDocs.io",
    "url": "https://devdocs.io/",
    "kind": "web",
    "desc": "Fast offline dev docs hub",
    "cat": "Learning, Reference & Docs"
  },
  {
    "name": "Cheat.sh CLI Docs",
    "url": "https://cheat.sh/tar",
    "kind": "api",
    "desc": "Concise command cheatsheets",
    "cat": "Learning, Reference & Docs"
  },
  {
    "name": "Roadmap.sh",
    "url": "https://roadmap.sh/",
    "kind": "web",
    "desc": "Developer learning roadmaps",
    "cat": "Learning, Reference & Docs"
  },
  {
    "name": "ArchWiki",
    "url": "https://wiki.archlinux.org/",
    "kind": "web",
    "desc": "Gold-standard Linux wiki",
    "cat": "Learning, Reference & Docs"
  },
  {
    "name": "MIT OpenCourseWare",
    "url": "https://ocw.mit.edu/",
    "kind": "web",
    "desc": "Free MIT course materials",
    "cat": "Learning, Reference & Docs"
  },
  {
    "name": "freeCodeCamp News",
    "url": "https://www.freecodecamp.org/news/",
    "kind": "web",
    "desc": "Free coding tutorials",
    "cat": "Learning, Reference & Docs"
  },
  {
    "name": "OEIS Integer Sequences",
    "url": "https://oeis.org/search?q=1,1,2,3,5,8,13&fmt=json",
    "kind": "api",
    "desc": "On-Line Encyclopedia of Sequences",
    "cat": "Learning, Reference & Docs"
  },
  {
    "name": "Rosetta Code",
    "url": "https://rosettacode.org/wiki/Rosetta_Code",
    "kind": "web",
    "desc": "Tasks across 800+ languages",
    "cat": "Learning, Reference & Docs"
  },
  {
    "name": "Wikibooks EN",
    "url": "https://en.wikibooks.org/",
    "kind": "web",
    "desc": "Open community textbooks",
    "cat": "Learning, Reference & Docs"
  },
  {
    "name": "Wikiversity EN",
    "url": "https://en.wikiversity.org/",
    "kind": "web",
    "desc": "Open learning projects",
    "cat": "Learning, Reference & Docs"
  },
  {
    "name": "Wikisource EN",
    "url": "https://en.wikisource.org/",
    "kind": "web",
    "desc": "Free digital source library",
    "cat": "Learning, Reference & Docs"
  },
  {
    "name": "Wikivoyage EN",
    "url": "https://en.wikivoyage.org/",
    "kind": "web",
    "desc": "Open worldwide travel guide",
    "cat": "Learning, Reference & Docs"
  },
  {
    "name": "Wikiquote EN",
    "url": "https://en.wikiquote.org/",
    "kind": "web",
    "desc": "Verified quotation archive",
    "cat": "Learning, Reference & Docs"
  },
  {
    "name": "HyperPhysics",
    "url": "http://hyperphysics.phy-astr.gsu.edu/hbase/hframe.html",
    "kind": "web",
    "desc": "Concept-map physics reference",
    "cat": "Learning, Reference & Docs"
  },
  {
    "name": "Better Explained",
    "url": "https://betterexplained.com/",
    "kind": "web",
    "desc": "Intuitive math explanations",
    "cat": "Learning, Reference & Docs"
  },
  {
    "name": "Python Docs",
    "url": "https://docs.python.org/3/",
    "kind": "web",
    "desc": "Official Python 3 docs",
    "cat": "Learning, Reference & Docs"
  },
  {
    "name": "Rust Book",
    "url": "https://doc.rust-lang.org/book/",
    "kind": "web",
    "desc": "The Rust Programming Language",
    "cat": "Learning, Reference & Docs"
  },
  {
    "name": "Node.js API Docs",
    "url": "https://nodejs.org/docs/latest/api/",
    "kind": "web",
    "desc": "Latest Node.js reference",
    "cat": "Learning, Reference & Docs"
  },
  {
    "name": "Web.dev Learn",
    "url": "https://web.dev/learn",
    "kind": "web",
    "desc": "Modern web engineering guides",
    "cat": "Learning, Reference & Docs"
  },
  {
    "name": "NIST Chemistry WebBook",
    "url": "https://webbook.nist.gov/chemistry/",
    "kind": "web",
    "desc": "Thermochemical & spectra data",
    "cat": "Learning, Reference & Docs"
  },
  {
    "name": "Go Proxy Latest",
    "url": "https://proxy.golang.org/golang.org/x/text/@latest",
    "kind": "api",
    "desc": "Go module latest version",
    "cat": "AI, Data & Open Web"
  },
  {
    "name": "RubyGems Top API",
    "url": "https://rubygems.org/api/v1/gems/rails.json",
    "kind": "api",
    "desc": "Ruby gem metadata JSON",
    "cat": "AI, Data & Open Web"
  },
  {
    "name": "Packagist Search",
    "url": "https://packagist.org/search.json?q=laravel",
    "kind": "api",
    "desc": "PHP Composer packages API",
    "cat": "AI, Data & Open Web"
  },
  {
    "name": "NuGet Search",
    "url": "https://azuresearch-usnc.nuget.org/query?q=newtonsoft&take=10",
    "kind": "api",
    "desc": ".NET NuGet package search",
    "cat": "AI, Data & Open Web"
  },
  {
    "name": "Maven Central Search",
    "url": "https://search.maven.org/solrsearch/select?q=junit&rows=10&wt=json",
    "kind": "api",
    "desc": "Java/JVM artifacts JSON",
    "cat": "AI, Data & Open Web"
  },
  {
    "name": "OSV Vulnerability DB",
    "url": "https://api.osv.dev/v1/vulns/GHSA-jfh8-c2jp-5v3q",
    "kind": "api",
    "desc": "Open source security advisories",
    "cat": "AI, Data & Open Web"
  },
  {
    "name": "EndOfLife.date Node",
    "url": "https://endoflife.date/api/nodejs.json",
    "kind": "api",
    "desc": "Software release lifecycle API",
    "cat": "AI, Data & Open Web"
  },
  {
    "name": "EndOfLife.date Python",
    "url": "https://endoflife.date/api/python.json",
    "kind": "api",
    "desc": "Python support timelines",
    "cat": "AI, Data & Open Web"
  },
  {
    "name": "EndOfLife.date Ubuntu",
    "url": "https://endoflife.date/api/ubuntu.json",
    "kind": "api",
    "desc": "Ubuntu LTS release status",
    "cat": "AI, Data & Open Web"
  },
  {
    "name": "ReqRes / DummyJSON",
    "url": "https://dummyjson.com/products?limit=10",
    "kind": "api",
    "desc": "Fake e-commerce JSON data",
    "cat": "AI, Data & Open Web"
  },
  {
    "name": "Quotable / ZenQuotes",
    "url": "https://zenquotes.io/api/today",
    "kind": "api",
    "desc": "Daily inspirational quote",
    "cat": "Mental Focus & Wellness"
  },
  {
    "name": "Deck of Cards API",
    "url": "https://deckofcardsapi.com/api/deck/new/draw/?count=5",
    "kind": "api",
    "desc": "Draw random playing cards",
    "cat": "Music, Games & Sports"
  },
  {
    "name": "Open Trivia DB",
    "url": "https://opentdb.com/api.php?amount=10&type=multiple",
    "kind": "api",
    "desc": "10 random trivia questions",
    "cat": "Music, Games & Sports"
  },
  {
    "name": "AniList GraphQL Note",
    "url": "https://anilist.co/explore",
    "kind": "web",
    "desc": "Anime & manga tracker hub",
    "cat": "Anime, Manga & Comics"
  },
  {
    "name": "MyAnimeList Seasonal",
    "url": "https://myanimelist.net/anime/season",
    "kind": "web",
    "desc": "Seasonal anime directory",
    "cat": "Anime, Manga & Comics"
  },
  {
    "name": "Kitsu Trending Anime",
    "url": "https://kitsu.io/api/edge/trending/anime",
    "kind": "api",
    "desc": "Trending anime JSON:API",
    "cat": "Anime, Manga & Comics"
  },
  {
    "name": "Kitsu Trending Manga",
    "url": "https://kitsu.io/api/edge/trending/manga",
    "kind": "api",
    "desc": "Trending manga JSON:API",
    "cat": "Anime, Manga & Comics"
  },
  {
    "name": "Archive.org Audio",
    "url": "https://archive.org/advancedsearch.php?q=mediatype:audio+AND+jazz&fl[]=identifier,title,creator&rows=12&output=json",
    "kind": "api",
    "desc": "Public domain jazz audio",
    "cat": "Archives, Museums & Film"
  },
  {
    "name": "Archive.org Movies",
    "url": "https://archive.org/advancedsearch.php?q=mediatype:movies+AND+silent&fl[]=identifier,title,year&rows=12&output=json",
    "kind": "api",
    "desc": "Classic silent film archive",
    "cat": "Archives, Museums & Film"
  },
  {
    "name": "Europeana Collections",
    "url": "https://www.europeana.eu/en/collections",
    "kind": "web",
    "desc": "European cultural heritage",
    "cat": "Archives, Museums & Film"
  },
  {
    "name": "National Gallery UK",
    "url": "https://www.nationalgallery.org.uk/paintings",
    "kind": "web",
    "desc": "Classic painting collection",
    "cat": "Archives, Museums & Film"
  },
  {
    "name": "OpenLibrary Authors",
    "url": "https://openlibrary.org/search/authors.json?q=ursula+k+le+guin&limit=10",
    "kind": "api",
    "desc": "Author bibliography search",
    "cat": "Books & Literature"
  },
  {
    "name": "PoetryDB Random",
    "url": "https://poetrydb.org/random/1",
    "kind": "api",
    "desc": "Random classic poem JSON",
    "cat": "Books & Literature"
  },
  {
    "name": "Bible API Random",
    "url": "https://bible-api.com/john+1:1-5",
    "kind": "api",
    "desc": "Public domain scripture API",
    "cat": "Books & Literature"
  },
  {
    "name": "Wikidata Entity Q42",
    "url": "https://www.wikidata.org/wiki/Special:EntityData/Q42.json",
    "kind": "api",
    "desc": "Structured knowledge graph",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wikimedia Pageviews",
    "url": "https://wikimedia.org/api/rest_v1/metrics/pageviews/top/en.wikipedia/all-access/2025/01/01",
    "kind": "api",
    "desc": "Most-read Wikipedia pages",
    "cat": "Wikipedia & Knowledge"
  },
  {
    "name": "Wikipedia Featured Day",
    "url": "https://en.wikipedia.org/api/rest_v1/feed/featured/2025/01/01",
    "kind": "api",
    "desc": "Daily featured feed JSON",
    "cat": "Wikipedia & Knowledge"
  }
];
