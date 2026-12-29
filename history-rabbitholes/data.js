export const ERAS = [
  'All',
  'Ancient',
  'Medieval',
  '16th–18th c.',
  '19th c.',
  '20th c.',
  'Modern Mystery',
];

export const CATEGORIES = [
  'All',
  'Unsolved',
  'Bizarre Events',
  'Lost Tech & Codes',
  'Strange People',
  'Secret Science',
  'Hoaxes & Cults',
];

export const RABBIT_HOLES = [
  {
    id: 'dancing-plague-1518',
    catalog: 'RH-001',
    title: 'The Dancing Plague of 1518',
    year: '1518',
    sortYear: 1518,
    era: '16th–18th c.',
    category: 'Bizarre Events',
    location: 'Strasbourg, Alsace',
    depth: 4,
    depthLabel: 'Late-Night Spiral',
    readMinutes: 6,
    hook: 'Hundreds of citizens danced relentlessly in the summer heat for weeks—some until they collapsed.',
    summary:
      'In July 1518, a woman known as Frau Troffea stepped into a narrow Strasbourg street and began dancing silently without music. Within a week, dozens joined her. By August, city chronicles estimated up to 400 residents were spinning, leaping, and collapsing from exhaustion, strokes, and heart attacks. Struggling to diagnose the crisis, civic physicians declared it a case of "hot blood" and—incredibly—ordered musicians, wooden stages, and guild halls to help them "dance it out."',
    whyWeird:
      'The official municipal cure was literally to hire a band and build a bigger dance floor, which may have turned a psychological contagion into a fatal civic festival.',
    timeline: [
      {
        when: 'Mid-July 1518',
        what: 'Frau Troffea begins dancing in the street for nearly a week straight, pausing only to collapse from exhaustion.',
      },
      {
        when: 'Late July',
        what: 'About 34 more citizens join in. Authorities consult doctors, who rule out astrology and blame "overheated blood."',
      },
      {
        when: 'Early August',
        what: 'The city builds a stage, hires professional drummers and pipers, and brings in strong men to prop up staggering dancers.',
      },
      {
        when: 'September',
        what: 'Dancers are hauled by wagon to the shrine of Saint Vitus in Saverne to pray for absolution. The outbreak finally subsides.',
      },
    ],
    theories: [
      {
        label: 'Mass Psychogenic Illness',
        status: 'Leading Theory',
        detail:
          'Extreme famine, disease, and religious dread around Saint Vitus may have triggered a stress-induced dissociative trance across a tightly knit community.',
      },
      {
        label: 'Ergot Poisoning',
        status: 'Disputed',
        detail:
          'Ergot fungus on damp rye bread can cause convulsions and hallucinations, though toxicologists note it usually restricts blood flow rather than allowing days of coordinated dancing.',
      },
      {
        label: 'Heretical Cult Ritual',
        status: 'Unlikely',
        detail:
          'Some early commentators suspected secret ecstatic worship, yet contemporary accounts describe victims begging in tears for the compulsion to stop.',
      },
    ],
    connections: ['tanganyika-laughter', 'year-without-summer', 'codex-gigas'],
    links: [
      { label: 'Wikipedia: Dancing plague of 1518', url: 'https://en.wikipedia.org/wiki/Dancing_plague_of_1518' },
      { label: 'Britannica overview', url: 'https://www.britannica.com/event/dancing-plague-of-1518' },
    ],
  },
  {
    id: 'voynich-manuscript',
    catalog: 'RH-002',
    title: 'The Voynich Manuscript',
    year: 'c. 1404–1438',
    sortYear: 1420,
    era: 'Medieval',
    category: 'Lost Tech & Codes',
    location: 'Northern Italy / Yale University',
    depth: 5,
    depthLabel: '3 AM Abyss',
    readMinutes: 9,
    hook: 'A 240-page illustrated medieval codex written in an unknown script that has defeated every cryptographer alive.',
    summary:
      'Radiocarbon-dated to the early 15th century, the Voynich Manuscript is packed with delicate ink drawings of plants that do not exist, surreal astronomical foldouts, Zodiac rings, and miniature naked bathers drifting through green plumbing systems. Every page is covered in a graceful, looping alphabet used nowhere else in human history. WWII codebreakers, linguists, and modern machine-learning labs have all tried—and failed—to read a single verified sentence.',
    whyWeird:
      'Statistical analysis shows its word structure obeys natural-language laws (like Zipf’s law), yet no one can agree if it is an extinct language, an unbreakable cipher, or the world’s most elaborate gibberish.',
    timeline: [
      {
        when: '1404–1438',
        what: 'Vellum parchment is prepared in Northern Italy or Central Europe, according to 2009 radiocarbon dating.',
      },
      {
        when: '1600s',
        what: 'Owned by Emperor Rudolf II of Bohemia and later passed to Jesuit scholar Athanasius Kircher, who could not translate it.',
      },
      {
        when: '1912',
        what: 'Polish rare-book dealer Wilfrid Voynich buys the manuscript from a Jesuit college in Italy, sparking global obsession.',
      },
      {
        when: 'Present Day',
        what: 'Housed at Yale’s Beinecke Library as MS 408, with high-resolution scans freely available for amateur sleuths.',
      },
    ],
    theories: [
      {
        label: 'Encrypted Natural Language',
        status: 'Unsolved',
        detail:
          'Some cryptologists suspect a lost shorthand, cipher, or obscured Latin/Romance dialect hiding medieval medical or herbal recipes.',
      },
      {
        label: 'Elaborate Renaissance Hoax',
        status: 'Debated',
        detail:
          'Others argue a clever scribe used a grille or card table to generate plausible-looking nonsense to sell to a wealthy collector.',
      },
      {
        label: 'Constructed or Glossolalic Language',
        status: 'Speculative',
        detail:
          'A private language invented by a solitary scholar, mystic, or monastic community—never intended for outsiders to read.',
      },
    ],
    connections: ['codex-gigas', 'antikythera-mechanism', 'cicada-3301'],
    links: [
      { label: 'Wikipedia: Voynich manuscript', url: 'https://en.wikipedia.org/wiki/Voynich_manuscript' },
      { label: 'Yale Beinecke Digital Collection', url: 'https://collections.library.yale.edu/catalog/2002046' },
    ],
  },
  {
    id: 'tanganyika-laughter',
    catalog: 'RH-003',
    title: 'The Tanganyika Laughter Epidemic',
    year: '1962',
    sortYear: 1962,
    era: '20th c.',
    category: 'Bizarre Events',
    location: 'Kashasha, Tanzania',
    depth: 3,
    depthLabel: 'Curiosity Spiral',
    readMinutes: 5,
    hook: 'Three schoolgirls started laughing in January 1962. Within months, 14 schools closed and over 1,000 people were affected.',
    summary:
      'What began at a mission-run girls’ boarding school in Kashasha quickly rippled outward into surrounding villages. Victims laughed—and cried—uncontrollably for hours or days, accompanied by fainting, restlessness, and skin rashes. Interestingly, teachers and adults were rarely affected; the contagion overwhelmingly hit children and teenagers. The school shut down in March, inadvertently sending affected students home where they spread the phenomenon to neighboring communities.',
    whyWeird:
      'It wasn’t triggered by a joke. Doctors who studied the outbreak described it as exhausting, painful, and deeply frightening for those trapped inside it.',
    timeline: [
      {
        when: 'Jan 30, 1962',
        what: 'Three students at Kashasha boarding school begin laughing uncontrollably during class.',
      },
      {
        when: 'March 1962',
        what: '95 of the school’s 159 pupils are affected. The school temporarily closes, dispersing students to nearby villages.',
      },
      {
        when: 'April–May 1962',
        what: 'Hundreds more cases erupt in Nshamba and Bukoba; 14 schools close across the region.',
      },
      {
        when: 'Late 1962–1964',
        what: 'The wave gradually fades after roughly 18 months, leaving no fatal cases or lasting physiological damage.',
      },
    ],
    theories: [
      {
        label: 'Post-Colonial Stress & Mass Hysteria',
        status: 'Leading Theory',
        detail:
          'Tanganyika had just gained independence weeks earlier, creating intense cultural transition and academic pressure on young students.',
      },
      {
        label: 'Viral Encephalitis',
        status: 'Unsubstantiated',
        detail:
          'Lab tests on blood and spinal fluid samples turned up no infectious pathogen or toxin.',
      },
    ],
    connections: ['dancing-plague-1518', 'phineas-gage'],
    links: [
      { label: 'Wikipedia: Tanganyika laughter epidemic', url: 'https://en.wikipedia.org/wiki/Tanganyika_laughter_epidemic' },
    ],
  },
  {
    id: 'great-emu-war',
    catalog: 'RH-004',
    title: 'The Great Emu War',
    year: '1932',
    sortYear: 1932,
    era: '20th c.',
    category: 'Bizarre Events',
    location: 'Campion, Western Australia',
    depth: 2,
    depthLabel: 'Afternoon Detour',
    readMinutes: 4,
    hook: 'Australia deployed soldiers with Lewis machine guns to stop 20,000 emus—and publicly withdrew in defeat.',
    summary:
      'After World War I, struggling veteran farmers in Western Australia faced an unexpected adversary: roughly 20,000 migrating emus demolishing fences and wheat crops. The Minister of Defence dispatched Major G. P. W. Meredith and two soldiers armed with two Lewis guns and 10,000 rounds of ammunition. The emus proved bafflingly tactical—splitting into small squads, sprinting at 50 km/h, and absorbing stray rounds while the guns jammed.',
    whyWeird:
      'Hansard parliamentary transcripts officially record politicians debating whether the emus deserved medals for their "guerilla tactics."',
    timeline: [
      {
        when: 'Nov 2, 1932',
        what: 'Soldiers spot ~50 emus; the birds scatter immediately and the opening ambush misses most targets.',
      },
      {
        when: 'Nov 4, 1932',
        what: 'At a dam ambush, the Lewis gun jams after 12 rounds. Nearly 1,000 emus escape intact.',
      },
      {
        when: 'Nov 8, 1932',
        what: 'After mounting a gun on a truck (which couldn’t keep pace over bumpy ground), the army withdraws.',
      },
      {
        when: 'Dec 1932',
        what: 'A brief second campaign claims ~986 emus—far too few to stop the flock—before switching to bounty payouts and better fencing.',
      },
    ],
    theories: [
      {
        label: 'Verified Military Fiasco',
        status: 'Verified Fact',
        detail:
          'Major Meredith later compared the emus to tanks, joking that if Australia had a military division with their bullet-carrying capacity, it would face any army in the world.',
      },
    ],
    connections: ['war-of-the-bucket', 'emperor-norton'],
    links: [
      { label: 'Wikipedia: Emu War', url: 'https://en.wikipedia.org/wiki/Emu_War' },
    ],
  },
  {
    id: 'antikythera-mechanism',
    catalog: 'RH-005',
    title: 'The Antikythera Mechanism',
    year: 'c. 100 BCE',
    sortYear: -100,
    era: 'Ancient',
    category: 'Lost Tech & Codes',
    location: 'Antikythera, Greece',
    depth: 4,
    depthLabel: 'Late-Night Spiral',
    readMinutes: 7,
    hook: 'A corroded lump of bronze fished from an ancient shipwreck turned out to be a 2,000-year-old analog computer.',
    summary:
      'In 1901, sponge divers sheltered from a storm off the Greek island of Antikythera and stumbled upon a Roman-era cargo ship packed with marble statues. Tucked among the loot was a shoebox-sized clump of calcified bronze. X-ray tomography decades later revealed at least 30 precision-cut interlocking gears capable of tracking lunar phases, solar and lunar eclipses, planetary positions, and even the four-year countdown to the Olympic Games.',
    whyWeird:
      'Clockwork of comparable gear-tooth complexity does not reappear in the historical record for roughly 1,400 years.',
    timeline: [
      {
        when: 'c. 150–100 BCE',
        what: 'Greek artisans craft the geared bronze device, likely on Rhodes or in Syracuse.',
      },
      {
        when: 'c. 60 BCE',
        what: 'A merchant ship carrying the device sinks near Antikythera.',
      },
      {
        when: '1901–1902',
        what: 'Recovered by sponge divers; archaeologist Valerios Stais notices a faint gear wheel poking from the rock.',
      },
      {
        when: '2005–2021',
        what: '3D CT scans decipher faint Greek inscriptions hidden inside the fused layers, mapping the lost front cosmos dial.',
      },
    ],
    theories: [
      {
        label: 'Lost Hellenistic Gear Tradition',
        status: 'Verified Fact',
        detail:
          'Ancient texts by Cicero describe similar bronze planetariums built by Archimedes—suggesting this wasn’t a lone miracle, just the only survivor that didn’t get melted down.',
      },
    ],
    connections: ['voynich-manuscript', 'cicada-3301'],
    links: [
      { label: 'Wikipedia: Antikythera mechanism', url: 'https://en.wikipedia.org/wiki/Antikythera_mechanism' },
    ],
  },
  {
    id: 'dyatlov-pass',
    catalog: 'RH-006',
    title: 'The Dyatlov Pass Incident',
    year: '1959',
    sortYear: 1959,
    era: '20th c.',
    category: 'Unsolved',
    location: 'Northern Ural Mountains, USSR',
    depth: 5,
    depthLabel: '3 AM Abyss',
    readMinutes: 8,
    hook: 'Nine experienced Soviet hikers sliced their way out of their tent from the inside and vanished barefoot into sub-zero dark.',
    summary:
      'In February 1959, Igor Dyatlov’s ski expedition pitched camp on the slope of Kholat Syakhl ("Dead Mountain"). They never checked back in. Rescuers found the tent slashed open from within, boots and coats neatly left behind, and footprints leading downhill into -25°C snow. Weeks later, all nine bodies were found scattered across the slope—some frozen in undergarments, others bearing severe chest and skull fractures with no external cuts.',
    whyWeird:
      'Small traces of radiation were later detected on two garments, and the Soviet prosecutor abruptly closed the file citing "a compelling natural force."',
    timeline: [
      {
        when: 'Feb 1, 1959',
        what: 'The group pitches camp on an exposed slope in poor visibility, snapping their final camera frame.',
      },
      {
        when: 'Feb 26, 1959',
        what: 'Searchers discover the abandoned tent sliced from the inside, with belongings still intact.',
      },
      {
        when: 'Feb–May 1959',
        what: 'Bodies are recovered in two waves; the final four lie deep under snow in a ravine with catastrophic blunt-force trauma.',
      },
      {
        when: '2021',
        what: 'Swiss engineers publish a slab-avalanche simulation matching the delayed fracture injuries.',
      },
    ],
    theories: [
      {
        label: 'Delayed Slab Avalanche',
        status: 'Leading Theory',
        detail:
          'Cutting a tent ledge into a wind-loaded snow slab may have caused a localized block to slide hours later, crushing campers and forcing a panicked evacuation.',
      },
      {
        label: 'Infrasound Panic (Kármán Vortex)',
        status: 'Speculative',
        detail:
          'Wind howling over the dome-shaped peak could theoretically generate low-frequency vibrations linked to irrational dread.',
      },
      {
        label: 'Military Testing Cover-up',
        status: 'Debated',
        detail:
          'Fueled by nearby glowing-orb reports and the sealed Soviet dossier, though no concrete weapons link has been proven.',
      },
    ],
    connections: ['uvb-76-buzzer', 'toynbee-tiles'],
    links: [
      { label: 'Wikipedia: Dyatlov Pass incident', url: 'https://en.wikipedia.org/wiki/Dyatlov_Pass_incident' },
    ],
  },
  {
    id: 'green-children-woolpit',
    catalog: 'RH-007',
    title: 'The Green Children of Woolpit',
    year: '12th century',
    sortYear: 1150,
    era: 'Medieval',
    category: 'Unsolved',
    location: 'Woolpit, Suffolk, England',
    depth: 4,
    depthLabel: 'Late-Night Spiral',
    readMinutes: 5,
    hook: 'Two children with green-tinted skin emerged from a wolf pit speaking an unknown language and eating only raw beans.',
    summary:
      'Chronicled independently by two respected 12th-century English historians, William of Newburgh and Ralph of Coggeshall, the story tells of reapers discovering a brother and sister beside ancient wolf traps in Suffolk. The pair wore strange clothing, spoke an unrecognizable tongue, and refused all food except raw green broad beans. The boy grew sickly and died; the girl survived, learned English, lost her green hue, and claimed they came from a twilight underground land called "Saint Martin’s Land."',
    whyWeird:
      'Medieval chroniclers usually reserved wild tales for saints’ miracles, yet both authors insisted they personally interviewed villagers who knew the girl.',
    timeline: [
      {
        when: 'c. 1135–1154',
        what: 'Harvesters find the two children weeping near the wolf pits of Woolpit during the reign of King Stephen.',
      },
      {
        when: 'Months later',
        what: 'After eating only beans, the children gradually adjust to bread; their greenish skin fades.',
      },
      {
        when: 'Years later',
        what: 'The girl (often identified as Agnes) tells her story of following cattle into a cave and hearing distant church bells.',
      },
    ],
    theories: [
      {
        label: 'Flemish Immigrant Orphans with Chlorosis',
        status: 'Leading Theory',
        detail:
          'Lost children from a nearby Flemish settlement (speaking Dutch) suffering from hypochromic anemia, which causes a pale greenish skin tint.',
      },
      {
        label: 'Folklore Blending with Real Event',
        status: 'Debated',
        detail:
          'A genuine encounter with disoriented runaway children may have absorbed subterranean fairy motifs as villagers retold it.',
      },
    ],
    connections: ['voynich-manuscript', 'codex-gigas'],
    links: [
      { label: 'Wikipedia: Green children of Woolpit', url: 'https://en.wikipedia.org/wiki/Green_children_of_Woolpit' },
    ],
  },
  {
    id: 'emperor-norton',
    catalog: 'RH-008',
    title: 'Emperor Norton I of the United States',
    year: '1859–1880',
    sortYear: 1859,
    era: '19th c.',
    category: 'Strange People',
    location: 'San Francisco, California',
    depth: 3,
    depthLabel: 'Curiosity Spiral',
    readMinutes: 5,
    hook: 'After losing his fortune in a rice speculation crash, a bankrupt businessman declared himself Emperor of America—and the city played along.',
    summary:
      'Joshua Abraham Norton marched into the office of the San Francisco Bulletin in 1859 and handed the editor a proclamation declaring himself "Norton I, Emperor of the United States" (later adding "Protector of Mexico"). Rather than institutionalize him, San Francisco embraced him. He issued his own scrip currency accepted at local diners, inspected streetcars in a donated military coat with a beaver hat, ordered a suspension bridge across the Bay decades before it existed, and dissolved Congress by decree.',
    whyWeird:
      'When a rookie cop once arrested him for vagrancy, the public uproar was so fierce the police chief personally apologized—and officers saluted him in the street afterward.',
    timeline: [
      {
        when: '1853–1856',
        what: 'Norton loses his fortune trying to corner the San Francisco rice market and disappears for several years.',
      },
      {
        when: 'Sept 17, 1859',
        what: 'Publishes his imperial decree in the San Francisco Bulletin.',
      },
      {
        when: '1872',
        what: 'Issues decrees calling for a suspension bridge and tunnel linking Oakland and San Francisco—roughly mirroring the modern Bay Bridge and BART.',
      },
      {
        when: 'Jan 1880',
        what: 'Collapses on a street corner. Around 10,000 people attend his funeral, paid for by civic leaders.',
      },
    ],
    theories: [
      {
        label: 'Civic Folk Hero & Mutual Play',
        status: 'Verified Fact',
        detail:
          'Historians debate whether Norton had an unacknowledged mental illness or played a half-winking satirist role—either way, the city treasured his dignity.',
      },
    ],
    connections: ['great-emu-war', 'tarrare'],
    links: [
      { label: 'Wikipedia: Emperor Norton', url: 'https://en.wikipedia.org/wiki/Emperor_Norton' },
    ],
  },
  {
    id: 'codex-gigas',
    catalog: 'RH-009',
    title: 'The Codex Gigas (Devil’s Bible)',
    year: 'Early 13th c.',
    sortYear: 1215,
    era: 'Medieval',
    category: 'Lost Tech & Codes',
    location: 'Bohemia / National Library of Sweden',
    depth: 4,
    depthLabel: 'Late-Night Spiral',
    readMinutes: 6,
    hook: 'A 165-pound medieval manuscript written in one strikingly uniform hand—famed for a full-page portrait of the Devil.',
    summary:
      'Measuring nearly three feet tall and requiring two people to lift, the Codex Gigas is the largest surviving medieval manuscript in the world. It contains the entire Latin Vulgate Bible, Josephus’s histories, medical treatises, exorcism instructions, and a dramatic full-page illustration of Satan opposite a depiction of the Heavenly City. Legend claims a monk condemned to be walled up alive made a pact with the Devil to finish the book in a single night.',
    whyWeird:
      'Paleographers studying the calligraphy found the handwriting is astonishingly consistent from the first page to the last—as if a single scribe stayed unchanged for 20 to 30 years.',
    timeline: [
      {
        when: 'c. 1204–1230',
        what: 'Created at the Benedictine monastery of Podlažice in Bohemia using the skins of over 160 calves.',
      },
      {
        when: '1648',
        what: 'Looted from Prague by Swedish forces at the close of the Thirty Years’ War.',
      },
      {
        when: '1697',
        what: 'Rescued from a raging fire at Stockholm’s royal castle by being tossed straight out a window.',
      },
    ],
    theories: [
      {
        label: 'A Lifetime’s Solitary Devotion',
        status: 'Leading Theory',
        detail:
          'Modern handwriting analysts estimate it took one dedicated monk roughly 20–30 years of disciplined work—not one supernatural night.',
      },
      {
        label: 'The Devil’s Pact Legend',
        status: 'Debunked',
        detail:
          'Likely inspired by the dramatic full-page demon portrait and the Latin note "Herman the Recluse" (inclusus), which can mean either a voluntary hermit or a prisoner.',
      },
    ],
    connections: ['voynich-manuscript', 'green-children-woolpit', 'dancing-plague-1518'],
    links: [
      { label: 'Wikipedia: Codex Gigas', url: 'https://en.wikipedia.org/wiki/Codex_Gigas' },
    ],
  },
  {
    id: 'toynbee-tiles',
    catalog: 'RH-010',
    title: 'The Toynbee Tiles',
    year: '1980s–present',
    sortYear: 1988,
    era: 'Modern Mystery',
    category: 'Unsolved',
    location: 'Philadelphia & Across the Americas',
    depth: 5,
    depthLabel: '3 AM Abyss',
    readMinutes: 7,
    hook: 'Hundreds of cryptic linoleum plaques pressed directly into busy city asphalt repeating a message about Kubrick and Jupiter.',
    summary:
      'Since the 1980s, commuters in Philadelphia, New York, Chicago, Buenos Aires, and dozens of other cities have looked down in crosswalks to see mysterious flat plaques embedded flush inside the street tar. Almost all carry a variation of the same slogan: "TOYNBEE IDEA / IN MOViE ‘2001 / RESURRECT DEAD / ON PLANET JUPITER." Nobody has ever been officially arrested for installing them—apparently crafted inside a hollowed-out car floorboard and dropped through a trapdoor while stopped at red lights.',
    whyWeird:
      'Because asphalt pressure fuses them directly into the road surface over weeks of traffic, city crews struggle to remove them—and they keep appearing in new cities.',
    timeline: [
      {
        when: 'Early 1980s',
        what: 'First tiles appear in Philadelphia intersections, soon spreading along the East Coast.',
      },
      {
        when: '1990s',
        what: 'Tiles unexpectedly turn up in South American capitals including Santiago and Buenos Aires.',
      },
      {
        when: '2011',
        what: 'The documentary "Resurrect Dead" investigates a reclusive Philadelphia suspect, though no official admission is ever made.',
      },
    ],
    theories: [
      {
        label: 'Reclusive Lone Creator',
        status: 'Leading Theory',
        detail:
          'Evidence points to a single obsessed craftsman blending historian Arnold J. Toynbee’s theories with Stanley Kubrick’s 2001: A Space Odyssey—plus later copycats.',
      },
      {
        label: 'Decentralized Art Collective',
        status: 'Speculative',
        detail:
          'Newer tiles ("House of Hades" and copycat variants) are clearly made by inspired imitators worldwide.',
      },
    ],
    connections: ['max-headroom', 'cicada-3301', 'uvb-76-buzzer'],
    links: [
      { label: 'Wikipedia: Toynbee tiles', url: 'https://en.wikipedia.org/wiki/Toynbee_tiles' },
    ],
  },
  {
    id: 'max-headroom',
    catalog: 'RH-011',
    title: 'The Max Headroom Broadcast Intrusion',
    year: '1987',
    sortYear: 1987,
    era: '20th c.',
    category: 'Unsolved',
    location: 'Chicago, Illinois',
    depth: 4,
    depthLabel: 'Late-Night Spiral',
    readMinutes: 6,
    hook: 'A masked figure in a rubber Max Headroom mask hijacked two live Chicago TV stations in one evening—and vanished without a trace.',
    summary:
      'On November 22, 1987, during the nine o’clock WGN sports report, the screen suddenly went dark and jumped to a grinning figure wearing a rubber Max Headroom mask swaying in front of a corrugated metal sheet. Engineers killed the feed in 28 seconds. Two hours later, during a Doctor Who broadcast on WTTW, the intruder broke in again—this time with distorted audio, ranting about Coca-Cola, humming a cartoon theme, and being spanked with a flyswatter before vanishing forever.',
    whyWeird:
      'Overpowering two separate studio-to-transmitter microwave links required serious broadcast engineering hardware and rooftop line-of-sight—yet the FCC and FBI never caught anyone.',
    timeline: [
      {
        when: '9:14 PM, Nov 22, 1987',
        what: 'WGN-TV’s news signal is hijacked for 28 seconds with no audio.',
      },
      {
        when: '11:15 PM',
        what: 'WTTW’s Doctor Who broadcast is hijacked for 90 seconds with full audio and absurd monologues.',
      },
      {
        when: '1992',
        what: 'The five-year federal statute of limitations expires with zero arrests.',
      },
    ],
    theories: [
      {
        label: 'Disgruntled Broadcast Engineer',
        status: 'Leading Theory',
        detail:
          'WGN-specific inside jokes and high-grade microwave equipment strongly point to local TV insiders or skilled radio hobbyists.',
      },
      {
        label: 'Early Underground Prank Collective',
        status: 'Speculative',
        detail:
          'Long-running Chicago tech and phreaking circles have traded rumored names for decades, none definitively verified.',
      },
    ],
    connections: ['toynbee-tiles', 'uvb-76-buzzer', 'cicada-3301'],
    links: [
      { label: 'Wikipedia: Max Headroom signal hijacking', url: 'https://en.wikipedia.org/wiki/Max_Headroom_signal_hijacking' },
    ],
  },
  {
    id: 'tarrare',
    catalog: 'RH-012',
    title: 'Tarrare, the Man Who Ate Everything',
    year: 'c. 1772–1798',
    sortYear: 1790,
    era: '16th–18th c.',
    category: 'Strange People',
    location: 'Lyon & Paris, France',
    depth: 4,
    depthLabel: 'Late-Night Spiral',
    readMinutes: 6,
    hook: 'A French showman with an insatiable appetite was recruited by the army to swallow secret dispatches inside a wooden box.',
    summary:
      'Born in rural France, Tarrare could reportedly devour a quarter of a cow in a day, swallow live eels whole, and gulp corks, stones, and apples without gagging—yet remained eerily thin. The French Revolutionary Army tried using him as a courier, feeding him a small wooden box containing secret messages to pass through enemy lines. Captured by Prussians who didn’t understand why their prisoner kept refusing to confess, he was beaten and released before ending up under medical observation in Paris.',
    whyWeird:
      'His doctors tried curing his hunger with laudanum, wine vinegar, and boiled eggs—and kicked him out of the hospital after a golden fork and, allegedly, a toddler went missing.',
    timeline: [
      {
        when: 'c. 1788',
        what: 'Tarrare leaves home after his parents can no longer afford to feed him, joining a traveling charlatan’s act.',
      },
      {
        when: '1792–1794',
        what: 'Enlists in the Army of the Rhine; General Beauharnais tests his stomach as a spy courier.',
      },
      {
        when: '1798',
        what: 'Dies of tuberculosis at age 26 in Versailles; his autopsy reportedly reveals an extraordinarily enlarged stomach and gullet.',
      },
    ],
    theories: [
      {
        label: 'Rare Hyperphagia / Endocrine Disorder',
        status: 'Leading Theory',
        detail:
          'Severe damage to the hypothalamus, extreme hyperthyroidism, or a rare genetic appetite-regulation condition could explain his constant hunger and low weight.',
      },
      {
        label: '18th-Century Medical Exaggeration',
        status: 'Partially Likely',
        detail:
          'While physician Baron Percy’s primary report confirms Tarrare existed and had bizarre anatomy, tabloid retellings clearly embroidered the wildest details.',
      },
    ],
    connections: ['phineas-gage', 'emperor-norton'],
    links: [
      { label: 'Wikipedia: Tarrare', url: 'https://en.wikipedia.org/wiki/Tarrare' },
    ],
  },
  {
    id: 'war-of-the-bucket',
    catalog: 'RH-013',
    title: 'The War of the Bucket',
    year: '1325',
    sortYear: 1325,
    era: 'Medieval',
    category: 'Bizarre Events',
    location: 'Bologna & Modena, Italy',
    depth: 2,
    depthLabel: 'Afternoon Detour',
    readMinutes: 4,
    hook: 'An oak well-bucket stolen as a trophy still sits inside a Modena tower nearly 700 years later.',
    summary:
      'Popular internet lore says Bologna and Modena went to war in 1325 solely over a stolen wooden bucket. The real story is even pettier and funnier: the two northern Italian city-states were already locked in the centuries-long Guelph vs. Ghibelline feud. After Modena’s outnumbered army routed Bologna at the Battle of Zappolino, victorious Modenese soldiers literally swiped an oak bucket from a Bolognese well just to rub salt in the wound—and proudly kept it on display ever since.',
    whyWeird:
      'Modena guards the replica in its Torre della Ghirlandina while keeping the original bucket locked in the city hall, still refusing to give it back centuries later.',
    timeline: [
      {
        when: '1325',
        what: 'Tensions boil over between papal-aligned Bologna and imperial-aligned Modena.',
      },
      {
        when: 'Nov 15, 1325',
        what: 'Battle of Zappolino: ~7,000 Modenese defeat ~32,000 Bolognese in a chaotic afternoon clash.',
      },
      {
        when: 'Post-battle',
        what: 'Modena soldiers haul off a wooden well-bucket as a mocking trophy of their victory.',
      },
    ],
    theories: [
      {
        label: 'Trophy Theft, Not the Cause',
        status: 'Verified Fact',
        detail:
          'The bucket didn’t start the war—it was the ultimate medieval trash-talk souvenir taken after winning.',
      },
    ],
    connections: ['great-emu-war', 'piltdown-man'],
    links: [
      { label: 'Wikipedia: War of the Bucket', url: 'https://en.wikipedia.org/wiki/War_of_the_Bucket' },
    ],
  },
  {
    id: 'uvb-76-buzzer',
    catalog: 'RH-014',
    title: 'UVB-76 ("The Buzzer")',
    year: '1970s–present',
    sortYear: 1978,
    era: 'Modern Mystery',
    category: 'Secret Science',
    location: '4625 kHz Shortwave, Russia',
    depth: 5,
    depthLabel: '3 AM Abyss',
    readMinutes: 7,
    hook: 'For nearly half a century, a mysterious shortwave radio frequency has buzzed 25 times a minute—occasionally pausing for cryptic Russian voice codes.',
    summary:
      'Tune a shortwave receiver to 4625 kHz and you will hear a monotonous, mechanical foghorn-like buzz repeating endlessly, day and night, since the late 1970s. Most days nothing changes. Then, unpredictably, the tone halts and a flat Russian voice reads out strings of names and numbers like "Ya UVB-76, 18008, BROMAL 74 27 99 14" before the buzzing resumes. Urban explorers who hiked to its suspected former transmitter site north of Moscow found flooded bunkers and forgotten logbooks.',
    whyWeird:
      'Radio listeners have occasionally heard background coughing, footsteps, or fragments of Tchaikovsky’s Swan Lake leaking through the open microphone.',
    timeline: [
      {
        when: 'Late 1970s / 1982',
        what: 'Amateur radio operators first log a steady two-second pip transitioning to the signature buzzer tone.',
      },
      {
        when: 'Dec 24, 1997',
        what: 'The first widely recorded voice message breaks the monotony.',
      },
      {
        when: '2010',
        what: 'The station abruptly goes silent for a day, then relocates transmitters near Saint Petersburg and Pskov.',
      },
    ],
    theories: [
      {
        label: 'Military Channel Marker & Readiness Broadcast',
        status: 'Leading Theory',
        detail:
          'Likely keeps the frequency occupied for the Russian Western Military District while transmitting coded readiness drills and weather/emergency commands.',
      },
      {
        label: '"Dead Hand" Nuclear Trigger',
        status: 'Speculative',
        detail:
          'Popular Cold War lore imagines it automatically launches missiles if the buzzing stops—though documented outages disproved that myth.',
      },
    ],
    connections: ['max-headroom', 'cicada-3301', 'dyatlov-pass'],
    links: [
      { label: 'Wikipedia: UVB-76', url: 'https://en.wikipedia.org/wiki/UVB-76' },
    ],
  },
  {
    id: 'piltdown-man',
    catalog: 'RH-015',
    title: 'The Piltdown Man Hoax',
    year: '1912–1953',
    sortYear: 1912,
    era: '20th c.',
    category: 'Hoaxes & Cults',
    location: 'Piltdown, East Sussex, England',
    depth: 3,
    depthLabel: 'Curiosity Spiral',
    readMinutes: 6,
    hook: 'For 41 years, scientists hailed a stained orangutan jaw glued to a human skull as the "missing link."',
    summary:
      'In 1912, amateur archaeologist Charles Dawson unveiled fossil fragments pulled from a gravel pit in Sussex, claiming they represented *Eoanthropus dawsoni*—a groundbreaking early human ancestor conveniently discovered on British soil. Eager for England to rival France and Germany’s prehistoric finds, the scientific establishment celebrated it for four decades. Only in 1953 did fluorine dating and microscopic tooth-wear checks expose the jaw as a modern orangutan’s, filed down and stained with iron and chromic acid to look ancient.',
    whyWeird:
      'Dozens of suspects were floated over the decades—including Arthur Conan Doyle, creator of Sherlock Holmes, who lived nearby and frequented the dig.',
    timeline: [
      {
        when: '1912',
        what: 'Charles Dawson and Arthur Smith Woodward present Piltdown Man to the Geological Society of London.',
      },
      {
        when: '1920s–1930s',
        what: 'Genuine African fossils like Australopithecus are initially brushed aside because they contradict Piltdown’s big-brained model.',
      },
      {
        when: 'Nov 1953',
        what: 'Time magazine announces the fossil is an outright forgery after chemical and tooth-wear analysis.',
      },
      {
        when: '2016',
        what: 'DNA and CT analysis links multiple forged sites to one consistent perpetrator: Charles Dawson himself.',
      },
    ],
    theories: [
      {
        label: 'Solo Forgery by Charles Dawson',
        status: 'Leading Theory',
        detail:
          '2016 forensic studies found identical putty and staining techniques across Dawson’s other suspicious finds, pointing squarely to him.',
      },
      {
        label: 'Arthur Conan Doyle Prank',
        status: 'Debunked',
        detail:
          'Despite being a fun literary rumor, forensic evidence clears the Sherlock Holmes author.',
      },
    ],
    connections: ['war-of-the-bucket', 'voynich-manuscript'],
    links: [
      { label: 'Wikipedia: Piltdown Man', url: 'https://en.wikipedia.org/wiki/Piltdown_Man' },
    ],
  },
  {
    id: 'year-without-summer',
    catalog: 'RH-016',
    title: 'The Year Without a Summer',
    year: '1816',
    sortYear: 1816,
    era: '19th c.',
    category: 'Bizarre Events',
    location: 'Global (Triggered by Mount Tambora)',
    depth: 3,
    depthLabel: 'Curiosity Spiral',
    readMinutes: 5,
    hook: 'A volcano in Indonesia snowed out June in New England, inspired Mary Shelley to write Frankenstein, and led to the invention of the bicycle.',
    summary:
      'In April 1815, Mount Tambora in Indonesia erupted in the largest blast in recorded human history, pumping vast clouds of sulfate aerosols into the stratosphere. By summer 1816, global temperatures plummeted. New England got snowstorms in June and frozen rivers in July; Europe faced relentless rain and ruined harvests. Stuck indoors by bleak Lake Geneva storms, 18-year-old Mary Shelley dreamed up *Frankenstein* during a ghost-story contest—while oats shortages in Germany pushed Karl Drais to invent the horse-free wooden bicycle.',
    whyWeird:
      'One single eruption thousands of miles away accidentally birthed both modern science fiction AND the bicycle in the same dreary summer.',
    timeline: [
      {
        when: 'April 1815',
        what: 'Mount Tambora erupts (VEI 7), dimming sunlight across the Northern Hemisphere.',
      },
      {
        when: 'June 1816',
        what: 'Snow falls in Albany, New York; Mary Shelley drafts Frankenstein at Villa Diodati in Switzerland.',
      },
      {
        when: '1817',
        what: 'With horses starving from high grain prices, Karl Drais debuts his two-wheeled Laufmaschine ("running machine").',
      },
    ],
    theories: [
      {
        label: 'Stratospheric Aerosol Winter',
        status: 'Verified Fact',
        detail:
          'Ice-core records confirm massive volcanic sulfur injection combined with a coincidental solar minimum (the Dalton Minimum).',
      },
    ],
    connections: ['dancing-plague-1518', 'tarrare'],
    links: [
      { label: 'Wikipedia: Year Without a Summer', url: 'https://en.wikipedia.org/wiki/Year_Without_a_Summer' },
    ],
  },
  {
    id: 'cicada-3301',
    catalog: 'RH-017',
    title: 'The Cicada 3301 Puzzles',
    year: '2012–2014',
    sortYear: 2012,
    era: 'Modern Mystery',
    category: 'Lost Tech & Codes',
    location: 'Global Internet & Physical Posters',
    depth: 5,
    depthLabel: '3 AM Abyss',
    readMinutes: 8,
    hook: 'An anonymous group dropped cryptic PGP-signed puzzles promising to recruit "highly intelligent individuals"—then vanished leaving one book unsolved.',
    summary:
      'In January 2012, a stark white-on-black image appeared online announcing a search for brilliant minds hidden behind layers of steganography, Mayan numerals, Anglo-Saxon runes, cyberpunk literature, and real-world GPS coordinates taped to lampposts in Warsaw, Seoul, Paris, and Seattle. Two more rounds followed in 2013 and 2014. The final 2014 clue—a 58-page runic book titled *Liber Primus*—remains mostly undeciphered more than a decade later.',
    whyWeird:
      'Because every authentic clue was authenticated by a private PGP signature, nobody could fake the trail—yet the creators never asked for money, allegiance, or publicity.',
    timeline: [
      {
        when: 'Jan 4, 2012',
        what: 'First puzzle launches, leading solvers across Tor hidden services and physical QR posters worldwide.',
      },
      {
        when: 'Jan 2013',
        what: 'Second round introduces deeper cryptography and an original piece of music titled "The Instar Emergence."',
      },
      {
        when: 'Jan 2014',
        what: 'Third round unveils the Liber Primus manuscript in Anglo-Saxon runes; most pages stay encrypted today.',
      },
    ],
    theories: [
      {
        label: 'Cryptography & Privacy Activist Collective',
        status: 'Leading Theory',
        detail:
          'Solvers who reached the inner circle describe a philosophy focused on free software, privacy, and encryption—not a spy agency.',
      },
      {
        label: 'Intelligence Agency Recruitment',
        status: 'Unproven',
        detail:
          'Frequently speculated to be the NSA, CIA, or MI6, though no government link has ever surfaced.',
      },
    ],
    connections: ['voynich-manuscript', 'uvb-76-buzzer', 'toynbee-tiles'],
    links: [
      { label: 'Wikipedia: Cicada 3301', url: 'https://en.wikipedia.org/wiki/Cicada_3301' },
    ],
  },
  {
    id: 'phineas-gage',
    catalog: 'RH-018',
    title: 'Phineas Gage & the Iron Rod',
    year: '1848',
    sortYear: 1848,
    era: '19th c.',
    category: 'Secret Science',
    location: 'Cavendish, Vermont',
    depth: 3,
    depthLabel: 'Curiosity Spiral',
    readMinutes: 5,
    hook: 'A 3-foot iron tamping rod blasted straight through a railroad foreman’s skull—and he walked away talking.',
    summary:
      'On September 13, 1848, railroad foreman Phineas Gage accidentally sparked blasting powder while packing a hole. The explosion shot a 13-pound iron rod upward beneath his left cheekbone, straight through his frontal lobe, and out the top of his head—landing 80 feet away. Astonishingly, Gage sat upright in an ox cart minutes later and cracked a joke to the town doctor. He survived another 12 years, becoming neuroscience’s foundational case study on how brain regions shape personality.',
    whyWeird:
      'Friends famously claimed "Gage was no longer Gage"—yet modern historians discovered he later recovered enough to work as a long-distance stagecoach driver in Chile.',
    timeline: [
      {
        when: 'Sept 13, 1848',
        what: 'Tamping iron blasts clean through Gage’s left frontal lobe during rail construction.',
      },
      {
        when: '1849–1850',
        what: 'Briefly tours New England showing off his healed skull and carrying the iron rod everywhere.',
      },
      {
        when: '1852–1859',
        what: 'Spends seven years driving horse-drawn stagecoaches along rugged mountain routes in Chile.',
      },
    ],
    theories: [
      {
        label: 'Early Proof of Brain Localization & Neuroplasticity',
        status: 'Verified Fact',
        detail:
          'Modern MRI reconstructions show his injury damaged key frontal white-matter pathways, yet his later career hints at remarkable long-term recovery.',
      },
    ],
    connections: ['tarrare', 'tanganyika-laughter'],
    links: [
      { label: 'Wikipedia: Phineas Gage', url: 'https://en.wikipedia.org/wiki/Phineas_Gage' },
    ],
  },
];
