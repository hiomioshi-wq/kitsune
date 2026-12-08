// Builds the Originals fan wiki's data from the texts themselves: who speaks where, songs, places, quotes,
// chapters and word counts. Run: node tools/build-lore.mjs  →  public/originals/lore-data.json
import fs from "fs";
import path from "path";
import vm from "vm";
import { pathToFileURL } from "url";

import { fileURLToPath } from "url";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PUB = path.join(ROOT, "public");

// ---------- the catalogue, read straight out of originals.js ----------
const src = fs.readFileSync(path.join(PUB, "js/originals.js"), "utf8");
const start = src.indexOf("export const ORIGINALS"), end = src.indexOf("export const CLASSICS");
const block = src.slice(start, end).replace(/export const /g, "const ").replace(/^export (async )?function[\s\S]*?^}/gm, "");
const { ORIGINALS, SERIES } = vm.runInNewContext(block + "\n;({ ORIGINALS, SERIES });", Object.create(null));
const { CHARACTERS } = await import(pathToFileURL(path.join(PUB, "js/lore-curated.js")));
const CURATED_NAMES = new Map();
for (const [key, c] of Object.entries(CHARACTERS)) {
  const sid = key.split(":")[0];
  for (const name of [c.title, ...(c.aka || [])]) {
    if (!name || name.length < 3) continue;
    const names = CURATED_NAMES.get(sid) || new Map();
    names.set(name.toLowerCase(), c.title);
    CURATED_NAMES.set(sid, names);
  }
}

const catalogueWorks = [];
catalogueWorks.push(...ORIGINALS.map((o, i) => ({ id: o.id, series: "kitsune", order: i, title: o.title, label: o.type === "manga" ? "Illustrated manga" : o.label || "Story", kind: o.type === "manga" ? "manga" : "text", file: o.file || null, cover: o.cover, urls: o.urls || [], blurb: o.blurb, minutes: o.minutes })));
for (const s of SERIES) s.items.forEach((it, i) => catalogueWorks.push({ id: it.id, series: s.id, order: i, title: it.title, label: it.label || "", kind: it.kind, release: it.release, file: it.file, cover: it.cover, urls: it.urls || [], blurb: it.blurb || "", minutes: it.minutes }));
const occurrences = new Map();
for (const work of catalogueWorks) occurrences.set(work.id, [...(occurrences.get(work.id) || []), work]);
const duplicateIds = [...occurrences].filter(([, entries]) => entries.length > 1).map(([id]) => id);
const conflictingIds = duplicateIds.filter((id) => new Set(occurrences.get(id).map((w) => `${w.series}|${w.file || ""}`)).size > 1);
const usedIds = new Set(catalogueWorks.map((work) => work.id));
const slugId = (value) => String(value || "work").toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_]+/g, "-").replace(/-+/g, "-").slice(0, 48) || "work";
let duplicateRowsCollapsed = 0, conflictingRowsRekeyed = 0;
const works = [];
for (const [id, entries] of occurrences) {
  const distinct = [...new Map(entries.map((work) => [`${work.series}|${work.file || ""}|${work.title}`, work])).values()];
  duplicateRowsCollapsed += entries.length - distinct.length;
  if (!conflictingIds.includes(id)) {
    works.push(distinct.at(-1));
    continue;
  }
  // Conflicting IDs can point at different episode texts during lineup edits.
  // Keep every distinct text and give earlier occurrences a stable wiki route;
  // the latest row retains the catalogue ID used by the rest of the app.
  for (let index = 0; index < distinct.length; index++) {
    const work = distinct[index];
    if (index === distinct.length - 1) { works.push(work); continue; }
    const base = `${id}--${slugId(work.title)}`;
    let routeId = base, suffix = 2;
    while (usedIds.has(routeId)) routeId = `${base}-${suffix++}`;
    usedIds.add(routeId);
    works.push({ ...work, catalogueId: id, id: routeId, idCollision: true });
    conflictingRowsRekeyed++;
  }
}
const seriesInfo = [{ id: "kitsune", title: "Kitsune Originals", blurb: "Short illustrated stories and manga written for Kitsune: fox couriers, lantern-lit mountain towns, libraries under lakes, and four new tales of Oz.", rights: "Text released under Creative Commons Attribution 4.0." },
  ...SERIES.map((s) => ({ id: s.id, title: s.title, blurb: s.blurb, rights: s.rights, note: s.note || "", mature: !!s.mature }))];

const CATALOGUE_IDS = new Set(works.map((w) => w.id));

