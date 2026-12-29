// Unified Cursors, Cursor FX & Decor module
import { ls } from "./util.js";

// --- Merged from cursors.js ---
// The cursor collection: original drawings (festival goldfish and firefly among them), grouped for the picker in Settings and the Theme studio.
const tip = (c = "#1b1d33") => `<path d='M2 2 L10 4.5 L4.5 10 Z' fill='${c}' stroke='#fff' stroke-width='.7'/>`;
const arrow = (fill, line = "#000", extra = "") => `<path d='M3 3 L3 25 L9 19.5 L13 28.5 L17 26.7 L13 18 L21 18 Z' fill='${fill}' stroke='${line}' stroke-width='1.6' stroke-linejoin='round'/>${extra}`;
const A = (name, group, fill, line, extra) => ({ name, group, hot: [3, 3], body: arrow(fill, line, extra) });
const P = (name, group, art, c) => ({ name, group, hot: [2, 2], body: art + tip(c) });
const grad = (id, a, b) => `<defs><linearGradient id='${id}' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='${a}'/><stop offset='1' stop-color='${b}'/></linearGradient></defs>`;
const G = (name, group, a, b, line = "#15172c") => ({ name, group, hot: [3, 3], body: grad("g", a, b) + arrow("url(#g)", line) });

export const CURSOR_GROUPS = ["Classic", "Colours", "Kitsune", "Nature", "Food", "Fantasy", "Space", "Stationery", "Easy to see", "Winterfest"];

