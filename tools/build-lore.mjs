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
    names.set(name.toLowerCase(), name);
    CURATED_NAMES.set(sid, names);
  }
}

const works = [];
works.push(...ORIGINALS.map((o, i) => ({ id: o.id, series: "kitsune", order: i, title: o.title, label: o.type === "manga" ? "Illustrated manga" : o.label || "Story", kind: o.type === "manga" ? "manga" : "text", file: o.file || null, cover: o.cover, blurb: o.blurb, minutes: o.minutes })));
for (const s of SERIES) s.items.forEach((it, i) => works.push({ id: it.id, series: s.id, order: i, title: it.title, label: it.label || "", kind: it.kind, file: it.file, cover: it.cover, blurb: it.blurb || "", minutes: it.minutes }));
const seriesInfo = [{ id: "kitsune", title: "Kitsune Originals", blurb: "Short illustrated stories and manga written for Kitsune: fox couriers, lantern-lit mountain towns, libraries under lakes, and four new tales of Oz.", rights: "Text released under Creative Commons Attribution 4.0." },
  ...SERIES.map((s) => ({ id: s.id, title: s.title, blurb: s.blurb, rights: s.rights, note: s.note || "", mature: !!s.mature }))];

const CATALOGUE_IDS = new Set(works.map((w) => w.id));
const duplicateIds = works.map((w) => w.id).filter((id, i, all) => all.indexOf(id) !== i);
if (duplicateIds.length) throw new Error(`Duplicate Originals work ids: ${[...new Set(duplicateIds)].join(", ")}`);

