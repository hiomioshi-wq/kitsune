// Custom themes and cursors (presets include Twilight and Fern). Both compile to a small stylesheet that is cached in
// localStorage so index.html can apply it before the first paint (no flash).
import { ls } from "./util.js";
import { MORE_CURSORS } from "./cursors.js";

// ---------- colour helpers ----------
const hex = (h) => { h = h.replace("#", ""); if (h.length === 3) h = [...h].map((c) => c + c).join(""); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); };
const lum = (h) => { const [r, g, b] = hex(h).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const readableOn = (bg) => (contrast(bg, "#ffffff") >= contrast(bg, "#15172c") ? "#ffffff" : "#15172c");

// ---------- presets (original palettes) ----------
export const PRESETS = {
  washi:   { name: "Washi paper",     mode: "light", bg: "#f3eee3", surface: "#fbf8f1", ink: "#2b2622", muted: "#7a6f62", line: "#e0d6c5", accent: "#b5452b", font: "body", display: "mincho" },
  sumi:    { name: "Sumi ink",        mode: "dark",  bg: "#0e0e0f", surface: "#18181a", ink: "#e9e6df", muted: "#8f8a82", line: "#2a2a2d", accent: "#d9a441", font: "body", display: "mincho" },
  sakura:  { name: "Sakura night",    mode: "dark",  bg: "#1c1420", surface: "#271b2c", ink: "#f6e9f0", muted: "#b89aab", line: "#3d2b44", accent: "#f48fb1", font: "body", display: "display" },
  hanami:  { name: "Hanami",          mode: "light", bg: "#fdf1f4", surface: "#ffffff", ink: "#3b2430", muted: "#8c6b7a", line: "#f1d6df", accent: "#c2456f", font: "body", display: "display" },
  matcha:  { name: "Matcha latte",    mode: "light", bg: "#eef1e4", surface: "#fafbf4", ink: "#25301d", muted: "#66735a", line: "#d6dec6", accent: "#4f7a28", font: "body", display: "display" },
  akiba:   { name: "Akihabara neon",  mode: "dark",  bg: "#0b0b1a", surface: "#14142b", ink: "#e8f6ff", muted: "#8fa0c0", line: "#26264a", accent: "#2ee6d6", font: "body", display: "display" },
  deepsea: { name: "Deep sea",        mode: "dark",  bg: "#081a22", surface: "#0e2530", ink: "#dceff2", muted: "#7fa3ab", line: "#183845", accent: "#4fc3f7", font: "body", display: "display" },
  momiji:  { name: "Autumn momiji",   mode: "light", bg: "#f7efe6", surface: "#fffaf3", ink: "#33231a", muted: "#8a6b55", line: "#ead9c6", accent: "#c4501b", font: "body", display: "serif" },
  contrast:{ name: "High contrast",   mode: "dark",  bg: "#000000", surface: "#0d0d0d", ink: "#ffffff", muted: "#d0d0d0", line: "#5a5a5a", accent: "#ffd400", font: "atkinson", display: "display" },
  kintsugi: {"name":"Kintsugi","mode":"dark","bg":"#15130f","surface":"#211e18","ink":"#f2ecdf","muted":"#aaa08c","line":"#3a3428","accent":"#e3b04b","font":"body","display":"mincho"},
  yozakura: {"name":"Yozakura","mode":"dark","bg":"#120f1f","surface":"#1d1830","ink":"#f4eaf6","muted":"#b3a4c4","line":"#332b4d","accent":"#ff9ec4","font":"body","display":"display"},
  ramune: {"name":"Ramune soda","mode":"light","bg":"#e6f6fb","surface":"#ffffff","ink":"#10303c","muted":"#47707e","line":"#c3e4ee","accent":"#0a7ea4","font":"body","display":"display"},
  yuzu: {"name":"Yuzu","mode":"light","bg":"#fdf8dd","surface":"#fffef3","ink":"#332e0d","muted":"#6d6532","line":"#eee5ac","accent":"#946f00","font":"body","display":"display"},
  ume: {"name":"Umeboshi","mode":"light","bg":"#fbecea","surface":"#fff8f6","ink":"#3b1a1d","muted":"#7f5255","line":"#efd2cf","accent":"#b32142","font":"body","display":"mincho"},
  fuji: {"name":"Wisteria","mode":"light","bg":"#f1edfa","surface":"#fdfbff","ink":"#2a2240","muted":"#675c85","line":"#ddd4ef","accent":"#6a43b8","font":"body","display":"display"},
  kohaku: {"name":"Amber koi","mode":"dark","bg":"#1a120b","surface":"#271b11","ink":"#f8e9d6","muted":"#bfa283","line":"#44301e","accent":"#ff9d3c","font":"body","display":"display"},
  aizome: {"name":"Indigo dye","mode":"dark","bg":"#0c1630","surface":"#142244","ink":"#e5ecfb","muted":"#9eafd2","line":"#263a69","accent":"#7fb0ff","font":"body","display":"mincho"},
  moss: {"name":"Temple moss","mode":"dark","bg":"#10170f","surface":"#1a2318","ink":"#e7efe0","muted":"#9eae93","line":"#2e3b2a","accent":"#9ccc65","font":"body","display":"display"},
  lantern: {"name":"Lantern festival","mode":"dark","bg":"#1b0d0d","surface":"#2a1414","ink":"#fbe9dc","muted":"#c7a191","line":"#4a2622","accent":"#ff7a45","font":"body","display":"display"},
  snowcountry: {"name":"Snow country","mode":"light","bg":"#eef3f7","surface":"#ffffff","ink":"#1c2a36","muted":"#566878","line":"#d5e0e9","accent":"#2467a6","font":"body","display":"mincho"},
  sunrise: {"name":"Sunrise","mode":"light","bg":"#fff1e6","surface":"#fffaf5","ink":"#3a2118","muted":"#7c5a4c","line":"#f4d9c6","accent":"#c8401f","font":"body","display":"display"},
  tatami: {"name":"Tatami","mode":"light","bg":"#ece7cf","surface":"#f8f5e6","ink":"#2c2a18","muted":"#67634a","line":"#d8d2b3","accent":"#5f6b1f","font":"body","display":"mincho"},
  newsprint: {"name":"Newsprint","mode":"light","bg":"#efefea","surface":"#fafaf7","ink":"#161616","muted":"#5c5c58","line":"#d6d6d0","accent":"#111111","font":"serif","display":"serif"},
  manga: {"name":"Black and white","mode":"light","bg":"#ffffff","surface":"#ffffff","ink":"#000000","muted":"#505050","line":"#000000","accent":"#000000","font":"body","display":"display"},
  ink2: {"name":"Inverted manga","mode":"dark","bg":"#000000","surface":"#0b0b0b","ink":"#ffffff","muted":"#b5b5b5","line":"#ffffff","accent":"#ffffff","font":"body","display":"display"},
  terminal: {"name":"Terminal","mode":"dark","bg":"#071008","surface":"#0d1a0f","ink":"#b6ffb9","muted":"#6fbf74","line":"#1c3a20","accent":"#3cff5a","font":"mono","display":"body"},
  vapor: {"name":"Vapor","mode":"dark","bg":"#1a1033","surface":"#261849","ink":"#fbe9ff","muted":"#c1a7dc","line":"#46307a","accent":"#ff71ce","font":"body","display":"display"},
  arcade: {"name":"Arcade","mode":"dark","bg":"#0a0420","surface":"#150a36","ink":"#f3f0ff","muted":"#a79dd0","line":"#33236b","accent":"#ffe14d","font":"body","display":"display"},
  cocoa: {"name":"Hot cocoa","mode":"dark","bg":"#1e1410","surface":"#2c1e18","ink":"#f5e8df","muted":"#bda596","line":"#4a352b","accent":"#e0a37a","font":"body","display":"display"},
  lavender: {"name":"Lavender haze","mode":"dark","bg":"#17141f","surface":"#221e2e","ink":"#efeaf7","muted":"#ada5be","line":"#3a3350","accent":"#c4a7ff","font":"body","display":"display"},
  glacier: {"name":"Glacier","mode":"dark","bg":"#0d1b24","surface":"#152833","ink":"#e4f3f8","muted":"#99b6c2","line":"#264452","accent":"#7fe0e8","font":"body","display":"display"},
  parchment: {"name":"Old parchment","mode":"light","bg":"#efe3c8","surface":"#f8efd9","ink":"#30240f","muted":"#67552f","line":"#dbcba4","accent":"#8c3a12","font":"serif","display":"serif"},
  dyslexia: {"name":"Easy reading","mode":"light","bg":"#fbf6e6","surface":"#fffdf3","ink":"#20201c","muted":"#55554c","line":"#e4dcc0","accent":"#1d5fa8","font":"atkinson","display":"body"},
  twilight: {"name":"Twilight","mode":"dark","bg":"#151433","surface":"#201d45","ink":"#efedfb","muted":"#9893c8","line":"#37325f","accent":"#ff9d5c","font":"body","display":"display"},
  fern: {"name":"Fern","mode":"light","bg":"#e4efe9","surface":"#f2f8f4","ink":"#1c2b26","muted":"#55706a","line":"#c5dbd2","accent":"#0f7d6e","font":"body","display":"mincho"},
  kobangold: {"name":"Gilded Koban","mode":"dark","bg":"#14110b","surface":"#211b11","ink":"#faf1db","muted":"#bfa97e","line":"#3f341f","accent":"#f4c44e","font":"body","display":"mincho"},
  shrinelacquer: {"name":"Shrine Lacquer","mode":"light","bg":"#fdf4ec","surface":"#fffaf5","ink":"#2e1512","muted":"#7a4b43","line":"#efd3c8","accent":"#c93424","font":"body","display":"mincho"},
  moonlitjade: {"name":"Moonlit Jade","mode":"dark","bg":"#0b1917","surface":"#132825","ink":"#e2f5f0","muted":"#89b5aa","line":"#22443e","accent":"#4fe0b5","font":"body","display":"display"},
  imperialgold: {"name":"Imperial Gold","mode":"dark","bg":"#1a0d10","surface":"#29151a","ink":"#fff4dc","muted":"#d4b483","line":"#4d2930","accent":"#ffd15c","font":"body","display":"mincho"},
  // Japanese craft, print & folklore
  ukiyo: {"name":"Ukiyo-e","mode":"light","bg":"#f2eadc","surface":"#faf5ea","ink":"#1f2b38","muted":"#5d656d","line":"#d8ceba","accent":"#254e7a","font":"serif","display":"mincho"},
  hokusai: {"name":"Great Wave","mode":"dark","bg":"#0c1a2e","surface":"#142844","ink":"#edf4fa","muted":"#93aec8","line":"#244266","accent":"#74c0fc","font":"body","display":"mincho"},
  hinoki: {"name":"Hinoki Cypress","mode":"light","bg":"#f5eee2","surface":"#fcf8f1","ink":"#362b21","muted":"#756352","line":"#e0d4c2","accent":"#9c6438","font":"body","display":"mincho"},
  torii: {"name":"Torii Vermilion","mode":"light","bg":"#fdf3ee","surface":"#fffaf7","ink":"#301712","muted":"#7a5047","line":"#edd0c5","accent":"#d13820","font":"body","display":"display"},
  kinpaku: {"name":"Gold Leaf","mode":"dark","bg":"#17140d","surface":"#241f15","ink":"#f7f0dc","muted":"#bcae8c","line":"#3d3523","accent":"#f0be4a","font":"serif","display":"mincho"},
  bento: {"name":"Lacquered Bento","mode":"dark","bg":"#181214","surface":"#251c1f","ink":"#f7ebe8","muted":"#b89d98","line":"#423035","accent":"#e85a4f","font":"body","display":"mincho"},
  urushi: {"name":"Urushi Black","mode":"dark","bg":"#0f0d0e","surface":"#1a1618","ink":"#f2ece9","muted":"#a39792","line":"#332b2d","accent":"#d44638","font":"body","display":"mincho"},
  shoji: {"name":"Shoji Morning","mode":"light","bg":"#f6f4ee","surface":"#ffffff","ink":"#262624","muted":"#65645e","line":"#dddad0","accent":"#8a6d43","font":"body","display":"mincho"},
  porcelain: {"name":"Arita Porcelain","mode":"light","bg":"#f2f5f9","surface":"#ffffff","ink":"#192434","muted":"#56677f","line":"#d3dce8","accent":"#26549c","font":"serif","display":"mincho"},
  noren: {"name":"Noren Indigo","mode":"dark","bg":"#11192b","surface":"#1a253d","ink":"#e7eefb","muted":"#95a5c4","line":"#2c3d61","accent":"#68b5ff","font":"body","display":"mincho"},
  kokedama: {"name":"Kokedama","mode":"light","bg":"#edf2e9","surface":"#f7faf4","ink":"#232e1e","muted":"#596952","line":"#cfdac7","accent":"#467032","font":"body","display":"mincho"},
  bonsai: {"name":"Bonsai Bark","mode":"dark","bg":"#171412","surface":"#231f1b","ink":"#ede7e0","muted":"#a89c91","line":"#3c352f","accent":"#88b86b","font":"body","display":"mincho"},
  origami: {"name":"Origami Mint","mode":"light","bg":"#e9f6f2","surface":"#f6fcfa","ink":"#18302a","muted":"#4e6e66","line":"#c4e0d8","accent":"#148066","font":"body","display":"display"},
  tanabata: {"name":"Tanabata Star","mode":"dark","bg":"#111026","surface":"#1c1a3c","ink":"#f0eeff","muted":"#a5a0d1","line":"#322f5e","accent":"#ffd166","font":"body","display":"display"},
  kitsune: {"name":"Kitsune Fire","mode":"dark","bg":"#181018","surface":"#261926","ink":"#f7eef5","muted":"#ba9fb8","line":"#422c42","accent":"#6ce5ff","font":"body","display":"display"},
  inari: {"name":"Inari Shrine","mode":"light","bg":"#faf2e8","surface":"#fffaf4","ink":"#2d1c15","muted":"#78584a","line":"#e6d3c1","accent":"#c8471f","font":"body","display":"mincho"},
  // Teahouse, café & food
  houjicha: {"name":"Houjicha Roast","mode":"dark","bg":"#1c1510","surface":"#291f17","ink":"#f4e9dd","muted":"#b8a08a","line":"#453528","accent":"#d99b5e","font":"body","display":"mincho"},
  hojicha_lt: {"name":"Roasted Tea","mode":"light","bg":"#f4ebe0","surface":"#fcf7f0","ink":"#35261a","muted":"#745c48","line":"#dfd0be","accent":"#8f5425","font":"body","display":"mincho"},
  sencha: {"name":"Sencha Leaf","mode":"light","bg":"#eef4e3","surface":"#f8fbf2","ink":"#243018","muted":"#5d6c4b","line":"#d4e0bf","accent":"#4b7c22","font":"body","display":"mincho"},
  taro: {"name":"Taro Milk Tea","mode":"light","bg":"#f3eef7","surface":"#fbf8fd","ink":"#2e2238","muted":"#6c5b7a","line":"#ded3e8","accent":"#7c52a3","font":"body","display":"display"},
  udon: {"name":"Cream Udon","mode":"light","bg":"#f9f4ea","surface":"#fffdf7","ink":"#2f2a22","muted":"#6e6456","line":"#e6dccb","accent":"#a36c28","font":"body","display":"body"},
  espresso: {"name":"Espresso Bar","mode":"dark","bg":"#14100e","surface":"#201916","ink":"#f2eae4","muted":"#ad9d93","line":"#382c26","accent":"#d49a6a","font":"body","display":"serif"},
  latte: {"name":"Oat Latte","mode":"light","bg":"#f2ece4","surface":"#fbf8f3","ink":"#2e261f","muted":"#6e6054","line":"#ded3c5","accent":"#875832","font":"body","display":"serif"},
  mocha: {"name":"Dark Mocha","mode":"dark","bg":"#19110f","surface":"#261a17","ink":"#f5e9e4","muted":"#b89f96","line":"#422e29","accent":"#e08e6d","font":"body","display":"display"},
  pistachio: {"name":"Pistachio","mode":"light","bg":"#edf3e6","surface":"#f7faf3","ink":"#26301d","muted":"#5d6b4f","line":"#d2dec4","accent":"#5a7d32","font":"body","display":"display"},
  blueberry: {"name":"Blueberry Jam","mode":"dark","bg":"#131426","surface":"#1d1f3a","ink":"#eceefe","muted":"#9da3cf","line":"#31355c","accent":"#8da2ff","font":"body","display":"display"},
  strawberry: {"name":"Strawberry Milk","mode":"light","bg":"#fdf0f2","surface":"#fff8f9","ink":"#3a1f25","muted":"#825962","line":"#f0d1d7","accent":"#c43e5d","font":"body","display":"display"},
  cinnamon: {"name":"Cinnamon Bun","mode":"light","bg":"#f7ece3","surface":"#fff7f0","ink":"#382317","muted":"#7a5946","line":"#e5d1c0","accent":"#a64b1f","font":"body","display":"serif"},
  // Celestial, weather & nature
  aurora: {"name":"Aurora Borealis","mode":"dark","bg":"#0b161b","surface":"#12232b","ink":"#e4f7f2","muted":"#8ab3aa","line":"#203c47","accent":"#4ef2c4","font":"body","display":"display"},
  nebula: {"name":"Velvet Nebula","mode":"dark","bg":"#140e24","surface":"#201638","ink":"#f4edff","muted":"#b39fd6","line":"#38285c","accent":"#e67eff","font":"body","display":"display"},
  moonrise: {"name":"Moonrise","mode":"dark","bg":"#0f1420","surface":"#182032","ink":"#e6ecf7","muted":"#96a3bd","line":"#2b3650","accent":"#e6d39c","font":"body","display":"mincho"},
  eclipse: {"name":"Solar Eclipse","mode":"dark","bg":"#0b0b0f","surface":"#15151d","ink":"#f2f0eb","muted":"#a09d96","line":"#2a2a38","accent":"#ff8f3a","font":"body","display":"display"},
  starlight: {"name":"Starlight","mode":"dark","bg":"#0d101f","surface":"#161b33","ink":"#eceffd","muted":"#98a0c4","line":"#283054","accent":"#ffd978","font":"body","display":"mincho"},
  cloudburst: {"name":"Cloudburst","mode":"dark","bg":"#141a21","surface":"#1e2730","ink":"#e4ebf2","muted":"#94a3b2","line":"#303e4d","accent":"#6cb4ee","font":"body","display":"body"},
  overcast: {"name":"Overcast","mode":"light","bg":"#eceff2","surface":"#f7f9fb","ink":"#20262e","muted":"#5a6573","line":"#d0d6de","accent":"#3b5f8a","font":"body","display":"body"},
  fog: {"name":"Morning Fog","mode":"light","bg":"#eef0ef","surface":"#f8f9f8","ink":"#242927","muted":"#5f6965","line":"#d2d8d5","accent":"#436e66","font":"body","display":"mincho"},
  sunset: {"name":"Pacific Sunset","mode":"dark","bg":"#1d1221","surface":"#2c1b30","ink":"#fbeee9","muted":"#c4a0a8","line":"#4a2e4c","accent":"#ff8a65","font":"body","display":"display"},
  goldenhour: {"name":"Golden Hour","mode":"light","bg":"#fbf0df","surface":"#fff9ee","ink":"#352414","muted":"#765b41","line":"#e8d4b5","accent":"#b86114","font":"body","display":"serif"},
  dusk: {"name":"Harbor Dusk","mode":"dark","bg":"#181c2b","surface":"#23283d","ink":"#eceff7","muted":"#9ca4bf","line":"#363e5c","accent":"#f2a57c","font":"body","display":"mincho"},
  alpine: {"name":"Alpine Lake","mode":"light","bg":"#e9f2f4","surface":"#f5fbfc","ink":"#1a2c32","muted":"#4e6b73","line":"#c6dce2","accent":"#1a758c","font":"body","display":"display"},
  fjord: {"name":"Nordic Fjord","mode":"dark","bg":"#0d1a21","surface":"#152731","ink":"#e4f0f5","muted":"#8faab8","line":"#264150","accent":"#5bc0be","font":"body","display":"body"},
  bamboo: {"name":"Bamboo Grove","mode":"light","bg":"#ecf3e8","surface":"#f6fbf3","ink":"#1f2e1b","muted":"#546b4c","line":"#cadac2","accent":"#2f7a3e","font":"body","display":"mincho"},
  // Botanical, coastal & mineral
  terracotta: {"name":"Terracotta","mode":"light","bg":"#f6eae4","surface":"#fdf5f1","ink":"#362019","muted":"#7a564a","line":"#e4cdc3","accent":"#b84d2c","font":"body","display":"serif"},
  sandstone: {"name":"Desert Sandstone","mode":"light","bg":"#f2e7d7","surface":"#faf3e8","ink":"#33261a","muted":"#705b46","line":"#decdb4","accent":"#9e5a24","font":"body","display":"serif"},
  sage: {"name":"Sage Garden","mode":"light","bg":"#ebf0ea","surface":"#f6f9f5","ink":"#242e23","muted":"#596957","line":"#cdd8cb","accent":"#4b7349","font":"body","display":"mincho"},
  eucalyptus: {"name":"Eucalyptus","mode":"light","bg":"#e7f1ee","surface":"#f3f9f7","ink":"#1c2e2a","muted":"#4e6b65","line":"#c5dcd6","accent":"#247364","font":"body","display":"body"},
  obsidian: {"name":"Obsidian","mode":"dark","bg":"#0d0d10","surface":"#17171c","ink":"#ececf0","muted":"#9898a6","line":"#2c2c36","accent":"#a78bfa","font":"body","display":"body"},
  slate: {"name":"Wet Slate","mode":"dark","bg":"#14181f","surface":"#1e242e","ink":"#e7ecf2","muted":"#96a1b0","line":"#303947","accent":"#7aa2f7","font":"body","display":"body"},
  amethyst: {"name":"Amethyst","mode":"dark","bg":"#181124","surface":"#241936","ink":"#f2ebfc","muted":"#b29fd1","line":"#3c2b59","accent":"#c084fc","font":"body","display":"display"},
  sapphire: {"name":"Sapphire","mode":"dark","bg":"#0b1429","surface":"#122040","ink":"#e6eefa","muted":"#93a8cf","line":"#223a6e","accent":"#5c9dff","font":"body","display":"display"},
  emerald: {"name":"Emerald","mode":"dark","bg":"#0b1c15","surface":"#132b21","ink":"#e3f7ee","muted":"#8db5a3","line":"#224a39","accent":"#34d399","font":"body","display":"display"},
  rosewood: {"name":"Rosewood","mode":"dark","bg":"#1f1116","surface":"#2e1920","ink":"#f8eaee","muted":"#c29ca8","line":"#4c2b36","accent":"#f47292","font":"body","display":"mincho"},
  // Retro tech, synth & classic palettes
  nord: {"name":"Arctic Dusk","mode":"dark","bg":"#242933","surface":"#2e3440","ink":"#eceff4","muted":"#a6b0c3","line":"#434c5e","accent":"#88c0d0","font":"body","display":"body"},
  dracula: {"name":"Midnight Plum","mode":"dark","bg":"#1e1f29","surface":"#282a36","ink":"#f8f8f2","muted":"#a9b0d1","line":"#44475a","accent":"#ff79c6","font":"body","display":"display"},
  tokyo: {"name":"Tokyo Midnight","mode":"dark","bg":"#16161e","surface":"#1f2335","ink":"#dce3f5","muted":"#919dc4","line":"#323854","accent":"#7aa2f7","font":"mono","display":"display"},
  gruvbox: {"name":"Warm Retro","mode":"dark","bg":"#1d2021","surface":"#282828","ink":"#ebdbb2","muted":"#bdae93","line":"#504945","accent":"#fe8019","font":"mono","display":"serif"},
  solar_lt: {"name":"Solar Cream","mode":"light","bg":"#fdf6e3","surface":"#f7eed5","ink":"#36474d","muted":"#586e75","line":"#e0d6b8","accent":"#268bd2","font":"body","display":"body"},
  solar_dk: {"name":"Solar Night","mode":"dark","bg":"#002b36","surface":"#073642","ink":"#e6eceb","muted":"#93a1a1","line":"#1d4b57","accent":"#2aa198","font":"body","display":"body"},
  catppuccin: {"name":"Pastel Night","mode":"dark","bg":"#181825","surface":"#1e1e2e","ink":"#cdd6f4","muted":"#9ca4c4","line":"#363850","accent":"#cba6f7","font":"body","display":"body"},
  rosepine: {"name":"Rose Pine","mode":"dark","bg":"#191724","surface":"#1f1d2e","ink":"#e0def4","muted":"#a29eb8","line":"#393552","accent":"#ebbcba","font":"serif","display":"mincho"},
  cyberpunk: {"name":"Neo Shinjuku","mode":"dark","bg":"#0e0b1a","surface":"#18122b","ink":"#f4f2ff","muted":"#a79ec9","line":"#352759","accent":"#ffed4a","font":"mono","display":"display"},
  ambercrt: {"name":"Amber CRT","mode":"dark","bg":"#120c05","surface":"#1c1308","ink":"#ffd085","muted":"#c4934b","line":"#3d2b12","accent":"#ffa826","font":"mono","display":"body"},
  gameboy: {"name":"Pocket Green","mode":"light","bg":"#dce6c3","surface":"#e9f0d6","ink":"#1f3318","muted":"#4a633b","line":"#b8c996","accent":"#2e5420","font":"mono","display":"display"},
  blueprint: {"name":"Blueprint","mode":"dark","bg":"#0f294a","surface":"#153661","ink":"#f0f7ff","muted":"#a2c1e6","line":"#2b538a","accent":"#7ce0ff","font":"mono","display":"body"},
  sepia_soft: {"name":"Soft Sepia","mode":"light","bg":"#f4ecd8","surface":"#fbf5e6","ink":"#382c1e","muted":"#6e5b44","line":"#dfd2b5","accent":"#8f4f1c","font":"serif","display":"serif"},
  paperback: {"name":"Vintage Paperback","mode":"light","bg":"#efe7d6","surface":"#f7f1e4","ink":"#2b251d","muted":"#675c4c","line":"#d8ceb8","accent":"#9c3424","font":"serif","display":"serif"},
};
const FONT_BODY = { body: '"Zen Kaku Gothic New", "Hiragino Sans", system-ui, sans-serif', atkinson: '"Atkinson Hyperlegible", system-ui, sans-serif', serif: '"Literata", Georgia, serif', lexend: '"Lexend", system-ui, sans-serif', mono: '"IBM Plex Mono", ui-monospace, monospace' };
const FONT_DISPLAY = { display: '"Dela Gothic One", "Arial Black", Impact, sans-serif', mincho: '"Shippori Mincho", "Hiragino Mincho ProN", serif', serif: '"Literata", Georgia, serif', body: FONT_BODY.body };
export const FONT_CHOICES = { body: ["body", "Zen Kaku Gothic"], atkinson: ["atkinson", "Atkinson Hyperlegible"], serif: ["serif", "Literata"], lexend: ["lexend", "Lexend"], mono: ["mono", "IBM Plex Mono"] };
export const DISPLAY_CHOICES = { display: "Dela Gothic One", mincho: "Shippori Mincho", serif: "Literata", body: "Same as text" };

export function themeCss(t) {
  const accentInk = readableOn(t.accent);
  const mix = (a, b, p) => `color-mix(in srgb, ${a} ${p}%, ${b})`;
  return `html:root[data-theme]{
    --bg:${t.bg};--bg-2:${mix(t.bg, t.ink, 95)};--surface:${t.surface};--surface-2:${mix(t.surface, t.ink, 95)};
    --ink:${t.ink};--ink-2:${mix(t.ink, t.bg, 82)};--muted:${t.muted};--line:${t.line};--line-2:${mix(t.line, t.ink, 82)};
    --accent:${t.accent};--accent-l:${t.accent};--accent-d:${t.accent};--accent-ink:${accentInk};--accent-soft:${mix(t.accent, t.surface, 14)};
    --f-body:${FONT_BODY[t.font] || FONT_BODY.body};--f-display:${FONT_DISPLAY[t.display] || FONT_DISPLAY.display};
    color-scheme:${t.mode};}
  html:root[data-theme] body{background:var(--bg);color:var(--ink);font-family:var(--f-body)}`;
}

export const getCustomThemes = () => ls.get("customThemes", {});
export const saveCustomThemes = (all) => ls.set("customThemes", all);

// Applies the chosen theme id ("preset:washi" or "custom:<id>") or clears it.
export function applyCustomTheme(choice) {
  document.getElementById("kt-theme")?.remove();
  if (!choice) { ls.set("themeCss", ""); return null; }
  const [kind, id] = choice.split(":");
  const t = kind === "preset" ? PRESETS[id] : getCustomThemes()[id];
  if (!t) { ls.set("themeCss", ""); return null; }
  const css = themeCss(t);
  const style = document.createElement("style");
  style.id = "kt-theme"; style.textContent = css;
  document.head.append(style);
  document.documentElement.setAttribute("data-theme", t.mode);
  ls.set("themeCss", css); ls.set("themeMode", t.mode);
  return t;
}

// Share codes: KITSUNE-THEME:<base64 json>
export const encodeTheme = (t) => "KITSUNE-THEME:" + btoa(unescape(encodeURIComponent(JSON.stringify({ v: 1, ...t }))));
export function decodeTheme(code) {
  const m = String(code).trim().match(/^KITSUNE-THEME:([A-Za-z0-9+/=]+)$/);
  if (!m) throw new Error("That isn't a Kitsune theme code. It starts with KITSUNE-THEME:");
  let t;
  try { t = JSON.parse(decodeURIComponent(escape(atob(m[1])))); }
  catch { throw new Error("That theme code is corrupted or incomplete."); }
  if (!t || typeof t !== "object") throw new Error("That theme code is invalid.");
  const ok = (c) => /^#[0-9a-f]{6}$/i.test(c || "");
  if (!["bg", "surface", "ink", "muted", "line", "accent"].every((k) => ok(t[k]))) throw new Error("That theme code is missing colours.");
  return { name: String(t.name || "Shared theme").slice(0, 40), mode: t.mode === "light" ? "light" : "dark", bg: t.bg, surface: t.surface, ink: t.ink, muted: t.muted, line: t.line, accent: t.accent, font: FONT_BODY[t.font] ? t.font : "body", display: FONT_DISPLAY[t.display] ? t.display : "display" };
}

// ---------- cursors (original drawings) ----------
const svgCursor = (body, size = 32) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${size}' height='${size}' viewBox='0 0 32 32'>${body.replace(/%23/g, "#")}</svg>`)}")`;
export const CURSORS = {
  default: { name: "System", css: null },
  paw: { name: "Fox paw", hot: [6, 4], body: "<g fill='%23c9661a' stroke='%231b1d33' stroke-width='1.5'><ellipse cx='16' cy='20' rx='7' ry='6'/><circle cx='8' cy='11' r='3'/><circle cx='14' cy='7' r='3'/><circle cx='20' cy='7' r='3'/><circle cx='25' cy='12' r='3'/></g><path d='M2 2 L9 4 L4 9 Z' fill='%231b1d33'/>" },
  brush: { name: "Sumi brush", hot: [3, 29], body: "<path d='M27 3 L12 18 L15 21 L30 6 Z' fill='%238b5a2b' stroke='%231b1d33' stroke-width='1.2'/><path d='M12 18 C8 19 5 23 3 29 C9 27 13 24 15 21 Z' fill='%23111' stroke='%23fff' stroke-width='1'/>" },
  petal: { name: "Sakura petal", hot: [4, 4], body: "<path d='M4 4 C14 2 26 8 26 18 C26 26 18 28 14 24 C10 28 4 22 6 14 C4 10 3 7 4 4 Z' fill='%23f7b6c9' stroke='%23c2456f' stroke-width='1.5'/><path d='M14 24 L13 19' stroke='%23c2456f' stroke-width='1.5'/>" },
  big: { name: "Large arrow", hot: [3, 3], size: 48, body: "<path d='M3 3 L3 27 L9 21 L13 30 L17 28 L13 19 L21 19 Z' fill='%23ffffff' stroke='%23000' stroke-width='2' stroke-linejoin='round'/>" },
  foxfire: { name: "Foxfire", hot: [16, 16], body: "<circle cx='16' cy='16' r='9' fill='%2386c5ff' opacity='.35'/><circle cx='16' cy='16' r='5' fill='%23bfe3ff'/><circle cx='16' cy='16' r='2' fill='%23ffffff'/>" },
  ...MORE_CURSORS,
};
for (const [k, g] of [["paw", "Kitsune"], ["brush", "Stationery"], ["petal", "Nature"], ["big", "Easy to see"], ["foxfire", "Kitsune"]]) CURSORS[k].group = g;
export function cursorCss(choice, customDataUrl, userSize = 32) {
  let url, hot = [4, 4];
  if (choice === "custom" && customDataUrl) { url = `url("${customDataUrl}")`; hot = [2, 2]; }
  else { const c = CURSORS[choice]; if (!c?.body) return ""; const px = Math.min(128, Math.round((c.size || 32) * (userSize / 32))); url = svgCursor(c.body, px); hot = [Math.round(c.hot[0] * px / 32), Math.round(c.hot[1] * px / 32)]; }
  return `html,body{cursor:${url} ${hot[0]} ${hot[1]},auto}
    a,button,[role=button],label,select,summary,.card,.chip{cursor:${url} ${hot[0]} ${hot[1]},pointer}
    input[type=text],input[type=search],textarea,.b-text{cursor:text}`;
}
export const AUTO_CURSOR = { off: "Off", daily: "A new one every day", season: "With the seasons", daynight: "Day and night" };
export function effectiveCursor(s) {
  const d = new Date(), m = d.getMonth(), h = d.getHours();
  if (s.cursorAuto === "season") return m < 2 || m === 11 ? "snow" : m < 5 ? "petal" : m < 8 ? "wave" : "maple";
  if (s.cursorAuto === "daynight") return h >= 7 && h < 19 ? "foxface" : "moon";
  if (s.cursorAuto === "daily") { const favs = (s.cursorFavs || []).filter((k) => CURSORS[k]), l = favs.length ? favs : Object.keys(CURSORS).filter((k) => k !== "default" && !CURSORS[k].xmas), n = d.getFullYear() * 372 + m * 31 + d.getDate(); return l[n % l.length]; }
  return s.cursor || "default";
}
let autoTimer = 0;
// Everything about the cursor from settings: the picture, its size, the link cursor, and the effects.
export function applyCursorFrom(s, customDataUrl) {
  applyCursor(effectiveCursor(s), customDataUrl, s.cursorSize || 32, s.cursorLink || "");
  clearInterval(autoTimer); if (s.cursorAuto && s.cursorAuto !== "off") { let last = effectiveCursor(s); autoTimer = setInterval(() => { const now = effectiveCursor(s); if (now !== last) { last = now; applyCursor(now, customDataUrl, s.cursorSize || 32, s.cursorLink || ""); } }, 10 * 60_000); }
  if (s.trail || s.cursorFx || document.getElementById("kt-cursorfx")) import("./cursors.js").then((F) => F.applyFx(s)).catch(() => {});
}
export function applyCursor(choice, customDataUrl, userSize = 32, linkChoice = "") {
  document.getElementById("kt-cursor")?.remove();
  let css = cursorCss(choice, customDataUrl, userSize);
  if (linkChoice && CURSORS[linkChoice]?.body) { const l = cursorCss(linkChoice, "", userSize).match(/cursor:([^;}]+)/)?.[1]?.replace(/,auto$/, ",pointer"); if (l) css += `\na,button,[role=button],label,select,summary,.card,.chip{cursor:${l}}`; }
  ls.set("cursorCss", css);
  if (!css) return;
  const s = document.createElement("style"); s.id = "kt-cursor"; s.textContent = css; document.head.append(s);
}
// Shrinks an uploaded image to a cursor-sized PNG (browsers ignore cursors over 128px).
export async function imageToCursor(file, size = 32) {
  const img = new Image(); img.src = URL.createObjectURL(file); await img.decode();
  const c = document.createElement("canvas"); c.width = c.height = size;
  const s = Math.min(size / img.naturalWidth, size / img.naturalHeight);
  c.getContext("2d").drawImage(img, 0, 0, img.naturalWidth * s, img.naturalHeight * s);
  URL.revokeObjectURL(img.src);
  return c.toDataURL("image/png");
}