export const MORE_CURSORS = {
  x_candy: { ...P("Candy cane", "Winterfest", "<path d='M7 8C7 2 19 2 19 9V30' fill='none' stroke='#fff' stroke-width='7' stroke-linecap='round'/><path d='M7 8C7 2 19 2 19 9V30' fill='none' stroke='#d3202e' stroke-width='6' stroke-dasharray='4 4' stroke-linecap='round'/>", "#d3202e"), xmas: 1 },
  x_holly: { ...P("Holly", "Winterfest", "<path d='M16 16C10 8 6 10 3 6C3 12 1 14 3 18C7 16 12 20 16 16ZM16 16C22 8 26 10 30 6C30 12 32 14 30 18C26 16 20 20 16 16Z' fill='#2f8a4e' stroke='#123f22'/><circle cx='13' cy='20' r='4' fill='#e0343e'/><circle cx='20' cy='20' r='4' fill='#e0343e'/><circle cx='16.500' cy='25' r='4' fill='#c8202e'/>", "#123f22"), xmas: 1 },
  x_gift: { ...P("Present", "Winterfest", "<rect x='7' y='13' width='21' height='16' rx='2' fill='#e0343e' stroke='#6a1218'/><rect x='15' y='13' width='5' height='16' fill='#ffd27a'/><path d='M17 13C13 6 7 8 9 11C11 14 15 13 17 13C20 13 25 14 26 11C28 8 21 6 17 13Z' fill='#ffd27a' stroke='#a8761a'/>", "#6a1218"), xmas: 1 },
  x_mitten: { ...P("Mitten", "Winterfest", "<path d='M10 28V15C10 7 24 5 25 15V28Z' fill='#d3312f' stroke='#6a1218' stroke-width='1.5'/><path d='M10 19C5 18 4 12 8 11C10 11 11 13 11 15' fill='#d3312f' stroke='#6a1218' stroke-width='1.5'/><rect x='8' y='25' width='19' height='6' rx='2' fill='#fff' stroke='#b9c3d4'/>", "#6a1218"), xmas: 1 },
  x_bell: { ...P("Sleigh bell", "Winterfest", "<circle cx='18' cy='18' r='11' fill='#f2c23c' stroke='#8a6010' stroke-width='1.600'/><path d='M9 16h18' stroke='#8a6010' stroke-width='1.500'/><circle cx='18' cy='23' r='2.500' fill='#5a3d0a'/><rect x='15' y='4' width='6' height='5' rx='2' fill='#c9962a'/>", "#8a6010"), xmas: 1 },
  x_ginger: { ...P("Gingerbread", "Winterfest", "<circle cx='18' cy='10' r='6' fill='#b8743a' stroke='#6a3d18'/><path d='M12 16H24L30 21L27 24L23 21V25L27 31H23L18 27L13 31H9L13 25V21L9 24L6 21Z' fill='#b8743a' stroke='#6a3d18'/><circle cx='16' cy='9' r='1' fill='#fff'/><circle cx='20' cy='9' r='1' fill='#fff'/><circle cx='18' cy='19' r='1.200' fill='#e0343e'/><circle cx='18' cy='23' r='1.200' fill='#3fae6a'/>", "#6a3d18"), xmas: 1 },
  x_star: { name: "Tree star", group: "Winterfest", xmas: 1, hot: [16, 16], body: "<circle cx='16' cy='16' r='15' fill='#ffd84d' fill-opacity='.25'/><path d='M16 2l4 9 10 1-8 6 3 10-9-6-9 6 3-10-8-6 10-1Z' fill='#ffd84d' stroke='#a8761a' stroke-width='1.500'/>" },
  x_icicle: { ...P("Icicle wand", "Winterfest", "<path d='M10 10L24 28L16 14Z' fill='#9fe8ff' stroke='#245c8a' stroke-width='1.4'/><path d='M8 8l4 4' stroke='#fff' stroke-width='2'/><circle cx='10' cy='10' r='3' fill='#ffd84d'/>", "#245c8a"), xmas: 1 },
  x_cocoa: { ...P("Steaming cocoa", "Winterfest", "<rect x='9' y='13' width='16' height='15' rx='3' fill='#e0343e' stroke='#6a1218' stroke-width='1.4'/><path d='M25 16c4 0 4 8 0 8' fill='none' stroke='#e0343e' stroke-width='2.5'/><ellipse cx='17' cy='13' rx='8' ry='2.5' fill='#6a3f25'/><path d='M14 9q2-3 0-5M20 9q2-3 0-5' fill='none' stroke='#fff' stroke-width='1.5' stroke-linecap='round'/>", "#6a1218"), xmas: 1 },
  // ---------- classic ----------
  white: A("White arrow", "Classic", "#ffffff", "#000"),
  black: A("Black arrow", "Classic", "#111111", "#fff"),
  ink: A("Ink arrow", "Classic", "#1b1d33", "#e3b04b"),
  pixel: { name: "Pixel arrow", group: "Classic", hot: [3, 3], body: "<path shape-rendering='crispEdges' d='M3 3h3v3h3v3h3v3h3v3h3v3h-6v3h3v6h-3v-3h-3v-3h-3v3h-3z' fill='#fff' stroke='#000' stroke-width='1.5'/>" },
  slim: { name: "Slim dart", group: "Classic", hot: [3, 3], body: "<path d='M3 3 L10 26 L13 15 L24 12 Z' fill='#fff' stroke='#111' stroke-width='1.5' stroke-linejoin='round'/>" },
  ring: { name: "Ring", group: "Classic", hot: [16, 16], body: "<circle cx='16' cy='16' r='10' fill='none' stroke='#fff' stroke-width='4'/><circle cx='16' cy='16' r='10' fill='none' stroke='#111' stroke-width='2'/><circle cx='16' cy='16' r='1.6' fill='#e0702f'/>" },
  dot: { name: "Dot", group: "Classic", hot: [16, 16], body: "<circle cx='16' cy='16' r='6' fill='#e0702f' stroke='#fff' stroke-width='2'/>" },
  cross: { name: "Crosshair", group: "Classic", hot: [16, 16], body: "<path d='M16 3v10M16 19v10M3 16h10M19 16h10' stroke='#fff' stroke-width='4' stroke-linecap='round'/><path d='M16 3v10M16 19v10M3 16h10M19 16h10' stroke='#111' stroke-width='2' stroke-linecap='round'/>" },
  // ---------- colours ----------
  ember: G("Ember", "Colours", "#ffd36b", "#c8283a"),
  ocean: G("Ocean", "Colours", "#7fe3ff", "#1a4fd0"),
  mint: G("Mint", "Colours", "#d6ffe9", "#14a37f"),
  grape: G("Grape", "Colours", "#e6c2ff", "#6a1fc0"),
  rose: G("Rose", "Colours", "#ffd9e6", "#d62d73"),
  dusk: G("Dusk", "Colours", "#ff9a5a", "#3b2a8c"),
  gold: G("Gold", "Colours", "#fff2b0", "#b47a10", "#4a3000"),
  rainbow: { name: "Rainbow", group: "Colours", hot: [3, 3], body: "<defs><linearGradient id='r' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#ff4d4d'/><stop offset='.25' stop-color='#ffc53d'/><stop offset='.5' stop-color='#46d369'/><stop offset='.75' stop-color='#3da5ff'/><stop offset='1' stop-color='#a855f7'/></linearGradient></defs>" + arrow("url(#r)", "#15172c") },
  // ---------- kitsune ----------
  foxface: P("Fox face", "Kitsune", "<path d='M7 9 L12 15 H20 L25 9 L26 21 L16 30 L6 21 Z' fill='#e0702f' stroke='#1b1d33' stroke-width='1.4' stroke-linejoin='round'/><path d='M9 21 L16 30 L23 21 L16 24 Z' fill='#fff6e6'/><circle cx='12' cy='19' r='1.5' fill='#1b1d33'/><circle cx='20' cy='19' r='1.5' fill='#1b1d33'/><circle cx='16' cy='27' r='1.3' fill='#1b1d33'/>"),
  foxtail: P("Fox tail", "Kitsune", "<path d='M8 28 C6 18 12 8 26 6 C29 16 24 27 8 28 Z' fill='#e0702f' stroke='#1b1d33' stroke-width='1.4'/><path d='M20 7 C24 6 26 6 26 6 C28 12 26 18 22 22 C24 16 23 11 20 7 Z' fill='#fff6e6'/>"),
  ninetails: P("Nine tails", "Kitsune", "<g fill='#f0a24a' stroke='#7a3a10' stroke-width='.8'>" + [-64, -48, -32, -16, 0, 16, 32, 48, 64].map((r) => `<path transform='rotate(${r} 16 28)' d='M16 28 C13 21 13 14 16 8 C19 14 19 21 16 28 Z'/>`).join("") + "</g>"),
  lantern: P("Paper lantern", "Kitsune", "<rect x='13' y='6' width='8' height='3' fill='#1b1d33'/><ellipse cx='17' cy='17' rx='10' ry='9' fill='#c8283a' stroke='#1b1d33' stroke-width='1.3'/><path d='M17 8v18M11 9.5c-3 5-3 10 0 15M23 9.5c3 5 3 10 0 15' stroke='#ffd36b' fill='none'/><rect x='13' y='25' width='8' height='3' fill='#1b1d33'/>"),
  torii: P("Torii gate", "Kitsune", "<path d='M5 10 Q17 13 29 10 L28 14 Q17 16 6 14 Z' fill='#c8283a' stroke='#1b1d33'/><rect x='8' y='18' width='18' height='2.5' fill='#c8283a' stroke='#1b1d33' stroke-width='.7'/><rect x='10' y='14' width='3' height='15' fill='#c8283a' stroke='#1b1d33' stroke-width='.7'/><rect x='21' y='14' width='3' height='15' fill='#c8283a' stroke='#1b1d33' stroke-width='.7'/>"),
  umbrella: P("Oil-paper umbrella", "Kitsune", "<path d='M4 18 C5 10 11 7 17 7 C23 7 29 10 30 18 Z' fill='#e3b04b' stroke='#1b1d33' stroke-width='1.3'/><path d='M17 7 L10 18 M17 7 L24 18 M17 7V18' stroke='#a8562a'/><path d='M17 18 V27 Q17 30 14 29' fill='none' stroke='#1b1d33' stroke-width='1.8'/>"),
  envelope: P("Courier's letter", "Kitsune", "<rect x='6' y='11' width='23' height='16' rx='2' fill='#fff6e6' stroke='#1b1d33' stroke-width='1.4'/><path d='M6 12 L17.5 21 L29 12' fill='none' stroke='#1b1d33' stroke-width='1.4'/><circle cx='17.5' cy='21' r='2.6' fill='#c8283a'/>"),
  bluefire: P("Kitsune-bi", "Kitsune", "<path d='M17 4 C21 11 27 14 26 21 C25 27 21 30 17 30 C12 30 8 26 8 21 C8 16 12 15 13 10 C15 12 16 13 16 15 C18 12 18 8 17 4 Z' fill='#4aa8ff' stroke='#10407e'/><path d='M17 16 C19 19 22 21 21 24 C20 27 18 28 17 28 C14 28 13 26 13 24 C13 21 16 20 17 16 Z' fill='#d8f1ff'/>", "#10407e"),
  goldfish: P("Festival goldfish", "Kitsune", "<circle cx='15' cy='16' r='10' fill='#ffd9a0' opacity='.3'/><path d='M6 16C8 10 14 8 19 10C24 12 26 16 24 20C22 24 15 26 10 23C7 21 6 19 6 16Z' fill='#ff8a3c' stroke='#8a3a10' stroke-width='1.2'/><path d='M24 12C28 8 31 5 29 11C28 15 26 17 24 19Z' fill='#ffb066' stroke='#8a3a10' stroke-width='.8'/><path d='M24 20C28 22 30 26 27 27C25 27 24 23 24 20Z' fill='#ffb066' stroke='#8a3a10' stroke-width='.8'/><circle cx='11' cy='14' r='1.5' fill='#1b1d33'/>", "#8a3a10"),
  // ---------- nature ----------
  maple: P("Maple leaf", "Nature", "<path d='M17 5 L19 11 L24 9 L22.5 15 L28 16 L23 20 L25 24 L18.5 23 L18 30 H16 L15.5 23 L9 24 L11 20 L6 16 L11.5 15 L10 9 L15 11 Z' fill='#d9531e' stroke='#6e2308' stroke-linejoin='round'/>"),
  leaf: P("Green leaf", "Nature", "<path d='M7 27 C5 15 14 6 28 6 C28 20 19 29 7 27 Z' fill='#49a35b' stroke='#1d5a2c' stroke-width='1.3'/><path d='M6 29 C11 21 17 15 24 10' stroke='#1d5a2c' fill='none'/>"),
  snow: P("Snowflake", "Nature", "<g stroke='#3fa4e8' stroke-width='2' stroke-linecap='round'>" + [0, 60, 120].map((r) => `<path transform='rotate(${r} 18 18)' d='M18 6V30M15 9l3 3 3-3M15 27l3-3 3 3' fill='none'/>`).join("") + "</g>"),
  mushroom: P("Mushroom", "Nature", "<path d='M5 18 C6 10 12 7 17 7 C23 7 29 11 29 18 Z' fill='#d83a3a' stroke='#5e1414' stroke-width='1.2'/><circle cx='12' cy='13' r='2' fill='#fff'/><circle cx='20' cy='11' r='1.7' fill='#fff'/><circle cx='24' cy='15' r='1.4' fill='#fff'/><path d='M13 18 H21 L22 28 Q17 30 12 28 Z' fill='#fff1dc' stroke='#5e1414'/>"),
  butterfly: P("Butterfly", "Nature", "<path d='M17 16 C11 6 4 9 6 16 C7 20 12 20 17 18 C13 22 10 27 14 28 C16 29 17 24 17 20 C17 24 18 29 20 28 C24 27 21 22 17 18 C22 20 27 20 28 16 C30 9 23 6 17 16 Z' fill='#f29d38' stroke='#3a1d05' stroke-width='1.1'/><path d='M17 13V25' stroke='#3a1d05' stroke-width='1.6'/>"),
  moth: P("Moth", "Nature", "<path d='M17 14 C10 8 4 11 5 18 C10 21 14 20 17 18 C20 20 24 21 29 18 C30 11 24 8 17 14 Z' fill='#a98d6d' stroke='#3f2f20'/><circle cx='10' cy='16' r='1.7' fill='#f3e3c6'/><circle cx='24' cy='16' r='1.7' fill='#f3e3c6'/><ellipse cx='17' cy='20' rx='2.2' ry='6' fill='#6d543c'/>"),
  wave: P("Wave", "Nature", "<path d='M4 27 C7 15 15 9 23 11 C18 13 18 19 23 20 C26 20 28 18 29 17 V27 Z' fill='#2c7fc4' stroke='#0d3a63' stroke-width='1.2'/><path d='M23 11 C26 12 27 14 26 16' stroke='#fff' fill='none' stroke-width='1.6'/>"),
  firefly: P("Firefly", "Nature", "<circle cx='21' cy='13' r='7' fill='#f4ffb0' opacity='.4'/><path d='M12 9C13 5 17 3 20 4C18 7 15 9 12 9Z' fill='#d8f1ff' fill-opacity='.75' stroke='#3a5a7a' stroke-width='.6'/><circle cx='7' cy='13' r='3.2' fill='#2b2b1d' stroke='#111' stroke-width='.8'/><ellipse cx='12' cy='13' rx='4' ry='3' fill='#3d3d26' stroke='#111' stroke-width='.8'/><path d='M15 10C20 8 25 10 26 13C25 16 20 18 15 16C14 14 14 12 15 10Z' fill='#e8ff7a' stroke='#7a8a2a' stroke-width='.8'/>", "#5a6a1a"),
  // ---------- food ----------
  onigiri: P("Onigiri", "Food", "<path d='M17 6 C20 6 29 21 28 25 C27 29 8 29 6 25 C5 21 14 6 17 6 Z' fill='#fff' stroke='#333' stroke-width='1.3'/><rect x='12' y='20' width='10' height='9' fill='#20352c'/>"),
  dango: P("Dango", "Food", "<path d='M6 30 L28 6' stroke='#a8743a' stroke-width='2'/><circle cx='23' cy='11' r='5' fill='#f7b6c9' stroke='#8a4560'/><circle cx='17' cy='17' r='5' fill='#fff8ec' stroke='#8a7a60'/><circle cx='11' cy='23' r='5' fill='#9ccc7e' stroke='#4a6f35'/>"),
  sushi: P("Sushi", "Food", "<ellipse cx='17' cy='21' rx='12' ry='6' fill='#fff' stroke='#444'/><path d='M6 18 C8 12 26 12 28 18 C24 22 10 22 6 18 Z' fill='#ff8a5c' stroke='#a33f1d'/><rect x='14' y='13.5' width='6' height='13' fill='#20352c'/>"),
  tea: P("Matcha cup", "Food", "<path d='M7 15 H27 C27 23 23 28 17 28 C11 28 7 23 7 15 Z' fill='#d9c7a8' stroke='#4a3921' stroke-width='1.3'/><ellipse cx='17' cy='15' rx='10' ry='3' fill='#7fb24a' stroke='#4a3921'/><path d='M13 10 C12 8 14 7 13 5 M20 10 C19 8 21 7 20 5' stroke='#9aa' fill='none'/>"),
  taiyaki: P("Taiyaki", "Food", "<path d='M5 18 C9 10 18 10 23 16 L29 11 L28 18 L30 25 L23 21 C18 27 9 26 5 18 Z' fill='#d9953c' stroke='#6b4210' stroke-width='1.2'/><circle cx='10' cy='16' r='1.4' fill='#3a2208'/><path d='M14 14 Q17 18 14 22 M18 15 Q21 18 18 21' stroke='#6b4210' fill='none'/>"),
  peach: P("Peach", "Food", "<path d='M17 9 C24 7 29 13 27 20 C25 26 20 29 17 29 C14 29 9 26 7 20 C5 13 10 7 17 9 Z' fill='#ffb08f' stroke='#a84f33' stroke-width='1.2'/><path d='M17 9 C14 15 15 23 17 29' stroke='#a84f33' fill='none'/><path d='M17 9 C19 5 23 5 25 6 C24 9 21 10 17 9 Z' fill='#5ea84b' stroke='#2d5e22'/>"),
  // ---------- fantasy ----------
  sword: { name: "Katana", group: "Fantasy", hot: [3, 3], body: "<path d='M3 3 L6 2.8 L24 21 L21 24 L3 6 Z' fill='#e6edf5' stroke='#333'/><path d='M18.5 25.5 L25.5 18.5' stroke='#c9a227' stroke-width='3' stroke-linecap='round'/><path d='M23 23 L29 29' stroke='#7a1f2a' stroke-width='4' stroke-linecap='round'/>" },
  wand: { name: "Magic wand", group: "Fantasy", hot: [5, 5], body: "<path d='M11 11 L29 29' stroke='#2b1d4a' stroke-width='4' stroke-linecap='round'/><path d='M5 0.8 L6.6 3.6 L9.8 3 L8.4 6 L10.6 8.4 L7.4 8.5 L5.7 11.3 L4.6 8.2 L1.4 7.6 L4 5.6 Z' fill='#ffd36b' stroke='#8a5a00' stroke-width='.7'/><circle cx='17' cy='6' r='1' fill='#ffd36b'/><circle cx='6' cy='17' r='1' fill='#ffd36b'/>" },
  feather: { name: "Quill", group: "Fantasy", hot: [3, 29], body: "<path d='M3 29 L14 18' stroke='#3a2a18' stroke-width='1.6'/><path d='M9 23 C7 12 16 3 29 3 C29 15 20 25 9 23 Z' fill='#f4f1ea' stroke='#3a2a18' stroke-width='1.2'/><path d='M9 23 L23 8' stroke='#3a2a18'/>" },
  key: P("Old key", "Fantasy", "<circle cx='12' cy='13' r='6' fill='none' stroke='#c9a227' stroke-width='3'/><path d='M16 18 L28 29 M23 25 L26 22 M26 28 L29 25' stroke='#c9a227' stroke-width='3' stroke-linecap='round'/>"),
  crystal: P("Crystal", "Fantasy", "<path d='M17 5 L26 14 L17 30 L8 14 Z' fill='#9ad7ff' stroke='#2c5d8a' stroke-width='1.2' stroke-linejoin='round'/><path d='M8 14 H26 M17 5 L13 14 L17 30 L21 14 Z' fill='none' stroke='#2c5d8a'/>"),
  potion: P("Potion", "Fantasy", "<path d='M14 6 H21 V12 C26 15 28 19 27 23 C26 28 22 30 17.5 30 C13 30 9 28 8 23 C7 19 9 15 14 12 Z' fill='#fff' fill-opacity='.8' stroke='#333' stroke-width='1.2'/><path d='M9 21 C13 19 21 23 26 20 C27 26 22 29 17.5 29 C13 29 9 27 9 21 Z' fill='#b44be0'/><rect x='13.5' y='4' width='8' height='3' fill='#8b5a2b'/>"),
  ghost: P("Friendly ghost", "Fantasy", "<path d='M7 29 V15 C7 9 11 6 17 6 C23 6 27 9 27 15 V29 L23.6 26 L20.2 29 L17 26 L13.8 29 L10.4 26 Z' fill='#f6f6ff' stroke='#555a80' stroke-width='1.2'/><circle cx='13' cy='15' r='1.8' fill='#1b1d33'/><circle cx='21' cy='15' r='1.8' fill='#1b1d33'/>"),
  // ---------- space ----------
  star: P("Star", "Space", "<path d='M18 6 L21 14 L29.5 14.4 L23 19.7 L25.2 28 L18 23.3 L10.8 28 L13 19.7 L6.5 14.4 L15 14 Z' fill='#ffd36b' stroke='#8a5a00' stroke-linejoin='round'/>"),
  moon: P("Crescent moon", "Space", "<path d='M22 5 C13 5 7 11 7 18 C7 25 13 30 20 30 C24 30 27 28 29 25 C21 27 15 22 15 15 C15 11 18 7 22 5 Z' fill='#fff0b8' stroke='#8a7420' stroke-width='1.2'/>"),
  planet: P("Ringed planet", "Space", "<circle cx='18' cy='18' r='8' fill='#e8a35c' stroke='#6e431a'/><ellipse cx='18' cy='18' rx='14' ry='4' transform='rotate(-20 18 18)' fill='none' stroke='#f4dfb5' stroke-width='2'/>"),
  rocket: { name: "Rocket", group: "Space", hot: [4, 4], body: "<path d='M4 4 C14 3 23 7 25 16 L16 25 C7 23 3 14 4 4 Z' transform='translate(1 1)' fill='#eef2f8' stroke='#29304f' stroke-width='1.3'/><circle cx='13' cy='13' r='3' fill='#4aa8ff' stroke='#29304f'/><path d='M22 19 L29 21 L24 25 Z M19 22 L21 29 L25 24 Z' fill='#c8283a' stroke='#29304f' stroke-width='.8'/>" },
  comet: { name: "Comet", group: "Space", hot: [5, 5], body: "<path d='M7 3 L29 19 L19 29 L3 7 Z' fill='#7fc7ff' opacity='.45'/><path d='M8 6 L22 18 L18 22 L6 8 Z' fill='#d8f1ff' opacity='.8'/><circle cx='6' cy='6' r='4.5' fill='#fff' stroke='#3f8fd1'/>" },
  ufo: P("Flying saucer", "Space", "<path d='M11 16 C11 10 23 10 23 16 Z' fill='#a8e6ff' stroke='#29507a'/><ellipse cx='17' cy='18' rx='13' ry='4.5' fill='#aab2c8' stroke='#39405c'/><circle cx='10' cy='18' r='1.2' fill='#ffd36b'/><circle cx='17' cy='19.5' r='1.2' fill='#ffd36b'/><circle cx='24' cy='18' r='1.2' fill='#ffd36b'/><path d='M13 23 L10 30 H24 L21 23 Z' fill='#d7ff8f' opacity='.55'/>"),
  // ---------- stationery ----------
  pencil: { name: "Pencil", group: "Stationery", hot: [3, 29], body: "<path d='M8 20 L24 4 L28 8 L12 24 Z' fill='#f4c20d' stroke='#3b3000' stroke-width='1.2'/><path d='M24 4 L26 2 C27 1 29 3 30 4 C31 5 31 6 30 6 L28 8 Z' fill='#e88' stroke='#3b3000'/><path d='M8 20 L12 24 L3 29 Z' fill='#f2d6b3' stroke='#3b3000'/><path d='M5 25 L7 27 L3 29 Z' fill='#222'/>" },
  pen: { name: "Fountain pen", group: "Stationery", hot: [3, 29], body: "<path d='M3 29 L8 17 L15 24 Z' fill='#d4af37' stroke='#4a3a00'/><path d='M3 29 L11 21' stroke='#4a3a00'/><path d='M9 16 L23 2 L30 9 L16 23 Z' fill='#1b1d33' stroke='#d4af37'/>" },
  bookmark: P("Bookmark", "Stationery", "<path d='M10 5 H26 V30 L18 24 L10 30 Z' fill='#c8283a' stroke='#5e1018' stroke-width='1.2'/>"),
  openbook: P("Open book", "Stationery", "<path d='M17 10 C13 7 8 7 4 9 V27 C8 25 13 25 17 28 C21 25 26 25 30 27 V9 C26 7 21 7 17 10 Z' fill='#fff6e6' stroke='#3a2a18' stroke-width='1.3'/><path d='M17 10V28M7 13c3-1 5-1 7 0M7 17c3-1 5-1 7 0M20 13c2-1 4-1 7 0M20 17c2-1 4-1 7 0' stroke='#8a7a60' fill='none'/>"),
  speech: P("Speech bubble", "Stationery", "<path d='M6 8 H29 V23 H16 L9 30 V23 H6 Z' fill='#fff' stroke='#111' stroke-width='1.6' stroke-linejoin='round'/><circle cx='12' cy='15.5' r='1.5'/><circle cx='17.5' cy='15.5' r='1.5'/><circle cx='23' cy='15.5' r='1.5'/>"),
  magnify: { name: "Magnifying glass", group: "Stationery", hot: [12, 12], body: "<circle cx='12' cy='12' r='9' fill='#cfeaff' fill-opacity='.5' stroke='#29304f' stroke-width='3'/><path d='M19 19 L29 29' stroke='#8b5a2b' stroke-width='4' stroke-linecap='round'/>" },
  // ---------- easy to see ----------
  hcyellow: { ...A("Yellow, high contrast", "Easy to see", "#ffff00", "#000"), size: 48 },
  hccyan: { ...A("Cyan, high contrast", "Easy to see", "#00ffff", "#000"), size: 48 },
  hcmagenta: { ...A("Magenta, high contrast", "Easy to see", "#ff00ff", "#000"), size: 48 },
  hcgreen: { ...A("Green, high contrast", "Easy to see", "#39ff14", "#000"), size: 48 },
  hcblack: { ...A("Large black", "Easy to see", "#000000", "#fff"), size: 48 },
  halo: { name: "Yellow halo", group: "Easy to see", hot: [16, 16], size: 48, body: "<circle cx='16' cy='16' r='14' fill='#ffff00' fill-opacity='.35' stroke='#000' stroke-width='1'/><path d='M16 8v16M8 16h16' stroke='#000' stroke-width='2.5'/>" },
  // ---------- treasury ----------
  kobancoin: P("Golden Koban", "Treasury", "<ellipse cx='18' cy='18' rx='9' ry='12' fill='#f4c44e' stroke='#7a5308' stroke-width='1.5'/><ellipse cx='18' cy='18' rx='6' ry='9' fill='none' stroke='#fff3c4' stroke-width='1'/><path d='M15 15h6M15 21h6M18 12v12' stroke='#8a5c0c' stroke-width='1.3'/>"),
  foxfire: P("Foxfire Spark", "Treasury", "<path d='M18 5 C22 11 26 14 26 20 C26 25 22 29 18 29 C14 29 10 25 10 20 C10 14 14 11 18 5 Z' fill='#6ce5ff' stroke='#165c7a' stroke-width='1.4'/><circle cx='18' cy='21' r='4' fill='#fff6b8'/>"),
  imperialseal: P("Imperial Seal", "Treasury", "<rect x='9' y='9' width='18' height='18' rx='4' fill='#b8252a' stroke='#f4c44e' stroke-width='1.8'/><path d='M13 14h10M15 14v9M21 14v9' stroke='#fff4dc' stroke-width='1.6' stroke-linecap='round'/>"),
};