// ---------- helpers ----------
const read = (f) => {
  if (!f) return { text: "", status: "no-text-file" };
  const full = path.join(PUB, f.replace(/^\//, ""));
  try {
    const text = fs.readFileSync(full, "utf8").replace(/^\uFEFF/, "");
    return { text, status: text.trim() ? "ok" : "empty" };
  } catch (error) { return { text: "", status: error.code === "ENOENT" ? "missing" : "unreadable", error: error.code || error.message }; }
};
const slug = (s) => s.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_]+/g, "-").replace(/-+/g, "-").slice(0, 60);
const titleCase = (s) => s.toLowerCase().replace(/(^|[\s\-(])([a-z])/g, (m, a, b) => a + b.toUpperCase()).replace(/\bOf\b/g, "of").replace(/\bThe\b(?!^)/g, (m, i) => (i ? "the" : m));
const NOT_NAMES = new Set(["INT", "EXT", "ACT", "TEASER", "TAG", "CUT TO", "CUT TO BLACK", "END", "THE END", "FADE IN", "FADE OUT", "TITLE", "CUT TO TITLE", "SMASH CUT", "MONTAGE", "LATER", "CONTINUOUS", "SUPER", "BEAT", "SILENCE", "INTERCUT", "BACK TO SCENE", "DISSOLVE TO", "MATCH CUT", "BLACKWOOD UNIVERSITY", "SEASON TWO", "SEASON ONE", "END OF EPISODE", "ON SCREEN", "OVER BLACK", "TITLE CARD", "FLASHBACK", "END FLASHBACK", "PRESENT DAY", "THE NEXT MORNING", "MOMENTS LATER", "SAME TIME", "NIGHT", "DAY", "MORNING", "EVENING", "APPROVED", "PENDING", "COLD OPEN", "INSERT", "VISUAL", "LEVEL", "SPLASH", "CRASH", "FLASH", "BACKROOMS", "FRONTROOMS", "SOUND", "THUD", "BANG", "BOOM", "CLICK", "DING", "SILENCE", "PAUSE", "LATER THAT NIGHT", "SCREEN", "TEXT", "CAPTION", "NOTE", "LYRICS", "HORSEMEN CHRONICLES", "A BLACKWOOD UNIVERSITY SPINOFF", "KEVIN SLIDES", "ARREST NOW", "ARREST AFTER FINALS", "SLOW FADE", "LUX AND VELVETTE", "FREEZE FRAME", "END OF ACT"]);
for (const label of ["NOTE", "OBJECTIVE", "REWARD", "OUTCOME", "COOPERATION", "POPULATION", "INSIDE", "STATUS", "WARNING", "SYSTEM", "PROMPT", "RESPONSE", "RESULT", "ERROR", "NOTICE", "INSTRUCTIONS", "STYLE", "BLACKWOOD", "CUT", "TO", "NEW BANNER", "RETURN PENDING"]) NOT_NAMES.add(label);
const BW_ALIASES = { "REAPER": "GRIM REAPER", "GRIM": "GRIM REAPER", "DEATH": "GRIM REAPER", "THE ARCHITECT": "ARCHITECT", "THE ASSIGNOR": "ASSIGNOR", "DEAN ASHDOWN": "MARGUERITE ASHDOWN", "STEVE": "STEVE ACTING DIRECTOR", "BOX": "THE PARCEL", "SOFIA": "SOFIA HALVORSEN", "COMMISSIONER": "REAPERS MOTHER" };
const SERIES_ALIASES = {
  blackwood: BW_ALIASES,
  kitsune: { "PATCHWORK GIRL": "SCRAPS", "TAM POTTLEBURY": "TAM" },
  incarnate: { "KIO": "KIO SOLDIER", "UNDERSECRETARY": "IVY" },
  backrooms: { "DIRECTOR STERLING": "STERLING", "THE GRAIL KNIGHT": "THE KNIGHT", "REAL KEVIN": "KEVIN" },
  dreadco: { "UNDERMANAGER": "QUILL" },
};
const GROUP = /^(ALL|ENSEMBLE|STUDENTS?|STUDENT\s+\d+|CROWD|INFECTED (?:ENSEMBLE|CROWD)|EVERYONE|BOTH|CHORUS|ALL THREE|ALL FOUR|GHOST CHORUS|GHOST ENSEMBLE|PAPERS|MINI-MADISONS|OBJECTS|ALL OBJECTS|PROTESTERS|FACULTY|BAND|CHOIR|VOICES?|KIDS|GIRLS|BOYS|SOLDIERS|GUARDS|FANS|AUDIENCE|ENSEMBLE OF .*)$/;
const cleanCue = (raw) => raw.replace(/\s*\((?:V\.O\.|O\.S\.|CONT'?D|CONT’D|O\.C\.|ON PHONE|ON SCREEN|SINGING|FILTERED|PRE-LAP|OVER RADIO|INTO RADIO|ON RADIO|THROUGH THE GARGOYLE)\)/gi, "").replace(/\s*\(.*$/, "").replace(/,\s*(SINGING|O\.S\.|V\.O\.|FROM .*|ON .*|INTO .*|THROUGH .*|OVER .*|WHISPERING|QUIETLY|MUFFLED|FADING|IN .*|AT .*|DISTANTLY|VERY .*|SOFTLY|SUNG|CONT.*|LOUDLY|ALOUD|STILL .*|NOW .*|HALF .*|WITH .*|UNDER .*|BEHIND .*|AS .*|TO .*|PRE CHORUS.*|CHORUS.*|VERSE.*|BRIDGE.*|OUTRO.*|INTRO.*|[A-Z ]{2,}VOICE.*)$/i, "").replace(/\s+(V\.O\.|O\.S\.)$/, "").replace(/[.:!?,;]+$/, "").trim();

const SCRIPT_HEADING = /^(?:ACT\s+[A-Z0-9IVX]+|TEASER|TAG|COLD OPEN|TITLE CARD|END OF (?:ACT|EPISODE)|FADE (?:IN|OUT)|CUT TO(?: BLACK)?|SMASH CUT|DISSOLVE TO|MATCH CUT|MONTAGE|CONTINUOUS|LATER(?: THAT NIGHT)?|PRESENT DAY|FLASHBACK|END FLASHBACK|THE NEXT MORNING|MOMENTS LATER|SAME TIME|ON SCREEN|OVER BLACK|SUPER|INSERT|INTERCUT|BACK TO SCENE|END|THE END)(?:\b|$)/i;
const isSongLyricLine = (line) => {
  const value = String(line || "").trim();
  return !!value && !/^(?:page\s+\d+\s+of\s+\d+|blackwood university\s*[—–-]\s*(?:pilot|episode|draft)|(?:the\s+)?(?:beat|music|song|track)\s+(?:drops|slows|starts|continues|fades|swells|cuts)|a blown-out,|hundreds of students,)/i.test(value);
};
function speakerCue(line) {
  const match = line.match(/^(.*?)(?:\s*\((?:V\.O\.|O\.S\.|O\.C\.|CONT'?D|CONT’D|ON PHONE|ON RADIO|SINGING|FILTERED|WHISPERING|INTO RADIO|OVER RADIO)\))?\s*$/i);
  if (!match) return "";
  const raw = match[1].trim();
  const cueName = raw.replace(/\s*,\s*(?:SINGING|SINGS|SUNG|VERSE(?:\s+\d+)?|CHORUS|BRIDGE|FINAL CHORUS|REPRISE)\b.*$/i, "").replace(/\s*:\s*$/, "").replace(/\s*\([^)]{1,140}\)\s*$/, "").trim();
  if (!cueName || cueName !== cueName.toUpperCase() || !/[A-Z]/.test(cueName) || cueName.length > 72) return "";
  const name = cleanCue(cueName);
  if (!name || name.length > 58 || name.split(/\s+/).length > 8 || NOT_NAMES.has(name) || SCRIPT_HEADING.test(name)) return "";
  if (/^(?:INT|EXT|INT\/EXT|I\/E)\b/.test(name) || /^\d/.test(name)) return "";
  // Long all-caps prose is almost always a card, lyric or action line, not a cue.
  if (name.split(/\s+/).length > 5 && !/[&.'’\-]/.test(name)) return "";
  return name;
}

function parseScript(text, aliases = null) {
  const splitLongLine = (line) => line
    // Some imported scripts are flattened into one enormous line. Recover the
    // screenplay's structural boundaries before cue and scene extraction.
    .replace(/\s+(?=(?:INT\.|EXT\.|INT\/EXT\b|I\/E\.|ACT\s+[A-Z0-9IVX]+\b|TEASER\b|TAG\b|MUSIC\s+(?:CUE|SWELLS|STARTS|FADES|CONTINUES|STOPS|CUTS|UNDER|OVER|IN)\s*:))/g, "\n")
    .replace(/\s+(?=[“"][A-Z0-9][A-Z0-9 ,.!?'’&\-:]{2,80}[”"]\s+(?:[A-Z][a-z]+|ENSEMBLE|SOLO|DUET)\b)/g, "\n")
    .replace(/\s+(?=[A-Z][A-Z0-9 .'’&-]{1,38},\s*(?:singing|sings|sung|verse(?:\s+\d+)?|chorus|bridge|final chorus|reprise)\b)/gi, "\n")
    .replace(/\s+(?=[A-Z][A-Z0-9 .'’&-]{1,38}:\s+[A-Z“"([])/g, "\n")
    .split("\n");
  const lines = text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n").split("\n").flatMap(splitLongLine);
const speakers = new Map(), songs = [], places = new Map(), quotes = new Map(), order = [];
  let currentSong = null, curSpeaker = null, scenes = 0, acts = [];
  const sceneList = [], said = new Map(), pendingInline = []; let sc = null, act = "", ownCues = 0;
  const add = (rawName, line) => {
    const name = (aliases && aliases[rawName]) || rawName;
    if (!speakers.has(name)) { speakers.set(name, 0); order.push(name); }
    speakers.set(name, speakers.get(name) + 1);
    if (line) (said.get(name) || said.set(name, []).get(name)).push(line);
    if (sc && !GROUP.test(name)) { sc.who.add(name); sc.lines++; }
    if (line && line.length >= 22 && line.length <= 140 && !/^[“"(]/.test(line)) (quotes.get(name) || quotes.set(name, []).get(name)).push(line);
  };
  const addSinger = (rawName) => {
    for (const part of rawName.split(/\s+(?:AND|&)\s+/i)) {
      const candidate = part.trim();
      const name = (aliases && aliases[candidate]) || candidate;
      if (name && !name.includes(":") && !/^(?:CUT|TO|BACK|NEW|BANNER|STYLE|BLACKWOOD|RETURN PENDING|CROWD\b)/i.test(name) && !GROUP.test(name)) currentSong?.singers.add(name);
    }
  };
  for (let i = 0; i < lines.length; i++) {
    const L = lines[i].trim();
    if (!L) { curSpeaker = null; continue; }
    if (currentSong && /^(?:(?:THE\s+)?SONG\s+(?:ENDS|CONCLUDES)|END OF SONG|MUSIC\s+(?:FADES|STOPS|CUTS))\b/i.test(L)) currentSong = null;
    const scene = L.match(/^(INT\.|EXT\.|INT\/EXT\.?|I\/E\.?)\s*(.+)$/);
    if (scene) {
      scenes++; currentSong = null;
      sc = { h: scene[2].trim().slice(0, 90), act, who: new Set(), lines: 0, first: "", songs: [] }; sceneList.push(sc);
      curSpeaker = null;
      let place = scene[2].split(/\s[—–-]{1,2}\s|\s-\s/)[0].replace(/[.,]+$/, "").trim();
      place = place.replace(/^Blackwood University\s*[–—-]\s*/i, "").replace(/^(Blackwood University )?Quad$/i, "Blackwood Quad").replace(/^Blackwood University Quad$/i, "Blackwood Quad");
      if (place && place.length < 70) places.set(titleCase(place), (places.get(titleCase(place)) || 0) + 1);
      continue;
    }
    if (/^ACT [A-Z0-9IVX]+$|^TEASER$|^TAG$/.test(L)) { acts.push(L); act = L; currentSong = null; curSpeaker = null; continue; }
    // Songs appear as bare quoted titles, SONG: headers, and annotated headers
    // such as “ICONIC” Madison solo ... or “MADISON SAYS” REPRISE.
    const startSong = (rawTitle, details = "") => {
      const title = titleCase(rawTitle.replace(/\s+/g, " ").trim());
      currentSong = { title, singers: new Set(), lines: 0, act: act || "", scene: sc?.h || "", details: details.trim(), excerpt: [] };
      songs.push(currentSong);
      sc?.songs.push(title);
    };
    const songHeader = L.match(/^(?:SONG|MUSICAL NUMBER|NUMBER)\s*:\s*[“"]([^”"]{2,100})[”"]\s*(.*)$/i);
    const annotatedTitle = L.match(/^[“"]([A-Z0-9][A-Z0-9 ,.!?'’&\-:]{2,80})[”"]\s+(.+)$/);
    const bareTitle = L.match(/^[“"]([A-Z0-9][A-Z0-9 ,.!?'’&\-:]{2,80})[”"]$/);
    if (songHeader) { startSong(songHeader[1], songHeader[2]); continue; }
    if (annotatedTitle && /\b(?:solo|reprise|duet|ensemble|song|musical|number|chorus|verse|bridge|placement|music starts)\b/i.test(annotatedTitle[2])) {
      startSong(annotatedTitle[1], annotatedTitle[2]); continue;
    }
    if (bareTitle) { startSong(bareTitle[1]); continue; }
    if (sc && !sc.first && L.length > 25 && L !== L.toUpperCase()) sc.first = L.slice(0, 200);
    // Inline musical cues commonly flatten to "CHARACTER, singing ... lyrics".
    const singingCue = L.match(/^([A-Z][A-Z0-9 .'’&\-]{1,48}),\s*(?:[Ss]inging|[Ss]ings|[Ss]ung)\b(?:,\s*[^A-Z.!?]{1,50})?\s+(.{2,})$/);
    if (singingCue && !NOT_NAMES.has(singingCue[1].trim())) {
      const name = cleanCue(singingCue[1]);
      if (name) {
        if (!currentSong) startSong(`Untitled Song ${songs.length + 1}`, "Inferred from a singing cue");
        curSpeaker = name; addSinger(name); add(name, singingCue[2].trim());
        if (isSongLyricLine(singingCue[2])) { currentSong.lines++; if (currentSong.excerpt.length < 6) currentSong.excerpt.push(singingCue[2].trim().slice(0, 140)); }
        continue;
      }
    }
    // Compact transcripts sometimes put dialogue on the same line as its cue.
    // Require a plausible short name and non-heading dialogue to avoid labels
    // such as REWARD: or OBJECTIVE: becoming speaking parts.
    const colonCue = L.match(/^([A-Z][A-Z0-9 .'’&\-]{1,48}(?:\s+\([^)]{1,120}\))?):\s+(.{2,})$/);
    if (colonCue && !NOT_NAMES.has(colonCue[1].trim()) && !SCRIPT_HEADING.test(colonCue[1]) && !/^(?:INT|EXT|CUT|ACT|CHAPTER|EPISODE|TITLE|REWARD|OBJECTIVE|OUTCOME|COOPERATION|POPULATION|INSERT|NOTE|SCREEN|TEXT)\b/i.test(colonCue[1].trim()) && colonCue[1].trim().split(/\s+/).length <= 5 && /[a-z]/.test(colonCue[2])) {
      const name = cleanCue(colonCue[1]);
      if (name) {
        curSpeaker = name;
        if (currentSong && !/^(?:STYLE|BLACKWOOD|NEW BANNER|RETURN PENDING|CUT|TO)$/.test(name)) addSinger(name);
        add(name, colonCue[2].trim());
        if (currentSong && isSongLyricLine(colonCue[2])) { currentSong.lines++; if (currentSong.excerpt.length < 6) currentSong.excerpt.push(colonCue[2].trim().slice(0, 140)); }
        continue;
      }
    }
    // a character cue on its own line
    const cue = speakerCue(L);
    if (cue) {
      const name = cue;
      if (name && !NOT_NAMES.has(name) && !/^(?:END OF|EPISODE|SPECIAL|PART|CHAPTER|SCENE|ACT\b|\d)/.test(name)) {
        if (!currentSong && /\b(?:SINGING|SINGS|SUNG)\b/i.test(L)) startSong(`Untitled Song ${songs.length + 1}`, "Inferred from a singing cue");
        curSpeaker = name;
        if (currentSong) addSinger(name);
        // the line itself is the next non-empty line
        let j = i + 1; while (j < lines.length && !lines[j].trim()) j++;
        const nxt = (lines[j] || "").trim();
        // a heading, an act, a song or another all-caps line is not this speaker's line
        if (!nxt || SCRIPT_HEADING.test(nxt) || /^(?:INT\.|EXT\.|INT\/EXT|I\/E\.)/.test(nxt) || /^[“"][A-Z]/.test(nxt) || speakerCue(nxt)) { continue; }
        ownCues++;
        add(name, nxt);
        if (currentSong && isSongLyricLine(nxt)) { currentSong.lines++; if (currentSong.excerpt.length < 6 && !/^\(.*\)$/.test(nxt)) currentSong.excerpt.push(nxt.slice(0, 140)); }
        i = j; continue;
      }
    }
    // Screenplays often wrap a speech over several source lines. Keep each
    // continuation with its cue until a blank, scene, or new cue ends it.
    if (curSpeaker && !SCRIPT_HEADING.test(L) && !/^(?:INT\.|EXT\.|INT\/EXT|I\/E\.)/.test(L)) {
      const continuation = L.replace(/\s+/g, " ").trim();
      if (continuation && !speakerCue(continuation)) {
        const name = (aliases && aliases[curSpeaker]) || curSpeaker;
        const list = said.get(name) || (said.set(name, []), said.get(name));
        const prev = list[list.length - 1];
        const mergeContinuation = !!prev && prev.length + continuation.length < 1200;
        if (mergeContinuation) list[list.length - 1] = `${prev} ${continuation}`;
        else add(curSpeaker, continuation);
        if (mergeContinuation) {
          speakers.set(name, (speakers.get(name) || 0) + 1);
          if (sc && !GROUP.test(name)) { sc.who.add(name); sc.lines++; }
        }
        if (currentSong && isSongLyricLine(continuation)) { currentSong.lines++; if (currentSong.excerpt.length < 6 && !/^\(.*\)$/.test(continuation)) currentSong.excerpt.push(continuation.slice(0, 140)); }
        continue;
      }
    }
    // inline cues in wrapped scripts: "MADISON: Hello" or "LUX (Voice like honey) Darling..."
    const inline = [...L.matchAll(/(?:^|[.!?”"]\s+)([A-Z][A-Z .'’\-]{2,28}?)(?::|\s\([^)]{0,80}\))\s+([A-Z][^]{0,160}?)(?=\s+[A-Z][A-Z .'’\-]{2,28}(?::|\s\()|$)/g)];
    for (const m of inline) { const name = cleanCue(m[1]); if (name && !NOT_NAMES.has(name) && name.split(" ").length <= 4 && !/^(INT|EXT|CUT|ACT)\b/.test(name)) pendingInline.push([name, m[2].trim(), sc]); }
  }
  // wrapped scripts put names inline ("LUX: Darling…"); properly formatted ones only use that for on-screen text
  for (const [name, line, scene] of pendingInline) { const keep = sc; sc = scene; add(name, line); sc = keep; }
  return { speakers, songs, places, quotes, order, scenes, acts: acts.length, sceneList, said };
}

// prose: names are capitalized words that turn up mid-sentence often
const PROSE_STOP = new Set("I The A An And But Or Then When What Where Who Why How It Its He She They We You Your His Her Their Our My Mr Mrs Ms Miss Dr Sir Lady Lord King Queen Emerald City Oz Land Wizard Good Bad Old New Little Great North South East West Monday Tuesday Wednesday Thursday Friday Saturday Sunday January February March April May June July August September October November December Christmas God Yes No Oh Not Nobody Everybody Somebody Anybody Everyone Someone One Two Three Four Five Six Seven Eight Nine Ten First Last Chapter Part Book Act End This That These Those There Here If So For In On At By With From Into Of To As All Some Any Every Each Most More Less Very Just Only Even Still Also Too Well Now Soon Never Always Once Twice Again Before After While Because Although Though Since Until Unless Whether Kitsune Original Creative Commons Attribution Text".split(" "));
const NOT_PROSE = new Set(["Desert", "Level", "Life", "Powder", "Twenty", "Sound", "Visual", "Princess", "Mayor", "Doctor", "Mom", "Dad", "Sister", "Brother", "Death", "Horseman", "Nursery", "Corruption", "Chapter", "Part", "Book", "Register", "Office", "Schedule", "Registry", "Dictionary", "Moth Radio", "Walmart", "Sharpies", "Glamour", "Apocalypse", "Weir", "Gray Abyss", "Denny", "Bird"]);
export const PLACE_RE = /(Country|Desert|Pine|Hollow|Road|Lane|Street|Mountains?|River|Lake|City|Town|Village|Forest|Woods|Kansas|Station|Bridge|Harbou?r|Market|Fold|Saltwick|Fennel|Illinois|Ohio|Phoenix|Columbus|Tokyo|Purgatory|Terra|Halcyon|Florence|Venice)$/;
const PLACE_HINT = /\b(?:at|in|into|through|across|near|outside|inside|above|below|beside|toward|from|to|under)\s+(?:the\s+)?([A-Z][\w’'-]*(?:\s+[A-Z][\w’'-]*){0,3})/g;
const PROSE_START_STOP = new Set("A An And As At After Again All Also Although Around Because Before Beneath Between But By Come Could During Even Every Finally For From Here How If In Into Is It Its Just Keep Let Like Maybe More Most Much My Near Never Next No None Not Now Of Off On Once One Only Or Other Our Out Over Please She So Some Still Such That The Their Them Then There These They This Those Through To Toward Under Until Up Upon Was We Were What When Where Which While Who Why Will With Would You Your Yes Okay Fine Night Morning Evening Day End Begin Chapter Part Episode Act Song Scene Page Track Chorus Verse Bridge Credits Title Cast Behind Somewhere Beyond Around".split(" "));
function parseProse(text, series = "") {
  const names = new Map(), chapterSet = new Set();
  const addName = (raw) => {
    const n = raw.replace(/[’']s$/, "").trim(), first = n.split(" ")[0];
    if (!n || n.length < 3 || n.length > 48 || PROSE_STOP.has(first) || PROSE_STOP.has(n) || /^I['’]/.test(n) || NOT_PROSE.has(n)) return;
    names.set(n, (names.get(n) || 0) + 1);
  };
  // Count names after sentence starts, in dialogue, and in narration. The old
  // lookbehind only matched a few lowercase contexts and skipped dialogue tags.
  for (const m of text.matchAll(/(?:^|[.!?\n“”"'([{,:;]\s*)([A-Z][a-z’']+(?:\s+[A-Z][a-z’']+){0,3})\b/gm)) {
    const raw = m[1].trim();
    const before = text.slice(Math.max(0, m.index - 5), m.index);
    const sentenceStart = /^\s*$/.test(before) || /[.!?][”’"')\]]?\s*$/.test(before);
    if (sentenceStart && raw.split(/\s+/).length === 1 && PROSE_START_STOP.has(raw)) continue;
    if (!/^(?:chapter|part|book|section|episode|track|song|scene|verse|chorus|bridge|act)\b/i.test(raw) && !/\n\s*(?:INT\.|EXT\.|ACT\s|TEASER|TAG|END OF)/i.test(text.slice(Math.max(0, m.index - 100), m.index))) addName(raw);
  }
  // Curated cast names and aliases are matched case-insensitively across the
  // entire work, including names whose capitalization is stylized or damaged.
  for (const [alias, display] of CURATED_NAMES.get(series) || []) {
    const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const matches = text.match(new RegExp(`\\b${escaped}\\b`, "gi")) || [];
    if (matches.length) names.set(display, (names.get(display) || 0) + matches.length);
  }
  const prosePlaces = new Map();
  for (const m of text.matchAll(PLACE_HINT)) {
    const place = m[1].replace(/[’']s$/, "").trim();
    if (place.length < 4 || /^(?:creative commons|kitsune original|text released|all rights reserved|copyright)\b/i.test(place) || PROSE_STOP.has(place) || PROSE_START_STOP.has(place.split(/\s+/)[0]) || /^[A-Z][a-z]+$/.test(place) && !PLACE_RE.test(place)) continue;
    prosePlaces.set(place, (prosePlaces.get(place) || 0) + 1);
  }
  let activeChapter = "";
  const chapterLabels = /^(?:chapter|chap\.?|part|book|section|episode)\b/i;
  for (const line of text.split(/\r?\n/)) {
    const heading = line.trim().replace(/^#{1,6}\s*/, "").replace(/[*_`]/g, "");
    const m = heading.match(/^(chapter|chap\.?|part|book|section|episode)\s+(?:(\d+|[ivxlcdm]+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty)(?:\s*[:.\-–—]\s*|\s+)?)(.{0,100})$/i);
    if (m) {
      activeChapter = [m[1], m[2], m[3]].filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
      chapterSet.add(activeChapter);
    } else if (/^(?:\d{1,3}|[IVXLCDM]{1,8})[.)]?\s+\S/i.test(heading)) {
      activeChapter = heading.slice(0, 120); chapterSet.add(activeChapter);
    } else if (activeChapter && heading.length > 2 && heading.length <= 90 && !chapterLabels.test(heading) && !/[.!?]$/.test(heading) && heading === heading.toUpperCase() && /[A-Z]/.test(heading)) {
      // Many plain text books put the chapter number and its title on separate lines.
      chapterSet.delete(activeChapter); activeChapter += `: ${heading}`; chapterSet.add(activeChapter);
    } else if (heading) activeChapter = "";
  }
  return { names: [...names].sort((a, b) => b[1] - a[1]), places: [...prosePlaces], chapters: [...chapterSet] };
}

// ---------- run over every work ----------
const chars = new Map(); // key series::NAME
const coScene = new Map(), allSaid = new Map();
const allSongs = [], allMusicCues = [], allPlaces = new Map();
for (const w of works) {
  const source = read(w.file), text = source.text;
  w.sourceStatus = source.status;
  if (source.error) w.sourceError = source.error;
  w.words = text ? text.split(/\s+/).filter(Boolean).length : 0;
  if (!w.minutes) w.minutes = Math.max(1, Math.round(w.words / 230));
  w.cast = []; w.songs = []; w.musicCues = []; w.places = []; w.chapters = [];
  // Explicit score directions are distinct from original songs. Preserve cue
  // type, optional track/artist credit, source line, and full direction text.
  for (const [index, rawLine] of text.replace(/\r\n?/g, "\n").split("\n").entries()) {
    const cues = [...rawLine.matchAll(/(?:^|\s)(?:THE\s+)?MUSIC\s+(CUE|SWELLS|STARTS|FADES|CONTINUES|STOPS|CUTS|UNDER|OVER|IN|RESUMES|BEGINS|RETURNS)\s*(?::|[.!—–-])\s*(.*?)(?=\s+(?:(?:THE\s+)?MUSIC\s+(?:CUE|SWELLS|STARTS|FADES|CONTINUES|STOPS|CUTS|UNDER|OVER|IN|RESUMES|BEGINS|RETURNS)\s*(?::|[.!—–-])|INT\.|EXT\.)|$)/gi)];
    for (const cue of cues) {
    const detail = cue[2].replace(/\[\d+\]/g, "").trim();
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
    const entry = {
      title: track ? track[1].trim() : "Instrumental cue",
      artist,
      kind: cue[1].toLowerCase(),
      description: description.replace(/^\s*[.\-–—]\s*/, "").trim().slice(0, 300),
      line: index + 1,
    };
    w.musicCues.push(entry);
    allMusicCues.push({ ...entry, work: w.id, series: w.series });
    }
  }
  if (!text) continue;
  const normalizedSearchText = text.replace(/^\s*#+\s*/gm, "").replace(/\s+/g, " ").trim();
  const SEARCH_CHUNK = 24_000, SEARCH_OVERLAP = 240;
  w.searchChunks = [];
  for (let at = 0; at < normalizedSearchText.length;) {
    let end = Math.min(normalizedSearchText.length, at + SEARCH_CHUNK);
    if (end < normalizedSearchText.length) { const boundary = normalizedSearchText.lastIndexOf(" ", end); if (boundary > at + SEARCH_CHUNK * 0.75) end = boundary; }
    w.searchChunks.push(normalizedSearchText.slice(at, end));
    if (end === normalizedSearchText.length) break;
    // Advance from the actual end so each adjacent chunk shares context. This
    // keeps quoted lines, names, and song lyrics searchable across boundaries.
    at = Math.max(at + 1, end - SEARCH_OVERLAP);
  }
  const headingCount = (text.match(/^\s*(?:INT\.|EXT\.|INT\/EXT\b|I\/E\.)/gm) || []).length;
  const sourceLines = text.replace(/\r\n?/g, "\n").split("\n");
  const standaloneCueCount = sourceLines.reduce((n, line) => {
    const cue = speakerCue(line.trim());
    return n + (cue && !/^(?:END OF|EPISODE|SPECIAL|PART|CHAPTER|SCENE|ACT\b|\d)/.test(cue) ? 1 : 0);
  }, 0);
  const inlineCueCount = (text.match(/(?:^|\n)[A-Z][A-Z0-9 .'’&-]{1,40}:\s+\S/gm) || []).length;
  const inferredScript = headingCount >= 3 || (standaloneCueCount >= 5 && standaloneCueCount >= inlineCueCount);
  const isScript = w.kind === "script" || inferredScript;
  w.processing = {
    parser: isScript ? "script" : "prose",
    parserBasis: w.kind === "script" ? "catalogue" : headingCount >= 3 ? "scene headings" : inferredScript ? "speaker cues" : "prose default",
    lines: sourceLines.length,
    nonEmptyLines: sourceLines.reduce((n, line) => n + !!line.trim(), 0),
    longestLine: sourceLines.reduce((n, line) => Math.max(n, line.length), 0),
    searchCharacters: normalizedSearchText.length,
    searchChunks: w.searchChunks.length,
    sceneHeadings: headingCount,
    speakerCueCandidates: standaloneCueCount,
    inlineCueCandidates: inlineCueCount,
    musicCues: w.musicCues.length,
  };
  if (isScript) {
    const r = parseScript(text, SERIES_ALIASES[w.series] || null);
    w.scenes = r.scenes; w.acts = r.acts;
    w.processing.dialogueEntries = [...r.speakers.values()].reduce((n, count) => n + count, 0);
    w.sceneList = r.sceneList.map((x) => ({ h: x.h, a: x.a || x.act, who: [...x.who].slice(0, 12), n: x.lines, f: x.first, s: x.songs }));
    for (const x of r.sceneList) { const who = [...x.who]; for (let i = 0; i < who.length; i++) for (let j = 0; j < who.length; j++) if (i !== j) { const k = w.series + "::" + who[i]; const m = coScene.get(k) || coScene.set(k, new Map()).get(k); m.set(who[j], (m.get(who[j]) || 0) + 1); } }
    for (const [n, ls] of r.said) { if (GROUP.test(n)) continue; const k = w.series + "::" + n; (allSaid.get(k) || allSaid.set(k, []).get(k)).push(...ls); }
    const longest = [...r.said].filter(([n]) => !GROUP.test(n)).flatMap(([n, ls]) => ls.map((t) => [n, t])).sort((a, b) => b[1].length - a[1].length)[0];
    w.trivia = { swears: (text.match(/\bfuck\w*/gi) || []).length, longest: longest ? { n: longest[0], t: longest[1].slice(0, 420) } : null, opening: (r.said.values().next().value || [])[0]?.slice(0, 200) || "" };
    w.cast = [...r.speakers].filter(([n, c]) => c >= 2 || !GROUP.test(n)).sort((a, b) => b[1] - a[1]).map(([n, c]) => ({ name: n, lines: c, group: GROUP.test(n) }));
    w.songs = r.songs.map((s) => ({ title: s.title, singers: [...s.singers].slice(0, 12), act: s.act, scene: s.scene, details: s.details, lines: s.lines, excerpt: s.excerpt }));
    w.processing.songs = w.songs.length;
    w.processing.songLyricLines = w.songs.reduce((n, song) => n + song.lines, 0);
    w.places = [...r.places].sort((a, b) => b[1] - a[1]).map(([p, c]) => ({ name: p, scenes: c }));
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
    for (const s of w.songs) { allSongs.push({ ...s, work: w.id, series: w.series }); for (const n of s.singers) chars.get(w.series + "::" + n)?.songs.push({ title: s.title, work: w.id }); }
    for (const p of w.places) { const k = w.series + "::" + p.name; const e = allPlaces.get(k) || { series: w.series, name: p.name, scenes: 0, works: [] }; e.scenes += p.scenes; e.works.push(w.id); allPlaces.set(k, e); }
  } else {
    const r = parseProse(text, w.series);
    w.chapters = r.chapters;
    w.processing.chapters = r.chapters.length;
    const body = text.split(/\n{2,}/).map((p) => p.replace(/\s+/g, " ").trim()).filter((p) => p.length > 80 && !/Creative Commons|Kitsune Original|^[A-Z0-9 .:'’,-]+$/.test(p));
    w.trivia = { opening: (body[0] || "").split(/(?<=[.!?])\s+/).slice(0, 3).join(" ").slice(0, 420), dialogue: (text.match(/[“"][^”"]{2,}[”"]/g) || []).length };
    const repeatedNames = r.names.filter(([, c]) => c >= 3);
    w.cast = repeatedNames.map(([n, c]) => ({ name: n, lines: c, mentions: true }));
    w.cast = w.cast.filter((x) => !PLACE_RE.test(x.name));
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
    readableWorks: works.filter((w) => w.sourceStatus === "ok").length,
    missingWorks: works.filter((w) => ["missing", "empty", "unreadable"].includes(w.sourceStatus)).length,
    processedLines: works.reduce((n, w) => n + (w.processing?.lines || 0), 0),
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
fs.writeFileSync(path.join(PUB, "originals/lore-data.json"), JSON.stringify(out));
console.log(`works ${works.length} · characters ${out.characters.length} · songs ${out.songs.length} · music cues ${out.musicCues.length} · places ${out.places.length} · source issues ${sourceIssues.length} · ${Math.round(JSON.stringify(out).length / 1024)} KB`);
for (const w of sourceIssues) console.warn(`source ${w.sourceStatus}: ${w.id}${w.file ? ` (${w.file})` : ""}${w.sourceError ? ` [${w.sourceError}]` : ""}`);
