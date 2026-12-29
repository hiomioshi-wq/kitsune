// Curated directory of 300+ open APIs, Wikipedia feeds, mental-focus tools & reference sources.
export const API_CATEGORIES = [
  "Wikipedia & Knowledge",
  "Mental Focus & Wellness",
  "Books & Literature",
  "Anime, Manga & Comics",
  "Space & Science",
  "History, Art & Culture",
  "Dev, Code & Tools",
  "Finance, Weather & Geo",
  "Language, Music, Food & Fun"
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
  }
];