// --- Merged from cursorfx.js ---
// Cursor effects: trails behind the mouse and little bursts when you click. One small canvas that only
// draws while something is moving, stays out of the way of clicks, and switches off for reduced motion.
export const TRAILS = { none: "Off", foxfire: "Foxfire", sparkle: "Sparkles", sakura: "Sakura", snow: "Snow", stars: "Stars", ink: "Ink", bubbles: "Bubbles", embers: "Embers", leaves: "Autumn leaves", rainbow: "Rainbow", confetti: "Confetti", comet: "Comet" };
export const CLICKS = { none: "Off", ripple: "Ripple", burst: "Burst", petals: "Petals", stars: "Stars", ink: "Ink splat", foxfire: "Foxfire ring", confetti: "Confetti", paw: "Paw print" };

const R = (a, b) => a + Math.random() * (b - a), pick = (l) => l[Math.floor(Math.random() * l.length)];
const PARTY = ["#ff4d4d", "#ffc53d", "#46d369", "#3da5ff", "#a855f7", "#ff7ac6"];
const TRAIL = {
  foxfire: () => ({ s: "glow", c: "110,180,255", r: R(2, 5), vx: R(-.3, .3), vy: R(-1.2, -.4), d: .025 }),
  sparkle: () => ({ s: "star4", c: pick(["#fff", "#ffe9a8", "#ffd36b"]), r: R(2, 6), vx: R(-.6, .6), vy: R(-.6, .6), d: .03, vr: R(-.1, .1) }),
  sakura: () => ({ s: "petal", c: pick(["#f7b6c9", "#ffd3df", "#f08fb0"]), r: R(3, 6), vx: R(-.6, .6), vy: R(.3, 1), g: .005, d: .014, vr: R(-.06, .06) }),
  snow: () => ({ s: "dot", c: "#ffffff", r: R(1, 3.2), vx: R(-.4, .4), vy: R(.4, 1.1), d: .014 }),
  stars: () => ({ s: "star5", c: pick(["#ffd36b", "#fff0b8", "#9ad7ff"]), r: R(3, 6), vx: R(-.5, .5), vy: R(-.5, .7), d: .024, vr: R(-.08, .08) }),
  ink: () => ({ s: "dot", c: pick(["#111", "#1b1d33", "#333"]), r: R(1.5, 5), vx: R(-.15, .15), vy: R(.1, .5), d: .02, shrink: 1 }),
  bubbles: () => ({ s: "ring", c: pick(["#9ad7ff", "#c6efff", "#fff"]), r: R(2, 7), vx: R(-.3, .3), vy: R(-1.2, -.5), d: .016 }),
  embers: () => ({ s: "glow", c: pick(["255,150,50", "255,90,40", "255,210,90"]), r: R(1, 3), vx: R(-.6, .6), vy: R(-1.8, -.6), d: .025 }),
  leaves: () => ({ s: "petal", c: pick(["#d9531e", "#e8962e", "#b8341b", "#c9a227"]), r: R(3, 7), vx: R(-.8, .8), vy: R(.3, 1), g: .008, d: .013, vr: R(-.09, .09) }),
  rainbow: (n) => ({ s: "dot", c: `hsl(${(n * 5) % 360} 95% 62%)`, r: 4, vx: 0, vy: 0, d: .035, shrink: 1 }),
  confetti: () => ({ s: "rect", c: pick(PARTY), r: R(2, 4), vx: R(-1, 1), vy: R(-.8, .4), g: .04, d: .018, vr: R(-.2, .2) }),
  comet: () => ({ s: "glow", c: "255,235,190", r: 3.4, vx: 0, vy: 0, d: .05 }),
};
const ring = (n, f) => Array.from({ length: n }, (_, k) => f((k / n) * Math.PI * 2));
const CLICK = {
  ripple: () => [{ s: "wave", c: "#e0702f", r: 3, grow: 1.7, d: .035 }, { s: "wave", c: "#ffd36b", r: 1, grow: 1.2, d: .035 }],
  burst: () => ring(14, (a) => ({ s: "dot", c: pick(["#ffd36b", "#e0702f", "#fff"]), r: R(1.5, 3), vx: Math.cos(a) * R(1.5, 3.6), vy: Math.sin(a) * R(1.5, 3.6), d: .032, shrink: 1 })),
  petals: () => ring(10, (a) => ({ s: "petal", c: pick(["#f7b6c9", "#ffd3df", "#f08fb0"]), r: R(3, 6), vx: Math.cos(a) * R(.8, 2.2), vy: Math.sin(a) * R(.8, 2.2), g: .03, d: .018, vr: R(-.12, .12) })),
  stars: () => ring(8, (a) => ({ s: "star5", c: pick(["#ffd36b", "#fff0b8"]), r: R(3, 6), vx: Math.cos(a) * R(1, 2.8), vy: Math.sin(a) * R(1, 2.8), d: .028, vr: .1 })),
  ink: () => ring(13, (a) => ({ s: "dot", c: "#14141c", r: R(1, 5), vx: Math.cos(a) * R(.3, 2.8), vy: Math.sin(a) * R(.3, 2.8), f: .9, d: .022 })),
  foxfire: () => ring(16, (a) => ({ s: "glow", c: "110,180,255", r: 3, vx: Math.cos(a) * 2.2, vy: Math.sin(a) * 2.2, f: .96, d: .03 })),
  confetti: () => ring(18, (a) => ({ s: "rect", c: pick(PARTY), r: R(2, 4), vx: Math.cos(a) * R(1, 3.6), vy: Math.sin(a) * R(1, 3.6) - 1.4, g: .09, d: .017, vr: R(-.3, .3) })),
  paw: () => [{ s: "paw", c: "#e0702f", r: 11, d: .022 }],
};