// ---------- foxfire trail (kitsune-bi) ----------
let trail = null;
export function setTrail(on) {
  if (!on || (document.documentElement.dataset.motion === "reduce" || matchMedia("(prefers-reduced-motion: reduce)").matches)) { trail?.stop(); trail = null; return; }
  if (trail) return;
  const c = document.createElement("canvas");
  c.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:200";
  document.body.append(c);
  const g = c.getContext("2d");
  const parts = [];
  const size = () => { c.width = innerWidth * devicePixelRatio; c.height = innerHeight * devicePixelRatio; g.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0); };
  size(); addEventListener("resize", size);
  const move = (e) => { if (e.pointerType !== "mouse") return; for (let i = 0; i < 2; i++) parts.push({ x: e.clientX, y: e.clientY, vx: (Math.random() - 0.5) * 0.6, vy: -0.4 - Math.random() * 0.8, life: 1, r: 2 + Math.random() * 3 }); };
  addEventListener("pointermove", move, { passive: true });
  let raf;
  const tick = () => {
    g.clearRect(0, 0, innerWidth, innerHeight);
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.x += p.vx; p.y += p.vy; p.life -= 0.025;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      const grad = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3);
      grad.addColorStop(0, `rgba(210,240,255,${p.life})`); grad.addColorStop(0.4, `rgba(110,180,255,${p.life * 0.6})`); grad.addColorStop(1, "rgba(80,120,255,0)");
      g.fillStyle = grad; g.beginPath(); g.arc(p.x, p.y, p.r * 3, 0, Math.PI * 2); g.fill();
    }
    if (parts.length > 160) parts.splice(0, parts.length - 160);
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  trail = { stop() { cancelAnimationFrame(raf); removeEventListener("pointermove", move); removeEventListener("resize", size); c.remove(); } };
}