// ---------- helpers ----------
const read = (f) => {
  if (!f) return { text: "", status: "no-text-file" };
  const full = path.join(PUB, f.replace(/^\//, ""));
  try {
    // Normalize the line break forms used by Word, web copy/paste, and older
    // text exports before parsers calculate source line numbers.
    const text = fs.readFileSync(full, "utf8")
      .replace(/^\uFEFF/, "")
      .replace(/\r\n?/g, "\n")
      .replace(/[\u2028\u2029]/g, "\n")
      .replace(/[\u00a0\u2007\u202f]/g, " ")
      .replace(/\t/g, " ");
    return { text, status: text.trim() ? "ok" : "empty" };
  } catch (error) { return { text: "", status: error.code === "ENOENT" ? "missing" : "unreadable", error: error.code || error.message }; }
};
const missingArtwork = (work) => [...new Set([work.cover, ...(work.urls || [])].filter(Boolean))]
  .filter((asset) => {
    const relative = asset.replace(/^\/+/, "");
    if (relative.split(/[\\/]/).includes("..")) return true;
    return !fs.existsSync(path.join(PUB, relative));
  });
const slug = (s) => s.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_]+/g, "-").replace(/-+/g, "-").slice(0, 60);
const titleCase = (s) => s.toLowerCase().replace(/(^|[\s\-(])([a-z])/g, (m, a, b) => a + b.toUpperCase()).replace(/\bOf\b/g, "of").replace(/\bThe\b(?!^)/g, (m, i) => (i ? "the" : m));
const NOT_NAMES = new Set(["INT", "EXT", "ACT", "TEASER", "TAG", "CUT TO", "CUT TO BLACK", "END", "THE END", "FADE IN", "FADE OUT", "TITLE", "CUT TO TITLE", "SMASH CUT", "MONTAGE", "LATER", "CONTINUOUS", "SUPER", "BEAT", "SILENCE", "INTERCUT", "BACK TO SCENE", "DISSOLVE TO", "MATCH CUT", "BLACKWOOD UNIVERSITY", "SEASON TWO", "SEASON ONE", "END OF EPISODE", "ON SCREEN", "OVER BLACK", "TITLE CARD", "FLASHBACK", "END FLASHBACK", "PRESENT DAY", "THE NEXT MORNING", "MOMENTS LATER", "SAME TIME", "NIGHT", "DAY", "MORNING", "EVENING", "APPROVED", "PENDING", "COLD OPEN", "INSERT", "VISUAL", "LEVEL", "SPLASH", "CRASH", "FLASH", "BACKROOMS", "FRONTROOMS", "SOUND", "THUD", "BANG", "BOOM", "CLICK", "DING", "SILENCE", "PAUSE", "LATER THAT NIGHT", "SCREEN", "TEXT", "CAPTION", "NOTE", "LYRICS", "HORSEMEN CHRONICLES", "A BLACKWOOD UNIVERSITY SPINOFF", "KEVIN SLIDES", "ARREST NOW", "ARREST AFTER FINALS", "SLOW FADE", "LUX AND VELVETTE", "FREEZE FRAME", "END OF ACT", "ROUND"]);
for (const label of ["NOTE", "OBJECTIVE", "REWARD", "OUTCOME", "COOPERATION", "POPULATION", "INSIDE", "STATUS", "WARNING", "SYSTEM", "PROMPT", "RESPONSE", "RESULT", "ERROR", "NOTICE", "INSTRUCTIONS", "STYLE", "BLACK", "BLACKWOOD", "CUT", "TO", "NEW BANNER", "RETURN PENDING", "LYRIC", "MUSIC", "CUE", "LOCATION", "DURATION", "FADE TO BLACK", "MATURE CONTENT WARNING", "BACKROOMS: AFTER HOURS"]) NOT_NAMES.add(label);
for (const label of ["LOG", "FIELD LOG", "LOG ENTRY", "ENTRY", "REPORT", "FIELD REPORT", "INCIDENT REPORT", "RECORDING", "JOURNAL", "DAY ONE", "DAY TWO", "DAY THREE", "CONTENT", "ONE"]) NOT_NAMES.add(label);
const BW_ALIASES = { "REAPER": "GRIM REAPER", "GRIM": "GRIM REAPER", "DEATH": "GRIM REAPER", "SUGAR": "SUGAR RUSH", "RUSH": "SUGAR RUSH", "THE ARCHITECT": "ARCHITECT", "THE ASSIGNOR": "ASSIGNOR", "DEAN ASHDOWN": "MARGUERITE ASHDOWN", "STEVE": "STEVE ACTING DIRECTOR", "BOX": "THE PARCEL", "SOFIA": "SOFIA HALVORSEN", "COMMISSIONER": "REAPERS MOTHER", "STERLING": "DEAN", "MADISON, SEVENTEEN": "MADISON" };
const SERIES_ALIASES = {
  blackwood: BW_ALIASES,
  kitsune: { "PATCHWORK GIRL": "SCRAPS", "THE PATCHWORK GIRL": "SCRAPS", "TAM POTTLEBURY": "TAM", "THE CEPHALOTUS": "CEPHALOTUS", "THE SCARECROW": "SCARECROW", "THE TIN WOODMAN": "TIN WOODMAN", "THE SALLOW MAN": "SALLOW MAN", "PRINCESS OZMA": "OZMA" },
  incarnate: { "KIO": "KIO SOLDIER", "UNDERSECRETARY": "IVY", "THE PROPHECIST": "PROPHECIST", "ANTI-GOD OF ENDINGS": "KAINA" },
  backrooms: { "DIRECTOR STERLING": "STERLING", "THE GRAIL KNIGHT": "THE KNIGHT", "REAL KEVIN": "KEVIN" },
  dreadco: { "UNDERMANAGER": "QUILL", "UNDERMANAGER QUILL": "QUILL", "THE CHAIRMAN": "CHAIRMAN", "COLLY VETCH": "COLLY" },
  bureau: { "MISS GANTT": "GANTT" },
  "madison-nomad": { "MADISON": "MADISON NOMAD" },
};
const GROUP = /^(ALL|ENSEMBLE|STUDENTS?|STUDENT\s+\d+|CROWD|INFECTED (?:ENSEMBLE|CROWD)|EVERYONE|BOTH|CHORUS|ALL THREE|ALL FOUR|GHOST CHORUS|GHOST ENSEMBLE|PAPERS|MINI-MADISONS|OBJECTS|ALL OBJECTS|PROTESTERS|FACULTY|BAND|CHOIR|VOICES?|KIDS|GIRLS|BOYS|SOLDIERS|GUARDS|FANS|AUDIENCE|ENSEMBLE OF .*)$/;
const cleanCue = (raw) => raw.replace(/\s*\((?:V\.O\.|O\.S\.|CONT'?D|CONT’D|O\.C\.|ON PHONE|ON SCREEN|SINGING|FILTERED|PRE-LAP|OVER RADIO|INTO RADIO|ON RADIO|THROUGH THE GARGOYLE)\)/gi, "").replace(/\s*\(.*$/, "").replace(/,\s*(SINGING|O\.S\.|V\.O\.|FROM .*|ON .*|INTO .*|THROUGH .*|OVER .*|WHISPERING|QUIETLY|MUFFLED|FADING|IN .*|AT .*|DISTANTLY|VERY .*|SOFTLY|SUNG|CONT.*|LOUDLY|ALOUD|STILL .*|NOW .*|HALF .*|WITH .*|UNDER .*|BEHIND .*|AS .*|TO .*|PRE CHORUS.*|CHORUS.*|VERSE.*|BRIDGE.*|OUTRO.*|INTRO.*|[A-Z ]{2,}VOICE.*)$/i, "").replace(/\s+(V\.O\.|O\.S\.)$/, "").replace(/[.:!?,;]+$/, "").trim();
const cueLooksLikeText = (name) => /\b(?:I(?:'M|'VE|'LL|'D)?|WE|YOU|HE|SHE|THEY|MY|YOUR|OUR|HIS|HER|THEIR|IS|ARE|WAS|WERE|HAVE|HAS|HAD|DO|DOES|DID|GET|GOT|GIVE|GIVES|GIVING|TAKE|TAKES|USE|USES|READS|SORTS|SPEAKS|THREATENED|AUTHORIZED|BEAT|WAIT|LIVE|CAUSE|LOOK|LOOKS|DEFENDS|REQUIRE|REQUIRES|THAT'S|THIS|THEN|CAN'T|HERE'S|THERE'S|ITS)\b/.test(name) || /[,/:!?;]/.test(name) || /\b(?:SEASON|EPISODE|STUDENT|NON-CANON)\b/.test(name) || /\b(?:ON|MOVE)\b/.test(name) || /^(?:ONE TROPHY|ONE NEW MESSAGE|TWO TEAMS)$/.test(name) || /^(?:BANG|KABO+M|KAB+|CR+A+SH|THUD|GURGLE|SKITTER|WHOOSH|BOING|CRASH|ZAP)(?:[-. ]|$)/i.test(name) || /\.(?!\s*(?:MRS|MR|MS|DR|ST|M\.E\.G)\.)/i.test(name.replace(/\b(?:MRS|MR|MS|DR|ST|M\.E\.G)\./gi, ""));

const SCRIPT_HEADING = /^(?:ACT\s+[A-Z0-9IVX]+|ROUND\s+\d+|TEASER|TAG|COLD OPEN|TITLE CARD|END OF (?:ACT|EPISODE)|FADE (?:IN|OUT)|CUT TO(?: BLACK)?|SMASH (?:CUT|TO)|DISSOLVE TO|MATCH CUT|MONTAGE|CONTINUOUS|LATER(?: THAT NIGHT)?|PRESENT DAY|FLASHBACK|END FLASHBACK|THE NEXT MORNING|MOMENTS LATER|SAME TIME|ON SCREEN|OVER BLACK|SUPER|INSERT|INTERCUT|BACK TO SCENE|END|THE END)(?:\b|$)/i;
const SCENE_HEADING = /^(?:(?:INT\/EXT\.?|I\/E\.?|INT\.|EXT\.)\s*(.+)|SCENE(?:\s+(?:\d+|[IVXLCDM]+))?\s*[:—–-]\s*(.+))$/i;
const VOCAL_DIRECTION = /\b(?:sings?|singing|sung|raps?|rapping)\b|(?:\(|[,])\s*(?:final\s+)?(?:verse|chorus|bridge|reprise)\b/i;
const isVocalDirection = (value) => VOCAL_DIRECTION.test(value) &&
  !/\b(?:almost|nearly|as if|as though|like)\s+(?:she|he|they|it|someone\s+is\s+)?singing\b/i.test(value);
const SPOKEN_DIRECTION = /\b(?:spoken|speaking|talking|not singing|stops singing|breaks character)\b/i;
const MUSIC_END = /^(?:(?:THE\s+)?(?:SONG|MUSIC|TRACK)\s+(?:ENDS|CONCLUDES|FADES|STOPS|CUTS)|END OF SONG)\b/i;
const MUSIC_START = /^(?:(?:MUSIC|SCORE|SOUNDTRACK)\s*:|(?:(?:THEN\s+)?THE\s+)?(?:MUSIC|SONG|TRACK)\s+(?:CUE|STARTS|BEGINS|RESUMES|RETURNS|SWELLS|CONTINUES)\b)/i;
const MUSICAL_CREDIT = /^([\p{L}][\p{L} .’'&-]{1,60}?)\s+(solo|duet|trio|ensemble number|reprise)\b/iu;
const SCORE_LABEL = String.raw`(?:(?:THE\s+)?MUSIC\s+(?:CUE|SWELLS|STARTS|FADES|CONTINUES|STOPS|CUTS|UNDER|OVER|IN|RESUMES|BEGINS|RETURNS)|SOUNDTRACK(?:\s+CUE)?|SCORE(?:\s+CUE)?|MUSIC)`;
const SCORE_CUE = new RegExp(String.raw`(?:^|\s)(${SCORE_LABEL})\s*(?::|[.!—–-])\s*(.*?)(?=\s+(?:${SCORE_LABEL}\s*(?::|[.!—–-])|INT\.|EXT\.)|$)`, "gi");
const isSongLyricLine = (line) => {
  const value = String(line || "").trim();
  return !!value && !/^\([^)]*\)$/.test(value) && !SCRIPT_HEADING.test(value) && !/^(?:page\s+\d+\s+of\s+\d+|blackwood university\s*[—–-]\s*(?:pilot|episode|draft)|(?:the\s+)?(?:beat|music|song|track)\s+(?:drops|slows|starts|continues|fades|swells|cuts)|a blown-out,|hundreds of students,)/i.test(value);
};
const isUppercaseLyric = (value) => /^\p{Lu}[\p{Lu}\p{N}\p{M} ’'.,!?-]+$/u.test(value) && value.split(/\s+/).length >= 3;
function speakerCue(line) {
  const match = line.match(/^(.*?)(?:\s*\((?:V\.O\.|O\.S\.|O\.C\.|CONT'?D|CONT’D|ON PHONE|ON RADIO|SINGING|FILTERED|WHISPERING|INTO RADIO|OVER RADIO)\))?\s*$/i);
  if (!match) return "";
  const raw = match[1].trim();
  const cueName = raw.replace(/\s*,\s*(?:SINGING|SINGS|SUNG|VERSE(?:\s+\d+)?|CHORUS|BRIDGE|FINAL CHORUS|REPRISE)\b.*$/i, "").replace(/\s*:\s*$/, "").replace(/\s*\([^)]{1,140}\)\s*$/, "").trim();
  if (!cueName || cueName !== cueName.toUpperCase() || !/\p{Lu}/u.test(cueName) || cueName.length > 72) return "";
  const name = cleanCue(cueName);
  if (!name || name.length > 58 || name.split(/\s+/).length > 8 || NOT_NAMES.has(name) || GROUP.test(name) || SCRIPT_HEADING.test(name)) return "";
  if (/^[\[{(]|[\]}]$/.test(name) || /^(?:LEVEL|SCENE|PAGE)\s+\d+\b/i.test(name)) return "";
  if (/^(?:I|WE|YOU|HE|SHE|THEY|IT|AND|BUT|WITH|MY|YOUR|OUR|HIS|HER|THEIR)(?:\s|$)/.test(name)) return "";
  if (cueLooksLikeText(name)) return "";
  if (/^(?:LOG|ENTRY|REPORT|FIELD REPORT|INCIDENT REPORT|JOURNAL|RECORDING|DAY)\s+(?:#?\s*)?(?:\d{1,4}|[IVXLCDM]{1,8}|ONE|TWO|THREE|FOUR|FIVE|SIX|SEVEN|EIGHT|NINE|TEN)$/i.test(name)) return "";
  if (/^(?:INT|EXT|INT\/EXT|I\/E|NT)\b/.test(name) || /^\d/.test(name) || /^(?:ONE|TWO|THREE|FOUR|FIVE|SIX|SEVEN|EIGHT|NINE|TEN):/.test(name)) return "";
  // Long all-caps prose is almost always a card, lyric or action line, not a cue.
  if (name.split(/\s+/).length > 5) return "";
  return name;
}

const normalizeSourceLine = (line) => line.trim().replace(/^#+\s*/, "").replace(/\s+/g, " ").trim();

function parseScript(text, aliases = null, knownNames = null) {
  // Alias spellings are real cue names in screenplay text too. Including
  // them here lets flattened lines split at names such as DEATH: while the
  // alias table still normalizes the speaker to the catalogue character.
  const knownCueNames = [...new Set([...(knownNames?.keys() || []), ...Object.keys(aliases || {})])].sort((a, b) => b.length - a.length);
  const knownCueAlternation = knownCueNames.map((name) => name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
  const knownCueSplit = knownCueAlternation
    ? new RegExp(`\\s+(?=(?:${knownCueAlternation})(?:\\s+\\([^)]{1,120}\\))?\\s*:\\s+[\\p{Lu}\\p{Ll}“"‘'([])`, "giu")
    : /$^/;
  const knownCueTightSplit = knownCueAlternation
    ? new RegExp(`(?<=[.!?…”])(?=(?:${knownCueAlternation})(?:\\s+\\([^)]{1,120}\\))?\\s*:\\s+[\\p{Lu}\\p{Ll}“"‘'([])`, "giu")
    : /$^/;
  const genericCueTightSplit = /(?<=[.!?…”])(?=\p{Lu}[\p{Lu}\p{N} .'’&-]{1,58}:\s+[\p{Lu}\p{Ll}“"([])/gu;
  const handleCueSplit = /\s+(?=[A-Za-z][A-Za-z0-9]*(?:_[A-Za-z0-9]+)+:\s+[\p{Lu}\p{Ll}“"([])/g;
  const knownCueDashSplit = knownCueAlternation
    ? new RegExp(`\\s+((?:${knownCueAlternation})(?:\\s+\\([^)]{1,120}\\))?)\\s+[—–]\\s+(?=[\\p{Lu}\\p{Ll}“"([])`, "giu")
    : /$^/;
  const narratedSpeechSplit = knownCueAlternation
    ? new RegExp(`\\s+(${knownCueAlternation})(?:\\s+(?:then|softly|quietly|angrily|gently|loudly|calmly|quickly))?\\s+(?:says?|states?|asks?|replies?|responds?|answers?|whispers?|shouts?|yells?|mutters?|murmurs?|adds?|continues?|exclaims?|cries?|calls?|snaps?|insists?|explains?|warns?|admits?|offers?|demands?|promises?|laughs?|groans?|observes?|tells?)[’']?[,]?\\s+(?=[“"‘'])`, "giu")
    : /$^/;
  const extendedNarratedSpeechSplit = knownCueAlternation
    ? new RegExp(`\\s+(${knownCueAlternation})\\b(?:(?![.!?]).){1,120}?\\b(?:says?|states?|asks?|replies?|responds?|whispers?|shouts?|yells?|mutters?|murmurs?|adds?|continues?|exclaims?|cries?|speaks?)\\b[’']?[,]?\\s+(?=[“"])`, "giu")
    : /$^/;
  const narratedSpeechAfterQuoteSplit = knownCueAlternation
    ? new RegExp(`([“"‘'][^”"’'\\n]{2,500}[”"’'])([,!?;:]?)\\s+(${knownCueAlternation})\\s+(?:said|stated|asked|replied|responded|answered|whispered|shouted|yelled|muttered|murmured|added|continued|exclaimed|cried|called|snapped|insisted|explained|warned|admitted|offered|demanded|promised|laughed|groaned|observed|told)\\b`, "giu")
    : /$^/;
  const genericNarratedSpeechSplit = /\s+((?!(?:The|A|An|He|She|They|We|You|I|It|Someone|Everyone|Nobody|This|That|There|Here)\b)\p{Lu}\p{Ll}[\p{L}’'-]*(?:\s+\p{Lu}\p{Ll}[\p{L}’'-]*){0,2})(?:\s+(?:then|softly|quietly|angrily|gently|loudly|calmly|quickly))?\s+(?:says?|states?|asks?|replies?|responds?|answers?|whispers?|shouts?|yells?|mutters?|murmurs?|adds?|continues?|exclaims?|cries?|speaks?|calls?|snaps?|insists?|explains?|warns?|admits?|offers?|demands?|promises?|laughs?|groans?|observes?|tells?)[’']?[,]?\s+(?=[“"‘'])/gu;
  const splitLongLine = (line) => line
    // Also recover dialogue where the attribution follows the closing quote,
    // a common form in flattened prose-style scripts.
    .replace(narratedSpeechAfterQuoteSplit, "\n$3: $1$2")
    // Long narrative entries often attribute quoted dialogue inline instead
    // of using screenplay cue lines. Convert only known character attributions
    // followed by a quote, which keeps ordinary prose intact.
    .replace(narratedSpeechSplit, "\n$1: ")
    .replace(extendedNarratedSpeechSplit, "\n$1: ")
    .replace(genericNarratedSpeechSplit, "\n$1: ")
    // Some imported scripts are flattened into one enormous line. Recover the
    // screenplay's structural boundaries before cue and scene extraction.
    .replace(/\s+(?=(?:INT\.|EXT\.|INT\/EXT\b|I\/E\.|ACT\s+[A-Z0-9IVX]+\b|ROUND\s+\d+\b|TEASER\b|TAG\b|FADE\s+(?:IN|OUT)\b|CUT\s+TO(?:\s+BLACK)?\b|SMASH\s+(?:CUT|TO)\b|DISSOLVE\s+TO\b|MATCH\s+CUT\b|MONTAGE\b|TITLE\s+CARD\b|END\s+OF\s+(?:ACT|EPISODE)\b|INTERCUT\b|BACK\s+TO\s+SCENE\b|MUSIC\s+(?:CUE|SWELLS|STARTS|FADES|CONTINUES|STOPS|CUTS|UNDER|OVER|IN)\s*:))/g, "\n")
    // Some exports put action immediately after an all-caps INT./EXT. slug.
    // Keep that sentence out of the scene title once the heading switches to
    // ordinary title-case prose.
    .replace(/((?:INT\/EXT\.?|I\/E\.?|INT\.|EXT\.)\s+[A-Z0-9][A-Z0-9 ,.’'&/–—-]{2,110})(?=\s+(?:[A-Z][a-z]{2,}|A|An|The|This|That|These|Those)\b)/g, "$1\n")
    // Scene-labeled prose can use an all-caps slug followed by an action
    // sentence without screenplay INT./EXT. notation.
    .replace(/(SCENE\s*:\s*[A-Z0-9][A-Z0-9 ,.’'&/–—-]{2,100})(?=\s+(?:[A-Z][a-z]{2,}|A|An|The|This|That|These|Those)\b)/gi, "$1\n")
    // A few flattened scene slugs use a spaced comma after the time of day
    // before continuing with action or a second location fragment.
    .replace(/\b((?:DAY|NIGHT|MORNING|EVENING|DAWN|DUSK|CONTINUOUS|LATER))\s+,\s+(?=[A-Za-z])/g, "$1\n")
    // Recover the end of a slug when the next sentence follows its time
    // marker without a separator, including headings without INT./EXT.
    .replace(/\b((?:DAY|NIGHT|MORNING|EVENING|DAWN|DUSK|CONTINUOUS|LATER|MOMENTS\s+EARLIER|\d{1,2}(?::\d{2})?\s*[AP]M\.?))(?=\s+(?:[A-Z][a-z]{2,}|A|An|The|This|That|These|Those)\b)/gi, "$1\n")
    .replace(/\s+(?=[“"][A-Z0-9][A-Z0-9 ,.!?'’&\-:]{2,80}[”"]\s+(?:[A-Z][a-z]+|ENSEMBLE|SOLO|DUET)\b)/g, "\n")
    .replace(/\s+(?=(?:SONG|MUSICAL NUMBER|NUMBER)\s*(?:#?\d+)?\s*:\s*[“"])/gi, "\n")
    .replace(/\s+(?=[A-Z][A-Z0-9 .'’&-]{1,58},\s*(?:[Ss]inging|[Ss]ings|[Ss]ung|[Vv]erse(?:\s+\d+)?|[Cc]horus|[Bb]ridge|[Ff]inal chorus|[Rr]eprise)\b)/g, "\n")
    // Some scripts capitalize speaker names in title case and put the spoken
    // line in quotation marks. The quote requirement keeps this narrow.
    .replace(/\s+(?=\p{Lu}\p{Ll}[\p{L}\p{N}’'-]*(?:\s+\p{Lu}\p{Ll}[\p{L}\p{N}’'-]*){0,4}:\s+[“"‘'])/gu, "\n")
    // Flattened episode drafts often put an entire scene on one source line.
    // Restore uppercase dialogue cues before the speaker parser sees them.
    // Dialogue after a flattened cue can begin in sentence case. The parser
    // already validates cue names and excludes labels, so recover these
    // boundaries before requiring an uppercase dialogue opening.
    .replace(/\s+(?=\p{Lu}[\p{Lu}\p{N} .'’&-]{1,58}(?:\s+\([^)]{1,120}\))?:\s+[\p{Lu}\p{Ll}“"([])/gu, "\n")
    // Some transcript exports use a dash instead of a colon after a known
    // character cue. Convert that form to a standalone cue plus speech line.
    .replace(knownCueDashSplit, "\n$1\n")
    // A few text conversions remove the separator between a sentence and
    // the next known cue entirely, for example “...done.WAR: ...”.
    .replace(knownCueTightSplit, "\n")
    .replace(genericCueTightSplit, "\n")
    .replace(handleCueSplit, "\n")
    .replace(knownCueSplit, "\n")
    .replace(/\s+(?=(?:CHAPTER|EPISODE|SCENE)\s+(?:\d+|[IVXLCDM]+)\b|SCENE\s*[:—–-])/gi, "\n")
    .split("\n");
  const physicalLines = text.split("\n"), sceneLines = [];
  for (let i = 0; i < physicalLines.length; i++) {
    let line = physicalLines[i];
    const partialHeading = /^\s*(?:INT\/EXT\.?|I\/E\.?|INT\.?|EXT\.?)\s+(?:[A-Z][A-Z0-9’'-]*\s+)*(?:THE|A|AN|OF|IN|ON|AT|UNDER|OVER|NEAR|BEHIND|BESIDE|BETWEEN)\s*$/i.test(line);
    const continuation = physicalLines[i + 1] || "";
    if (partialHeading && /^[\p{Lu}\p{N}][\p{Lu}\p{N} .’'&-]{2,}$/u.test(continuation.trim()) &&
      !/^(?:INT\.|EXT\.|ACT\b|SCENE\b)/i.test(continuation.trim())) {
      line = `${line.trimEnd()} ${continuation.trim()}`;
      i++;
    }
    sceneLines.push({ line, sourceLine: i + 1 - (line !== physicalLines[i] ? 1 : 0) });
  }
  const splitLines = sceneLines.flatMap(({ line, sourceLine }) => {
    let column = 1;
    return splitLongLine(line).map((fragment) => {
      const value = fragment.trim();
      const entry = { value, line: sourceLine, column };
      const width = column === 1 ? normalizeSourceLine(value).length : value.replace(/\s+/g, " ").length;
      if (width) column += width + 1;
      return entry;
    });
  });
  const lines = [];
  for (let i = 0; i < splitLines.length; i++) {
    const entry = splitLines[i], next = splitLines[i + 1];
    const partialHeading = /^\s*(?:INT\/EXT\.?|I\/E\.?|INT\.?|EXT\.?)\s+(?:[A-Z][A-Z0-9’'-]*\s+)*(?:THE|A|AN|OF|IN|ON|AT|UNDER|OVER|NEAR|BEHIND|BESIDE|BETWEEN)\s*$/i.test(entry.value);
    if (partialHeading && next && /^[\p{Lu}\p{N}][\p{Lu}\p{N} .’'&-]{2,}$/u.test(next.value) &&
      !/^(?:INT\.|EXT\.|ACT\b|SCENE\b)/i.test(next.value)) {
      entry.value = `${entry.value} ${next.value}`;
      i++;
    }
    lines.push(entry);
  }
  const speakers = new Map(), songs = [], places = new Map(), quotes = new Map(), order = [];
  let currentSong = null, curSpeaker = null, vocalTurn = false, uppercaseStanza = false;
  let lastMusicLine = -Infinity, scenes = 0, acts = [];
  const sceneList = [], said = new Map(); let sc = null, act = "";
  const recordSceneSpeech = (name, position, text) => {
    if (!sc || GROUP.test(name)) return;
    sc.who.add(name);
    sc.lines++;
    const info = sc.speech.get(name);
    if (info) info.count++;
    else sc.speech.set(name, { line: position.line, column: position.column, count: 1 });
    if (text) sc.dialogue.push([name, position.line, position.column, text.length > 180 ? text.slice(0, 179) + "…" : text]);
  };
  const add = (rawName, line, position) => {
    const up = rawName.toUpperCase(), name = (aliases && aliases[up]) || up;
    if (cueLooksLikeText(name)) return;
    if (!speakers.has(name)) { speakers.set(name, 0); order.push(name); }
    speakers.set(name, speakers.get(name) + 1);
    if (line) (said.get(name) || said.set(name, []).get(name)).push(line);
    recordSceneSpeech(name, position, line);
    if (line && line.length >= 22 && line.length <= 140 && !/^[“"(]/.test(line)) (quotes.get(name) || quotes.set(name, []).get(name)).push(line);
  };
  const addSinger = (rawName) => {
    for (const part of rawName.split(/\s+(?:AND|&)\s+/i)) {
      const candidate = part.trim();
      if (!candidate) continue;
      const resolve = (value) => (aliases && aliases[value.toUpperCase()]) || knownNames?.get(value.toLowerCase()) || null;
      const addOne = (value) => {
        const resolved = resolve(value);
        const name = resolved || (value === value.toUpperCase() ? titleCase(value) : value);
        if (!name || name.includes(":") || /^(?:CUT|TO|BACK|NEW|BANNER|STYLE|BLACKWOOD|RETURN PENDING|BOTH)$/i.test(name)) return;
        if (![...currentSong.singers].some((existing) => existing.toLowerCase() === name.toLowerCase())) currentSong.singers.add(name);
      };
      // First preserve exact aliases such as “MADISON, SEVENTEEN”. Otherwise,
      // split a comma-separated credit only when each part is a known name.
      if (resolve(candidate)) { addOne(candidate); continue; }
      const commaNames = candidate.split(/,\s*/);
      if (commaNames.length > 1 && commaNames.every((name) => resolve(name))) commaNames.forEach(addOne);
      else addOne(candidate);
    }
  };
  const startSong = (rawTitle, details, line, column, evidence) => {
    const normalized = rawTitle.replace(/\s+/g, " ").trim();
    const title = normalized === normalized.toUpperCase() ? titleCase(normalized) : normalized;
    currentSong = { title, singers: new Set(), lines: 0, line, endLine: line, column, act, scene: sc?.h || "", details: details.trim(), evidence, excerpt: [], sceneEntry: sc };
    curSpeaker = null;
    vocalTurn = false;
  };
  const recordVocal = (name, value, line) => {
    if (!currentSong || !isSongLyricLine(value)) return;
    if (!currentSong.lines && currentSong.evidence === "inferred" && /^Untitled Song \d+$/.test(currentSong.title)) {
      const opening = value.replace(/^[“"']|[”"']$/g, "").replace(/\s+/g, " ").trim();
      const title = opening.split(/\s+/).slice(0, 8).join(" ").replace(/[.!?,;:]+$/, "");
      if (title.length >= 4) currentSong.title = title.length > 64 ? `${title.slice(0, 61).trimEnd()}…` : title;
    }
    if (!currentSong.lines) songs.push(currentSong);
    if (name) addSinger(name);
    currentSong.lines++;
    currentSong.endLine = line;
    if (currentSong.excerpt.length < 6) currentSong.excerpt.push(value.slice(0, 140));
  };
  const preserveHeader = () => {
    if (currentSong && !currentSong.lines && currentSong.evidence === "heading") songs.push(currentSong);
    currentSong = null;
  };
  const setVocalTurn = (explicit, spoken, line, column) => {
    uppercaseStanza = false;
    if (explicit && !spoken && !currentSong) startSong(`Untitled Song ${songs.length + 1}`, "", line, column, "inferred");
    vocalTurn = !spoken && !!currentSong && (
      explicit || currentSong.evidence === "heading" ||
      (currentSong.evidence === "quoted title" && currentSong.musicContext)
    );
  };
  for (let i = 0; i < lines.length; i++) {
    const { value: L, line, column } = lines[i];
    if (!L) {
      if (uppercaseStanza && vocalTurn && lines.slice(i + 1, i + 4).length === 3 &&
        lines.slice(i + 1, i + 4).every(({ value }) => isUppercaseLyric(value))) continue;
      curSpeaker = null; vocalTurn = false; uppercaseStanza = false;
      continue;
    }
    if (MUSIC_END.test(L)) { preserveHeader(); lastMusicLine = -Infinity; curSpeaker = null; vocalTurn = false; continue; }
    if (MUSIC_START.test(L)) {
      lastMusicLine = line;
      if (currentSong) currentSong.musicContext = true;
      curSpeaker = null;
      vocalTurn = false;
      continue;
    }
    const scene = L.match(SCENE_HEADING);
    if (scene) {
      let heading = (scene[1] || scene[2]).trim().replace(/\s+[—–-]+$/, "");
      // Prose drafts sometimes label a full setting description with "Scene:".
      // Keep it in the text stream without treating the description as a slug.
      if (scene[2] && /^(?:the|a|an|this|that|these|those)\s/i.test(heading)) continue;
      if (heading.length > 75 && heading !== heading.toUpperCase()) continue;
      // Other Scene: labels append the first action sentence to an all-caps
      // location slug. Strip that sentence at its article-led transition.
      if (scene[2] && heading.length > 55) {
        heading = heading.split(/\s+(?=(?:The|A|An)\s+[a-z])/u)[0];
      }
      if (currentSong?.lines || currentSong?.evidence !== "heading" || line - currentSong.line > 12) preserveHeader();
      scenes++;
      lastMusicLine = -Infinity;
      sc = { h: heading.trim().slice(0, 90), line, column, act, who: new Set(), speech: new Map(), dialogue: [], lines: 0, first: "", songs: [] }; sceneList.push(sc);
      if (currentSong) { currentSong.sceneEntry = sc; currentSong.scene = sc.h; }
      curSpeaker = null;
      vocalTurn = false;
      let place = heading.split(/\s[—–-]{1,2}\s|\s-\s/)[0].replace(/[.,]+$/, "").trim();
      place = place.replace(/^Blackwood University\s*[–—-]\s*/i, "").replace(/^(Blackwood University )?Quad$/i, "Blackwood Quad").replace(/^Blackwood University Quad$/i, "Blackwood Quad");
      if (place && place.length < 70) places.set(titleCase(place), (places.get(titleCase(place)) || 0) + 1);
      continue;
    }
    if (/^ACT [A-Z0-9IVX]+$|^TEASER$|^TAG$/.test(L)) { acts.push(L); act = L; preserveHeader(); lastMusicLine = -Infinity; curSpeaker = null; vocalTurn = false; continue; }
    // Songs appear as bare quoted titles, SONG: headers, and annotated headers
    // such as “ICONIC” Madison solo ... or “MADISON SAYS” REPRISE.
    const songHeader = L.match(/^(?:SONG|MUSICAL NUMBER|NUMBER)(?:\s*#?\d+)?\s*:\s*[“"]([^”"]{2,100})[”"]\s*(.*)$/i);
    const numberedSong = L.match(/^(?:SONG|MUSICAL NUMBER)\s*#?\d+\s*[:.\-–—]\s*([A-Z0-9][A-Z0-9 ,.!?'’&\-:]{2,80})$/);
    const annotatedTitle = L.match(/^[“"]([A-Z0-9][A-Z0-9 ,.!?'’&\-:]{2,80})[”"]\s+(.+)$/);
    const bareTitle = L.match(/^[“"]([A-Z0-9][A-Z0-9 ,.!?'’&\-:]{2,80})[”"]$/);
    if (songHeader) { preserveHeader(); startSong(songHeader[1], songHeader[2], line, column, "heading"); continue; }
    if (numberedSong) { preserveHeader(); startSong(numberedSong[1], "", line, column, "heading"); continue; }
    if (annotatedTitle && /\b(?:solo|reprise|duet|ensemble|song|musical|number|chorus|verse|bridge|placement|music starts)\b/i.test(annotatedTitle[2])) {
      preserveHeader(); startSong(annotatedTitle[1], annotatedTitle[2], line, column, "heading"); continue;
    }
    if (bareTitle) {
      preserveHeader();
      const next = lines.slice(i + 1, i + 5).filter((entry) => entry.value);
      const credit = next[0]?.value.match(MUSICAL_CREDIT);
      startSong(bareTitle[1], credit ? next[0].value : "", line, column, credit ? "heading" : "quoted title");
      if (credit) {
        addSinger(credit[1].toUpperCase());
        i += lines.slice(i + 1, i + 5).findIndex((entry) => entry.value) + 1;
      }
      currentSong.musicContext = line - lastMusicLine <= 8 ||
        /\b(?:sings|singing|organ begins|music begins|marching brass|minor chord)\b/i.test(lines.slice(Math.max(0, i - 5), i).map((entry) => entry.value).join(" "));
      continue;
    }
    if (SCRIPT_HEADING.test(L)) { curSpeaker = null; vocalTurn = false; continue; }
    if (currentSong && /^LYRICS\s*:/i.test(L)) {
      const lyric = L.replace(/^LYRICS\s*:\s*/i, "");
      if (lyric) recordVocal("", lyric, line);
      while (lines[i + 1]?.value && !speakerCue(lines[i + 1].value) &&
        !SCENE_HEADING.test(lines[i + 1].value) && !SCRIPT_HEADING.test(lines[i + 1].value) &&
        !MUSIC_END.test(lines[i + 1].value) && !MUSIC_START.test(lines[i + 1].value)) {
        const next = lines[++i];
        recordVocal("", next.value, next.line);
      }
      continue;
    }
    if (sc && !sc.first && L.length > 25 && L !== L.toUpperCase()) sc.first = L.slice(0, 200);
    if (uppercaseStanza && vocalTurn && curSpeaker && /^[A-Z][A-Z0-9 ’'.,!?-]+$/.test(L)) {
      add(curSpeaker, L, lines[i]);
      recordVocal(curSpeaker, L, line);
      continue;
    }
    uppercaseStanza = false;
    if (currentSong?.musicContext && currentSong.evidence === "heading") {
      const credited = [...currentSong.singers].find((name) => L.startsWith(name + ",") || L.startsWith(name + " "));
      const vocal = credited && L.slice(credited.length).match(/^(?:,\s*(?:sweetly|softly|quietly|loudly|together)\b)?\s+([A-Z].{2,})$/);
      if (vocal && !/^(?:Looks|Turns|Walks|Runs|Stands|Sits|Steps|Enters|Exits|Holds|Raises|Reaches|Smiles|Laughs)\b/.test(vocal[1]) && !speakerCue(L)) {
        setVocalTurn(false, false, line, column);
        curSpeaker = credited;
        add(credited, vocal[1], lines[i]);
        if (vocalTurn) recordVocal(credited, vocal[1], line);
        continue;
      }
    }
    // Inline musical cues commonly flatten to "CHARACTER, singing ... lyrics".
    const singingCue = L.match(/^([A-Z][A-Z0-9 .'’&\-]{1,58}),\s*(?:[Ss]inging|[Ss]ings|[Ss]ung|[Vv]erse(?:\s+\d+)?|[Cc]horus|[Bb]ridge|[Ff]inal chorus|[Rr]eprise)\b(?:,\s*[^A-Z.!?]{1,50})?\s+(.{2,})$/);
    if (singingCue && !NOT_NAMES.has(singingCue[1].trim())) {
      const name = cleanCue(singingCue[1]);
      if (name) {
        setVocalTurn(true, false, line, column);
        curSpeaker = name; add(name, singingCue[2].trim(), lines[i]);
        recordVocal(name, singingCue[2].trim(), line);
        continue;
      }
    }
    // Compact transcripts sometimes put dialogue on the same line as its cue.
    // Require a plausible short name and non-heading dialogue to avoid labels
    // such as REWARD: or OBJECTIVE: becoming speaking parts.
    const colonCue = L.match(/^([\p{Lu}][\p{L}\p{N} _.'’&\-]{1,58}(?:\s+\([^)]{1,120}\))?):\s+(.{2,})$/u);
    const cueName = colonCue?.[1].replace(/\s*\([^)]*\)$/, "").trim() || "";
    const knownDisplay = knownNames?.get(cueName.toLowerCase());
    const handleCue = /^[A-Za-z][A-Za-z0-9]*(?:_[A-Za-z0-9]+)+$/.test(cueName);
    const quotedTitleCaseCue = /^\p{Lu}\p{Ll}/u.test(cueName) && /^[“"]/u.test(colonCue?.[2] || "");
    if (colonCue && (cueName === cueName.toUpperCase() || knownDisplay || quotedTitleCaseCue || handleCue) && !cueLooksLikeText(cueName.toUpperCase()) && !NOT_NAMES.has(cueName.toUpperCase()) && !SCRIPT_HEADING.test(cueName) && !/^(?:INT|EXT|CUT|ACT|CHAPTER|EPISODE|TITLE|REWARD|OBJECTIVE|OUTCOME|COOPERATION|POPULATION|INSERT|NOTE|SCREEN|TEXT)\b/i.test(cueName) && cueName.split(/\s+/).length <= 6 && /\p{Ll}/u.test(colonCue[2])) {
      const name = aliases?.[cueName.toUpperCase()] || knownDisplay || cleanCue(cueName.toUpperCase());
      if (name) {
        setVocalTurn(isVocalDirection(colonCue[1]), SPOKEN_DIRECTION.test(colonCue[1]), line, column);
        curSpeaker = name;
        add(name, colonCue[2].trim(), lines[i]);
        if (vocalTurn) recordVocal(name, colonCue[2].trim(), line);
        continue;
      }
    }
    // a character cue on its own line
    const cue = speakerCue(L);
    if (cue) {
      const name = cue;
      if (name && !NOT_NAMES.has(name) && !/^(?:END OF|EPISODE|SPECIAL|PART|CHAPTER|SCENE|ACT\b|\d)/.test(name)) {
        let j = i + 1, direction = L.slice(name.length);
        while (j < lines.length && (!lines[j].value || /^\([^)]*\)$/.test(lines[j].value))) {
          if (lines[j].value) direction += " " + lines[j].value;
          j++;
        }
        const nxt = lines[j]?.value;
        curSpeaker = null;
        vocalTurn = false;
        const explicitVocal = isVocalDirection(direction);
        const caps = explicitVocal && lines.slice(j, j + 3).length === 3 &&
          lines.slice(j, j + 3).every(({ value }) => isUppercaseLyric(value));
        if (!nxt || SCRIPT_HEADING.test(nxt) || SCENE_HEADING.test(nxt) || MUSIC_END.test(nxt) || MUSIC_START.test(nxt) || /^[“"][A-Z]/.test(nxt) || (!caps && speakerCue(nxt))) continue;
        if (currentSong?.evidence === "quoted title" && !currentSong.musicContext) {
          const stanza = lines.slice(j, j + 4);
          currentSong.musicContext = stanza.length === 4 && stanza.every(({ value }) =>
            value.length >= 3 && value.length <= 80 && !speakerCue(value) &&
            !SCENE_HEADING.test(value) && !SCRIPT_HEADING.test(value) && isSongLyricLine(value)
          );
        }
        setVocalTurn(explicitVocal, SPOKEN_DIRECTION.test(direction), line, column);
        uppercaseStanza = caps;
        curSpeaker = name;
        add(name, nxt, lines[j]);
        if (vocalTurn) recordVocal(name, nxt, lines[j].line);
        i = j; continue;
      }
    }
    // Screenplays often wrap a speech over several source lines. Keep each
    // continuation with its cue until a blank, scene, or new cue ends it.
    if (curSpeaker && !SCRIPT_HEADING.test(L) && !/^(?:INT\.|EXT\.|INT\/EXT|I\/E\.)/.test(L)) {
      const continuation = L.replace(/\s+/g, " ").trim();
      if (/^\([^)]*\)$/.test(continuation)) {
        setVocalTurn(isVocalDirection(continuation), SPOKEN_DIRECTION.test(continuation), line, column);
        continue;
      }
      if (continuation && !speakerCue(continuation)) {
        const name = (aliases && aliases[curSpeaker]) || curSpeaker;
        const list = said.get(name) || (said.set(name, []), said.get(name));
        const prev = list[list.length - 1];
        const mergeContinuation = !!prev && prev.length + continuation.length < 1200;
        if (mergeContinuation) list[list.length - 1] = `${prev} ${continuation}`;
        else add(curSpeaker, continuation, lines[i]);
        if (mergeContinuation) {
          speakers.set(name, (speakers.get(name) || 0) + 1);
          recordSceneSpeech(name, lines[i], continuation);
        }
        if (vocalTurn) recordVocal(curSpeaker, continuation, line);
        continue;
      }
    }
    // inline cues in wrapped scripts: "MADISON: Hello" or "LUX (Voice like honey) Darling..."
    const inline = [...L.matchAll(/(?:^|[.!?”"]\s+)(\p{Lu}[\p{Lu} .'’\-]{2,58}?)(?::|\s\([^)]{0,80}\))\s+(\p{Lu}[^]{0,1200}?)(?=\s+\p{Lu}[\p{Lu} .'’\-]{2,58}(?::|\s\()|$)/gu)];
    for (const m of inline) {
      const name = cleanCue(m[1]);
      if (!name || NOT_NAMES.has(name) || name.split(" ").length > 6 || /^(INT|EXT|CUT|ACT)\b/.test(name)) continue;
      const offset = L.indexOf(m[1], m.index);
      const prefix = L.slice(0, offset).replace(/\s+/g, " ");
      add(name, m[2].trim(), { line, column: column + prefix.length });
    }
  }
  preserveHeader();
  for (const song of songs) song.sceneEntry?.songs.push(song.title);
  const dialogueCharacters = [...said.values()].flat().reduce((total, line) => total + line.length, 0);
  return { speakers, songs, places, quotes, order, scenes, acts: acts.length, sceneList, said, dialogueCharacters, parserLines: lines.length };
}

// prose: names are capitalized words that turn up mid-sentence often
const PROSE_STOP = new Set("I The A An And But Or Then When What Where Who Why How It Its He She They We You Your His Her Their Our My Mr Mrs Ms Miss Dr Sir Lady Lord King Queen Emerald City Oz Land Wizard Good Bad Old New Little Great North South East West Monday Tuesday Wednesday Thursday Friday Saturday Sunday January February March April May June July August September October November December Christmas God Yes No Nobody Everybody Somebody Anybody Everyone Someone One Two Three Four Five Six Seven Eight Nine Ten Eleven First Last Second Rule Party Survive Help Command Price Note Page Opening Closing Chapter Part Book Act End This That These Those There Here If So For In On At By With From Into Of To As All Some Any Every Each Most More Less Very Just Only Even Still Also Too Well Now Soon Never Always Once Twice Again Before After While Because Although Though Since Until Unless Whether Kitsune Original Creative Commons Attribution Text".split(" "));
const NOT_PROSE = new Set(["Desert", "Level", "Life", "Powder", "Twenty", "Sound", "Visual", "Princess", "Mayor", "Doctor", "Mom", "Dad", "Sister", "Brother", "Death", "Horseman", "Nursery", "Corruption", "Chapter", "Part", "Book", "Register", "Office", "Schedule", "Registry", "Dictionary", "Moth Radio", "Walmart", "Sharpies", "Glamour", "Apocalypse", "Weir", "Gray Abyss", "Denny", "Bird", "Like", "You're", "You’re", "You've", "You’ve", "They're", "They’re", "He'd", "He’d", "She'd", "She’d", "Don't", "Don’t", "We're", "We’re", "Look", "Yeah", "People", "About", "Okay", "Well"]);
export const PLACE_RE = /(Country|Desert|Pine|Hollow|Road|Lane|Street|Mountains?|River|Lake|City|Town|Village|Forest|Woods|Kansas|Station|Bridge|Harbou?r|Market|Fold|Saltwick|Fennel|Illinois|Ohio|Phoenix|Columbus|Tokyo|Purgatory|Terra|Halcyon|Florence|Venice)$/;
const PLACE_HINT = /\b(?:at|in|into|through|across|near|outside|inside|above|below|beside|toward|from|to|under)\s+(?:the\s+)?(\p{Lu}[\p{L}\p{M}’'-]*(?:\s+(?:(?:of|the|and|at|on|in|de|la|del|van)\s+)?\p{Lu}[\p{L}\p{M}’'-]*){0,3})/gu;
const PLACE_NAME_GLUE = new Set(["the", "of", "and", "at", "on", "in", "de", "la", "del", "van"]);
const PROSE_START_STOP = new Set("A An And As At After Again All Also Although Around Because Before Beneath Between But By Come Could During Even Every Finally For From Here How If In Into Is It Its Just Keep Let Like Maybe More Most Much My Near Never Next No None Not Now Of Off On Once One Only Or Other Our Out Over Please She So Some Still Such That The Their Them Then There These They This Those Through To Toward Under Until Up Upon Was We Were What When Where Which While Who Why Will With Would You Your Yes Okay Fine Night Morning Evening Day End Begin Chapter Part Episode Act Song Scene Page Track Chorus Verse Bridge Credits Title Cast Behind Somewhere Beyond Around See Inside State Stay Names Shut Green".split(" "));
const NUMBER_UNITS = "one two three four five six seven eight nine".split(" ");
const NUMBER_TENS = "twenty thirty forty fifty sixty seventy eighty ninety".split(" ");
const NUMBER_WORDS = [
  ...NUMBER_UNITS, "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen",
  ...NUMBER_TENS, ...NUMBER_TENS.flatMap((tens) => NUMBER_UNITS.map((unit) => `${tens}-${unit}`)),
  "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth", "eleventh", "twelfth", "thirteenth", "fourteenth", "fifteenth", "sixteenth", "seventeenth", "eighteenth", "nineteenth", "twentieth",
  ...NUMBER_TENS.flatMap((tens) => NUMBER_UNITS.map((unit) => `${tens}-${({ one: "first", two: "second", three: "third", five: "fifth", eight: "eighth", nine: "ninth" }[unit] || `${unit}th`)}`)),
];
const CHAPTER_NUMBER = `(?:\\d{1,4}|[ivxlcdm]{1,8}|${NUMBER_WORDS.slice().sort((a, b) => b.length - a.length).join("|")})`;
const PROSE_SECTION_LABEL = "(?:chapter|chap\\.?|part|book|section|episode|field\\s+log|log(?:\\s+entry)?|entry|field\\s+report|incident\\s+report|report|recording|journal|day)";
function parseProse(text, series = "") {
  const names = new Map(), chapters = [];
  const kindForLabel = (label) => /log|entry|journal|recording/i.test(label) ? "log" : /report/i.test(label) ? "report" : /^day$/i.test(label) ? "day" : /^episode$/i.test(label) ? "episode" : /dedication|preface|acknowledg|glossary|bibliography|index|notes/i.test(label) ? "section" : "chapter";
  const addName = (raw) => {
    const canonicalName = SERIES_ALIASES[series]?.[raw.toUpperCase()] || CURATED_NAMES.get(series)?.get(raw.toLowerCase()) || raw;
    const canonical = /^[A-Z][A-Z .’'-]*$/.test(canonicalName) ? titleCase(canonicalName) : canonicalName;
    const n = canonical.replace(/[’']s$/, "").trim(), first = n.split(" ")[0];
    if (!n || n.length < 3 || n.length > 48 || PROSE_STOP.has(first) || PROSE_STOP.has(n) || /^I['’]/.test(n) || NOT_PROSE.has(n)) return;
    names.set(n, (names.get(n) || 0) + 1);
  };
  // Count names after sentence starts, in dialogue, and in narration. The old
  // lookbehind only matched a few lowercase contexts and skipped dialogue tags.
  // Unicode-aware proper-name candidates keep accented and non-English names
  // eligible for the measured cast index. Retain title-case matching so
  // ordinary all-caps screenplay cues stay with the script parser.
  for (const m of text.matchAll(/(?:^|[.!?\n“”"'([{,:;]\s*)(\p{Lu}[\p{Ll}\p{M}’']+(?:[-‑]\p{Lu}[\p{Ll}\p{M}’']+)*(?:\s+\p{Lu}[\p{Ll}\p{M}’']+(?:[-‑]\p{Lu}[\p{Ll}\p{M}’']+)*){0,3})(?![\p{L}\p{M}])/gmu)) {
    const raw = m[1].trim();
    const rawStart = m.index + m[0].lastIndexOf(m[1]);
    const before = text.slice(Math.max(0, rawStart - 5), rawStart);
    const sentenceStart = /^\s*$/.test(before) || /[.!?][”’"')\]]?\s*$/.test(before) || /[.!?:][”’"')\]]?\s*[“"'([{]\s*$/.test(before);
    if (sentenceStart && raw.split(/\s+/).length === 1 && PROSE_START_STOP.has(raw)) continue;
    if (!/^(?:chapter|part|book|section|episode|track|song|scene|verse|chorus|bridge|act)\b/i.test(raw) && !/\n\s*(?:INT\.|EXT\.|ACT\s|TEASER|TAG|END OF)/i.test(text.slice(Math.max(0, m.index - 100), m.index))) addName(raw);
  }
  // Curated cast names and aliases are matched case-insensitively across the
  // entire work, including names whose capitalization is stylized or damaged.
  for (const [alias, display] of CURATED_NAMES.get(series) || []) {
    const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const matches = text.match(new RegExp(`\\b${escaped}\\b`, "gi")) || [];
    const aliasName = SERIES_ALIASES[series]?.[alias.toUpperCase()] || display;
    const canonical = /^[A-Z][A-Z .’'-]*$/.test(aliasName) ? titleCase(aliasName) : aliasName;
    if (matches.length) names.set(canonical, (names.get(canonical) || 0) + matches.length);
  }
  const prosePlaces = new Map();
  for (const m of text.matchAll(PLACE_HINT)) {
    const place = m[1].replace(/[’']s$/, "").replace(/[\s—–-]+$/, "").trim();
    if (/[\r\n]/.test(place)) continue;
    const placeWords = place.split(/\s+/);
    const stopWordLeak = placeWords.some((word, index) => {
      const normalized = /^I[’']/.test(word) ? "I" : titleCase(word);
      const stop = PROSE_START_STOP.has(normalized) || PROSE_STOP.has(normalized);
      return stop && !(index < placeWords.length - 1 && PLACE_NAME_GLUE.has(normalized.toLowerCase()));
    });
    const nameParts = place.split(/\s+(?:and|&)\s+/i);
    const allPartsAreCharacters = nameParts.length > 1 && nameParts.every((part) =>
      [...names.keys()].some((name) => name.toLowerCase() === part.toLowerCase())
    );
    if (place.length < 4 || /^(?:creative commons|kitsune original|text released|all rights reserved|copyright)\b/i.test(place) || PROSE_STOP.has(place) || stopWordLeak || allPartsAreCharacters || /^\p{Lu}\p{Ll}+$/u.test(place) && !PLACE_RE.test(place)) continue;
    prosePlaces.set(place, (prosePlaces.get(place) || 0) + 1);
  }
  let activeChapter = null;
  const chapterLabels = new RegExp(`^${PROSE_SECTION_LABEL}\\b`, "i");
  const chapterLines = text.split("\n").flatMap((sourceLine, index) => {
    // Recover explicit chapter markers embedded in a flattened text export.
    const expanded = sourceLine
      .replace(new RegExp(`([^\\n])\\s+(?=${PROSE_SECTION_LABEL}\\s+${CHAPTER_NUMBER}\\s*[:|/.—–-])`, "gi"), "$1\n")
      .replace(/([^\n])\s+(?=part\s+[A-Z]\s*[:|/.—–-])/gi, "$1\n")
      // Some flattened exports omit punctuation after the chapter number.
      // Recover these when a capitalized title follows, while avoiding splits
      // on ordinary sentence references such as “read chapter 2 later”.
      .replace(new RegExp(`([^\\n])\\s+(?=${PROSE_SECTION_LABEL}\\s+${CHAPTER_NUMBER}\\s+(?=\\p{Lu}))`, "giu"), "$1\n")
      // Recover numbered headings that omit the word “Chapter” when a clear
      // sentence boundary precedes the number, as in “...done. 2) The Door”.
      .replace(/([.!?][”’"')\]]?)\s+(?=(?:\d{1,3}|[IVXLCDM]{1,8})[.):]\s+[A-Z])/g, "$1\n")
      // Standalone front and back matter labels are common in pasted books,
      // but they do not carry a chapter number for the numbered rule above.
      .replace(/([.!?][”’"')\]]?)\s+(?=(?:PROLOGUE|EPILOGUE|AFTERWORD|FOREWORD|APPENDIX|INTERLUDE|DEDICATION|PREFACE|ACKNOWLEDGMENTS?|GLOSSARY|BIBLIOGRAPHY|INDEX|NOTES)(?:\s*[:|.—–-]|\s+[A-Z]|\s*$))/gi, "$1\n");
    let searchFrom = 0;
    return expanded.split("\n").map((value) => {
      const fragment = value.trim();
      const offset = fragment ? sourceLine.indexOf(fragment, searchFrom) : -1;
      if (offset >= 0) searchFrom = offset + fragment.length;
      return { value, sourceLine: index + 1, sourceColumn: offset >= 0 ? offset + 1 : 1 };
    });
  });
  for (const { value: line, sourceLine, sourceColumn } of chapterLines) {
    const markdownHeading = line.trim().match(/^(#{2,6})\s+(.+?)\s*#*\s*$/);
    const heading = line.trim().replace(/^#{1,6}\s*/, "").replace(/[*_`]/g, "").replace(/^=+\s*|\s*=+$/g, "");
    const unnumberedSection = heading.match(/^(log\s+entry|field\s+log|incident\s+report|field\s+report|report|recording|journal|dedication|preface|acknowledgments?|glossary|bibliography|index|notes)\s*[:|.—–-]\s*(.{1,120})$/i);
    const letteredPart = heading.match(/^part\s+([A-Z])(?:\s*[:|/.\-–—]\s*|\s+)?(.{0,120})$/i);
    const m = heading.match(new RegExp(`^(${PROSE_SECTION_LABEL})\\s+(${CHAPTER_NUMBER})(?:\\s*[:|/.\\-–—]\\s*|\\s+)?(.{0,120})$`, "i"));
    if (unnumberedSection) {
      activeChapter = { title: heading.replace(/[:|]+$/, "").trim(), line: sourceLine, column: sourceColumn, kind: kindForLabel(unnumberedSection[1]) };
      chapters.push(activeChapter);
    } else if (letteredPart) {
      activeChapter = { title: ["Part", letteredPart[1].toUpperCase(), letteredPart[2]].filter(Boolean).join(" ").replace(/\s+/g, " ").trim(), line: sourceLine, column: sourceColumn, kind: "chapter" };
      chapters.push(activeChapter);
    } else if (m && (!/^day$/i.test(m[1]) || (m[3] || "").trim().split(/\s+/).filter(Boolean).length <= 8)) {
      const title = [m[1], m[2], m[3]].filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
      activeChapter = { title, line: sourceLine, column: sourceColumn, kind: kindForLabel(m[1]) };
      chapters.push(activeChapter);
    } else if (/^(?:\d{1,3}|[IVXLCDM]{1,8})[.):]\s+\S.{0,100}$/.test(heading)) {
      activeChapter = { title: heading, line: sourceLine, column: sourceColumn };
      chapters.push(activeChapter);
    } else if (/^(?:\d{1,4}|[IVXLCDM]{1,8})[.):]?$/.test(heading)) {
      activeChapter = { title: `Section ${heading.replace(/[.):]$/, "")}`, line: sourceLine, column: sourceColumn };
      chapters.push(activeChapter);
    } else if (new RegExp(`^(?:${NUMBER_WORDS.slice().sort((a, b) => b.length - a.length).join("|")})$`, "i").test(heading)) {
      activeChapter = { title: heading, line: sourceLine, column: sourceColumn };
      chapters.push(activeChapter);
    } else if (/^(?:opening stock|page\s+\d{1,4}\s*[:|.—–-]\s*.{1,120})$/i.test(heading)) {
      activeChapter = { title: heading.replace(/\s+/g, " "), line: sourceLine, column: sourceColumn, kind: "section" };
      chapters.push(activeChapter);
    } else if (/^(?:prologue|epilogue|interlude(?:\s+\d+)?|afterword|foreword|appendix|dedication|preface|acknowledgments?|glossary|bibliography|index|notes)(?:\s*[:|.—–-]\s*.{1,120})?$/i.test(heading)) {
      activeChapter = { title: heading, line: sourceLine, column: sourceColumn, kind: kindForLabel(heading) };
      chapters.push(activeChapter);
    } else if (markdownHeading && markdownHeading[2].length >= 3 && markdownHeading[2].length <= 120 &&
      !/^(?:contents|table of contents|cast|characters|credits|copyright|dedication|about the author|synopsis|back cover|cover)$/i.test(heading)) {
      // Markdown-authored originals often use descriptive H2/H3 titles instead
      // of numbered chapter labels. Treat these explicit headings as sections
      // so they remain navigable in the wiki and source reader.
      activeChapter = { title: heading, line: sourceLine, column: sourceColumn, kind: "section" };
      chapters.push(activeChapter);
    } else if (activeChapter && heading.length > 2 && heading.length <= 90 && !chapterLabels.test(heading) && !/[.!?]$/.test(heading) && heading === heading.toUpperCase() && /[A-Z]/.test(heading)) {
      // Many plain text books put the chapter number and its title on separate lines.
      activeChapter.title += `: ${heading}`;
      activeChapter = null;
    } else if (heading) activeChapter = null;
  }
  const sectionKinds = [...new Set(chapters.map((chapter) => chapter.kind || "chapter"))];
  const sectionType = sectionKinds.length === 1 ? sectionKinds[0] : sectionKinds.length ? "section" : "chapter";
  return { names: [...names].sort((a, b) => b[1] - a[1]), places: [...prosePlaces], chapters, sectionKinds: chapters.map((chapter) => chapter.kind || "chapter"), sectionType, parserLines: chapterLines.length };
}

// ---------- run over every work ----------
const chars = new Map(); // key series::NAME
const coScene = new Map(), allSaid = new Map();
const allSongs = [], allMusicCues = [], allPlaces = new Map();
for (const w of works) {
  const source = read(w.file), text = source.text.replace(/\r\n?/g, "\n");
  const releasePending = source.status === "missing" && w.release &&
    Date.parse(`${w.release}T00:00:00Z`) > Date.now();
  w.sourceStatus = releasePending ? "pending" : source.status;
  w.processing ||= {};
  if (source.error) w.sourceError = source.error;
  w.words = text ? text.split(/\s+/).filter(Boolean).length : 0;
  if (!w.minutes) w.minutes = Math.max(1, Math.round(w.words / 230));
  w.cast = []; w.songs = []; w.musicCues = []; w.places = []; w.chapters = [];
  if (source.status !== "ok") {
    w.processing = {
      parser: "unavailable", parserBasis: w.sourceStatus, lines: 0, nonEmptyLines: 0,
      longestLine: 0, searchCharacters: 0, searchChunks: 0, indexQuality: w.sourceStatus,
    };
  }
  w.processing.artworkMissing = missingArtwork(w);
  // Explicit score directions are distinct from original songs. Preserve cue
  // type, optional track/artist credit, source line, and full direction text.
  const sourceLines = text.split("\n");
  const longestSourceLine = sourceLines.reduce((best, line, index) =>
    line.length > best.length ? { length: line.length, line: index + 1 } : best,
  { length: 0, line: 0 });
  const placeholderLines = sourceLines.flatMap((line, index) => {
    const marker = /(?:^\s*(?:\[(?:placeholder|todo|tbd)\]|(?:todo|tbd)\s*:?|lorem ipsum\b.*)\s*$|\b(?:it's|this is) a placeholder\b|\bgenerating placeholder\b|\b(?:price|title|author|date|release|description|text|content|chapter|episode)\s*:\s*(?:tbd|todo|placeholder)\b)/gim;
    return [...line.matchAll(marker)].map((match) => {
      const start = Math.max(0, match.index - 70);
      const end = Math.min(line.length, start + 180);
      return {
        line: index + 1,
        column: match.index + 1,
        text: `${start > 0 ? "…" : ""}${line.slice(start, end).trim()}${end < line.length ? "…" : ""}`,
      };
    });
  });
  for (const [index, rawLine] of sourceLines.entries()) {
    for (const cue of rawLine.matchAll(SCORE_CUE)) {
      const label = cue[1].toLowerCase().replace(/^the\s+/, "");
      if (!label.startsWith("music ") && rawLine.slice(0, cue.index).trim()) continue;
      const kind = label.startsWith("music ") ? label.slice(6) : "cue";
      const detail = cue[2].replace(/\[\d+\]/g, "").trim();
      if (!detail && !label.startsWith("music ")) continue;
      const track = detail.match(/^[“"]([^”"]{2,120})[”"](.*)$/i);
      let artist = "", description = detail;
      if (track) {
        const remainder = track[2].trim().replace(/^[-—–]\s*/, "");
        description = remainder;
        const creditText = remainder.replace(/\b(Mr|Mrs|Ms|Dr)\./g, "$1§").replace(/—(?=[a-z])/g, ". ");
        const credit = creditText.match(/^by\s+(.+?)(?:(?:\.(?=\s+[A-Z]))|(?:[!?](?=\s|$))|$)/i);
        if (credit) {
          artist = credit[1].replace(/§/g, ".").trim().replace(/\s+$/, "");
          description = remainder.slice(credit[0].length).replace(/^\s*[.?!—–-]\s*/, "").trim();
          const originalVersion = artist.match(/^(.*?)(\s+\((?:the\s+)?(?:original|remix|version|instrumental|edit|acoustic).*)$/i);
          if (originalVersion) { artist = originalVersion[1].trim(); description = `${originalVersion[2]} ${description}`.trim(); }
        }
      }
      const column = cue.index + cue[0].search(/\S/) + 1;
      const prefix = normalizeSourceLine(rawLine.slice(0, column - 1));
      const entry = {
        title: track ? track[1].trim() : "Instrumental cue",
        artist,
        kind,
        description: description.replace(/^\s*[.\-–—]\s*/, "").trim().slice(0, 300),
        line: index + 1,
        column,
        sourceColumn: prefix ? prefix.length + 2 : 1,
      };
      w.musicCues.push(entry);
    }
    // Story prose often describes a track directly instead of using a
    // screenplay-style MUSIC: label. Recover quoted titles from those explicit
    // play/stop directions while leaving ordinary song mentions unindexed.
    const proseTrack = /\b(?:the\s+)?(?:song|track|music)\s+[“"‘']([^”"’']{2,120})[”"’']\s+(?:(?:by|from)\s+([^.;,]{2,90})\s+)?(?:starts?\s+(?:playing|up)|begins?\s+playing|plays?|comes?\s+on|fades?\s+in|cuts?\s+in|is\s+playing)\b/giu;
    for (const match of rawLine.matchAll(proseTrack)) {
      const title = match[1].trim();
      if (w.musicCues.some((cue) => cue.line === index + 1 && cue.title.toLowerCase() === title.toLowerCase())) continue;
      const titleAt = match.index + match[0].indexOf(match[1]);
      w.musicCues.push({
        title,
        artist: (match[2] || "").trim(),
        kind: "song",
        description: normalizeSourceLine(match[0]).slice(0, 300),
        line: index + 1,
        column: titleAt + 1,
        sourceColumn: titleAt + 1,
      });
    }
  }
  if (source.status !== "ok") continue;
  // Store delta encoded line lengths beside the searchable text. Blank lines
  // have length zero, so passage offsets can still resolve to the source.
  const indexedLines = sourceLines.map(normalizeSourceLine);
  const normalizedSearchText = indexedLines.filter(Boolean).join(" ");
  w.searchLineLengths = indexedLines.map((line) => line.length.toString(36)).join(".");
  // Passage offsets refer to normalized, non-empty lines joined with one
  // space. Preserve their exact source line mapping instead of rebuilding it
  // later from lengths that still include blank lines and original spacing.
  w.searchLineMap = [];
  let sourceOffset = 0;
  for (let line = 0; line < indexedLines.length; line++) {
    const value = indexedLines[line];
    if (!value) continue;
    w.searchLineMap.push([sourceOffset, line + 1, value.length]);
    sourceOffset += value.length + 1;
  }
  const SEARCH_CHUNK = 24_000, SEARCH_OVERLAP = 240;
  w.searchChunks = [];
  w.searchOffsets = [];
  for (let at = 0; at < normalizedSearchText.length;) {
    let end = Math.min(normalizedSearchText.length, at + SEARCH_CHUNK);
    if (end < normalizedSearchText.length) { const boundary = normalizedSearchText.lastIndexOf(" ", end); if (boundary > at + SEARCH_CHUNK * 0.75) end = boundary; }
    w.searchChunks.push(normalizedSearchText.slice(at, end));
    w.searchOffsets.push(at);
    if (end === normalizedSearchText.length) break;
    // Advance from the actual end so each adjacent chunk shares context. This
    // keeps quoted lines, names, and song lyrics searchable across boundaries.
    at = Math.max(at + 1, end - SEARCH_OVERLAP);
  }
  const headingCount = (text.match(/^\s*(?:INT\.|EXT\.|INT\/EXT\b|I\/E\.)/gm) || []).length;
  const inlineSceneHeadingCount = (text.match(/(?:^|\s)(?:INT\.|EXT\.|INT\/EXT\b|I\/E\.)\s+[A-Z]/gim) || []).length;
  const standaloneCueCount = sourceLines.reduce((n, line) => {
    const cue = speakerCue(line.trim());
    return n + (cue && !/^(?:END OF|EPISODE|SPECIAL|PART|CHAPTER|SCENE|ACT\b|\d)/.test(cue) ? 1 : 0);
  }, 0);
  const knownNames = CURATED_NAMES.get(w.series) || null;
  const knownCueAlternation = [...(knownNames?.keys() || [])].sort((a, b) => b.length - a.length)
    .map((name) => name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
  const curatedCueCount = knownCueAlternation
    ? (text.match(new RegExp(`(?:^|\\s)(?:${knownCueAlternation})\\s*:\\s+\\S`, "giu")) || []).length
    : 0;
  const inlineCueCount = (text.match(/(?:^|\n)\p{Lu}[\p{Lu}\p{N} .'’&-]{1,58}:\s+\S/gmu) || []).length;
  const flattenedCueCount = (text.match(/\s+\p{Lu}[\p{Lu}\p{N} .'’&-]{1,58}:\s+[\p{Lu}“"([]/gu) || []).length;
  const labeledChapterHeadingCandidates = (text.match(new RegExp(`(?:^|\\n)\\s*(?:#{1,6}\\s*)?${PROSE_SECTION_LABEL}\\s+${CHAPTER_NUMBER}(?=\\s|[:|.\\-–—]|$)`, "gim")) || []).length;
  const standaloneNumberHeadingCandidates = (text.match(new RegExp(`(?:^|\\n)\\s*(?:${NUMBER_WORDS.slice().sort((a, b) => b.length - a.length).join("|")})\\s*(?=\\n|$)`, "gim")) || []).length;
  const standaloneNumericHeadingCandidates = (text.match(/(?:^|\n)\s*(?:\d{1,4}|[ivxlcdm]{1,8})[.):]?\s*(?=\n|$)/gim) || []).length;
  const ledgerHeadingCandidates = (text.match(/(?:^|\n)\s*(?:opening\s+stock|page\s+\d{1,4}\s*[:|.—–-]\s*.{1,120})\s*(?=\n|$)/gim) || []).length;
  const chapterHeadingCandidates = labeledChapterHeadingCandidates + standaloneNumberHeadingCandidates + standaloneNumericHeadingCandidates + ledgerHeadingCandidates;
  const standaloneCueRate = standaloneCueCount / Math.max(1, sourceLines.length);
  const strongCharacterCueStructure = standaloneCueCount >= 15 && standaloneCueRate >= 0.01 && standaloneCueCount >= inlineCueCount || curatedCueCount >= 8;
  // Uppercase quotations and emphasized prose can resemble flattened dialogue
  // cues. Explicit chapter structure wins unless there is stronger screenplay
  // evidence from repeated standalone or known-character cues.
  const proseChapterStructure = chapterHeadingCandidates >= 2 && headingCount < 3 && inlineSceneHeadingCount < 3 && !strongCharacterCueStructure;
  const inferredScript = !proseChapterStructure && (headingCount >= 3 || inlineSceneHeadingCount >= 3 ||
    standaloneCueCount >= 5 && standaloneCueCount >= inlineCueCount || flattenedCueCount >= 8 || curatedCueCount >= 5);
  const isScript = w.kind === "script" || inferredScript;
  w.processing = {
    parser: isScript ? "script" : "prose",
    parserBasis: w.kind === "script" ? "catalogue" : proseChapterStructure ? "chapter headings" : headingCount >= 3 || inlineSceneHeadingCount >= 3 ? "scene headings" : curatedCueCount >= 5 ? "known character cues" : inferredScript ? "speaker cues" : "prose default",
    lines: sourceLines.length,
    parserLines: sourceLines.length,
    nonEmptyLines: sourceLines.reduce((n, line) => n + !!line.trim(), 0),
    longestLine: longestSourceLine.length,
    longestLineNumber: longestSourceLine.line,
    searchCharacters: normalizedSearchText.length,
    searchChunks: w.searchChunks.length,
    sceneHeadings: headingCount,
    inlineSceneHeadings: inlineSceneHeadingCount,
    speakerCueCandidates: standaloneCueCount,
    inlineCueCandidates: inlineCueCount,
    flattenedCueCandidates: flattenedCueCount,
    knownCharacterCueCandidates: curatedCueCount,
    chapterHeadingCandidates,
    musicCues: w.musicCues.length,
    placeholderLines,
  };
  w.processing.indexQuality = source.status !== "ok" ? "unavailable"
    : w.words < 40 || normalizedSearchText.length < 120 ? "thin" : "indexed";
  if (isScript) {
    let r;
    try { r = parseScript(text, SERIES_ALIASES[w.series] || null, knownNames); }
    catch (error) {
      w.processing.indexQuality = "partial";
      w.processing.parseError = String(error?.message || error).slice(0, 180);
      r = { speakers: new Map(), songs: [], places: new Map(), quotes: new Map(), scenes: 0, acts: 0, sceneList: [], said: new Map(), parserLines: sourceLines.length };
    }
    w.processing.parserLines = r.parserLines;
    w.processing.recoveredLineBreaks = Math.max(0, r.parserLines - sourceLines.length);
    w.scenes = r.scenes; w.acts = r.acts;
    w.processing.dialogueEntries = [...r.speakers.values()].reduce((n, count) => n + count, 0);
    w.processing.dialogueCharacters = r.dialogueCharacters || 0;
    w.sceneList = r.sceneList.map((x) => ({ h: x.h, a: x.act, line: x.line, column: x.column, who: [...x.who], speech: Object.fromEntries(x.speech), dialogue: x.dialogue, n: x.lines, f: x.first, s: x.songs }));
    let sceneIndex = -1;
    for (const cue of w.musicCues) {
      while (sceneIndex + 1 < r.sceneList.length) {
        const next = r.sceneList[sceneIndex + 1];
        if (next.line > cue.line || (next.line === cue.line && next.column > cue.sourceColumn)) break;
        sceneIndex++;
      }
      if (sceneIndex >= 0) cue.scene = r.sceneList[sceneIndex].h;
    }
    for (const x of r.sceneList) { const who = [...x.who]; for (let i = 0; i < who.length; i++) for (let j = 0; j < who.length; j++) if (i !== j) { const k = w.series + "::" + who[i]; const m = coScene.get(k) || coScene.set(k, new Map()).get(k); m.set(who[j], (m.get(who[j]) || 0) + 1); } }
    for (const [n, ls] of r.said) { if (GROUP.test(n)) continue; const k = w.series + "::" + n; (allSaid.get(k) || allSaid.set(k, []).get(k)).push(...ls); }
    const longest = [...r.said].filter(([n]) => !GROUP.test(n)).flatMap(([n, ls]) => ls.map((t) => [n, t])).sort((a, b) => b[1].length - a[1].length)[0];
    w.trivia = { swears: (text.match(/\bfuck\w*/gi) || []).length, longest: longest ? { n: longest[0], t: longest[1].slice(0, 420) } : null, opening: (r.said.values().next().value || [])[0]?.slice(0, 200) || "" };
    w.cast = [...r.speakers].filter(([n, c]) => c >= 2 || !GROUP.test(n)).sort((a, b) => b[1] - a[1]).map(([n, c]) => ({ name: n, lines: c, group: GROUP.test(n) }));
    w.processing.castEntries = w.cast.length;
    w.songs = r.songs.map((s, index) => ({ occurrence: index + 1, title: s.title, singers: [...s.singers], act: s.act, scene: s.scene, details: s.details, lines: s.lines, line: s.line, column: s.column, endLine: s.endLine, evidence: s.evidence, excerpt: s.excerpt }));
    w.processing.songs = w.songs.length;
    w.processing.songLyricLines = w.songs.reduce((n, song) => n + song.lines, 0);
    w.places = [...r.places].sort((a, b) => b[1] - a[1]).map(([p, c]) => ({ name: p, scenes: c }));
    w.processing.placeMentions = w.places.reduce((n, place) => n + place.scenes, 0);
    for (const [n, c] of r.speakers) {
      if (GROUP.test(n) || c < 1) continue;
      const k = w.series + "::" + n;
      const ch = chars.get(k) || { series: w.series, name: n, slug: slug(n), lines: 0, works: [], quotes: [], songs: [] };
      ch.lines += c; ch.works.push({ id: w.id, lines: c });
      const q = (r.quotes.get(n) || []).filter((x) => !/^\(/.test(x));
      // a few lines from each work, preferring short, sharp ones
      ch.quotes.push(...q.sort((a, b) => a.length - b.length).slice(0, 4).map((t) => ({ t, w: w.id })));
      chars.set(k, ch);
    }
    for (const s of w.songs) { allSongs.push({ ...s, work: w.id, series: w.series }); for (const n of s.singers) chars.get(w.series + "::" + n)?.songs.push({ title: s.title, work: w.id, occurrence: s.occurrence }); }
    for (const p of w.places) { const k = w.series + "::" + p.name; const e = allPlaces.get(k) || { series: w.series, name: p.name, scenes: 0, works: [] }; e.scenes += p.scenes; e.works.push(w.id); allPlaces.set(k, e); }
  } else {
    let r;
    try { r = parseProse(text, w.series); }
    catch (error) {
      w.processing.indexQuality = "partial";
      w.processing.parseError = String(error?.message || error).slice(0, 180);
      r = { names: [], places: [], chapters: [], parserLines: sourceLines.length };
    }
    w.processing.parserLines = r.parserLines;
    w.chapters = r.chapters.map((chapter) => chapter.title);
    if (r.chapters.length) w.chapterColumns = r.chapters.map((chapter) => chapter.column || 1);
    w.sectionKinds = r.sectionKinds || [];
    w.sectionType = r.sectionType || "chapter";
    if (r.chapters.length) w.chapterLines = r.chapters.map((chapter) => chapter.line);
    w.processing.chapters = r.chapters.length;
    w.processing.placeMentions = r.places.reduce((n, place) => n + place[1], 0);
    const body = text.split(/\n{2,}/).map((p) => p.replace(/\s+/g, " ").trim()).filter((p) => p.length > 80 && !/Creative Commons|Kitsune Original|^[A-Z0-9 .:'’,-]+$/.test(p));
    w.trivia = { opening: (body[0] || "").split(/(?<=[.!?])\s+/).slice(0, 3).join(" ").slice(0, 420), dialogue: (text.match(/[“"][^”"]{2,}[”"]/g) || []).length };
    const repeatedNames = r.names.filter(([, c]) => c >= 3);
    w.cast = repeatedNames.map(([n, c]) => ({ name: n, lines: c, mentions: true }));
    w.cast = w.cast.filter((x) => !PLACE_RE.test(x.name));
    w.processing.castEntries = w.cast.length;
    for (const [n, c] of r.places) { const k = w.series + "::" + n; const e = allPlaces.get(k) || { series: w.series, name: n, scenes: 0, mentions: 0, works: [] }; e.mentions = (e.mentions || 0) + c; if (!e.works.includes(w.id)) e.works.push(w.id); allPlaces.set(k, e); }
    const sa = SERIES_ALIASES[w.series];
    for (const [n, c] of repeatedNames.filter(([n]) => !PLACE_RE.test(n))) {
      const up = (sa && sa[n.toUpperCase()]) || n.toUpperCase();
      const k = w.series + "::" + up;
      const ch = chars.get(k) || { series: w.series, name: up, slug: slug(up), lines: 0, mentions: 0, works: [], quotes: [], songs: [] };
      ch.mentions = (ch.mentions || 0) + c; ch.works.push({ id: w.id, mentions: c });
      chars.set(k, ch);
    }
  }
  const lineAnchors = [
    ...(w.sceneList || []).map((scene) => ({ line: scene.line, column: scene.column, type: "scene", label: scene.h })),
    ...(w.sceneList || []).flatMap((scene) => Object.entries(scene.speech || {}).map(([name, speech]) => ({ line: speech.line, column: speech.column, type: "dialogue", label: name }))),
    ...(w.songs || []).map((song) => ({ line: song.line, column: song.column, type: "song", label: song.title })),
    ...(w.musicCues || []).map((cue) => ({ line: cue.line, column: cue.sourceColumn || cue.column, type: "music cue", label: cue.title })),
  ].filter((entry) => entry.line === longestSourceLine.line && Number.isFinite(entry.column))
    .sort((a, b) => a.column - b.column);
  if (lineAnchors.length) w.processing.longestLineAnchor = lineAnchors.at(-1);
  for (const cue of w.musicCues) allMusicCues.push({ ...cue, work: w.id, series: w.series });
}
// how common each word is across everyone, to find a character's signature words
const GLOBAL = new Map(); let GLOBAL_TOTAL = 0;
for (const ls of allSaid.values()) for (const l of ls) { GLOBAL_TOTAL++; for (const x of new Set(l.toLowerCase().replace(/[^a-z0-9'’ ]+/g, " ").split(/\s+/))) if (x.length >= 4) GLOBAL.set(x, (GLOBAL.get(x) || 0) + 1); }
const STOP = new Set("i you he she it we they me him her us them my your his its our their the a an and or but so if then than that this these those to of in on at by for with from as is are was were be been being am do does did done have has had having will would shall should can could may might must not no yes oh what who whom which when where why how all any some just very really too also only even still now here there up down out about into over again ever never get got go going gonna wanna want know like okay ok well right yeah fucking fuck shit".split(" "));
const slugOf = (n) => slug(n);
// co-stars: who shares the most works with whom
// Keep every indexed name available. Presentation can rank prominent cast,
// while the complete article index remains searchable for one-off characters.
const charList = [...chars.values()].filter((c) => {
  const n = c.name.toUpperCase();
  return !/^(?:I|KEV|LEVEL FUN|CALYPSO'S VOICE|V?R+U+M+|BANG(?: BANG)*|WHO+SH?O+SH?)$/.test(n);
});
const routeCounts = new Map();
for (const c of charList) {
  const key = c.series + ":" + c.slug, count = routeCounts.get(key) || 0;
  routeCounts.set(key, count + 1);
  // Ensure every measured character has a stable, addressable article route.
  if (count) c.slug = `${c.slug}-${slug(c.name).slice(0, 18) || count + 1}`;
}
for (const c of charList) {
  const mine = new Set(c.works.map((x) => x.id)), score = [];
  for (const o of charList) { if (o === c || o.series !== c.series) continue; const n = o.works.filter((x) => mine.has(x.id)).length; if (n) score.push([o.slug, n]); }
  c.related = score.sort((a, b) => b[1] - a[1]).slice(0, 10).map(([s]) => s);
  c.first = c.works[0]?.id; c.appearances = c.works.length;
  const co = coScene.get(c.series + "::" + c.name); if (co) c.coScenes = [...co].filter(([n]) => charList.some((o) => o.series === c.series && o.name === n)).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([n, k]) => [slugOf(n), k]);
  const lines = allSaid.get(c.series + "::" + c.name) || [];
  if (lines.length >= 8) {
    const grams = new Map(), words = new Map();
    for (const l of lines) {
      const t = l.toLowerCase().replace(/[“”"()…—–-]/g, " ").replace(/[^a-z0-9'’ ]+/g, " ").split(/\s+/).filter(Boolean);
      const seen = new Set();
      for (let n = 2; n <= 4; n++) for (let i = 0; i + n <= t.length; i++) { const g = t.slice(i, i + n); if (g.every((x) => STOP.has(x))) continue; const k = g.join(" "); if (!seen.has(k)) { seen.add(k); grams.set(k, (grams.get(k) || 0) + 1); } }
      for (const x of new Set(t)) if (x.length >= 4 && !STOP.has(x)) words.set(x, (words.get(x) || 0) + 1);
    }
    c.phrases = [...grams].filter(([g, k]) => k >= 3 && !/^(i|you|it|the|a|and|to|of|that)\b.*\b(the|a|to|of|and|is)$/.test(g)).sort((a, b) => b[1] * b[0].split(" ").length - a[1] * a[0].split(" ").length).reduce((kept, x) => { const w = x[0].split(" "), heads = [w.slice(0, 2).join(" "), w.slice(-2).join(" ")]; if (!kept.some((y) => y[0].includes(x[0]) || heads.some((h) => y[0].includes(h)))) kept.push(x); return kept; }, []).slice(0, 8);
    c.signature = [...words].map(([x, k]) => [x, k / ((GLOBAL.get(x) || 1) / GLOBAL_TOTAL * lines.length + 1)]).filter(([x]) => (words.get(x) || 0) >= 4).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([x]) => [x, words.get(x)]);
    c.swears = lines.reduce((n, l) => n + (l.match(/\bfuck\w*/gi) || []).length, 0);
  }
  // keep the quote list varied and short
  const seen = new Set(); c.quotes = c.quotes.filter((q) => !seen.has(q.t) && seen.add(q.t)).slice(0, 18);
}
const placeValues = [...allPlaces.values()].sort((a, b) => (b.scenes || b.mentions || 0) - (a.scenes || a.mentions || 0) || a.name.localeCompare(b.name));
const placeRouteCounts = new Map();
for (const p of placeValues) {
  const base = slug(p.name), key = p.series + ":" + base, count = placeRouteCounts.get(key) || 0;
  placeRouteCounts.set(key, count + 1);
  p.slug = count ? `${base}-${count + 1}` : base;
}
const out = {
  built: new Date().toISOString(),
  processing: {
    duplicateRowsCollapsed,
    conflictingRowsRekeyed,
    readableWorks: works.filter((w) => w.sourceStatus === "ok").length,
    missingWorks: works.filter((w) => ["missing", "empty", "unreadable"].includes(w.sourceStatus)).length,
    pendingWorks: works.filter((w) => w.sourceStatus === "pending").length,
    partialWorks: works.filter((w) => w.processing?.indexQuality === "partial").length,
    expectedTextWorks: works.filter((w) => !!w.file).length,
    processedLines: works.reduce((n, w) => n + (w.processing?.lines || 0), 0),
    parserLines: works.reduce((n, w) => n + (w.processing?.parserLines || 0), 0),
    recoveredLineBreaks: works.reduce((n, w) => n + Math.max(0, (w.processing?.parserLines || 0) - (w.processing?.lines || 0)), 0),
    worksWithRecoveredLineBreaks: works.filter((w) => (w.processing?.parserLines || 0) > (w.processing?.lines || 0)).length,
    searchCharacters: works.reduce((n, w) => n + (w.processing?.searchCharacters || 0), 0),
    searchChunks: works.reduce((n, w) => n + (w.processing?.searchChunks || 0), 0),
    scriptWorks: works.filter((w) => w.processing?.parser === "script").length,
    proseWorks: works.filter((w) => w.processing?.parser === "prose").length,
    longestSourceLine: Math.max(0, ...works.map((w) => w.processing?.longestLine || 0)),
  },
  series: seriesInfo.map((s) => ({ ...s, works: works.filter((w) => w.series === s.id).length, words: works.filter((w) => w.series === s.id).reduce((n, w) => n + w.words, 0) })),
  works,
  characters: charList.sort((a, b) => (b.lines + (b.mentions || 0)) - (a.lines + (a.mentions || 0))),
  songs: allSongs,
  musicCues: allMusicCues,
  places: placeValues,
};
const seenIds = new Set(out.works.map((w) => w.id));
if (seenIds.size !== CATALOGUE_IDS.size || [...CATALOGUE_IDS].some((id) => !seenIds.has(id))) throw new Error("Originals output did not preserve every catalogue work");
const sourceIssues = works.filter((w) => ["missing", "empty", "unreadable"].includes(w.sourceStatus));
const serialized = JSON.stringify(out);
const outputFile = path.join(PUB, "originals/lore-data.json");
const temporaryFile = `${outputFile}.${process.pid}.tmp`;
try {
  fs.writeFileSync(temporaryFile, serialized);
  fs.renameSync(temporaryFile, outputFile);
} finally {
  fs.rmSync(temporaryFile, { force: true });
}
console.log(`works ${works.length} · duplicate rows collapsed ${duplicateRowsCollapsed} · conflicting rows preserved ${conflictingRowsRekeyed} · characters ${out.characters.length} · songs ${out.songs.length} · music cues ${out.musicCues.length} · places ${out.places.length} · source issues ${sourceIssues.length} · ${Math.round(Buffer.byteLength(serialized) / 1024)} KB`);
for (const id of conflictingIds) console.warn(`catalogue ID reused for distinct works; earlier source kept on a separate wiki route: ${id}`);
for (const w of sourceIssues) console.warn(`source ${w.sourceStatus}: ${w.id}${w.file ? ` (${w.file})` : ""}${w.sourceError ? ` [${w.sourceError}]` : ""}`);