function draw(g, p) {
  const a = Math.max(0, p.life), r = p.shrink ? p.r * a : p.r; g.save(); g.globalAlpha = p.s === "glow" ? 1 : a; g.translate(p.x, p.y); if (p.rot) g.rotate(p.rot); g.fillStyle = g.strokeStyle = p.s === "glow" ? "#fff" : p.c;
  if (p.s === "glow") { const q = g.createRadialGradient(0, 0, 0, 0, 0, r * 3); q.addColorStop(0, `rgba(235,247,255,${a})`); q.addColorStop(.4, `rgba(${p.c},${a * .6})`); q.addColorStop(1, `rgba(${p.c},0)`); g.fillStyle = q; g.beginPath(); g.arc(0, 0, r * 3, 0, 7); g.fill(); }
  else if (p.s === "dot") { g.beginPath(); g.arc(0, 0, Math.max(.2, r), 0, 7); g.fill(); }
  else if (p.s === "ring" || p.s === "wave") { g.lineWidth = p.s === "wave" ? 2.5 * a + .4 : 1.2; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); }
  else if (p.s === "rect") g.fillRect(-r, -r / 2, r * 2, r);
  else if (p.s === "petal") { g.beginPath(); g.moveTo(0, -r); g.bezierCurveTo(r, -r * .4, r * .8, r * .7, 0, r); g.bezierCurveTo(-r * .8, r * .7, -r, -r * .4, 0, -r); g.fill(); }
  else if (p.s === "star4" || p.s === "star5") { const n = p.s === "star4" ? 4 : 5, ins = p.s === "star4" ? .28 : .45; g.beginPath(); for (let k = 0; k < n * 2; k++) { const m = k % 2 ? r * ins : r, t = (k / (n * 2)) * Math.PI * 2 - Math.PI / 2; g.lineTo(Math.cos(t) * m, Math.sin(t) * m); } g.closePath(); g.fill(); }
  else if (p.s === "paw") { g.beginPath(); g.ellipse(0, 3, 6.5, 5.5, 0, 0, 7); g.fill(); for (const [x, y] of [[-7, -3], [-2.6, -8], [2.6, -8], [7, -3]]) { g.beginPath(); g.arc(x, y, 2.6, 0, 7); g.fill(); } }
  g.restore();
}

