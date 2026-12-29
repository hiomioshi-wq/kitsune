// Generates 18 original sequels to public-domain classics across 3 Kitsune Original series:
// - After the Last Page (6 Gothic, Sci-Fi & Dark Classic Sequels)
// - Beyond the Classic Shore (6 Wonder, Adventure & Fairy-Tale Sequels)
// - The Quiet Casebook (6 Mystery, Romance & Fireside Classic Sequels)
// Run: node tools/make-public-domain-sequels.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const OUT_DIR = resolve(ROOT, "public/originals/public-domain-sequels");

mkdirSync(OUT_DIR, { recursive: true });

const esc = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

function wrapLines(text, maxChars) {
  const words = String(text).split(/\s+/).filter(Boolean);
  const lines = [];
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length > maxChars && cur) {
      lines.push(cur);
      cur = w;
    } else {
      cur = (cur + " " + w).trim();
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

function makeCover({ title, subtitle, seriesBadge, top, mid, bot, accent, trim, paper = "#fff6e6", ink = "#1b1d33", motif }) {
  const lines = wrapLines(title, 18).slice(0, 3);
  const fontSize = lines.length >= 3 ? 40 : 46;
  const step = lines.length >= 3 ? 44 : 50;
  const startY = lines.length === 1 ? 745 : lines.length === 2 ? 718 : 700;
  const tspans = lines
    .map((l, i) => `<tspan x="52" dy="${i === 0 ? 0 : step}">${esc(l)}</tspan>`)
    .join("");

  const motifs = {
    iceberg: `
      <circle cx="445" cy="145" r="56" fill="${accent}" opacity="0.28"/>
      <circle cx="445" cy="145" r="34" fill="${paper}" opacity="0.9"/>
      <path d="M0 430 L110 270 L215 360 L330 220 L455 370 L600 290 L600 660 L0 660 Z" fill="${mid}" opacity="0.88"/>
      <path d="M110 270 L165 360 L90 430 Z M330 220 L390 340 L295 390 Z" fill="${paper}" opacity="0.24"/>
      <path d="M0 495 Q150 470 300 500 T600 485 L600 660 L0 660 Z" fill="${bot}" opacity="0.82"/>
      <path d="M180 460 L235 455 L245 430 L265 455 L320 460 L295 492 L205 492 Z" fill="${ink}" stroke="${trim}" stroke-width="2.5"/>
      <line x1="255" y1="455" x2="255" y2="385" stroke="${trim}" stroke-width="3"/>
      <path d="M255 392 L288 418 L255 430 Z" fill="${paper}" opacity="0.85"/>`,
    abbey: `
      <circle cx="300" cy="185" r="118" fill="${accent}" opacity="0.16"/>
      <circle cx="300" cy="185" r="72" fill="${paper}" opacity="0.92"/>
      <path d="M110 640 L110 340 L150 285 L190 340 L190 390 L260 390 L260 290 L300 220 L340 290 L340 390 L410 390 L410 325 L455 275 L500 325 L500 640 Z" fill="${ink}"/>
      <rect x="284" y="340" width="32" height="58" rx="16" fill="${accent}" opacity="0.9"/>
      <rect x="138" y="378" width="22" height="44" rx="11" fill="${trim}" opacity="0.55"/>
      <rect x="444" y="368" width="22" height="44" rx="11" fill="${trim}" opacity="0.55"/>
      <path d="M0 540 Q180 510 360 545 T600 520 L600 660 L0 660 Z" fill="${bot}" opacity="0.85"/>`,
    flask: `
      <circle cx="300" cy="340" r="155" fill="${accent}" opacity="0.18"/>
      <rect x="262" y="135" width="76" height="28" rx="6" fill="${trim}" stroke="${ink}" stroke-width="5"/>
      <path d="M272 163 L272 260 L178 465 Q162 505 204 515 L396 515 Q438 505 422 465 L328 260 L328 163 Z" fill="${mid}" stroke="${paper}" stroke-width="5"/>
      <path d="M214 398 Q262 372 300 400 T386 396 L414 468 Q422 496 392 504 L208 504 Q178 496 186 468 Z" fill="${accent}" opacity="0.9"/>
      <circle cx="265" cy="435" r="12" fill="${paper}" opacity="0.55"/>
      <circle cx="332" cy="458" r="16" fill="${paper}" opacity="0.45"/>
      <circle cx="298" cy="340" r="8" fill="${accent}" opacity="0.8"/>`,
    frame: `
      <rect x="135" y="110" width="330" height="430" rx="10" fill="${bot}" stroke="${trim}" stroke-width="18"/>
      <rect x="158" y="133" width="284" height="384" fill="${mid}" stroke="${accent}" stroke-width="3"/>
      <circle cx="300" cy="275" r="78" fill="${accent}" opacity="0.25"/>
      <ellipse cx="300" cy="270" rx="52" ry="66" fill="${paper}" opacity="0.18" stroke="${trim}" stroke-width="2.5"/>
      <path d="M215 470 Q300 385 385 470 L385 517 L215 517 Z" fill="${ink}" opacity="0.8"/>
      <path d="M135 110 L465 540" stroke="${trim}" stroke-width="2" opacity="0.25"/>
      <path d="M465 110 L135 540" stroke="${trim}" stroke-width="2" opacity="0.25"/>`,
    beacon: `
      <path d="M0 440 Q180 390 360 445 T600 420 L600 660 L0 660 Z" fill="${bot}"/>
      <circle cx="300" cy="235" r="140" fill="${accent}" opacity="0.18"/>
      <circle cx="300" cy="235" r="82" fill="${accent}" opacity="0.34"/>
      <circle cx="300" cy="235" r="34" fill="${paper}"/>
      <path d="M300 235 L60 75 M300 235 L540 95 M300 235 L150 40 M300 235 L460 35" stroke="${accent}" stroke-width="3" opacity="0.45" stroke-dasharray="10 10"/>
      <path d="M262 490 L282 325 L318 325 L338 490 Z" fill="${ink}" stroke="${trim}" stroke-width="4"/>
      <line x1="255" y1="490" x2="345" y2="490" stroke="${trim}" stroke-width="6"/>`,
    wallpaper: `
      <rect x="65" y="70" width="470" height="540" fill="${mid}" stroke="${trim}" stroke-width="4"/>
      <path d="M140 70 V610 M240 70 V610 M340 70 V610 M440 70 V610" stroke="${accent}" stroke-width="18" opacity="0.32"/>
      <path d="M90 175 Q140 120 190 175 T290 175 T390 175 T490 175" fill="none" stroke="${ink}" stroke-width="7" opacity="0.45"/>
      <path d="M90 315 Q140 260 190 315 T290 315 T390 315 T490 315" fill="none" stroke="${ink}" stroke-width="7" opacity="0.45"/>
      <path d="M90 455 Q140 400 190 455 T290 455 T390 455 T490 455" fill="none" stroke="${ink}" stroke-width="7" opacity="0.45"/>
      <path d="M250 160 C310 190 340 290 295 360 C250 430 295 510 355 540" fill="none" stroke="${paper}" stroke-width="5" opacity="0.7"/>`,
    clock: `
      <circle cx="300" cy="330" r="175" fill="${mid}" stroke="${trim}" stroke-width="12"/>
      <circle cx="300" cy="330" r="150" fill="${paper}" stroke="${ink}" stroke-width="5"/>
      <circle cx="300" cy="330" r="128" fill="none" stroke="${accent}" stroke-width="2" stroke-dasharray="4 14"/>
      <line x1="300" y1="330" x2="300" y2="215" stroke="${ink}" stroke-width="10" stroke-linecap="round"/>
      <line x1="300" y1="330" x2="300" y2="415" stroke="${accent}" stroke-width="8" stroke-linecap="round"/>
      <circle cx="300" cy="330" r="14" fill="${trim}" stroke="${ink}" stroke-width="4"/>
      <rect x="276" y="122" width="48" height="32" rx="8" fill="${trim}" stroke="${ink}" stroke-width="4"/>`,
    compass: `
      <circle cx="300" cy="325" r="170" fill="${mid}" stroke="${trim}" stroke-width="10"/>
      <circle cx="300" cy="325" r="142" fill="none" stroke="${accent}" stroke-width="2.5" stroke-dasharray="8 8"/>
      <polygon points="300,175 330,325 300,475 270,325" fill="${accent}"/>
      <polygon points="150,325 300,295 450,325 300,355" fill="${paper}"/>
      <circle cx="300" cy="325" r="18" fill="${trim}" stroke="${ink}" stroke-width="5"/>
      <path d="M90 120 l8 20 l20 8 l-20 8 l-8 20 l-8 -20 l-20 -8 l20 -8 Z" fill="${paper}" opacity="0.85"/>
      <path d="M495 145 l6 16 l16 6 l-16 6 l-6 16 l-6 -16 l-16 -6 l16 -6 Z" fill="${trim}" opacity="0.9"/>`,
    ship: `
      <circle cx="435" cy="155" r="68" fill="${trim}" opacity="0.85"/>
      <path d="M0 445 Q150 410 300 445 T600 430 L600 660 L0 660 Z" fill="${mid}"/>
      <path d="M0 515 Q150 485 300 520 T600 500 L600 660 L0 660 Z" fill="${bot}"/>
      <path d="M160 440 L440 440 L405 510 L195 510 Z" fill="${ink}" stroke="${trim}" stroke-width="4"/>
      <line x1="295" y1="440" x2="295" y2="210" stroke="${ink}" stroke-width="9"/>
      <path d="M295 225 Q400 285 385 395 L295 395 Z" fill="${paper}"/>
      <path d="M295 255 Q215 305 220 395 L295 395 Z" fill="${accent}" opacity="0.85"/>`,
    window: `
      <path d="M0 455 Q150 385 300 455 T600 420 L600 660 L0 660 Z" fill="${mid}"/>
      <path d="M140 600 L140 245 Q140 120 300 120 Q460 120 460 245 L460 600 Z" fill="${paper}" stroke="${trim}" stroke-width="14"/>
      <path d="M160 580 L160 250 Q160 142 300 142 Q440 142 440 250 L440 580 Z" fill="${top}"/>
      <path d="M245 580 Q290 420 330 340 L370 340 Q335 450 355 580 Z" fill="#f0c93a"/>
      <line x1="300" y1="142" x2="300" y2="580" stroke="${trim}" stroke-width="8"/>
      <line x1="160" y1="340" x2="440" y2="340" stroke="${trim}" stroke-width="8"/>`,
    dock: `
      <rect x="0" y="420" width="600" height="240" fill="${bot}"/>
      <circle cx="430" cy="285" r="78" fill="${accent}" opacity="0.22"/>
      <circle cx="430" cy="285" r="36" fill="${accent}" opacity="0.72"/>
      <circle cx="430" cy="285" r="14" fill="${paper}"/>
      <line x1="430" y1="420" x2="430" y2="620" stroke="${accent}" stroke-width="10" opacity="0.32" stroke-dasharray="14 14"/>
      <path d="M0 515 L290 445 L335 462 L0 585 Z" fill="${ink}" stroke="${trim}" stroke-width="3"/>
      <line x1="140" y1="535" x2="140" y2="615" stroke="${ink}" stroke-width="14"/>
      <line x1="255" y1="490" x2="255" y2="585" stroke="${ink}" stroke-width="12"/>`,
    library: `
      <rect x="58" y="88" width="484" height="532" rx="10" fill="${bot}" stroke="${trim}" stroke-width="6"/>
      <rect x="86" y="135" width="428" height="26" fill="${trim}" opacity="0.55"/>
      <rect x="86" y="295" width="428" height="26" fill="${trim}" opacity="0.55"/>
      <rect x="86" y="455" width="428" height="26" fill="${trim}" opacity="0.55"/>
      <rect x="112" y="172" width="38" height="123" fill="${accent}"/>
      <rect x="158" y="188" width="32" height="107" fill="${mid}"/>
      <rect x="198" y="166" width="44" height="129" fill="${trim}"/>
      <rect x="252" y="182" width="36" height="113" fill="${paper}" opacity="0.75"/>
      <rect x="315" y="332" width="46" height="123" fill="${trim}"/>
      <rect x="370" y="346" width="34" height="109" fill="${accent}"/>
      <rect x="414" y="328" width="48" height="127" fill="${mid}"/>`,
    lantern: `
      <circle cx="300" cy="300" r="165" fill="${accent}" opacity="0.22"/>
      <circle cx="300" cy="300" r="95" fill="${accent}" opacity="0.34"/>
      <line x1="300" y1="80" x2="300" y2="180" stroke="${trim}" stroke-width="7"/>
      <rect x="220" y="180" width="160" height="240" rx="56" fill="${paper}" stroke="${ink}" stroke-width="8"/>
      <path d="M220 250 H380 M220 350 H380" stroke="${ink}" stroke-width="5" opacity="0.65"/>
      <circle cx="300" cy="300" r="34" fill="${trim}"/>
      <path d="M180 420 Q300 450 420 420" fill="none" stroke="${trim}" stroke-width="6"/>`,
    key: `
      <circle cx="300" cy="230" r="92" fill="none" stroke="${trim}" stroke-width="18"/>
      <circle cx="300" cy="230" r="56" fill="none" stroke="${accent}" stroke-width="6"/>
      <circle cx="300" cy="230" r="22" fill="${paper}" opacity="0.85"/>
      <line x1="300" y1="322" x2="300" y2="545" stroke="${trim}" stroke-width="20" stroke-linecap="round"/>
      <line x1="300" y1="448" x2="380" y2="448" stroke="${trim}" stroke-width="16" stroke-linecap="round"/>
      <line x1="300" y1="498" x2="362" y2="498" stroke="${accent}" stroke-width="14" stroke-linecap="round"/>`,
  };

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 900" width="600" height="900">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${top}"/>
      <stop offset="55%" stop-color="${mid}"/>
      <stop offset="100%" stop-color="${bot}"/>
    </linearGradient>
  </defs>
  <rect width="600" height="900" fill="url(#sky)"/>
  ${motifs[motif] || motifs.lantern}
  <rect x="24" y="24" width="552" height="852" fill="none" stroke="${trim}" stroke-width="2" opacity="0.45"/>
  <rect x="30" y="640" width="540" height="206" fill="${paper}" stroke="${ink}" stroke-width="6"/>
  <text x="52" y="${startY}" font-size="${fontSize}" font-family="'Trebuchet MS','Segoe UI',system-ui,sans-serif" font-weight="900" fill="${ink}">${tspans}</text>
  <text x="52" y="822" font-size="19" font-family="'Trebuchet MS','Segoe UI',system-ui,sans-serif" fill="#b42a3a" font-weight="700" letter-spacing="1.2">${esc(seriesBadge)} · ${esc(subtitle)}</text>
</svg>\n`;
}

const SERIES_DATA = [
  {
    id: "after-the-last-page",
    title: "After the Last Page",
    rights: "A Kitsune Original. Released under Creative Commons Attribution 4.0 (CC BY 4.0).",
    blurb: "Six original sequels picking up after the final chapters of classic gothic and science-fiction works—Frankenstein, Dracula, Jekyll & Hyde, Dorian Gray, The War of the Worlds, and The Yellow Wallpaper.",
    note: "Original continuations inspired by public-domain classics in Kitsune's Free Classics shelf.",
    stories: [
      {
        id: "pd-seq-icebound-ledger",
        slug: "the-icebound-ledger",
        title: "The Icebound Ledger",
        label: "Sequel to Frankenstein",
        subtitle: "FRANKENSTEIN SEQUEL",
        minutes: 8,
        blurb: "Three winters after Robert Walton turned south from the Arctic ice, his sister Margaret receives a salt-stained dispatch box containing five pages written after the Creature vanished into the dark.",
        cover: { top: "#102133", mid: "#244766", bot: "#09131d", accent: "#8fd8ff", trim: "#d7e8f5", motif: "iceberg" },
        paragraphs: [
          "The box reached England aboard a Greenland whaler whose captain refused to step farther ashore than the bollard at Whitby. It was bound in waxed sailcloth, sealed with tallow, and addressed in Robert Walton's unmistakable slant—except that the final ink stroke of my name looked as though it had been pressed by a colder, heavier hand than his.",
          "Inside lay no journal of triumph, only a narrow leather ledger stamped with the mark of a Geneva stationer and five loose sheets sewn together with hemp twine. The top sheet bore no greeting. It began with a date eleven months after my brother's ship had cleared the pack ice.",
          "\"I did not build the pyre,\" the writing ran. \"I gathered driftwood from the shore of an island that has no name on the Admiralty charts, and when the moon rose green above the ridges I understood that fire would be only another pride—one last imitation of my maker's impatience. Instead I walked until the snow gave up trying to hold my weight.\"",
          "I read the passage twice by the parlor grate before I could persuade my fingers to turn the leaf. My brother's letters had always trembled at the margins when he spoke of the North, as if the vastness were listening. This hand did not tremble at all. It was patient, geometric, almost gentle.",
          "The second page described a hut built of whale ribs and slate along a sound where seals slept within arm's reach of the hearth. There the writer had kept a single brass lamp lit—not to signal passing ships, he insisted, but because he had grown weary of the dark knowing his shape by heart. In winter, when the ice pressed inward and groaned like an organ in an empty cathedral, he read old volumes saved from the wreck of a Russian brig: a botanical atlas, a grammar of the Danish tongue, and a child's primer full of pencil sketches of orchards.",
          "\"I learned the names of apples I shall never taste,\" he wrote. \"It is a quieter sorrow than revenge, and I find it leaves more room in the chest for breathing.\"",
          "On the third sheet, the script grew smaller. A Norwegian surveyor had fallen through thin river-ice two miles east of the ridge. The writer had carried him to the hut, splinted his wrist with barrel staves, and fed him warmed broth until the fever broke. When the surveyor opened his eyes in the amber half-light of the lamp, he did not scream. Snowblind from the glare, he mistook his host for a towering trapper of the northern settlements, thanked him in halting English, and left a pair of wool mittens beside the stove before staggering back toward his sled dogs.",
          "\"For three days,\" the page confessed, \"I did not speak a word aloud, only held those mittens in my palms and wondered how easily kindness passes between strangers when neither can see the other clearly.\"",
          "The fourth sheet held only a list of latitudes, carefully corrected for magnetic drift, and a single note concerning a cairn of black stones stacked above the tide line. Beneath it, the final page ended in a sentence that still wakes me whenever the wind runs along the eaves:",
          "\"Tell Captain Walton that I kept no vow of hatred, and that the world is wider than his friend's laboratory or my own grief. If any sailor asks where I have gone, say that I walked north until the compass grew tired of pointing—and that for the first time in all my years, I left no footprint behind me.\"",
          "I locked the ledger in the cedar chest beside Robert's old sextant. Sometimes, when the harbour fog rolls in thick enough to hide the cliffs, I take out the brass key and simply hold it, listening to the fire settle, glad that somewhere beyond the charts the lamp is still burning.",
        ],
      },
      {
        id: "pd-seq-carfax-estate",
        slug: "the-carfax-estate",
        title: "The Carfax Estate",
        label: "Sequel to Dracula",
        subtitle: "DRACULA SEQUEL",
        minutes: 8,
        blurb: "Seven years after the chase in Transylvania, Mina Harker receives a solicitor's note explaining that someone has been paying the ground rent on Carfax Abbey in gold coin dated 1898.",
        cover: { top: "#160d18", mid: "#331a2b", bot: "#09050b", accent: "#e85d75", trim: "#e6c37a", motif: "abbey" },
        paragraphs: [
          "The letter came on thick cream paper from a firm in Chancery Lane that Jonathan had never heard of. The clerk's penmanship was exemplary, the tone politely baffled: would Mrs. Harker be so good as to confirm whether her household wished to continue settling the ground rent on the ruined chapel and outer acreage of Carfax Abbey by couriered sovereigns, or whether an annual bank draft would spare everyone the trouble?",
          "Jonathan laughed first, thinking it an administrative ghost left behind by one of the Count's old London agents. He stopped laughing when we saw the receipt date stamped across the ledger copy: the fourteenth of November, every single year since we had returned from the Borgo Pass.",
          "That evening we took the late train down into Essex, carrying no stakes and no garlic—only a lantern, a revolver Jonathan kept wrapped in oiled flannel, and the small linen pouch of dried wildflower stems our son Quincey had insisted on tucking into my coat pocket.",
          "Carfax had not grown gentler in seven years. Briar crept over the broken parapet, and the pond lay flat as pewter beneath a low moon. Yet as we crossed the sunken flagstones toward the chapel door, the rusted iron hinges did not shriek. Someone had oiled them.",
          "A single brass candlestick burned inside the nave, set on an overturned packing crate. Beside it stood a tin kettle, a folded wool blanket, and an open copy of the parish register. No tall shadow rose from the stonework. Instead, a thin woman in a grey railway cloak stepped politely out of the vestry, raising both hands so we could see they were empty.",
          "\"You are early,\" she said, her accent caught halfway between Budapest and Dover. \"I do not usually come until the quarter-day.\"",
          "Her name was Ilona Szabo, and she had been the youngest daughter of the housekeeper who fled the castle the spring before Jonathan arrived. She was no vampire, only a practical woman who had spent six years buying up old deeds across three counties so no developer or occultist would ever break open the foundations and scatter whatever dust remained in the damp earth.",
          "\"I pay the rent in my own father's coins,\" she told us, pouring lukewarm tea into two chipped enamel cups. \"When you leave a grave unrecorded, people dig it up to see if the stories are true. When you pay the taxes on it, the Crown protects it better than any cross.\"",
          "Jonathan walked once around the chapel walls, checking the sealed vault doors with the narrow beam of the lantern. Everything was dry, quiet, and stubbornly ordinary. Not a single stone had been shifted since the morning we left London.",
          "Before we caught the return train, Ilona handed me a folded slip of paper with a post-office box in Colchester. \"If the quiet ever breaks,\" she said, \"write to me before you write to your professor. Old houses forget their masters slowly, and sometimes all they need is someone boring to sweep the steps.\"",
          "We rode home across the marshes while the stars tilted west. In the carriage, Jonathan slipped the Chancery Lane receipt into his wallet beside a photograph of Quincey, and for the first time since 1893 we did not leave the bedroom lamp burning until dawn.",
        ],
      },
      {
        id: "pd-seq-unopened-bottle",
        slug: "the-unopened-bottle",
        title: "The Unopened Bottle",
        label: "Sequel to Dr. Jekyll & Mr. Hyde",
        subtitle: "JEKYLL & HYDE SEQUEL",
        minutes: 7,
        blurb: "When Gabriel Utterson's chambers are cleared after his death, his young clerk finds a small fourth phial behind the wine cellar—labeled not Hyde, but The Quiet One.",
        cover: { top: "#0f1c1b", mid: "#1d3d38", bot: "#08100f", accent: "#6de6b8", trim: "#d9b974", motif: "flask" },
        paragraphs: [
          "Mr. Utterson had kept the key to the lower cabinet on the same iron ring as his front-door latch, which is why nobody thought to look inside it until the afternoon the auctioneer came to value the mahogany shelves. I was twenty-three, three months out of articles, and assigned the dullest work in London: listing what could be sold and burning what could not.",
          "Behind two dusty racks of port sat a cedar box no wider than a prayer book. It held a single glass phial stoppered with red sealing wax, a spoon tarnished black, and a half-sheet of Henry Jekyll's neat, sloping handwriting.",
          "I knew the story only as a rumor whispered by the senior clerks when the fog pressed against the windows of Lincoln's Inn Fields. Nobody spoke Dr. Jekyll's name after five o'clock. Yet here lay a fourth compound—clear as rainwater, with none of the violent crimson fizz described in the coroner's sealed testimony.",
          "\"To my dear Utterson,\" the note began, \"if this drawer is ever opened in kindness, destroy the contents before twilight. The salt I bought from Maw's was not the impurity that ruined me; it was the certainty that I could divide a man cleanly into better and worse without leaving a third creature starving in the hallway.\"",
          "Beneath the line, in smaller ink, he had added a label: *Formula IV — The Quiet One.*",
          "\"Once, only once, I drank it on a Tuesday morning when the rain would not stop. I did not grow taller, nor crueler, nor younger. I simply sat by the window for three hours without wanting to prove anything to anyone. I remembered the names of the birds on the garden wall. I forgave a boy who had mocked my shoes when I was nine. When it wore off, I wept harder than I had after any of Hyde's crimes, because I knew then I could never afford to manufacture peace in a glass.\"",
          "I stood in the dim cellar listening to the street lamps hiss outside. The temptation was ridiculous and enormous—not to become a monster, only to borrow three silent hours from a dead doctor's cupboard.",
          "Instead, I carried the cedar box up to the kitchen sink, broke the wax seal against the porcelain edge, and watched the clear liquid vanish down the drain with a rush of cold Thames water. It smelled faintly of cedar shavings and winter mint.",
          "Then I took my hat, walked out into the damp October dusk, and sat on a park bench opposite the square until the sparrows settled in the plane trees. It was not quite three hours, and it was not bottled peace—only London evening, ordinary and unfinished, which turned out to be enough.",
        ],
      },
      {
        id: "pd-seq-gilded-canvas",
        slug: "the-gilded-canvas",
        title: "The Gilded Canvas",
        label: "Sequel to The Picture of Dorian Gray",
        subtitle: "DORIAN GRAY SEQUEL",
        minutes: 8,
        blurb: "Thirty years after the scandal in Grosvenor Square, a soot-blackened frame arrives at a Soho picture restorer's bench—and the face beneath the varnish refuses to stay finished.",
        cover: { top: "#1e1622", mid: "#3c2939", bot: "#0e0a10", accent: "#e8b96a", trim: "#f2d699", motif: "frame" },
        paragraphs: [
          "The canvas smelled of wet coal smoke and peppermint oil. It had spent thirty years rolled inside a tin trunk in the basement of a Kensington estate agent, forgotten after the house in Grosvenor Square changed hands twice and the servants went their separate ways.",
          "My employer, a tired Dutchman named Vermeer who swore he was no relation, gave me two instructions before leaving for Brighton: clean the varnish gently, and do not mention the signature in the lower left corner to any newspaper man.",
          "The signature read *Basil Hallward, 1890*.",
          "I worked under a green glass shade late into the rainy evenings, lifting grey soot with cotton swabs dipped in turpentine and patience. Every portrait carries a secret—usually a clumsily painted ear, or an earlier lover painted out beneath a velvet curtain. This one carried something stranger: as the dirt came away, the canvas seemed to cool beneath my fingertips, the way marble cools after a summer storm.",
          "By Thursday night the cheekbones emerged, luminous and absurdly young. By Saturday, the golden hair caught the gaslight as though it had been gilded with real leaf. Yet when I stepped back to admire the restoration, my heart gave an unpleasant little jolt.",
          "The eyes were not looking out at the viewer. They were looking down at the bottom of the frame, where a faint pale scratch crossed the painted coat just over the ribs.",
          "I checked my notebook. I had not slipped with the scraper. When I leaned closer with the magnifying glass, the scratch was neither a crack nor a tear—it was an old needle-thin mend, pulled together from the back with blue silk thread, the kind of seam a tailor makes when a gentleman asks him not to ask questions.",
          "On Sunday morning, a tall elderly man with silver hair and an immaculate umbrella rang the shop bell. He did not introduce himself as a relative or a collector. He only stood quietly in the doorway while rain ticked against the pane, studying the restored portrait for a long, unhurried minute.",
          "\"You brought back the light in the curtains,\" he said softly. \"Basil always liked that morning in June. He thought if he painted it quickly enough, nobody would ever grow bored of it.\"",
          "\"Are you here to buy it?\" I asked.",
          "He smiled, a thin expression that did not reach his eyes, and laid a twenty-pound note beside the jar of brushes. \"No, my dear fellow. I am only here to pay you to leave it half-finished. Put the dust-sheet back over the glass, lock it in the storeroom, and let it age like the rest of us.\"",
          "He lifted his umbrella and stepped back into the Soho mist. That afternoon I wrote *Unclaimed Study — Do Not Unwrap* on a luggage tag, tied it neatly to the gilded frame, and carried it down to the quietest shelf in the cellar, where no mirror hung across from it.",
        ],
      },
      {
        id: "pd-seq-second-cylinder",
        slug: "the-second-cylinder",
        title: "The Second Cylinder",
        label: "Sequel to The War of the Worlds",
        subtitle: "WAR OF THE WORLDS SEQUEL",
        minutes: 8,
        blurb: "Ten years after the red weed withered, a telegraph operator at Woking notices a faint green flare above Horsell Common blinking in clean, hesitant Morse.",
        cover: { top: "#101a16", mid: "#21382c", bot: "#070c0a", accent: "#7ff28c", trim: "#c6d99a", motif: "beacon" },
        paragraphs: [
          "The gorse had grown back over the pit on Horsell Common, thicker than before, as if the earth were anxious to hide the scar with yellow blossoms and stubborn brambles. Children kicked footballs fifty yards from the fence where the first cylinder had cooled. Only the old railway porters still checked the sky above Chobham at dusk.",
          "I worked the night key at Woking junction, translating coal manifests and delayed passenger advisories into crisp copper clicks. It was quiet work, until the third Tuesday of August, when the green lamp started blinking above the pines.",
          "It was not a comet and not a signal rocket from the barracks. It glowed for half a second, went dark, glowed for a full second, and repeated—the exact cadence of a cautious hand trying out an unfamiliar telegraph key.",
          "I pulled my brass spyglass from the drawer and pressed my elbow against the sill. Through the mist, on the rim of the fenced crater, stood no tripod and no towering machine—only a pale glass lantern no larger than a railway guard's, mounted on three bent copper legs.",
          "I wrote the dots and dashes on the back of a timetable before I realized what they spelled: *WAIT. NO. WATER.*",
          "My collar went damp. Every textbook published since the invasion insisted the Martians were gone for good, felled by humble bacteria and the mercy of English mud. Yet someone—or something—had remembered the code our own army heliographs had flashed across Surrey during those terrible three weeks.",
          "Against every regulation of the South Western Railway, I picked up my hooded signal lamp, leaned halfway out of the signal-box window, and flashed back three slow letters: *WHO.*",
          "For five minutes the common stayed black. I was ready to laugh at myself and blame the night's damp whiskey when the pale green eye returned, steadier this time, tapping slowly across the heather: *SMALL. LEFT. COLD.*",
          "Before dawn I walked out along the sandy path carrying a tin pail of fresh pump water and a thick folded horse-blanket from the siding. Inside the fenced pit, half-buried beneath a rusted cylinder flange, lay a bronze-colored canister no bigger than a coal-scuttle—empty of weapons, cracked along its rim, humming softly like a kettle about to boil.",
          "I set the pail down three feet from the rim and stepped back into the wet grass. I did not know if the light inside it belonged to a stranded scholar, a forgotten scout, or a signal-machine running on the last drop of a dying battery. I only knew the war had ended ten years ago, and leaving anything in the dark to ask for water felt beneath us.",
          "When I returned with the morning papers at seven, the canister was gone, the water pail was upright and empty, and beside it rested a single thin disk of smooth emerald glass, warm enough to dry the dew off my palm.",
        ],
      },
      {
        id: "pd-seq-yellow-parlour",
        slug: "the-yellow-parlour",
        title: "The Yellow Parlour",
        label: "Sequel to The Yellow Wallpaper",
        subtitle: "YELLOW WALLPAPER SEQUEL",
        minutes: 7,
        blurb: "An architectural surveyor hired to strip an empty summer estate's attic nursery discovers that the famous yellow paper has been pasted back up from the inside—with margin notes dated next July.",
        cover: { top: "#2b2310", mid: "#5c4a18", bot: "#171207", accent: "#f2cb4d", trim: "#f7e6a3", motif: "wallpaper" },
        paragraphs: [
          "The real-estate firm paid me forty dollars to measure the attic nursery, test the plaster for damp, and strip whatever remained of the old Victorian paper before the new buyers arrived from Boston. It was supposed to be a single afternoon's work with a steel scraper and a bucket of warm vinegar.",
          "The iron bedstead was still bolted to the floorboards, though someone had scrubbed the brass rails bright. Above the baseboard, the notorious yellow paper hung in ragged ribbons—except along the west wall, where two fresh strips had been carefully smoothed flat with flour paste.",
          "I ran the edge of my scraper beneath a curled corner, expecting the dry crackle of sixty-year-old glue. Instead the paper yielded with a soft, damp pull, releasing the faint scent of clove oil and lemon peel.",
          "On the reverse side, written in neat blue fountain ink, stood a floor plan of the very room I was standing in. Every window was measured to the quarter-inch. Every floorboard creak was marked with a small asterisk. And in the wide white margin beneath the gable, someone had written: *For the woman who comes after me — do not paint it white. Paint it the color of open sky.*",
          "I lowered the scraper to the windowsill and looked at the date penciled below the signature. It was eleven months in the future.",
          "Downstairs the hall clock struck four. Through the barred window I could see the hedges dropping straight toward the river, just as sharp and ordinary as the surveyor's map in my satchel. Nothing crept behind the pattern. No shadow pressed against the plaster. There was only a room built too small for the minds asked to live inside it, and a stack of careful measurements left behind so the next visitor would know where the door actually swung.",
          "I did not finish scraping the west wall. I went down to my truck, fetched the spare sketchbook from under the seat, and copied the entire diagram—every asterisk, every hinge mark, every note about the afternoon light falling across the pine boards.",
          "Then I wrote my own recommendations on the firm's letterhead: *Remove the bars from the east and south windows. Replace the heavy latch with a brass knob that turns from both sides. Strip the attic completely, replaster in pale blue-grey, and leave the keys on the kitchen table.*",
          "Before locking up, I taped a fresh blank envelope to the back of the closet door with a sharpened pencil tucked inside. If the next person needed to draw her way out of the room, she wouldn't have to borrow the wallpaper to do it.",
        ],
      },
    ],
  },
  {
    id: "beyond-the-classic-shore",
    title: "Beyond the Classic Shore",
    rights: "A Kitsune Original. Released under Creative Commons Attribution 4.0 (CC BY 4.0).",
    blurb: "Six original sequels stepping back through the looking glass, across the second star, over the yellow bricks, and out past the green dock—continuing Alice, Peter Pan, Treasure Island, Oz, The Odyssey, and The Great Gatsby.",
    note: "Original continuations inspired by public-domain classics in Kitsune's Free Classics shelf.",
    stories: [
      {
        id: "pd-seq-watchmakers-tea",
        slug: "the-watchmakers-tea",
        title: "The Watchmaker's Tea",
        label: "Sequel to Alice in Wonderland",
        subtitle: "WONDERLAND SEQUEL",
        minutes: 8,
        blurb: "At thirty, Alice notices the pocket watch on her London mantel has begun ticking backward toward six o'clock—and finds a tiny cream invitation wedged behind the brass pendulum.",
        cover: { top: "#1f2a44", mid: "#354b75", bot: "#111728", accent: "#f2859a", trim: "#f2d179", motif: "clock" },
        paragraphs: [
          "At thirty, Alice owned three sensible armchairs, a kettle that whistled on the correct note, and a strict policy against conversing with furniture before breakfast. That policy held firm until the Tuesday her grandfather's pocket watch began running backward.",
          "Not rapidly—just a courteous step at a time, as if it had remembered an appointment it missed in June and preferred to arrive without making a fuss. At four o'clock it struck five. At five o'clock it struck six, clicked its brass lid open, and coughed out a small cream envelope smelled faintly of buttered toast and pepper.",
          "The handwriting was atrocious: *DEAR ALICE, THE TEA IS STILL SIX O'CLOCK, ONLY WE HAVE RUN OUT OF CLEAN CUPS AND THE DORMOUSE HAS MISLAID TUESDAY. PLEASE BRING A SENSE OF PROPORTION. — H.*",
          "Alice sighed, poured herself a cup of ordinary Earl Grey, and tried to ignore the envelope. By noon it had hopped from the mantel to the desk, rearranged her bills by how cheerful they sounded, and slipped politely inside her umbrella stand.",
          "So at half-past five, wearing her sensible brown wool coat and carrying a tin of ginger biscuits, she opened the broom cupboard behind the stairs—where the wallpaper smelled unaccountably of damp clover—and stepped straight into a long mahogany garden table bathed in permanent golden afternoon.",
          "The March Hare was balancing a saucer on his nose. The Hatter looked precisely the same, except for a pair of silver spectacles perched crookedly above his brows, which made him look slightly like a retired librarian who had lost a bet with a parrot.",
          "\"You're late,\" the Hatter announced triumphantly. \"Or early. Honestly, since the watch learned to walk backward, I have stopped insisting on the distinction.\"",
          "\"Your cups are still unwashed,\" Alice observed, setting the biscuit tin squarely between the sugar bowl and a sleeping dormouse wearing a knitted thimble.",
          "\"That is why we invited a grown-up,\" said the Hare, brightening at once. \"Grown-ups are tremendous at rinsing things.\"",
          "Alice did not rinse a single cup. Instead, she sat down in the only chair that wasn't currently reciting Latin verbs, poured fresh tea into three spotless china bowls she pulled from her coat pocket, and announced that from now on Tuesday would occur strictly after Monday, whether it wanted to or not.",
          "The Hatter considered this with solemn gravity. \"Sounds awfully orderly.\"",
          "\"It leaves more room for biscuits,\" Alice replied.",
          "They sat together while the lanterns blinked on between the hedges, talking about nothing at all that could be put in a ledger. When Alice finally slipped back into her London hallway, the pocket watch was ticking forward again—only three minutes slow, just enough to remind her that sensible hours were never meant to be kept too tightly.",
        ],
      },
      {
        id: "pd-seq-second-star-log",
        slug: "the-second-star-log",
        title: "The Second Star Log",
        label: "Sequel to Peter Pan",
        subtitle: "PETER PAN SEQUEL",
        minutes: 8,
        blurb: "When Wendy's granddaughter Jane hangs an old brass compass on the nursery sill, a loose shadow taps on the glass with news: Neverland's lagoon is freezing from the bottom up.",
        cover: { top: "#0d1b38", mid: "#1d3a68", bot: "#060e1f", accent: "#6fe0ff", trim: "#f7d97e", motif: "compass" },
        paragraphs: [
          "The shadow did not belong to Peter. Jane could tell at once because it was shorter than the curtain tassel, terribly polite, and wore no hat. It knocked twice on the rain-streaked glass, folded itself neatly under the sash, and wrote four urgent words in frost along the mirror: *LAGOON IS FREEZING. COME.*",
          "Grandmother Wendy had told Jane all the rules before giving her the crooked brass compass: keep the window latched when the wind comes from the east, never lend a thimble to a fairy in a temper, and remember that flying only works if you stop calculating how far down the chimney-pots sit.",
          "So Jane pulled on her green cardigan, tucked three sugar lumps and a pocketknife into her belt, and stepped straight out over the London rooftops. The compass needle did not swing north. It tilted upward toward two bright stars hovering just beyond the smoke of Bloomsbury.",
          "When she drifted down past the masts of the lagoon, the water looked like hammered silver. Thin shelves of ice crept out from the mermaids' rock, trapping shells and bright ribbons of kelp beneath a pane as clear as nursery glass. Even the Lost Boys were silent, gathered around a small driftwood fire with their boots pressed too close to the embers.",
          "Peter sat on the highest bowlder, swinging his heels with exaggerated indifference, though Jane could see he was worried because he had forgotten to boast for nearly four minutes.",
          "\"It's only winter,\" he insisted. \"We haven't had a winter in ages. I think I invited it to keep the pirates quiet.\"",
          "\"You can't keep summer in a jar,\" Jane told him, kneeling to press her warm palm against the glowing edge of the ice. Beneath the clear surface, she saw why the lagoon was cold: someone had wedged an old tin clock—one that no longer ticked, only shivered—deep inside the coral arch.",
          "With three dives and a borrowed rope, Jane and the boys hauled the rusted timepiece onto the shingle. It wasn't a crocodile's clock at all. It was a London nursery alarum, dropped thirty summers earlier by a boy who had grown up and forgotten the island's name—and the island, lonely for its oldest friend, had kept the cold memory ticking beneath the waves.",
          "Jane wound the brass key just once. It chimed a single bright, ordinary bedtime bell.",
          "At once the frost melted back across the water in rippling circles of warm blue. The mermaids popped up spluttering and delighted, the fire crackled higher, and Peter jumped six feet into the air, grinning as if he had invented the thaw himself.",
          "\"Stay till morning?\" he asked.",
          "\"Only till the second bell,\" Jane said, folding the shadow's neat bow into her pocket. \"Someone has to remind you where the warm weather lives.\"",
        ],
      },
      {
        id: "pd-seq-empty-stockade",
        slug: "the-empty-stockade",
        title: "The Empty Stockade",
        label: "Sequel to Treasure Island",
        subtitle: "TREASURE ISLAND SEQUEL",
        minutes: 8,
        blurb: "Years after the Hispaniola returned to Bristol, innkeeper Jim Hawkins finds a single brass coin left on his bar—stamped with the latitude of an island nobody wanted to chart twice.",
        cover: { top: "#102836", mid: "#1f5063", bot: "#091820", accent: "#f0b958", trim: "#f5e1a4", motif: "ship" },
        paragraphs: [
          "The *Spy-Glass Inn* kept a quiet trade after dark: a few river pilots, an old sailmaker who mended canvas by the fire, and travelers waiting for the morning coach to Bath. I had hung Captain Smollett's brass quadrant above the hearth and promised my wife I was finished with salt water for good.",
          "Then a tall gentleman in a faded navy greatcoat ordered a pint of cider, paid with a coin nobody in Bristol had seen in twenty years, and walked back out into the fog before the froth had settled.",
          "It was a Spanish piece-of-eight, rubbed smooth along the edge—except someone had scratched four crisp numbers across the king's cheek. A latitude.",
          "I did not sleep that night. Not because I wanted the silver—the bar of gold left behind in the cave could sink to the bottom of the Atlantic for all I cared—but because the handwriting on the coin belonged to the one man who had never asked me for a favor I could refuse: Long John Silver.",
          "Three months later, aboard a small merchant brig bound for Jamaica, I persuaded the captain to drop anchor off the low sandy bar of that forgotten cove. The pines leaned just the same. The surf still cracked white against the skeleton rock.",
          "The old timber stockade stood empty, half-swallowed by creeping vines. Inside, however, someone had cleared a neat square of sand beneath the broken flagpole and driven a single oar upright into the earth.",
          "Tied to the blade with tarred twine hung a small oiled-canvas pouch. Inside lay no map and no cursed jewel—only a tiny wooden carving of a green parrot, a pair of tarnished silver spectacles, and a folded scrap of ship's logbook.",
          "\"Jim lad,\" it read, \"if you're foolish enough to sail back for a scratch on a coin, you'll do for a captain yet. I bought a little tavern outside Port Royal, traded the parrot's temper for a quiet verandah, and left the last of the silver right where it belongs—under the tide. Keep the inn dry, mind the shutters in November, and drink a glass to the ones who made it home.\"",
          "I stood on the beach a long time, holding the little wooden bird while the wind came clean and warm off the reef. Then I tucked the coin safely beside the carving, rowed back out to the brig, and told the captain to turn the wheel for Bristol.",
        ],
      },
      {
        id: "pd-seq-tenth-window-oz",
        slug: "the-tenth-window-oz",
        title: "The Tenth Window of Oz",
        label: "Sequel to The Wonderful Wizard of Oz",
        subtitle: "OZ SEQUEL",
        minutes: 8,
        blurb: "When a glassblower's tenth attic window arrives at the Emerald City by mistake, it shows a Kansas wheatfield where a single yellow brick has begun sprouting between the furrows.",
        cover: { top: "#153d2e", mid: "#286b4c", bot: "#0c241b", accent: "#f2cf4e", trim: "#a8f0c6", motif: "window" },
        paragraphs: [
          "Every craftsman in the Emerald City knew there were only nine attic windows in the famous glassblower's collection. That was written in the Royal Ledger, stamped twice in green wax, and confirmed by the Scarecrow after he counted carefully on both hands.",
          "So when a tenth crate arrived on Tuesday morning wrapped in brown straw and smelled distinctly of prairie wind, nobody wanted to sign for it.",
          "Princess Ozma summoned the Tin Woodman, the Scarecrow, and young apprentice glazier Pip, who had carried the crate up three flights of emerald stairs without breaking a single pane. Inside stood an arched window framed in plain unpainted oak—clear glass, no magic tint at all.",
          "\"Wait,\" whispered Pip, lifting the window toward the morning sun. \"It isn't empty.\"",
          "Through the oak frame stretched a wide Kansas wheatfield bowing in a warm July breeze. Along the fence row stood a weather-worn barn, a galvanized water tank, and—right beside the third furrow from the ditch—a neat bright rectangle of polished yellow brick, poking out of the dark soil like an unusually determined turnip.",
          "\"Dear me,\" said the Scarecrow, adjusting his straw collar. \"I do hope the rest of the road isn't planning a holiday. The traffic to the gates is already dreadful on market days.\"",
          "The Tin Woodman leaned closer, tapping his silver knuckles softly against the glass. \"Perhaps it is only homesick for the people who walked on it.\"",
          "Before anyone could decide whether to send the window back across the Deadly Desert, a girl's face appeared on the far side of the pane—sunburned, freckled, wearing a blue apron dusted with flour. She didn't seem frightened to see a tin man and a princess floating inside her barn window. She simply smiled, knelt beside the furrow, and patted the yellow brick lightly with her palm.",
          "\"I told Aunt Em it wasn't a sandstone,\" Dorothy said clearly through the glass. \"Tell everyone I haven't forgotten the color.\"",
          "Ozma laid her hand gently against the oak frame. \"We shall hang it in the west gallery,\" she promised, \"where the afternoon sun matches yours.\"",
          "And so the tenth window stayed in the Emerald City, never closed and never curtained—a small bright bridge between two kitchens, proving that even the longest roads know how to leave a marker in the wheat.",
        ],
      },
      {
        id: "pd-seq-island-unspoken-names",
        slug: "the-island-of-unspoken-names",
        title: "The Island of Unspoken Names",
        label: "Sequel to The Odyssey",
        subtitle: "ODYSSEY SEQUEL",
        minutes: 8,
        blurb: "Ten winters after the suitors fell, Telemachus sails west with a blind cartographer to find the one cove his father refused to let the bards put into song.",
        cover: { top: "#0f233b", mid: "#214970", bot: "#081424", accent: "#f0c869", trim: "#f5ebd3", motif: "ship" },
        paragraphs: [
          "Ithaca smelled of olive smoke and drying figs, and for ten winters my father had walked its terraced paths like any quiet landlord, checking the stone walls after storms and arguing gently with the goat-herds. The bards sang of Polyphemus, of Circe, of the wine-dark sea—yet on rainy evenings, when the hearth sank low, Odysseus would trace one blank cove on the edge of his bronze map and say nothing at all.",
          "When he grew too stiff in the knee to climb the harbor steps, I fitted out a narrow fishing skiff with two oarsmen and an old blind cartographer named Theron, who read coastlines by the smell of the wind and the pitch of the gulls.",
          "\"Your father told me once,\" Theron murmured as the white cliffs dropped behind us, \"that a story keeps what it loves, and a secret keeps what loves it back.\"",
          "We sailed west for eleven calm days until the salt tasted sweeter and the water brightened to the green of new leaves. On the twelfth morning, a small crescent island rose out of the haze—no towering cliffs, no monster's cave, only a pebble beach shaded by three wild pear trees and a stone well rimmed with moss.",
          "Beside the well sat an old fisherman mending a linen net. He did not ask our tribe or our king's lineage. He simply offered us dark barley bread, fresh water drawn cold from the rock, and a seat in the shade.",
          "\"A clever traveler came here once,\" the old man said, smiling as his shuttle slid through the twine. \"He had lost his ship, his crew, and half his pride. For seven days he did not invent a single clever lie. He helped me patch my roof, learned how to mend a willow basket, and slept without his sword under his pillow.\"",
          "\"Why did he never sing of it?\" I asked.",
          "\"Because when a hero leaves a place in a song,\" the fisherman replied, \"ships arrive looking for treasure. He wanted this cove to stay ordinary—just a place where a tired man could sit down and be nobody at all.\"",
          "We stayed until dusk, helped him drag his boat above the tide mark, and left a jar of Ithaca's best honey beside his doorway. When Theron drew the chart on the voyage home, he paused over that bright corner of the western sea—and left the parchment clean and unmarked, just as my father had wished.",
        ],
      },
      {
        id: "pd-seq-green-dock",
        slug: "the-green-dock",
        title: "The Green Dock",
        label: "Sequel to The Great Gatsby",
        subtitle: "GATSBY SEQUEL",
        minutes: 8,
        blurb: "Two summers after West Egg fell quiet, a young harbor pilot pulls a waterlogged leather suitcase from Long Island Sound—containing three unmailed letters and a receipt for a green glass bulb.",
        cover: { top: "#0b1a29", mid: "#173752", bot: "#060e16", accent: "#4cf2a3", trim: "#f0d37d", motif: "dock" },
        paragraphs: [
          "The sound stays mirror-flat in August right before the ferry turns east, and that is when old wood and lost hats drift back to shore. I was hauling the buoy line off West Egg point when my boathook caught the brass handle of a leather valise swollen heavy with salt water.",
          "Nobody still lived in the yellow mansion behind the lawn. The gates hung half-open, the gravel sprouted dandelions, and the only light on the water came from the small green bulb at the tip of the Buchanan dock across the bay—faint now, barely bright enough to guide a rowboat.",
          "I dried the valise beside my boathouse stove and pried the rusted clasp open with a screwdriver. Inside were two silk shirts gone stiff with brine, a yellowed timetable for the 1922 Louisville express, a small hardware receipt marked *One 60-watt green globe — paid in full*, and three letters folded neatly inside oiled paper.",
          "None of them were addressed to Daisy. All three were written to a young clerk in a Chicago shipping office—someone named Miller who had lent Jay Gatsby twenty dollars and a winter overcoat back when nobody knew his name.",
          "The first letter thanked him for the coat and promised to pay it back twice over. The second enclosed a bank draft for five hundred dollars and invited him to a party on Long Island where the orchestra played until the gulls woke up. The third, dated three days before the pool went silent, was shorter than the others:",
          "\"Old sport, if you get up here in September, skip the music and come around to the dock before sundown. I built a house big enough for a thousand strangers and forgot to put a decent porch on it. Bring the coat if you still have it. — J. G.\"",
          "I sat on the upturned dory for a long time watching the bay darken from blue to slate. Across the water, the green light flickered steadily in the evening mist—not a miracle, not a monument, just a sixty-watt bulb burning above wet planks.",
          "The next morning I re-addressed the dried letter to the last Chicago street number printed on the flap, stamped it with my own two cents, and dropped it in the brass mailbox outside the station. Some debts take too long to reach the dock, but you send them anyway.",
        ],
      },
    ],
  },
  {
    id: "the-quiet-casebook",
    title: "The Quiet Casebook",
    rights: "A Kitsune Original. Released under Creative Commons Attribution 4.0 (CC BY 4.0).",
    blurb: "Six original sequels exploring the quiet aftermaths of Sherlock Holmes, Pride and Prejudice, A Christmas Carol, The Count of Monte Cristo, Jane Eyre, and The Wind in the Willows.",
    note: "Original continuations inspired by public-domain classics in Kitsune's Free Classics shelf.",
    stories: [
      {
        id: "pd-seq-baker-street-chimney",
        slug: "the-baker-street-chimney",
        title: "The Baker Street Chimney",
        label: "Sequel to Sherlock Holmes",
        subtitle: "HOLMES SEQUEL",
        minutes: 8,
        blurb: "A retired Dr. Watson returns to 221B to clear out the upstairs dispatch box before renovation—and finds an envelope sealed in his own handwriting, marked Do Not Open Until It Snows in May.",
        cover: { top: "#1d1a1f", mid: "#3b3138", bot: "#0f0d10", accent: "#f2c36b", trim: "#e6d8be", motif: "lantern" },
        paragraphs: [
          "The workmen had already rolled up the Persian rug and stacked our old armchairs in the landing when I climbed the seventeen stairs of 221B for the last time. It was the third of May, and London was doing something impossible: wet, hesitant snowflakes were drifting past the bow window and melting instantly against the soot-darkened glass.",
          "I remembered the box behind the loose brick beside the hearth only because I heard my own voice laughing in my memory—telling Holmes he could never resist keeping one final puzzle for a rainy afternoon.",
          "Inside the japanned tin dispatch box lay a bundle of telegrams, three dried violets pressed inside a Bradshaw railway guide, and a cream envelope addressed to *John H. Watson, M.D.* in my very own slant. Across the flap stood seven words: *Do Not Open Until It Snows in May.*",
          "I slit the wax with my pocketknife. There was no murder map inside, no stolen treaty, no cipher scribbled by a fleeing anarchist. It was a single crisp page of Holmes's sharp angular handwriting, dated the spring before he retired to the Sussex downs.",
          "\"My dear Watson — since you are bound to outlive my patience with London fog, I took the liberty of forging your hand on the envelope so you would leave it alone until weather matched the occasion. You always insisted that our cases ended cleanly once the villain boarded the prison van. You were wrong, of course. The best part was never the arrest.\"",
          "I cleared my throat and stepped closer to the bright grey window. Snow whirled gently past the gas-lamp across Baker Street.",
          "\"The best part was the kettle at half-past ten, the sound of your pen scratching at the desk while I ruined a perfectly good violin string, and the certainty that however absurd the city grew, one honest man in the room would refuse to let me forget my hat. Take the afternoon train down to Eastbourne. The bees have been unusually polite this season, and I have put the spare teapot on the grate.\"",
          "I folded the letter carefully inside my breast pocket, gave the empty hearth one quiet pat, and walked down the stairs whistling—slightly off-key—all the way to Victoria Station.",
        ],
      },
      {
        id: "pd-seq-pemberley-library",
        slug: "the-pemberley-library",
        title: "The Pemberley Library",
        label: "Sequel to Pride and Prejudice",
        subtitle: "AUSTEN SEQUEL",
        minutes: 8,
        blurb: "Six winters into their marriage, Elizabeth Darcy uncovers a locked ledger behind the travel books—and learns Mr. Darcy has been secretly funding a lending library in Meryton under a pen name.",
        cover: { top: "#1e2a23", mid: "#354d3e", bot: "#111914", accent: "#e8a598", trim: "#efd08c", motif: "library" },
        paragraphs: [
          "It was raining with uncommon persistence across Derbyshire when Elizabeth finally resolved to alphabetize the travel shelves of the upper library—a project Mr. Darcy had politely discouraged for three successive winters.",
          "Behind two heavy folios of Italian ruins rested a narrow calfskin ledger bound with green ribbon. No family name appeared upon the spine, only the modest initials *F. D.* and a neat column of shipments sent south by carrier's wagon every quarter to the market town of Meryton.",
          "Elizabeth read the first three entries expecting estate timber or winter flannel. Instead she found forty copies of natural history primers, twelve bound volumes of Scottish poetry, a complete shelf of maps, and—tucked right beside a crate of sturdy wooden stools—*A Short Grammar for Young Ladies Who Prefer Clear Thinking.*",
          "The bills were paid in full from a private London account signed simply *A Friend of Good Roads*.",
          "When Darcy entered the library an hour later, shaking dampness from his cuffs, Elizabeth did not rise from the window seat. She merely closed the ledger neatly over her thumb and raised one delighted eyebrow.",
          "\"I had always suspected,\" she said, \"that you harbored a secret fondness for Hertfordshire. I had no idea it took the form of circulating atlases.\"",
          "A faint color touched his cheekbones—an effect that six years of marriage had failed to cure—and he set the fire-tongs back in their brass stand with great precision.",
          "\"Your cousin's house had very few tolerable volumes,\" he replied stiffly, \"and the young people of Meryton walked three miles to borrow a single damp almanac. It seemed… inefficient.\"",
          "\"Oh, exceedingly inefficient,\" Elizabeth agreed, crossing the carpet to take his arm. \"And I imagine the gentleman who drafted the book list took special care to include three histories of the navy and no sermons whatsoever.\"",
          "\"Four histories,\" Darcy corrected quietly, the smallest smile breaking across his face. \"Your sister Mary already owned enough sermons.\"",
          "Outside, the rain tapped gently against the tall arched glass. Elizabeth slid the green ledger back beside the Italian ruins—this time right where she could find it—and promised herself she would slip two novels of her own into the spring wagon before the ink dried on the receipt.",
        ],
      },
      {
        id: "pd-seq-fourth-spirit",
        slug: "the-fourth-spirit",
        title: "The Fourth Spirit",
        label: "Sequel to A Christmas Carol",
        subtitle: "DICKENS SEQUEL",
        minutes: 7,
        blurb: "Years after Ebenezer Scrooge transformed his counting-house, Bob Cratchit's daughter Belinda stays late on Christmas Eve and hears a quiet knock from a visitor claiming the ghosts forgot one small debt.",
        cover: { top: "#2b1619", mid: "#54262b", bot: "#170b0d", accent: "#f7c85c", trim: "#f5e6c8", motif: "lantern" },
        paragraphs: [
          "The coal stove hissed merrily inside Scrooge & Cratchit's outer office, which was a miracle in itself—ten years earlier, a clerk had to ask permission twice before lighting a single tallow candle. Outside, London bells were warming up for midnight, and Belinda Cratchit was tying red twine around the last ledger before heading home to Camden Town.",
          "Three soft knocks sounded on the frosted glass.",
          "Standing on the snowy step was a short, rosy-cheeked woman in a blue woolen shawl, holding a small brass tin like a muffin-seller's basket. She looked neither ghostly nor alarming—only like someone who had walked a long way in good boots.",
          "\"Is Mr. Scrooge still upstairs?\" she asked cheerfully.",
          "\"He left an hour ago with a hamper for the parish school,\" Belinda said, holding the door wide against the wind. \"Did you wish to leave a note?\"",
          "\"No note,\" said the visitor, warming her mittens by the stove. \"I am only the Fourth Spirit—the one nobody writes chapters about. Christmas Past brings the ache, Present brings the feast, and Yet to Come brings the warning. My job is much smaller. I come back ten years later to check whether the kettle is still warm.\"",
          "Belinda stared at her for a moment, then broke into a bright, delighted laugh. She poured two mugs of spiced cider from the tin pot Mr. Scrooge kept bubbling on the hob and handed one across the desk.",
          "\"He doubled my father's wages twice,\" Belinda told her. \"And Tim teaches sums to the younger boys every Thursday without a crutch now. And yesterday Mr. Scrooge spent two solid hours arguing with the poulterer because he wanted the *largest* goose for the cobbler's widow, not the cheapest.\"",
          "The little woman nodded warmly, sipping her cider. \"That is the finest report I have heard since 1844.\"",
          "Before stepping back out into the falling snow, she placed a tiny sprig of fresh holly squarely atop the closed ledger. \"Tell Ebenezer the books are balanced,\" she said, \"and that the ghosts consider themselves happily retired.\"",
          "When Belinda locked the door behind her, the street was empty save for a single line of cheerful footsteps heading straight toward the ringing steeple—and the office felt twice as warm all the way home.",
        ],
      },
      {
        id: "pd-seq-marseille-wharf",
        slug: "the-marseille-wharf",
        title: "The Marseille Wharf",
        label: "Sequel to The Count of Monte Cristo",
        subtitle: "MONTE CRISTO SEQUEL",
        minutes: 8,
        blurb: "Ten years after the white yacht vanished over the horizon, a young harbor clerk in Marseille receives a crate of sweet figs and a letter asking him to deliver one silver watch.",
        cover: { top: "#102838", mid: "#1d4f6b", bot: "#08161f", accent: "#e8b45c", trim: "#f5ebd3", motif: "key" },
        paragraphs: [
          "Every clerk on the old quay of Marseille knew the shadow of the Château d'If when the mistral blew cold off the bay. Most looked away from the white rock and bent back over their manifests. I had been hired only six months earlier to weigh olive oil and sign receipts for coastal schooners, which is why the cedar crate puzzled me so thoroughly.",
          "It arrived without a shipper's seal—just fresh purple figs packed in grape leaves, a generous gold napoleon tucked inside a linen handkerchief, and a single sealed letter addressed to a retired carpenter in the quiet hill village above Toulon.",
          "At the bottom of the carrier's slip stood two calm words: *Wait and hope.*",
          "The following Sunday I hired a cart and drove the dusty white road into the hills, carrying the heavy pocket watch wrapped inside the crate's velvet cloth. The carpenter lived in a stone cottage draped in rosemary, his hands scarred from fifty years of shipwright's tools.",
          "When he opened the velvet and saw the engraved anchor on the silver lid, he sat down sharply on his wooden bench. \"My brother lost this watch aboard the *Pharaon*,\" he whispered. \"Thirty years ago, when young Dantès was still a boy mate.\"",
          "\"The sender left no name,\" I said gently. \"Only instructions that it belonged on your mantel.\"",
          "The old man turned the watch over in his palms. It ticked clearly, strong and unhurried, as if the sea had never touched it. Inside the lid, scratched neatly with a compass point, were two dates: the year the ship sailed, and the year the Count had finally let go of the past.",
          "\"A man who remembers a drowned sailor's brother after thirty years,\" the carpenter murmured, \"must have found peace at last.\"",
          "He insisted I take a basket of warm bread and a jar of thyme honey back down to the wharf. As the cart crested the hill toward Marseille, the Mediterranean gleamed gold right out to the horizon—wide, calm, and completely free of ships carrying vengeance.",
        ],
      },
      {
        id: "pd-seq-attic-stair",
        slug: "the-attic-stair",
        title: "The Attic Stair",
        label: "Sequel to Jane Eyre",
        subtitle: "JANE EYRE SEQUEL",
        minutes: 7,
        blurb: "When masons clear the old orchard wall of Thornfield Hall, Jane discovers a tin box of pressed heather and a letter addressed to Whoever Plants the Next Tree.",
        cover: { top: "#201e2b", mid: "#3d3752", bot: "#11101a", accent: "#c99ae8", trim: "#f0d79c", motif: "key" },
        paragraphs: [
          "Edward did not wish to rebuild Thornfield on the exact stones of the fire, and I agreed with him; a house remembers too much when its hearth stays in the same square foot of earth. Instead we planted an orchard along the south slope, where the wind came clean across the moors.",
          "In late April, while clearing a fallen corner of the old courtyard wall, the head mason uncovered a flat blue stone hiding a small copper tea-caddy. He carried it straight to Ferndean, wiping the moss from its lid with his apron.",
          "Inside lay no jewels—only a sprig of dried purple heather tied with black silk, a pair of worn brass spectacles, and a letter written on thick rag paper in a neat, steady hand I did not recognize.",
          "\"To whoever plants the next tree,\" it began. \"If this wall has come down, then the bad weather is finished at last. I am writing from the small north room on a bright morning in June before the master returns from London. Nobody asks me what I remember of the green hills before I crossed the sea, so I have pressed a piece of this one here to keep it company.\"",
          "I read the words slowly beside Edward's chair, my thumb resting lightly on the silver rim of the box. He tilted his head toward the sound of the turning page, waiting patiently while the robin sang on the terrace.",
          "\"What is it, Jane?\" he asked.",
          "\"A kindness someone left in the stones,\" I replied softly. \"And a reminder that every wall comes down eventually.\"",
          "The next morning we took a spade down to the orchard slope and set a young apple sapling right beside the mossy gap. Beneath its roots I laid a new copper box holding a fresh piece of paper—nothing grand, only the names of our children, the date of our wedding, and a single wish that whoever stood beneath those branches fifty years from now would hear more laughter than silence.",
          "The air smelled of wet bark and clover. As we walked back toward the house, the wind stirred the new leaves brightly against the moorland sky.",
        ],
      },
      {
        id: "pd-seq-lantern-willows",
        slug: "the-lantern-in-the-willows",
        title: "The Lantern in the Willows",
        label: "Sequel to The Wind in the Willows",
        subtitle: "WIND IN THE WILLOWS SEQUEL",
        minutes: 8,
        blurb: "When an autumn flood swells past Ratty's landing, Toad announces a strictly sensible amphibious tugboat—and the River Bank discovers what sleeps quietly beneath the old weir.",
        cover: { top: "#122b24", mid: "#235443", bot: "#091713", accent: "#f2d06b", trim: "#b6e3c6", motif: "lantern" },
        paragraphs: [
          "The autumn rains had been wonderfully polite all week, tapping gently on the boat-house roof while Ratty greased the oars and Mole polished the brass kettle. Then on Friday night the river rose six inches above the lowest willow step and carried a stray turnip straight past the parlor window.",
          "\"Nothing to fret about,\" Ratty said, tying the blue skiff with a double hitch. \"Rivers like a stretch in October.\"",
          "He had barely finished the sentence when a triumphant brass horn echoed across the meadow, followed by the unmistakable splutter of Toad's newest enthusiasm.",
          "\"Behold!\" cried Toad, steering a magnificent green contraption fitted with two paddle-wheels, three unnecessary brass bells, and an enormous painted lantern on the bow. \"The *Unsinkable Toad-Tug*! Strictly sensible, utterly modest, and capable of rescuing twelve ducks and a picnic basket simultaneously!\"",
          "\"You've painted the chimney upside down,\" Badger observed calmly from the bank, leaning on his walking-stick.",
          "\"For aerodynamic reasons!\" Toad assured him.",
          "Yet when the lantern swung past the dark arch of the old weir, Toad stopped boasting altogether. Beneath the churning water, caught safely in the quiet pocket behind the stonework, sat a family of three young harvest mice clinging to an overturned wooden bread-tray—wet, furious, and remarkably brave.",
          "Without a single speech or theatrical flourish, Toad eased his absurd green boat straight into the back-eddy, held it steady against the current while Mole reached out with a dry wool scarf, and lifted all three passengers aboard beside his best marmalade jar.",
          "\"Well done, Toad,\" Ratty said quietly as the tug chugged proudly back toward the firelit landing.",
          "\"Think nothing of it,\" Toad beamed, though he looked remarkably pleased with himself all through supper. \"A fellow has to look after his neighbors—especially when he owns the brightest lantern on the river.\"",
          "Later that evening, when the mice were curled asleep in warm napkins behind the stove and the rain thinned to a whisper, Badger refilled everyone's mug with hot spiced cocoa. The river flowed dark and peaceful beneath the willows, carrying the golden reflection of Toad's lantern safely all the way to the bend.",
        ],
      },
    ],
  },
];

// Write all 18 .txt story files and .svg covers
let totalFiles = 0;
for (const s of SERIES_DATA) {
  for (const st of s.stories) {
    const txtHeader = `${st.title}\n\nA Kitsune Original. ${st.label}. Released under Creative Commons Attribution 4.0 (CC BY 4.0).\n\n`;
    const txtBody = st.paragraphs.join("\n\n") + "\n";
    writeFileSync(resolve(OUT_DIR, `${st.slug}.txt`), txtHeader + txtBody, "utf8");

    const svg = makeCover({
      title: st.title,
      subtitle: st.subtitle,
      seriesBadge: "A KITSUNE ORIGINAL",
      ...st.cover,
    });
    writeFileSync(resolve(OUT_DIR, `${st.slug}.svg`), svg, "utf8");
    totalFiles += 2;
  }
}

console.log(`Generated ${SERIES_DATA.length} series, ${SERIES_DATA.reduce((a, s) => a + s.stories.length, 0)} stories (${totalFiles} files) in public/originals/public-domain-sequels/`);