let st = null;
// "Show effects anyway" overrides the device setting, but never Motion: Reduce chosen in Kitsune itself.
let force = false;
const reducedMotion = () => document.documentElement.dataset.motion === "reduce" || (!force && matchMedia("(prefers-reduced-motion: reduce)").matches);
const reading = () => !!document.querySelector(".reader:not([hidden]), .book:not([hidden])");

function stop() { if (!st) return; cancelAnimationFrame(st.raf); removeEventListener("pointermove", st.move); removeEventListener("pointerdown", st.down, true); removeEventListener("resize", st.size); st.c.remove(); st = null; }
function start() {
  const c = document.createElement("canvas"); c.id = "kt-cursorfx"; c.setAttribute("aria-hidden", "true"); c.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:200"; document.body.append(c);
  const g = c.getContext("2d"), parts = [], S = { c, parts, raf: 0, n: 0, lx: 0, ly: 0, cfg: {} }; st = S;
  S.size = () => { const d = Math.min(2, devicePixelRatio || 1); c.width = innerWidth * d; c.height = innerHeight * d; g.setTransform(d, 0, 0, d, 0, 0); }; S.size(); addEventListener("resize", S.size);
  const tick = () => { S.raf = 0; g.clearRect(0, 0, innerWidth, innerHeight); for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; if (p.f) { p.vx *= p.f; p.vy *= p.f; } p.vy += p.g || 0; p.x += p.vx || 0; p.y += p.vy || 0; if (p.vr) p.rot = (p.rot || 0) + p.vr; if (p.grow) p.r += p.grow; p.life -= p.d; if (p.life <= 0) { parts.splice(i, 1); continue; } draw(g, p); } if (parts.length) S.raf = requestAnimationFrame(tick); };
  const wake = () => { if (!S.raf && !document.hidden) S.raf = requestAnimationFrame(tick); };
  const add = (x, y, o) => { parts.push({ life: 1, x, y, ...o }); if (parts.length > 220) parts.splice(0, parts.length - 220); };
  S.move = (e) => { const f = TRAIL[S.cfg.trail]; if (!f || e.pointerType !== "mouse" || (S.cfg.quiet && reading())) return; const dx = e.clientX - S.lx, dy = e.clientY - S.ly, far = Math.hypot(dx, dy); if (far < 5) return; S.lx = e.clientX; S.ly = e.clientY; const n = S.cfg.trail === "rainbow" || S.cfg.trail === "comet" ? Math.min(6, Math.ceil(far / 5)) : 1 + (far > 16 ? 1 : 0); for (let k = 1; k <= n; k++) add(e.clientX - (dx * (k - 1)) / n, e.clientY - (dy * (k - 1)) / n, f(++S.n)); wake(); };
  S.down = (e) => { const f = CLICK[S.cfg.click]; if (!f || (S.cfg.quiet && reading())) return; for (const o of f()) add(e.clientX, e.clientY, o); wake(); };
  addEventListener("pointermove", S.move, { passive: true }); addEventListener("pointerdown", S.down, { passive: true, capture: true });
}

export function applyFx(s) {
  force = !!s.cursorFx?.force; const fx = s.cursorFx || {}, trail = fx.trail ?? (s.trail ? "foxfire" : "none"), click = fx.click || "none";
  if ((trail === "none" && click === "none") || reducedMotion()) return stop();
  if (!st) start(); st.cfg = { trail, click, quiet: fx.quiet !== false };
}
// A little show for the buttons in Settings, even if the effect isn't switched on yet.
export function preview(kind, name, x, y) {
  if (reducedMotion()) return; const had = !!st; if (!had) start(); const old = st.cfg; st.cfg = { ...old, quiet: false, [kind]: name };
  if (kind === "click") st.down({ clientX: x, clientY: y }); else for (let k = 0; k < 16; k++) { st.lx = x + 40; st.ly = y; st.move({ pointerType: "mouse", clientX: x - k * 7, clientY: y + Math.sin(k / 2) * 10 }); }
  st.cfg = old; if (!had) setTimeout(() => { if (st && !st.parts.length && !st.cfg.trail && !st.cfg.click) stop(); }, 2600);
}

// --- Merged from decor.js ---
// Wallpapers (quiet patterns behind the app, drawn in your theme's colours — falling maple,
// paper lanterns and fireflies included) and interface sounds
// (synthesised on the device, so there are no audio files to download). Both are off until you choose them.

const s = (w, h, body) => ({ w, h, svg: `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'><g fill='none' stroke='#000' stroke-width='1.2'>${body}</g></svg>` });
const arcs = (cx, cy) => [20, 14, 8].map((r) => `<circle cx='${cx}' cy='${cy}' r='${r}'/>`).join("");
const star = (x, y, r) => `<path fill='#000' stroke='none' d='M${x} ${y - r}L${x + r * .28} ${y - r * .28}L${x + r} ${y}L${x + r * .28} ${y + r * .28}L${x} ${y + r}L${x - r * .28} ${y + r * .28}L${x - r} ${y}L${x - r * .28} ${y - r * .28}Z'/>`;
const paw = (x, y) => `<g fill='#000' stroke='none' transform='translate(${x} ${y})'><ellipse cy='3' rx='5' ry='4'/><circle cx='-5.5' cy='-2' r='2'/><circle cx='-2' cy='-6' r='2'/><circle cx='2' cy='-6' r='2'/><circle cx='5.5' cy='-2' r='2'/></g>`;
const flower = (x, y, r) => [0, 72, 144, 216, 288].map((a) => `<path fill='#000' stroke='none' transform='translate(${x} ${y}) rotate(${a})' d='M0 0C${r * .55} ${-r * .3} ${r * .45} ${-r} 0 ${-r * .82}C${-r * .45} ${-r} ${-r * .55} ${-r * .3} 0 0Z'/>`).join("");
export const WALLPAPERS = {
  none: { name: "None" },
  xsnow: { name: "Snowflakes", xmas: 1, ...s(64, 64, [[16, 16], [48, 48]].map(([x, y]) => [0, 60, 120].map((r) => `<path transform='rotate(${r} ${x} ${y})' d='M${x} ${y - 11}V${y + 11}M${x - 3} ${y - 8}l3 3 3-3M${x - 3} ${y + 8}l3-3 3 3'/>`).join("")).join("")) },
  xholly: { name: "Holly", xmas: 1, ...s(72, 56, "<path d='M18 18C12 10 8 12 4 8C4 14 2 16 4 20C9 18 14 22 18 18C24 10 28 12 32 8C32 14 34 16 32 20C27 18 22 22 18 18Z'/><circle cx='18' cy='22' r='3' fill='#000'/><path transform='translate(36 28)' d='M18 18C12 10 8 12 4 8C4 14 2 16 4 20C9 18 14 22 18 18C24 10 28 12 32 8C32 14 34 16 32 20C27 18 22 22 18 18Z'/><circle cx='54' cy='50' r='3' fill='#000'/>") },
  xtrees: { name: "Pine forest", xmas: 1, ...s(60, 60, "<path d='M15 6L24 20H19L27 32H3L11 20H6Z'/><path d='M15 32V37'/><path d='M45 34L52 45H48L54 54H36L42 45H38Z'/><path d='M45 54V58'/>") },
  xaurora: { name: "Northern lights", xmas: 1, ...s(80, 60, "<path d='M0 24Q20 8 40 24T80 24M0 38Q20 22 40 38T80 38'/>" + star(18, 12, 3) + star(60, 48, 3)) },
  xsugar: { name: "Sugarplums", xmas: 1, ...s(72, 72, "<circle cx='20' cy='22' r='8'/><path d='M20 14C20 8 26 8 26 12'/><circle cx='52' cy='50' r='8'/><path d='M52 42C52 36 58 36 58 40'/>" + star(50, 18, 3) + star(18, 54, 3)) },
  xstars: { name: "Solstice Constellations", xmas: 1, ...s(84, 84, "<polyline points='14,20 34,12 50,30 70,22'/><polyline points='18,62 42,50 66,68'/>" + star(14, 20, 3) + star(34, 12, 3) + star(50, 30, 3) + star(70, 22, 3) + star(18, 62, 3) + star(42, 50, 3) + star(66, 68, 3)) },
  seigaiha: { name: "Seigaiha waves", ...s(40, 20, arcs(0, 20) + arcs(40, 20) + arcs(20, 10).replace(/<circle/g, "<circle")) },
  asanoha: { name: "Asanoha hemp", ...s(40, 70, "<path d='M20 0L40 11.7V35L20 46.7L0 35V11.7ZM20 0V46.7M0 11.7L40 35M40 11.7L0 35M20 46.7V70M0 35V58.3L20 70L40 58.3V35'/>") },
  shippo: { name: "Shippo circles", ...s(40, 40, "<circle cx='20' cy='20' r='20'/><circle cx='0' cy='0' r='20'/><circle cx='40' cy='0' r='20'/><circle cx='0' cy='40' r='20'/><circle cx='40' cy='40' r='20'/>") },
  kikko: { name: "Tortoise shell", ...s(42, 72, "<path d='M21 0L42 12V36L21 48L0 36V12ZM21 48V72M0 36V60M42 36V60M0 60L21 72L42 60'/>") },
  ichimatsu: { name: "Checker", w: 48, h: 48, svg: "<svg xmlns='http://www.w3.org/2000/svg' width='48' height='48'><path d='M0 0h24v24H0zM24 24h24v24H24z'/></svg>" },
  yagasuri: { name: "Arrow feathers", ...s(32, 48, "<path d='M0 0L16 12L32 0M0 12L16 24L32 12M16 0V24M0 24V48M32 24V48M0 24L16 36L0 48M32 24L16 36L32 48'/>") },
  stars: { name: "Night stars", ...s(90, 90, star(18, 20, 5) + star(64, 12, 3) + star(44, 50, 6) + star(80, 66, 4) + star(14, 74, 3)) },
  sakura: { name: "Falling sakura", ...s(90, 90, flower(22, 24, 11) + flower(68, 62, 8)) },
  paws: { name: "Fox prints", ...s(80, 80, paw(20, 22) + paw(60, 60)) },
  dots: { name: "Polka dots", w: 24, h: 24, svg: "<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24'><circle cx='6' cy='6' r='2'/><circle cx='18' cy='18' r='2'/></svg>" },
  tone: { name: "Manga screentone", w: 8, h: 8, svg: "<svg xmlns='http://www.w3.org/2000/svg' width='8' height='8'><circle cx='2' cy='2' r='1.15'/><circle cx='6' cy='6' r='1.15'/></svg>" },
  lines: { name: "Speed lines", ...s(24, 24, "<path d='M-6 6L6 -6M0 24L24 0M18 30L30 18'/>") },
  grid: { name: "Graph paper", ...s(32, 32, "<path d='M32 0H0V32'/>") },
  ruled: { name: "Ruled notebook", ...s(32, 32, "<path d='M0 31.5H32'/>") },
  rain: { name: "Rain", ...s(60, 60, "<path stroke-linecap='round' d='M12 6L8 18M42 2L38 14M28 30L24 42M54 36L50 48M6 44L2 56'/>") },
  hills: { name: "Rolling hills", ...s(80, 30, "<path d='M0 20Q20 2 40 20T80 20M0 30Q20 12 40 30T80 30'/>") },
  maple: { name: "Falling maple", ...s(90, 90, [[4, 0, .95, 0], [66, 40, .85, 155], [17, 60, .75, 210]].map(([x, y, sc, r]) => `<path transform='translate(${x} ${y}) rotate(${r}) scale(${sc})' d='M17 5L19 11L24 9L22.5 15L28 16L23 20L25 24L18.5 23L18 30H16L15.5 23L9 24L11 20L6 16L11.5 15L10 9L15 11Z'/>`).join("")) },
  lanterns: { name: "Paper lanterns", ...s(64, 64, "<path d='M18 0V11M50 0V40'/><ellipse cx='18' cy='21' rx='8' ry='9'/><path d='M18 12v18M12.6 13.6c-2.6 4.3-2.6 10.6 0 14.8M23.4 13.6c2.6 4.3 2.6 10.6 0 14.8'/><path d='M14 12h8M14 30h8M18 30v5'/><ellipse cx='50' cy='49' rx='7' ry='8'/><path d='M50 41v16M45.3 42.4c-2.6 3.8-2.6 9.4 0 13.2M54.7 42.4c2.6 3.8 2.6 9.4 0 13.2'/><path d='M46.5 41h7M46.5 57h7M50 57v5'/>") },
  fireflies: { name: "Fireflies", ...s(96, 96, [[18, 20, 2, 6], [70, 14, 1.6, 5], [48, 52, 2.2, 7], [84, 70, 1.8, 5.5], [10, 78, 1.7, 5], [60, 88, 1.4, 4.5]].map(([x, y, r, ro]) => `<circle cx='${x}' cy='${y}' r='${r}' fill='#000' stroke='none'/><circle cx='${x}' cy='${y}' r='${ro}'/>`).join("")) },
  kobancoins: { name: "Koban Coins", ...s(72, 72, "<ellipse cx='20' cy='22' rx='8' ry='11'/><path d='M17 19h6M17 25h6M20 15v14'/><ellipse cx='54' cy='52' rx='8' ry='11'/><path d='M51 49h6M51 55h6M54 45v14'/>" + star(54, 18, 3) + star(18, 56, 2.5)) },
  torii: { name: "Shrine Torii", ...s(80, 80, "<path d='M14 22h28M18 28h20M22 22v22M34 22v22'/><path d='M48 50h24M51 55h18M54 50v18M66 50v18'/>") },
  ninetails: { name: "Nine-Tail Crest", ...s(84, 84, "<circle cx='24' cy='24' r='10'/><path d='M19 18l5 5 5-5M24 23v8'/><circle cx='64' cy='60' r='9'/><path d='M59 55l5 5 5-5M64 60v7'/>" + star(64, 20, 3.5) + star(22, 64, 3)) },
};
export const STRENGTHS = { 4: "Faint", 8: "Soft", 14: "Bold" };

export function decorCss(id, strength = 8) {
  const w = WALLPAPERS[id]; if (!w?.svg) return "";
  const u = `url("data:image/svg+xml,${encodeURIComponent(w.svg)}")`;
  return `body::before{content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;background:var(--ink);opacity:${strength / 100};-webkit-mask:${u} repeat;mask:${u} repeat}.main{background:transparent!important}`;
}
export function applyDecor(st) {
  document.getElementById("kt-decor")?.remove();
  const css = decorCss(st.wallpaper || "none", st.wallStrength || 8); ls.set("decorCss", css); if (!css) return;
  const el = document.createElement("style"); el.id = "kt-decor"; el.textContent = css; document.head.append(el);
}

export { SOUND_PACKS, playSound, applySounds } from "./sfx.js";
