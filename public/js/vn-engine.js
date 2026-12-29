// Unified VN engine (merged from vnart, vnbranch, vnchar, vnchoices, vnparse)

// Visual novel art, drawn in code: every background and every character portrait is an original SVG.
import { hashStr as hash } from "./util.js";
const rng = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// ---------- backgrounds ----------
const SKY = { day: ["#7fc4ee", "#d8eefa", "#fff2d0"], dawn: ["#39406f", "#d9809a", "#ffd9a0"], dusk: ["#2b2558", "#b5527c", "#ffae66"], night: ["#070a1f", "#141a44", "#2c2f63"] };
const AMB = { day: ["#000", 0], dawn: ["#40204a", .18], dusk: ["#2a1646", .28], night: ["#050824", .52] };
const sky = (t) => `<defs><linearGradient id="vs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${SKY[t][0]}"/><stop offset=".62" stop-color="${SKY[t][1]}"/><stop offset="1" stop-color="${SKY[t][2]}"/></linearGradient><radialGradient id="vg" cx=".5" cy=".42" r=".75"><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></radialGradient></defs><rect width="1600" height="900" fill="url(#vs)"/>`;
const stars = (r, n = 110) => Array.from({ length: n }, () => `<circle cx="${(r() * 1600) | 0}" cy="${(r() * 520) | 0}" r="${(.6 + r() * 1.7).toFixed(1)}" fill="#fff" opacity="${(.3 + r() * .7).toFixed(2)}"/>`).join("");
const orb = (t, r) => t === "night" ? stars(r) + `<circle cx="1260" cy="160" r="62" fill="#fff4cf"/><circle cx="1284" cy="146" r="56" fill="#141a44"/>` : t === "day" ? `<circle cx="1280" cy="150" r="74" fill="#fff6c9" opacity=".95"/>${[260, 760, 1120].map((x, k) => `<g fill="#fff" opacity=".8"><ellipse cx="${x}" cy="${130 + k * 34}" rx="120" ry="26"/><ellipse cx="${x + 54}" cy="${112 + k * 34}" rx="66" ry="30"/></g>`).join("")}` : `<circle cx="1120" cy="520" r="110" fill="#ffe2a8" opacity=".85"/>`;
const ridge = (r, base, amp, fill, step = 90) => { let d = `M0 900L0 ${base}`; for (let x = 0; x <= 1600 + step; x += step) d += `L${x} ${(base - r() * amp) | 0}`; return `<path d="${d}L1700 900Z" fill="${fill}"/>`; };
const shade = (t, a, b) => (t === "night" ? b : a);
const win = (x, y, w, h, t, r) => `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${t === "night" ? "#0f1538" : t === "day" ? "#bfe4f7" : "#f5a878"}" stroke="#2c2230" stroke-width="10"/>${t === "night" ? `<circle cx="${x + w * .7}" cy="${y + h * .3}" r="16" fill="#fff4cf"/>` : ""}<path d="M${x + w / 2} ${y}V${y + h}M${x} ${y + h / 2}H${x + w}" stroke="#2c2230" stroke-width="6"/></g>`;
const floor = (c1, c2, y = 650) => `<rect y="${y}" width="1600" height="${900 - y}" fill="${c1}"/>` + Array.from({ length: 9 }, (_, k) => `<path d="M${800 + (k - 4) * 60} ${y}L${800 + (k - 4) * 380} 900" stroke="${c2}" stroke-width="3" opacity=".5"/>`).join("");
const wall = (c, c2) => `<rect width="1600" height="660" fill="${c}"/><rect y="560" width="1600" height="100" fill="${c2}"/>`;
const shelf = (x, y, w, h, r) => { let o = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#3b2517"/>`; for (let row = 0; row < Math.floor(h / 92); row++) { let bx = x + 10; const by = y + 12 + row * 92; o += `<rect x="${x + 4}" y="${by + 72}" width="${w - 8}" height="8" fill="#22140c"/>`; while (bx < x + w - 26) { const bw = 12 + r() * 20, bh = 44 + r() * 28; o += `<rect x="${bx | 0}" y="${(by + 72 - bh) | 0}" width="${bw | 0}" height="${bh | 0}" fill="hsl(${(r() * 360) | 0} ${(25 + r() * 35) | 0}% ${(26 + r() * 28) | 0}%)"/>`; bx += bw + 2; } } return o; };
const lantern = (x, y, c = "#e0483a") => `<g><path d="M${x} 0V${y - 26}" stroke="#2a1a18" stroke-width="2"/><ellipse cx="${x}" cy="${y}" rx="26" ry="30" fill="${c}"/><ellipse cx="${x}" cy="${y}" rx="52" ry="56" fill="#ffc46b" opacity=".16"/></g>`;
const SCENES = {
  sea: (t, r) => sky(t) + orb(t, r) + ridge(r, 470, 50, shade(t, "#6a88a8", "#141b40"), 140) + `<rect y="490" width="1600" height="410" fill="${shade(t, "#2f83b4", "#0a1a3c")}"/>` + Array.from({ length: 26 }, () => { const x = r() * 1500, y = 510 + r() * 380, w = 50 + r() * 150; return `<path d="M${x | 0} ${y | 0}q${w / 2} -10 ${w | 0} 0" stroke="#fff" stroke-width="2.5" opacity=".28" fill="none"/>`; }).join("") + `<path d="M0 900L0 800Q400 760 760 820T1600 790V900Z" fill="${shade(t, "#d9c28e", "#27264a")}"/>`,
  lighthouse: (t, r) => SCENES.sea(t, r) + `<path d="M1090 800L1130 330H1230L1270 800Z" fill="#f3efe6"/><path d="M1113 540L1128 450H1232L1247 540ZM1090 800L1103 670H1257L1270 800Z" fill="#c8383a"/><rect x="1136" y="270" width="88" height="62" fill="#ffe28a"/><path d="M1122 270L1180 226L1238 270Z" fill="#2a2235"/>${t === "day" ? "" : `<path d="M1136 298L120 110V410Z" fill="#ffeeb0" opacity=".14"/>`}<path d="M960 900L1020 790H1340L1420 900Z" fill="#3c3b4c"/>`,
  mountain: (t, r) => sky(t) + orb(t, r) + ridge(r, 520, 280, shade(t, "#7e93b4", "#1c2350")) + `<g fill="#fff" opacity=".85"><path d="M300 330l60 80-40-14-34 24-26-20-34 16z"/><path d="M1120 280l74 96-46-16-36 26-34-24-36 14z"/></g>` + ridge(r, 690, 170, shade(t, "#4f7361", "#141b3b")) + ridge(r, 840, 90, shade(t, "#2e5243", "#0c1129")),
  forest: (t, r) => { let o = sky(t) + orb(t, r) + ridge(r, 560, 90, shade(t, "#5f9272", "#132544")); for (let l = 0; l < 3; l++) for (let x = -40; x < 1660; x += 88 + l * 26) { const h = 210 + r() * 170 + l * 80, y = 720 + l * 66, c = shade(t, ["#3e7a55", "#2c5f42", "#1d4531"][l], ["#14284a", "#0e1e3a", "#091529"][l]); o += `<rect x="${x + 28}" y="${y - 30}" width="16" height="70" fill="${shade(t, "#4b3322", "#0a0f22")}"/><path d="M${x} ${y}L${x + 36} ${y - h}L${x + 72} ${y}Z" fill="${c}"/>`; } return o + `<rect y="850" width="1600" height="50" fill="${shade(t, "#1f4a33", "#070c1c")}"/>`; },
  street: (t, r) => { let o = sky(t) + orb(t, r); for (let l = 0; l < 2; l++) for (let x = -20; x < 1620;) { const w = 110 + r() * 130, h = 230 + r() * (300 - l * 130), c = shade(t, l ? "#8b7f88" : "#a79da6", l ? "#141836" : "#1f2450"); o += `<rect x="${x | 0}" y="${(660 - h) | 0}" width="${w | 0}" height="${h | 0}" fill="${c}"/>`; for (let wy = 660 - h + 18; wy < 630; wy += 38) for (let wx = x + 14; wx < x + w - 22; wx += 32) if (r() > .4) o += `<rect x="${wx | 0}" y="${wy | 0}" width="16" height="22" fill="${t === "night" ? (r() > .5 ? "#ffd88a" : "#2a2f5e") : "#d7e6ee"}"/>`; x += w + 4; } return o + `<rect y="660" width="1600" height="240" fill="${shade(t, "#6f6d78", "#14152d")}"/><rect y="660" width="1600" height="20" fill="${shade(t, "#a6a4ad", "#2a2c4c")}"/>` + Array.from({ length: 7 }, (_, k) => `<rect x="${k * 250 + 30}" y="780" width="130" height="10" fill="#efe7c8" opacity=".6"/>`).join(""); },
  room: (t, r) => wall("#b89c85", "#8a6a55") + win(1040, 130, 300, 310, t, r) + floor("#6b4a35", "#4b3324") + `<rect x="180" y="430" width="420" height="230" rx="16" fill="#7a4d55"/><rect x="150" y="520" width="480" height="150" rx="22" fill="#935e68"/><rect x="760" y="130" width="150" height="190" fill="#e8dcc4" stroke="#3b2517" stroke-width="10"/><path d="M780 280L820 215L850 250L870 225L892 280Z" fill="#5f8870"/>`,
  classroom: (t, r) => wall("#d7cfba", "#9b8a6d") + win(1180, 110, 260, 340, t, r) + `<rect x="170" y="110" width="820" height="370" fill="#23473b" stroke="#6e4f30" stroke-width="16"/>${Array.from({ length: 6 }, () => `<path d="M${220 + r() * 400} ${160 + r() * 260}h${60 + r() * 250}" stroke="#e8efe6" stroke-width="4" opacity=".55"/>`).join("")}` + floor("#8a6a4a", "#634a31") + Array.from({ length: 5 }, (_, k) => `<rect x="${130 + k * 290}" y="720" width="220" height="24" fill="#b58c5e"/><path d="M${150 + k * 290} 744v120M${330 + k * 290} 744v120" stroke="#444" stroke-width="8"/>`).join(""),
  library: (t, r) => `<rect width="1600" height="900" fill="#2b1b12"/>` + shelf(0, 40, 520, 640, r) + shelf(1080, 40, 520, 640, r) + shelf(560, 40, 480, 300, r) + `<path d="M620 650V440Q800 330 980 440V650Z" fill="${t === "night" ? "#10163a" : "#e8c98d"}" stroke="#1b0f09" stroke-width="12"/>` + floor("#4a3020", "#2c1b11", 680) + lantern(800, 130, "#f2b64f"),
  hospital: (t, r) => wall("#dfe9e8", "#b6cbc9") + win(1060, 120, 320, 300, t, r) + floor("#c4d2d0", "#9fb2af") + `<rect x="170" y="510" width="620" height="130" rx="14" fill="#fff"/><rect x="170" y="470" width="150" height="60" rx="14" fill="#eef4f4"/><rect x="170" y="640" width="620" height="24" fill="#7b8e8d"/><path d="M880 180V640M840 640H920" stroke="#7b8e8d" stroke-width="8"/><rect x="852" y="180" width="56" height="84" rx="12" fill="#cfeaf2" stroke="#7b8e8d" stroke-width="4"/>`,
  cafe: (t, r) => wall("#8e5a3c", "#6b3f29") + win(1090, 120, 320, 270, t, r) + shelf(130, 90, 720, 300, r) + `<rect y="520" width="1600" height="150" fill="#51301f"/><rect y="500" width="1600" height="28" fill="#c59363"/>` + floor("#3d2619", "#2a1910", 670) + lantern(960, 150, "#ffcf7a") + [240, 520, 1240].map((x) => `<ellipse cx="${x}" cy="490" rx="34" ry="12" fill="#e9dfc9"/><path d="M${x - 26} 462h52l-8 28h-36z" fill="#e9dfc9"/>`).join(""),
  office: (t, r) => wall("#8d97a8", "#6c7588") + win(1120, 110, 340, 340, t, r) + Array.from({ length: 4 }, (_, k) => `<rect x="${100 + k * 230}" y="170" width="190" height="490" fill="#5d6678" stroke="#454d5e" stroke-width="5"/>${[0, 1, 2].map((d) => `<rect x="${118 + k * 230}" y="${200 + d * 150}" width="154" height="120" fill="#6f788b"/><rect x="${175 + k * 230}" y="${252 + d * 150}" width="40" height="10" fill="#d9dde6"/>`).join("")}`).join("") + floor("#3f4656", "#2c3240"),
  castle: (t, r) => `<rect width="1600" height="900" fill="#241a36"/>` + [180, 520, 1080, 1420].map((x) => `<rect x="${x - 42}" y="0" width="84" height="700" fill="#3b2d55"/><rect x="${x - 58}" y="640" width="116" height="60" fill="#2d2243"/>`).join("") + `<path d="M640 680V300Q800 110 960 300V680Z" fill="${t === "night" ? "#141a48" : "#ffd98a"}" stroke="#19112a" stroke-width="16"/><path d="M800 140V680M640 420H960" stroke="#19112a" stroke-width="8"/>` + floor("#3a2c48", "#241a30", 690) + `<path d="M690 900L760 690H840L910 900Z" fill="#8a2238"/>` + lantern(350, 220, "#ffb23e") + lantern(1250, 220, "#ffb23e"),
  market: (t, r) => { let o = sky(t === "day" ? "dusk" : t) + stars(r, 60) + ridge(r, 560, 80, "#1b1c44"); for (let k = 0; k < 15; k++) o += lantern(60 + k * 108, 100 + Math.sin(k) * 30 + 40, ["#e0483a", "#f2b64f", "#e07a3a"][k % 3]); [90, 620, 1140].forEach((x, k) => { o += `<rect x="${x}" y="470" width="400" height="230" fill="#4a2c26"/><path d="M${x - 24} 480L${x + 40} 370H${x + 360}L${x + 424} 480Z" fill="${["#b8352f", "#2d6a78", "#c78b2b"][k]}"/>` + Array.from({ length: 8 }, (_, q) => `<circle cx="${x + 34 + q * 46}" cy="${620 + (q % 2) * 18}" r="16" fill="hsl(${(r() * 60) | 0} 75% 58%)"/>`).join(""); }); return o + floor("#2b2238", "#191428", 700); },
  train: (t, r) => `<rect width="1600" height="900" fill="#5e3c35"/>` + [120, 620, 1120].map((x) => `<g>${sky(t).replace(/<rect[^>]*>$/, "")}<svg x="${x}" y="130" width="380" height="290" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice"><rect width="1600" height="900" fill="${SKY[t][1]}"/>${ridge(r, 620, 240, shade(t, "#5e8a70", "#141b3e"))}${t === "night" ? stars(r, 30) : ""}</svg><rect x="${x}" y="130" width="380" height="290" rx="26" fill="none" stroke="#d8b878" stroke-width="12"/></g>`).join("") + `<rect y="480" width="1600" height="20" fill="#d8b878"/><rect y="500" width="1600" height="190" fill="#7b2f36"/>` + [260, 760, 1260].map((x) => `<rect x="${x - 70}" y="540" width="140" height="150" rx="18" fill="#a03f46"/>`).join("") + floor("#2c2628", "#191517", 690),
  void: (t, r) => `<rect width="1600" height="900" fill="#c8b866"/><path d="M0 0L560 300V620L0 900Z" fill="#b1a255"/><path d="M1600 0L1040 300V620L1600 900Z" fill="#a39549"/><path d="M0 0H1600L1040 300H560Z" fill="#ddd29a"/><path d="M0 900H1600L1040 620H560Z" fill="#8f8350"/><rect x="560" y="300" width="480" height="320" fill="#3f391f"/><rect x="760" y="360" width="82" height="260" fill="#14120a"/>` + [120, 480, 790, 1110, 1470].map((x) => `<rect x="${x - 40}" y="${60 + Math.abs(800 - x) * .06}" width="80" height="12" fill="#fffbe0" opacity=".95"/>`).join(""),
};
const cacheBg = new Map();
export function sceneSvg(key) {
  if (cacheBg.has(key)) return cacheBg.get(key); const [place, time = "day"] = key.split(":"), t = SKY[time] ? time : "day", f = SCENES[place] || SCENES.room, r = rng(hash(place + t)), amb = AMB[t], indoors = ["room", "classroom", "library", "hospital", "cafe", "office", "castle", "train", "void"].includes(place);
  const uid = `${place}${t}`, raw = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true" width="100%" height="100%">${f(t, r)}${indoors && place !== "void" && amb[1] ? `<rect width="1600" height="900" fill="${amb[0]}" opacity="${amb[1] * .75}"/>` : ""}<rect width="1600" height="900" fill="url(#vgx)"/><defs><radialGradient id="vgx" cx=".5" cy=".42" r=".78"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".48"/></radialGradient></defs></svg>`;
  const svg = raw.replace(/id="(vs|vg|vgx)"/g, `id="$1-${uid}"`).replace(/url\(#(vs|vg|vgx)\)/g, `url(#$1-${uid})`);
  cacheBg.set(key, svg); return svg;
}

// Painted scenes sit over the vector art, which stays visible while the image loads
// and when the image is unavailable. Weather-specific paintings take precedence.
const PAINTED_SCENES = new Map([
  ["forest:night", "moonlit-forest"],
  ["forest:day:", "woodland-glade"],
  ["sea:day:", "morning-cove"],
  ["castle:night", "emerald-hall"],
  ["void:day", "fluorescent-corridor"],
  ["void:dawn", "fluorescent-corridor"],
  ["void:dusk", "fluorescent-corridor"],
  ["void:night", "fluorescent-corridor"],
  ["cafe:dusk", "station-teashop"],
  ["cafe:night", "station-teashop"],
  ["lighthouse:dusk", "storm-lighthouse"],
  ["lighthouse:night", "storm-lighthouse"],
  ["street:dusk", "lantern-street"],
  ["street:night", "lantern-street"],
  ["mountain:dawn:snow", "snowbound-pass"],
  ["mountain:dusk:snow", "snowbound-pass"],
  ["mountain:night:snow", "snowbound-pass"],
  ["library:dusk", "moonlit-archive"],
  ["library:night", "moonlit-archive"],
  ["market:dusk", "lantern-market"],
  ["market:night", "lantern-market"],
  ["train:dusk", "twilight-carriage"],
  ["train:night", "twilight-carriage"],
]);

export function sceneBackdrop(key, weather = "") {
  const painting = PAINTED_SCENES.get(`${key}:${weather}`) || PAINTED_SCENES.get(key);
  return sceneSvg(key) + (painting
    ? `<span class="vn-painting" aria-hidden="true" style="background-image:url('/originals/vn-art/${painting}.jpg')"></span>`
    : "");
}

// ---------- portraits ----------
const SKIN = ["#f6d7bd", "#eec39f", "#dca97f", "#c18a5e", "#9c6a44", "#744a2e", "#573622"], HAIRC = ["#1d1a20", "#3a2719", "#6b4426", "#a8703a", "#d9b162", "#b23a26", "#e8e2d4", "#8a8d99", "#d874a4", "#4a6fd0", "#3f9a7c", "#7b4fc0"], CLOTH = ["#2c3560", "#7b2f3e", "#2f6650", "#5a3f80", "#8a5a24", "#27496b", "#3c3c46", "#a33d5f", "#1f6f78"];
const HAIRN = { platinum: "#efe6c8", blonde: "#e2c070", blond: "#e2c070", black: "#17151a", raven: "#17151a", red: "#b5301f", ginger: "#c9622a", auburn: "#853a20", silver: "#c8ccd6", white: "#f0ede6", grey: "#92949e", gray: "#92949e", brown: "#5e3b22", brunette: "#4b2e1b", pink: "#e684b4", blue: "#4a78dc", green: "#3aa07c", purple: "#7d4fc6", violet: "#8c5bd6", teal: "#2f9c9c" };
const ANIMAL = { puffin: ["#22222c", "#f6f3ec", "none", "beak"], carp: ["#e8763a", "#fff3e6", "none", "beak"], fox: ["#e0702f", "#fff6e6", "point"], vixen: ["#e0702f", "#fff6e6", "point"], kitsune: ["#e8863a", "#fff6e6", "point"], tanuki: ["#8a6a4c", "#e6d8c2", "round", "mask"], badger: ["#8d8f96", "#f3f1ea", "round", "stripe"], hedgehog: ["#a98a68", "#f0dcc2", "spike"], mouse: ["#b5aca4", "#efe6dc", "big"], stoat: ["#f5f2ec", "#fff", "round"], weasel: ["#a4713f", "#f5e8d5", "round"], ferret: ["#c7ad8c", "#f7eee0", "round", "mask"], ibex: ["#b49a78", "#eadfca", "horn"], goat: ["#d8d0c0", "#f6f1e6", "horn"], sheep: ["#f2eee4", "#e6d6c0", "big"], lamb: ["#f6f2ea", "#ecdcc8", "big"], owl: ["#8a6f55", "#ead9c0", "tuft", "beak"], squirrel: ["#b5622e", "#f7e6d2", "tuft"], heron: ["#8e98a8", "#eef0f4", "crest", "longbeak"], crane: ["#eeeef2", "#fff", "crest", "longbeak"], crow: ["#25252e", "#3b3b48", "none", "beak"], raven: ["#1e1e28", "#34343f", "none", "beak"], sparrow: ["#9a7350", "#ecdcc4", "none", "beak"], goose: ["#ecebe6", "#fff", "none", "beak"], duck: ["#e8c64e", "#f5e38e", "none", "beak"], marmot: ["#94744f", "#dcc8a8", "round"], hare: ["#b09a80", "#f1e6d4", "long"], rabbit: ["#d6cabb", "#f7f1e8", "long"], frog: ["#6bb04f", "#cfe8a8", "bulge"], toad: ["#7d8a45", "#cfd29a", "bulge"], cat: ["#8f8378", "#f0e8de", "point"], kitten: ["#d0a070", "#f7ecd8", "point"], dog: ["#b58a58", "#f1e2c8", "flop"], puppy: ["#c79c68", "#f6e8d0", "flop"], wolf: ["#7f8590", "#e3e3e6", "point"], bear: ["#6d4a30", "#c8a680", "round"], deer: ["#b0814f", "#f2e4cc", "antler"], stag: ["#a2733f", "#f0e0c6", "antler"], tortoise: ["#7f9060", "#c9d4a2", "none"], turtle: ["#6f9a6a", "#cfe0ae", "none"], otter: ["#6d5138", "#d8c4a4", "round"], moth: ["#a98d6d", "#e8d8bc", "antenna"], mole: ["#4f4650", "#c8a8a0", "none"], bat: ["#4a4250", "#7d7088", "big"], beaver: ["#7c5532", "#c9a67c", "round"], raccoon: ["#8a8a90", "#ececec", "round", "mask"], lion: ["#d8a24c", "#f6e6c2", "round", "mane"], tiger: ["#e68a2e", "#fff3e0", "round", "stripe"], monkey: ["#7d5a3c", "#e6c8a4", "big"], horse: ["#8a5a36", "#d8b890", "point"], pony: ["#c49a6e", "#efdcc0", "point"], donkey: ["#8d8680", "#dcd6cc", "long"], pig: ["#f0b4ae", "#f9d4cc", "flop"], cow: ["#f0ebe2", "#e8c8c0", "flop"], snake: ["#5f9a58", "#c8e0a0", "none"], lizard: ["#6fa864", "#d0e6a8", "none"], dragon: ["#b0403a", "#f0c080", "horn"], scarecrow: ["#e0c070", "#f5e4b0", "none"], robot: ["#9aa4b4", "#d8dee8", "antenna"] };
function face(mood, ink, x = 150, y = 168, gap = 34) {
  const E = { calm: (cx) => `<ellipse cx="${cx}" cy="${y}" rx="7" ry="9" fill="${ink}"/><circle cx="${cx + 2}" cy="${y - 3}" r="2.4" fill="#fff"/>`, happy: (cx) => `<path d="M${cx - 10} ${y + 2}q10 -13 20 0" stroke="${ink}" stroke-width="4" fill="none" stroke-linecap="round"/>`, sad: (cx) => `<ellipse cx="${cx}" cy="${y + 2}" rx="6.5" ry="8" fill="${ink}"/><circle cx="${cx + 2}" cy="${y - 1}" r="2.4" fill="#fff"/>`, angry: (cx) => `<ellipse cx="${cx}" cy="${y + 2}" rx="6" ry="6.5" fill="${ink}"/>`, shock: (cx) => `<circle cx="${cx}" cy="${y}" r="9.5" fill="#fff" stroke="${ink}" stroke-width="2.5"/><circle cx="${cx}" cy="${y}" r="3" fill="${ink}"/>`, flat: (cx) => `<path d="M${cx - 10} ${y}h20" stroke="${ink}" stroke-width="4" stroke-linecap="round"/>` }[mood] || null, L = x - gap, R = x + gap, B = y - 20;
  const brow = { calm: [0, 0], happy: [-3, 3], sad: [7, -7], angry: [-9, 9], shock: [-5, 5], flat: [2, 2] }[mood] || [0, 0];
  const M = { calm: `<path d="M${x - 10} ${y + 50}q10 6 20 0" stroke="${ink}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`, happy: `<path d="M${x - 16} ${y + 44}q16 20 32 0z" fill="#8a2c36" stroke="${ink}" stroke-width="2.4"/>`, sad: `<path d="M${x - 11} ${y + 54}q11 -10 22 0" stroke="${ink}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`, angry: `<path d="M${x - 14} ${y + 53}q14 -9 28 0" stroke="${ink}" stroke-width="4" fill="none" stroke-linecap="round"/>`, shock: `<ellipse cx="${x}" cy="${y + 50}" rx="8" ry="11" fill="#6e2430" stroke="${ink}" stroke-width="2.4"/>`, flat: `<path d="M${x - 11} ${y + 50}h22" stroke="${ink}" stroke-width="3.4" stroke-linecap="round"/>` }[mood];
  return `${E(L)}${E(R)}<path d="M${L - 13} ${B - brow[0] / 2}L${L + 13} ${B + brow[0] / 2}M${R - 13} ${B + brow[1] / 2}L${R + 13} ${B - brow[1] / 2}" stroke="${ink}" stroke-width="3.6" stroke-linecap="round"/>${M}${mood === "sad" ? `<path d="M${L + 6} ${y + 13}q-5 10 0 14q5 -4 0 -14" fill="#8fd0ff"/>` : ""}${mood === "angry" ? `<path d="M${R + 34} ${y - 58}l11 10m0 -10l-11 10" stroke="#d8344a" stroke-width="4"/>` : ""}`;
}
export const hasAnimal = (sp) => !!ANIMAL[sp];
export const animalSvg = (sp, name, mood, opt) => animal(sp, name, mood, opt);
function animal(sp, name, mood, opt = {}) {
  const [c0, belly, ear, extra] = ANIMAL[sp], c = opt.fur || c0, dark = /crow|raven|bat|mole/.test(sp), ink = dark ? "#f4efe6" : "#1b1a22", cloth = CLOTH[hash(name) % CLOTH.length];
  const E = { point: `<path d="M72 120L58 28L128 76ZM228 120L242 28L172 76Z" fill="${c}"/><path d="M82 96L72 50L112 78ZM218 96L228 50L188 78Z" fill="${belly}"/>`, round: `<circle cx="78" cy="88" r="28" fill="${c}"/><circle cx="222" cy="88" r="28" fill="${c}"/><circle cx="78" cy="88" r="14" fill="${belly}"/><circle cx="222" cy="88" r="14" fill="${belly}"/>`, big: `<circle cx="66" cy="86" r="46" fill="${c}"/><circle cx="234" cy="86" r="46" fill="${c}"/><circle cx="66" cy="86" r="28" fill="${belly}"/><circle cx="234" cy="86" r="28" fill="${belly}"/>`, long: `<ellipse cx="102" cy="42" rx="22" ry="68" fill="${c}"/><ellipse cx="198" cy="42" rx="22" ry="68" fill="${c}"/><ellipse cx="102" cy="44" rx="10" ry="48" fill="${belly}"/><ellipse cx="198" cy="44" rx="10" ry="48" fill="${belly}"/>`, spike: Array.from({ length: 13 }, (_, k) => { const a = Math.PI * (1.02 + k * .08), x = 150 + Math.cos(a) * 92, y = 165 + Math.sin(a) * 96, x2 = 150 + Math.cos(a) * 134, y2 = 165 + Math.sin(a) * 138; return `<path d="M${x - 16} ${y}L${x2} ${y2}L${x + 16} ${y + 4}Z" fill="#6b523c"/>`; }).join(""), horn: `<path d="M104 92C78 40 96 10 70 2C128 2 138 46 128 88ZM196 92C222 40 204 10 230 2C172 2 162 46 172 88Z" fill="#5f4c38"/>`, tuft: `<path d="M78 112L62 44L122 84ZM222 112L238 44L178 84Z" fill="${c}"/>`, crest: `<path d="M160 74C200 40 248 44 276 72C236 66 204 76 180 96Z" fill="#3c4250"/>`, bulge: `<circle cx="96" cy="94" r="30" fill="${c}"/><circle cx="204" cy="94" r="30" fill="${c}"/>`, flop: `<path d="M70 96C34 110 38 190 66 202C84 180 88 136 100 104ZM230 96C266 110 262 190 234 202C216 180 212 136 200 104Z" fill="${c}" stroke="#0002" stroke-width="3"/>`, antler: `<path d="M116 88C100 52 80 46 66 18M92 54L60 58M210 88C200 52 220 46 234 18M208 54L240 58" stroke="#6a523a" stroke-width="9" fill="none" stroke-linecap="round"/>`, antenna: `<path d="M124 82C112 44 88 30 70 26M176 82C188 44 212 30 230 26" stroke="${dark ? "#ddd" : "#3b3128"}" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="70" cy="26" r="7" fill="#e3b04b"/><circle cx="230" cy="26" r="7" fill="#e3b04b"/>`, none: "" }[ear] || "";
  const beak = extra === "longbeak" ? `<path d="M138 196L150 330L164 196Z" fill="#e0a32e" stroke="#7a5510" stroke-width="2"/>` : extra === "beak" ? `<path d="M130 196L150 236L170 196Z" fill="#e8a63a" stroke="#7a5510" stroke-width="2"/>` : `<ellipse cx="150" cy="222" rx="46" ry="34" fill="${belly}"/><ellipse cx="150" cy="204" rx="11" ry="8" fill="#1b1a22"/>`;
  const marks = extra === "mask" ? `<path d="M76 154C100 134 128 150 144 186C118 200 88 194 76 154ZM224 154C200 134 172 150 156 186C182 200 212 194 224 154Z" fill="#2c2420" opacity=".85"/>` : extra === "stripe" ? `<path d="M124 76C122 120 124 150 134 180H166C176 150 178 120 176 76Z" fill="#f4f1ea"/><path d="M92 92C90 130 100 160 112 184M208 92C210 130 200 160 188 184" stroke="#26242a" stroke-width="20" fill="none"/>` : extra === "mane" ? "" : "";
  const mane = extra === "mane" ? `<circle cx="150" cy="170" r="130" fill="#8a4f24"/>` : "";
  const f = opt.face ? opt.face(mood, extra === "mask" ? "#fff" : ink).replace(/<path d="M\d+(?:\.\d+)? \d+(?:\.\d+)?q\d+ -?\d+ \d+ 0z?"[^>]*\/>(?=$)/, "") : face(mood, extra === "mask" ? "#fff" : ink, 150, 170, 40).replace(/<path d="M\d+(\.\d+)? \d+(\.\d+)?q\d+ -?\d+ \d+ 0z?"[^>]*\/>$/, "");
  return `${opt.body ?? `<path d="M26 420C34 330 84 292 150 292C216 292 266 330 274 420Z" fill="${cloth}"/><path d="M120 296L150 340L180 296Z" fill="#f4efe6"/>`}<g transform="${opt.headWrap || ""}">${mane}${E}<ellipse cx="150" cy="170" rx="96" ry="100" fill="${c}"/>${marks}${beak}${f}${opt.overlay || ""}</g>`;
}
function human(name, info, mood) {
  const h = hash(name), r = rng(h), skin = SKIN[h % SKIN.length], hair = HAIRN[info.hair] || HAIRC[(h >>> 4) % HAIRC.length], cloth = CLOTH[(h >>> 8) % CLOTH.length], style = (h >>> 12) % 7, trim = r() > .5 ? "#f4efe6" : "#1b1a22", ink = "#1b1a22";
  const back = [`<path d="M60 170C52 60 248 60 240 170L236 300C210 320 90 320 64 300Z" fill="${hair}"/>`, "", `<path d="M58 170C50 50 250 50 242 170L262 390H38Z" fill="${hair}"/>`, `<circle cx="150" cy="60" r="44" fill="${hair}"/>`, "", `<path d="M62 170C54 70 246 70 238 170L226 250H74Z" fill="${hair}"/>`, `<path d="M60 170C52 60 248 60 240 170L230 260C250 300 262 330 256 370C226 340 214 300 218 260H82C86 300 74 340 44 370C38 330 50 300 70 260Z" fill="${hair}"/>`][style];
  const front = [`<path d="M66 168C60 76 240 76 234 168C214 130 184 112 150 112C116 112 86 130 66 168Z" fill="${hair}"/>`, `<path d="M64 158C62 70 238 70 236 158C212 122 194 124 176 112C150 134 100 124 64 158Z" fill="${hair}"/>`, `<path d="M64 180C56 72 244 72 236 180C226 142 196 118 168 112C150 152 96 146 64 180Z" fill="${hair}"/>`, `<path d="M68 150C74 84 226 84 232 150C196 122 104 122 68 150Z" fill="${hair}"/>`, `<path d="M66 150L74 96L96 116L108 76L130 106L150 66L172 106L194 76L206 116L226 96L234 150C200 122 100 122 66 150Z" fill="${hair}"/>`, `<path d="M64 170C58 74 242 74 236 170L222 140L204 164L190 128L164 156L150 122L126 158L106 130L92 164L78 142Z" fill="${hair}"/>`, `<path d="M66 176C58 72 242 72 234 176C224 132 206 118 186 112C182 138 124 134 112 112C94 120 76 134 66 176Z" fill="${hair}"/>`][style];
  const neck = `<path d="M124 250H176V312L150 330L124 312Z" fill="${skin}"/>`, top = ["coat", "shirt", "hood"][(h >>> 16) % 3];
  const clothes = top === "coat" ? `<path d="M24 420C30 340 84 302 128 296L150 346L172 296C216 302 270 340 276 420Z" fill="${cloth}"/><path d="M128 296L150 346L132 372L104 312ZM172 296L150 346L168 372L196 312Z" fill="${trim}" opacity=".9"/>` : top === "shirt" ? `<path d="M24 420C30 340 84 302 124 296C134 320 166 320 176 296C216 302 270 340 276 420Z" fill="${cloth}"/><path d="M124 296C134 322 166 322 176 296" stroke="${trim}" stroke-width="7" fill="none"/>` : `<path d="M24 420C30 340 80 300 118 288C126 322 174 322 182 288C220 300 270 340 276 420Z" fill="${cloth}"/><path d="M100 290C118 346 182 346 200 290C196 278 186 276 182 288C174 322 126 322 118 288C114 276 104 278 100 290Z" fill="${cloth}" stroke="#0003" stroke-width="3"/>`;
  return `${back}${neck}${clothes}<ellipse cx="72" cy="186" rx="10" ry="16" fill="${skin}"/><ellipse cx="228" cy="186" rx="10" ry="16" fill="${skin}"/><path d="M72 150C72 90 228 90 228 150C230 214 196 270 150 270C104 270 70 214 72 150Z" fill="${skin}"/>${front}${face(mood, ink, 150, 182, 36)}<path d="M150 198l-5 16h9" stroke="#0005" stroke-width="2.6" fill="none"/>`;
}
const cachePo = new Map();
export function portraitSvg(name, info = {}, mood = "calm") {
  const k = `${name}|${info.sp || ""}|${info.hair || ""}|${mood}`; if (cachePo.has(k)) return cachePo.get(k);
  const body = info.sp && ANIMAL[info.sp] ? animal(info.sp, name, mood) : human(name, info, mood), s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 420" width="100%" height="100%" role="img" aria-label="${name.replace(/"/g, "")}">${body}</svg>`;
  cachePo.set(k, s); return s;
}
export const nameColor = (n) => `hsl(${hash(n) % 360} 78% 74%)`;

// --- Merged from vnbranch.js ---
// Hand-written branches for the visual novels. New scenes are added after the story's own text, and each choice
// can leave the original plot, come back to it later, or end somewhere else entirely.
const norm = (s) => String(s || "").replace(/[“”"]/g, "").replace(/’/g, "'").replace(/\s+/g, " ").trim();

export function findStop(story, stops, anchor, last = false) {
  const a = norm(anchor), hit = (s) => norm(story.beats[s.i]?.x).startsWith(a);
  if (last) { for (let k = stops.length - 1; k >= 0; k--) if (hit(stops[k])) return k; return -1; }
  return stops.findIndex(hit);
}

export function applyBranches(story, spec, stops) {
  const canon = stops.length, B = story.beats, ends = [], endIds = new Set();
  Object.assign(story.cast, spec.cast || {});
  const addScene = (lines, from, bg) => {
    const start = stops.length; let on = [];
    lines.forEach((l) => {
      const say = Array.isArray(l), beat = say ? { k: "s", w: l[0], x: l[1], m: l[2] || "calm" } : { k: "n", x: l };
      if (say) { story.cast[l[0]] ||= {}; if (!story.cast[l[0]].hide) on = [l[0], ...on.filter((n) => n !== l[0])].slice(0, 2); }
      B.push(beat); stops.push({ i: B.length - 1, bg: bg || from.bg, cap: "", fade: "", on: [...on], who: say ? l[0] : "", page: "", branch: true });
    });
    return { start, last: stops.length - 1 };
  };
  const choices = (spec.choices || []).map((c) => {
    const k = findStop(story, stops.slice(0, canon), c.after, c.last); if (k < 0) throw new Error("No line: " + c.after);
    const opts = c.opts.map((o) => {
      const out = { t: o.t, set: o.set, need: o.need, not: o.not, main: !!o.main };
      if (o.to) { out.toStop = findStop(story, stops.slice(0, canon), o.to, o.toLast); if (out.toStop < 0) throw new Error("No line: " + o.to); }
      if (o.scene?.length) { const r = addScene(o.scene, stops[k], o.bg); out.start = r.start; const tail = stops[r.last]; if (o.end) tail.end = o.end; else tail.jump = out.toStop ?? k + 1; }
      if (o.end && !endIds.has(o.end.id)) { endIds.add(o.end.id); ends.push({ id: o.end.id, title: o.end.title, kind: o.end.kind, line: o.end.line }); }
      return out;
    });
    return { at: stops[k].i, stop: k, prompt: c.prompt, opts };
  });
  const echoes = new Map();
  for (const e of spec.echoes || []) {
    const k = findStop(story, stops.slice(0, canon), e.after, e.last); if (k < 0) throw new Error("No line: " + e.after);
    const r = addScene(e.scene, stops[k]); stops[r.last].jump = k + 1;
    if (!echoes.has(k)) echoes.set(k, []); echoes.get(k).push({ need: e.need, start: r.start });
  }
  ends.push({ id: "canon", title: spec.canonEnd || "As It Was Written", kind: "The original ending", line: "" });
  return { canon, choices, ends, echoes };
}

export const flagsOf = (G, picks) => { const f = new Set(); for (const c of G.choices) { const o = c.opts[picks[c.at]]; if (o?.set) f.add(o.set); } return f; };

export function availableOptions(graph, picks, choice) {
  const flags = graph ? flagsOf(graph, picks) : new Set();
  return choice.opts.map((option, index) => ({ option, index })).filter(({ option }) =>
    (!option.need || flags.has(option.need)) && (!option.not || !flags.has(option.not)));
}

export function rememberChoice(journal, beat, snapshot, index) {
  const entry = journal[beat];
  return {
    ...journal,
    [beat]: {
      snapshot,
      explored: [...new Set([...(entry?.explored || []), ...(index == null ? [] : [index])])],
    },
  };
}

export function mergeChoiceJournals(local = {}, remote = {}) {
  const merged = { ...local };
  for (const [beat, entry] of Object.entries(remote)) {
    const current = merged[beat];
    merged[beat] = {
      snapshot: !current || entry.snapshot.at > current.snapshot.at ? entry.snapshot : current.snapshot,
      explored: [...new Set([...(current?.explored || []), ...entry.explored])],
    };
  }
  return merged;
}

// --- Merged from vnchar.js ---
// Character art for the visual novels. Every character has their own design (vn-cast.json), and each design
// comes in 7 outfits, 8 expressions and 5 poses.

export const OUTFITS = { casual: "Casual", smart: "Smart", hoodie: "Hoodie", robe: "Robe", uniform: "Campus jacket", apron: "Work apron", coat: "Winter coat", fur: "Fur coat", leather: "Leather", vest: "Sweater vest", cardigan: "Big cardigan", tee: "Graphic tee", bomber: "Bomber jacket", patch: "Patchwork jacket", gown: "Gown", sleeveless: "Sleeveless jacket", longcoat: "Long coat" };
export const MOODS = { calm: "Calm", happy: "Happy", sad: "Sad", angry: "Angry", shock: "Shocked", flat: "Deadpan", smug: "Smug", shy: "Shy" };
export const POSES = { front: "Front", left: "Glance left", right: "Glance right", up: "Chin up", down: "Head down" };
const OLD = "#b9b6b0";
const shadeHex = (hex, k) => { if (!/^#[0-9a-f]{6}$/i.test(hex)) return hex; const n = parseInt(hex.slice(1), 16), f = (v) => Math.max(0, Math.min(255, Math.round(v * k))); return "#" + [f(n >> 16), f((n >> 8) & 255), f(n & 255)].map((v) => v.toString(16).padStart(2, "0")).join(""); };

export function faceSvg(mood, eyeIn = "#1b1a22", ink = "#1b1a22", x = 150, y = 182, gap = 36) {
  const L = x - gap, R = x + gap, B = y - 21, tint = (c) => (Array.isArray(eyeIn) ? eyeIn[c < x ? 0 : 1] : eyeIn);
  const open = (cx, ry = 9) => `<ellipse cx="${cx}" cy="${y}" rx="9" ry="${ry}" fill="#fff"/><ellipse cx="${cx}" cy="${y}" rx="6" ry="${Math.min(ry, 7.6)}" fill="${tint(cx)}"/><circle cx="${cx}" cy="${y}" r="3" fill="#111"/><circle cx="${cx + 2.4}" cy="${y - 3}" r="1.9" fill="#fff"/>`;
  const eyes = { calm: (c) => open(c), happy: (c) => `<path d="M${c - 10} ${y + 2}q10 -13 20 0" stroke="${ink}" stroke-width="4" fill="none" stroke-linecap="round"/>`, sad: (c) => `${open(c, 8)}<path d="M${c - 10} ${y - 8}L${c + 10} ${y - 3}" stroke="${ink}" stroke-width="2.4"/>`, angry: (c) => `${open(c, 6.5)}`, shock: (c) => `<circle cx="${c}" cy="${y}" r="11" fill="#fff" stroke="${ink}" stroke-width="2"/><circle cx="${c}" cy="${y}" r="3.6" fill="${tint(c)}"/>`, flat: (c) => `${open(c, 5)}<path d="M${c - 11} ${y - 5}h22" stroke="${ink}" stroke-width="3.4" stroke-linecap="round"/>`, smug: (c, k) => (k ? `<path d="M${c - 10} ${y}q10 -9 20 0" stroke="${ink}" stroke-width="4" fill="none" stroke-linecap="round"/>` : `${open(c, 6)}<path d="M${c - 11} ${y - 5}h22" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>`), shy: (c) => `<ellipse cx="${c}" cy="${y + 2}" rx="6" ry="7" fill="${tint(c)}"/><circle cx="${c - 2}" cy="${y}" r="1.8" fill="#fff"/>` }[mood] || ((c) => open(c));
  const b = { calm: [0, 0], happy: [-3, 3], sad: [8, -8], angry: [-10, 10], shock: [-6, 6], flat: [2, 2], smug: [-7, 2], shy: [6, -6] }[mood] || [0, 0];
  const m = { calm: `<path d="M${x - 10} ${y + 48}q10 6 20 0" stroke="${ink}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`, happy: `<path d="M${x - 17} ${y + 42}q17 22 34 0z" fill="#8a2c36" stroke="${ink}" stroke-width="2.2"/><path d="M${x - 12} ${y + 44}h24" stroke="#fff" stroke-width="3"/>`, sad: `<path d="M${x - 11} ${y + 53}q11 -10 22 0" stroke="${ink}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`, angry: `<path d="M${x - 15} ${y + 52}q15 -9 30 0" stroke="${ink}" stroke-width="3.8" fill="none" stroke-linecap="round"/>`, shock: `<ellipse cx="${x}" cy="${y + 49}" rx="8" ry="11" fill="#6e2430" stroke="${ink}" stroke-width="2.2"/>`, flat: `<path d="M${x - 11} ${y + 49}h22" stroke="${ink}" stroke-width="3.2" stroke-linecap="round"/>`, smug: `<path d="M${x - 11} ${y + 50}q14 4 24 -7" stroke="${ink}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`, shy: `<path d="M${x - 6} ${y + 48}q3 -3 6 0t6 0" stroke="${ink}" stroke-width="2.8" fill="none" stroke-linecap="round"/>` }[mood] || "";
  return `${eyes(L, 0)}${eyes(R, 1)}<path d="M${L - 13} ${B - b[0] / 2}L${L + 13} ${B + b[0] / 2}M${R - 13} ${B + b[1] / 2}L${R + 13} ${B - b[1] / 2}" stroke="${ink}" stroke-width="3.6" stroke-linecap="round"/>${m}${mood === "sad" ? `<path d="M${L + 6} ${y + 13}q-5 10 0 14q5 -4 0 -14" fill="#8fd0ff"/>` : ""}${mood === "angry" ? `<path d="M${R + 32} ${y - 62}l11 10m0 -10l-11 10" stroke="#d8344a" stroke-width="4"/>` : ""}${mood === "shy" ? `<ellipse cx="${L - 6}" cy="${y + 22}" rx="14" ry="7" fill="#ff7f8f" opacity=".5"/><ellipse cx="${R + 6}" cy="${y + 22}" rx="14" ry="7" fill="#ff7f8f" opacity=".5"/>` : ""}`;
}

function outfitSvg(fit, c, a) {
  const d = shadeHex(c, .72), l = shadeHex(c, 1.2);
  return {
    casual: `<path d="M24 420C30 340 84 302 124 296C134 320 166 320 176 296C216 302 270 340 276 420Z" fill="${c}"/><path d="M124 296C134 322 166 322 176 296" stroke="${a}" stroke-width="7" fill="none"/><path d="M34 384H266" stroke="${a}" stroke-width="10" opacity=".75"/>`,
    smart: `<path d="M24 420C30 340 84 302 128 296L150 352L172 296C216 302 270 340 276 420Z" fill="${c}"/><path d="M128 296L150 352L172 296L164 292H136Z" fill="#f2efe8"/><path d="M144 306h12l4 12l-7 62l-3 8l-3 -8l-7 -62Z" fill="${a}"/><path d="M128 296L150 352L128 392L102 316ZM172 296L150 352L172 392L198 316Z" fill="${d}"/>`,
    hoodie: `<path d="M24 420C30 340 80 300 118 288C126 322 174 322 182 288C220 300 270 340 276 420Z" fill="${c}"/><path d="M98 292C116 352 184 352 202 292C198 276 186 274 182 288C174 322 126 322 118 288C114 274 102 276 98 292Z" fill="${l}" stroke="#0003" stroke-width="3"/><path d="M138 336v34M162 336v34" stroke="${a}" stroke-width="4" stroke-linecap="round"/><path d="M104 420v-30h92v30" fill="${d}"/>`,
    robe: `<path d="M18 420C26 336 84 300 126 294L150 330L174 294C216 300 274 336 282 420Z" fill="${c}"/><path d="M126 294L176 400H150L112 306ZM174 294L124 400H150L188 306Z" fill="${a}"/><path d="M126 294L150 330L174 294" fill="#f2efe8"/><rect x="42" y="392" width="216" height="28" fill="${d}"/>`,
    uniform: `<path d="M24 420C30 340 84 302 126 296L150 342L174 296C216 302 270 340 276 420Z" fill="${c}"/><path d="M126 296L150 342L174 296" fill="#f2efe8"/><path d="M126 296L150 342L120 352L96 316ZM174 296L150 342L180 352L204 316Z" fill="${a}"/><path d="M150 342V420" stroke="${d}" stroke-width="4"/><path d="M196 372l16 -4l4 16q-10 12 -20 4z" fill="${a}" stroke="#f2efe8" stroke-width="1.6"/><path d="M40 370l34 -22M260 370l-34 -22" stroke="${d}" stroke-width="8"/>`,
    apron: `<path d="M24 420C30 340 84 302 124 296C134 320 166 320 176 296C216 302 270 340 276 420Z" fill="${c}"/><path d="M100 420V352L118 300H130L128 340H172L170 300H182L200 352V420Z" fill="${shadeHex(a, 1.15)}"/><rect x="128" y="372" width="44" height="30" rx="5" fill="${shadeHex(a, .85)}"/>`,
    fur: `<path d="M10 420C16 326 76 292 124 288L150 372L176 288C224 292 284 326 290 420Z" fill="${c}"/><path d="M124 288L150 372L176 288" fill="#17151a"/>${[[92, 306], [66, 330], [48, 362], [34, 396], [208, 306], [234, 330], [252, 362], [266, 396], [116, 330], [128, 372], [184, 330], [172, 372], [138, 404], [162, 404]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="19" fill="${shadeHex(c, y % 2 ? .95 : 1)}" stroke="#0001"/>`).join("")}`,
    leather: `<path d="M22 420C28 338 84 300 126 294L150 348L174 294C216 300 272 338 278 420Z" fill="${c}"/><path d="M126 294L150 348L174 294Z" fill="#2c2a30"/><path d="M126 294L150 348L118 372L92 312ZM174 294L150 348L182 372L208 312Z" fill="${shadeHex(c, 1.7)}"/><path d="M150 348V420" stroke="${a}" stroke-width="3" stroke-dasharray="5 3"/><circle cx="104" cy="322" r="3" fill="${a}"/><circle cx="196" cy="322" r="3" fill="${a}"/><path d="M52 372l36 -8M248 372l-36 -8" stroke="${a}" stroke-width="3"/>`,
    vest: `<path d="M24 420C30 340 84 302 124 296C134 320 166 320 176 296C216 302 270 340 276 420Z" fill="#fff8f2"/><path d="M92 310L124 296L150 356L176 296L208 310L216 420H84Z" fill="${c}"/>${[0, 1, 2, 3].map((k) => `<path d="M${96 + k * 3} ${336 + k * 22}l18 12l18 -12l18 12l18 -12l18 12l18 -12" stroke="${shadeHex(c, .86)}" stroke-width="3" fill="none"/>`).join("")}<path d="M122 294L150 316L178 294L170 318L150 332L130 318Z" fill="${a}" stroke="#0002"/>`,
    cardigan: `<path d="M12 420C20 332 78 298 124 292L142 420H12ZM288 420C280 332 222 298 176 292L158 420H288Z" fill="${c}"/><path d="M124 292C134 320 166 320 176 292L158 420H142Z" fill="${a}"/>${[338, 372, 406].map((y) => `<circle cx="136" cy="${y}" r="4.5" fill="${shadeHex(c, .7)}"/>`).join("")}<path d="M40 366v54M260 366v54M64 340v80M236 340v80" stroke="${shadeHex(c, .88)}" stroke-width="3"/>`,
    tee: `<path d="M24 420C30 340 84 302 124 296C134 320 166 320 176 296C216 302 270 340 276 420Z" fill="${c}"/><path d="M124 296C134 322 166 322 176 296" stroke="${shadeHex(c, .8)}" stroke-width="6" fill="none"/><path d="M150 342L170 378L150 414L130 378Z" fill="${a}"/><circle cx="150" cy="378" r="9" fill="${c}"/>`,
    bomber: `<path d="M18 420C26 336 82 300 124 292C134 316 166 316 176 292C218 300 274 336 282 420Z" fill="${c}"/><path d="M118 292C130 324 170 324 182 292L190 304C174 340 126 340 110 304Z" fill="${a}"/><path d="M150 330V420" stroke="${a}" stroke-width="4" stroke-dasharray="3 3"/><path d="M46 346l28 18M254 346l-28 18" stroke="${a}" stroke-width="6"/>`,
    patch: `<path d="M18 420C26 336 82 300 124 292L150 340L176 292C218 300 274 336 282 420Z" fill="${c}"/><path d="M124 292L150 340L176 292Z" fill="#2c2a30"/><g stroke="#0006" stroke-width="2" stroke-dasharray="5 3"><path d="M48 352l42 -14l10 46l-46 12Z" fill="${a}"/><path d="M196 330l50 12l-4 48l-52 -8Z" fill="${shadeHex(c, 1.3)}"/><path d="M112 372l34 -4l4 48h-42Z" fill="${shadeHex(a, .75)}"/><path d="M162 392l42 -2l6 30h-50Z" fill="${a}"/></g>`,
    gown: `<path d="M30 420C38 342 90 310 122 304Q150 326 178 304C210 310 262 342 270 420Z" fill="${c}"/><path d="M122 304Q150 330 178 304" stroke="${a}" stroke-width="7" fill="none"/><path d="M96 380Q150 398 204 380" stroke="${a}" stroke-width="5" fill="none"/><path d="M46 362q26 30 16 58M254 362q-26 30 -16 58" stroke="${shadeHex(c, .88)}" stroke-width="3" fill="none"/>`,
    sleeveless: `<path d="M24 420C30 340 84 302 124 296C134 320 166 320 176 296C216 302 270 340 276 420Z" fill="#d8a07c"/><path d="M88 312L126 294L150 346L174 294L212 312L222 420H78Z" fill="${c}"/><path d="M126 294L150 346L174 294" fill="#1d1c22"/><path d="M150 346V420" stroke="${a}" stroke-width="4"/><path d="M90 372l10 16l-14 6zM210 372l-10 16l14 6z" fill="#1d1c22"/>`,
    longcoat: `<path d="M14 420C22 330 80 296 124 290L150 348L176 290C220 296 278 330 286 420Z" fill="${c}"/><path d="M124 290L150 348L176 290Z" fill="${a}"/><path d="M124 290L150 348L112 384L84 310ZM176 290L150 348L188 384L216 310Z" fill="${shadeHex(c, .82)}"/><path d="M150 348V420" stroke="${shadeHex(c, .62)}" stroke-width="4"/><circle cx="162" cy="376" r="5" fill="${shadeHex(c, .55)}"/>`,
    coat: `<path d="M16 420C22 330 80 298 126 292L150 340L174 292C220 298 278 330 284 420Z" fill="${c}"/><path d="M150 340V420" stroke="${d}" stroke-width="5"/>${[360, 392].map((y) => `<circle cx="138" cy="${y}" r="5" fill="${a}"/><circle cx="162" cy="${y}" r="5" fill="${a}"/>`).join("")}<path d="M104 288C120 322 180 322 196 288L206 310C186 346 114 346 94 310Z" fill="${a}"/><path d="M190 324l10 56l-22 4l-8 -52z" fill="${shadeHex(a, .82)}"/>`,
  }[fit];
}

const hairBack = (s, h) => [`<path d="M60 170C52 60 248 60 240 170L236 300C210 320 90 320 64 300Z" fill="${h}"/>`, "", `<path d="M58 170C50 50 250 50 242 170L262 390H38Z" fill="${h}"/>`, `<circle cx="150" cy="58" r="44" fill="${h}"/>`, "", `<path d="M62 170C54 70 246 70 238 170L226 250H74Z" fill="${h}"/>`, `<path d="M60 170C52 60 248 60 240 170L230 260C250 300 262 330 256 370C226 340 214 300 218 260H82C86 300 74 340 44 370C38 330 50 300 70 260Z" fill="${h}"/>`, `<path d="M214 96C286 110 290 220 256 306C250 262 238 214 212 174Z" fill="${h}"/>`, `<circle cx="42" cy="196" r="44" fill="${h}"/><circle cx="258" cy="196" r="44" fill="${h}"/><path d="M26 226C22 276 32 318 52 340C62 300 72 262 74 222ZM274 226C278 276 268 318 248 340C238 300 228 262 226 222Z" fill="${h}"/>`, `<path d="M54 170C50 66 250 66 246 170C252 214 244 244 226 262H74C56 244 48 214 54 170Z" fill="${h}"/>`, `<circle cx="150" cy="150" r="124" fill="${h}"/>`, `<path d="M208 150C252 188 250 262 232 330C228 346 214 350 206 340C216 290 214 232 196 196Z" fill="${h}"/>${[210, 240, 270, 300].map((y) => `<path d="M${214} ${y}q16 8 28 -2" stroke="${shadeHex(h, .72)}" stroke-width="3" fill="none"/>`).join("")}`][s] || "";
const hairFront = (s, h) => [`<path d="M66 168C60 76 240 76 234 168C214 130 184 112 150 112C116 112 86 130 66 168Z" fill="${h}"/>`, `<path d="M64 158C62 70 238 70 236 158C212 122 194 124 176 112C150 134 100 124 64 158Z" fill="${h}"/>`, `<path d="M64 180C56 72 244 72 236 180C226 142 196 118 168 112C150 152 96 146 64 180Z" fill="${h}"/>`, `<path d="M68 150C74 84 226 84 232 150C196 122 104 122 68 150Z" fill="${h}"/>`, `<path d="M66 150L74 96L96 116L108 76L130 106L150 66L172 106L194 76L206 116L226 96L234 150C200 122 100 122 66 150Z" fill="${h}"/>`, `<path d="M64 170C58 74 242 74 236 170L222 140L204 164L190 128L164 156L150 122L126 158L106 130L92 164L78 142Z" fill="${h}"/>`, `<path d="M66 176C58 72 242 72 234 176C224 132 206 118 186 112C182 138 124 134 112 112C94 120 76 134 66 176Z" fill="${h}"/>`, `<path d="M68 160C66 78 234 78 232 160C204 118 170 110 138 118C112 124 86 136 68 160Z" fill="${h}"/>`, `<path d="M68 166C62 80 238 80 232 166C222 130 184 108 150 128C116 108 78 130 68 166Z" fill="${h}"/>`, `<path d="M62 190C54 76 246 76 238 190C232 150 226 140 214 134H86C74 140 68 150 62 190Z" fill="${h}"/>`, `<path d="M70 150C72 88 228 88 230 150C200 118 100 118 70 150Z" fill="${h}"/>`, `<path d="M72 138C80 96 220 96 228 138C196 118 104 118 72 138Z" fill="${h}" opacity=".78"/>`][s] || "";

const BACK_X = { 12: (h) => `<circle cx="150" cy="62" r="40" fill="${h}"/><path d="M118 44l-16 -16M182 40l18 -14M150 22l2 -18M190 70l18 4" stroke="${h}" stroke-width="7" stroke-linecap="round"/>`, 15: (h) => `<path d="M112 92C112 28 196 22 202 72C206 110 170 122 150 104C176 104 184 78 164 64C142 50 122 72 124 96Z" fill="${h}"/>`, 16: (h) => `<circle cx="150" cy="72" r="24" fill="${h}"/>`, 17: (h) => `<path d="M58 170C50 62 250 62 242 170L240 232L224 214L216 258L198 228H102L84 258L76 214L60 232Z" fill="${h}"/>`, 18: (h) => `<path d="M84 104C20 92 2 176 22 262C30 238 42 226 58 220C50 188 62 150 92 128ZM216 104C280 92 298 176 278 262C270 238 258 226 242 220C250 188 238 150 208 128Z" fill="${h}"/>` };
const FRONT_X = { 12: (h) => `<path d="M66 164C60 76 240 76 234 164C216 128 186 112 150 112C116 112 84 128 66 164Z" fill="${h}"/><path d="M88 128C78 156 80 180 86 196M214 128C224 156 222 180 216 196" stroke="${h}" stroke-width="5" fill="none" stroke-linecap="round"/>`, 13: (h) => `<path d="M72 170C70 120 78 104 92 96L96 150Z" fill="${shadeHex(h, 1.7)}" opacity=".7"/><path d="M228 170C230 120 222 104 208 96L204 150Z" fill="${shadeHex(h, 1.7)}" opacity=".7"/><path d="M88 132C82 72 216 66 214 124C196 104 168 136 128 128C112 126 98 128 88 132Z" fill="${h}"/>`, 14: (h) => `<path d="M72 152C74 86 226 86 228 152C204 122 96 122 72 152Z" fill="${h}"/>`, 15: (h) => `<path d="M68 164C62 78 238 78 232 164C216 124 188 108 160 110C124 112 92 128 68 164Z" fill="${h}"/>`, 16: (h) => `<path d="M72 150C76 84 224 84 228 150C204 112 96 112 72 150Z" fill="${h}"/><path d="M150 92V116M116 98l8 22M184 98l-8 22" stroke="${shadeHex(h, .8)}" stroke-width="2"/>`, 17: (h) => `<path d="M64 170C58 76 242 76 236 170L224 138L212 170L196 126L176 156L160 118L140 158L120 124L104 166L90 134L78 168Z" fill="${h}"/>`, 18: (h) => `<path d="M68 158C64 76 236 76 232 158C216 134 196 136 178 126C156 142 110 138 68 158Z" fill="${h}"/><circle cx="82" cy="112" r="9" fill="#fff8"/><circle cx="218" cy="112" r="9" fill="#fff8"/>`, 19: (h) => `<path d="M70 178C66 156 72 142 80 134C78 152 82 168 86 182ZM230 178C234 156 228 142 220 134C222 152 218 168 214 182Z" fill="${h}"/><path d="M112 112q16 -10 36 -8" stroke="#fff6" stroke-width="6" stroke-linecap="round" fill="none"/>` };
const hairB = (s, h) => (s >= 12 ? BACK_X[s]?.(h) || "" : hairBack(s, h)), hairF = (s, h) => (s >= 12 ? FRONT_X[s]?.(h) || "" : hairFront(s, h));
function acc(list, h, a, y = 182, gap = 36) {
  const x = 150, L = x - gap, R = x + gap, o = { top: "", under: "" };
  for (const k of list || []) {
    if (k === "glasses") o.top += `<g fill="#ffffff22" stroke="#1b1a22" stroke-width="3.4"><rect x="${L - 18}" y="${y - 14}" width="36" height="28" rx="6"/><rect x="${R - 18}" y="${y - 14}" width="36" height="28" rx="6"/><path d="M${L + 18} ${y - 2}h${2 * gap - 36}"/></g>`;
    if (k === "round") o.top += `<g fill="#ffffff22" stroke="${a}" stroke-width="3.4"><circle cx="${L}" cy="${y}" r="17"/><circle cx="${R}" cy="${y}" r="17"/><path d="M${L + 17} ${y - 2}h${2 * gap - 34}"/></g>`;
    if (k === "eyepatch") o.top += `<ellipse cx="${L}" cy="${y}" rx="17" ry="15" fill="#17151a"/><path d="M${L - 16} ${y - 7}L${R + 40} ${y - 44}M${L - 16} ${y + 3}L64 ${y + 4}" stroke="#17151a" stroke-width="3"/>`;
    if (k === "earrings") o.top += `<circle cx="72" cy="208" r="6" fill="${a}"/><circle cx="228" cy="208" r="6" fill="${a}"/>`;
    if (k === "freckles") o.top += [-48, -40, -32, 32, 40, 48].map((d, i) => `<circle cx="${x + d}" cy="${y + 20 + (i % 2) * 5}" r="1.9" fill="#7a4a2c" opacity=".75"/>`).join("");
    if (k === "scar") o.top += `<path d="M${R + 4} ${y - 30}L${R - 6} ${y + 26}M${R - 8} ${y - 12}l14 3M${R - 11} ${y + 6}l14 3" stroke="#8a3a3a" stroke-width="2.6"/>`;
    if (k === "beard") o.top += `<path d="M84 214C92 278 208 278 216 214C204 236 188 226 174 224C160 232 140 232 126 224C112 226 96 236 84 214Z" fill="${shadeHex(h, .92)}"/>`;
    if (k === "moustache") o.top += `<path d="M122 ${y + 40}Q136 ${y + 28} 150 ${y + 37}Q164 ${y + 28} 178 ${y + 40}Q164 ${y + 46} 150 ${y + 42}Q136 ${y + 46} 122 ${y + 40}Z" fill="${shadeHex(h, .9)}"/>`;
    if (k === "bow") o.top += `<path d="M206 92L232 72V116ZM206 92L180 72V116Z" fill="${a}"/><circle cx="206" cy="94" r="7" fill="${shadeHex(a, .75)}"/>`;
    if (k === "headband") o.top += `<path d="M68 132Q150 72 232 132" stroke="${a}" stroke-width="11" fill="none"/>`;
    if (k === "beanie") o.top += `<path d="M64 136C62 42 238 42 236 136Z" fill="${a}"/><rect x="58" y="122" width="184" height="24" rx="10" fill="${shadeHex(a, .76)}"/>`;
    if (k === "cap") o.top += `<path d="M68 128C68 52 232 52 232 128Z" fill="${a}"/><path d="M60 128H258Q250 146 214 142H68Z" fill="${shadeHex(a, .72)}"/>`;
    if (k === "flower") o.top += `<g transform="translate(92 106)">${[0, 72, 144, 216, 288].map((r) => `<ellipse transform="rotate(${r})" cy="-9" rx="6" ry="9" fill="${a}"/>`).join("")}<circle r="5" fill="#ffe28a"/></g>`;
    if (k === "hairpin") o.top += `<path d="M196 108L226 94" stroke="${a}" stroke-width="6" stroke-linecap="round"/><circle cx="228" cy="93" r="6" fill="#ffe28a"/>`;
    if (k === "sunglasses") o.top += `<g transform="translate(0 -66)"><rect x="${L - 20}" y="${y - 12}" width="38" height="22" rx="9" fill="#17151a"/><rect x="${R - 18}" y="${y - 12}" width="38" height="22" rx="9" fill="#17151a"/><path d="M${L + 18} ${y - 4}h${2 * gap - 36}" stroke="#17151a" stroke-width="4"/></g>`;
    if (k === "bags") o.top += `<path d="M${L - 11} ${y + 12}q11 6 22 0M${R - 11} ${y + 12}q11 6 22 0" stroke="#6a4a5a" stroke-width="2.6" fill="none" opacity=".7"/>`;
    if (k === "gaunt") o.top += `<path d="M92 196q10 34 30 46M208 196q-10 34 -30 46" stroke="#0004" stroke-width="5" fill="none"/>`;
    if (k === "tooth") o.top += `<rect x="156" y="${y + 45}" width="7" height="7" rx="1.5" fill="#e8c23a" stroke="#7a5a10" stroke-width=".8"/>`;
    if (k === "browcut") o.top += `<path d="M${R + 1} ${y - 30}l5 16" stroke="#d8a07c" stroke-width="5"/>`;
    if (k === "headphones") o.top += `<path d="M62 180C52 60 248 60 238 180" stroke="#c8ccd6" stroke-width="9" fill="none"/><rect x="50" y="164" width="26" height="50" rx="12" fill="#a8adb8" stroke="#6b6d78" stroke-width="2"/><rect x="224" y="164" width="26" height="50" rx="12" fill="#a8adb8" stroke="#6b6d78" stroke-width="2"/>`;
    if (k === "circlet") o.top += `<path d="M72 134Q150 104 228 134" stroke="#d4a11e" stroke-width="7" fill="none"/><path d="M150 96l11 22h-22z" fill="#d4a11e"/><circle cx="150" cy="114" r="5" fill="#1fa866"/>`;
    if (k === "strawhat") o.top += `<ellipse cx="150" cy="132" rx="146" ry="26" fill="#e2c67c" stroke="#a8843c" stroke-width="2"/><path d="M84 128C84 60 216 60 216 128Z" fill="#ecd492" stroke="#a8843c" stroke-width="2"/><path d="M85 118Q150 134 215 118" stroke="${a}" stroke-width="8" fill="none"/>`;
    if (k === "chain") o.under += `<path d="M116 300Q150 352 184 300" stroke="${a}" stroke-width="4" stroke-dasharray="5 3" fill="none"/><rect x="144" y="326" width="12" height="18" rx="2" fill="${a}"/>`;
    if (k === "ring") o.under += `<circle cx="150" cy="338" r="7" fill="none" stroke="#d8dce4" stroke-width="3"/><path d="M126 298L148 332M174 298L152 332" stroke="#d8dce4" stroke-width="1.4"/>`;
    if (k === "badge") o.under += `<rect x="182" y="348" width="46" height="24" rx="3" fill="#fff" stroke="${a}" stroke-width="2"/><path d="M188 356h34M188 364h22" stroke="#555" stroke-width="2"/>`;
    if (k === "gasmask") o.under += `<g transform="translate(150 322)"><path d="M-34 -16Q0 -28 34 -16L24 22Q0 34 -24 22Z" fill="#3c3d36" stroke="#1d1c1a" stroke-width="2"/><circle cx="-15" cy="-6" r="8" fill="#8fa6a0"/><circle cx="15" cy="-6" r="8" fill="#8fa6a0"/><circle cy="14" r="10" fill="#6b6c62"/></g>`;
    if (k === "bandolier") o.under += `<path d="M72 330L222 420" stroke="#3b2a1a" stroke-width="18"/>${[0, 1, 2, 3, 4].map((n) => `<rect x="${88 + n * 24}" y="${328 + n * 15}" width="12" height="22" rx="3" fill="#a8adb8" transform="rotate(30 ${94 + n * 24} ${339 + n * 15})"/>`).join("")}`;
    if (k === "satchel") o.under += `<path d="M204 308L84 420" stroke="#7a4f28" stroke-width="11"/>`;
    if (k === "sash") o.under += `<path d="M88 318L214 420H176L62 340Z" fill="#e9e6df" stroke="${a}" stroke-width="3"/>`;
    if (k === "bandage") o.under += `<g transform="translate(50 392) rotate(-14)"><rect x="-24" y="-13" width="50" height="26" rx="7" fill="#f0eadc" stroke="#b8ad94" stroke-width="2"/><path d="M-12 -13v26M2 -13v26M14 -13v26" stroke="#c9bfa8" stroke-width="2"/></g>`;
    if (k === "choker") o.under += `<path d="M122 286Q150 304 178 286" stroke="#17151a" stroke-width="9" fill="none"/><circle cx="150" cy="300" r="5" fill="${a}"/>`;
    if (k === "scarf") o.under += `<path d="M106 280C122 316 178 316 194 280L206 304C186 340 114 340 94 304Z" fill="${a}"/><path d="M180 322l10 58l-22 4l-8 -54z" fill="${shadeHex(a, .82)}"/>`;
  }
  return o;
}
const overlayTop = (k, c, a, h) => ({ pumpkin: `<path d="M150 92c-6 -22 4 -34 20 -40l6 12c-10 4 -14 14 -12 28z" fill="#4f7a2a"/><ellipse cx="150" cy="182" rx="112" ry="96" fill="#e8842a"/><path d="M150 88C112 120 112 244 150 276C188 244 188 120 150 88ZM94 104C56 134 56 232 94 262M206 104C244 134 244 232 206 262" fill="none" stroke="#b85a14" stroke-width="4"/><path d="M92 178l24 -32l24 32zM160 178l24 -32l24 32z" fill="#2a1608"/><path d="M88 212l20 10l14 -10l14 12l14 -12l14 12l14 -12l14 10l20 -10c-6 34 -34 46 -62 46s-56 -12 -62 -46z" fill="#2a1608"/>`, demon: `<path d="M92 112C70 78 74 46 96 26C98 62 112 84 126 98ZM208 112C230 78 226 46 204 26C202 62 188 84 174 98Z" fill="#2a1a22" stroke="${a}" stroke-width="2"/>`, angel: `<ellipse cx="150" cy="44" rx="58" ry="13" fill="none" stroke="#ffe28a" stroke-width="7"/>`, reaper: `<path d="M50 300C34 150 76 44 150 44C224 44 266 150 250 300C238 214 220 142 150 132C80 142 62 214 50 300Z" fill="${shadeHex(c, .9)}"/>`, witch: `<path d="M56 130L260 118C232 106 214 92 196 54C182 22 158 10 128 8C148 28 134 52 118 80C106 102 86 118 56 130Z" fill="${shadeHex(c, .85)}"/><path d="M102 116L212 108" stroke="${a}" stroke-width="10"/>`, elf: `<path d="M72 178L26 138L76 212ZM228 178L274 138L224 212Z" fill="currentColor"/>`, siren: `<path d="M64 196L20 168L30 208L16 228L66 224ZM236 196L280 168L270 208L284 228L234 224Z" fill="${a}" opacity=".85"/>`, android: `<path d="M196 150h32M206 150v42h22M92 214h-20" stroke="#6fe8ff" stroke-width="3"/><circle cx="196" cy="150" r="4" fill="#6fe8ff"/>` })[k] || "";

export const outfitFor = (d, bg = "", on = true) => { if (!on || d.lock) return d.f || "casual"; const [p, , w] = bg.split(":"); if (w === "snow" || w === "rain") return "coat"; if (p === "classroom" || p === "library") return d.f === "robe" ? "robe" : "uniform"; if (p === "office" || p === "hospital") return "smart"; if (p === "castle") return "robe"; return d.f || "casual"; };
export const poseFor = (mood, n = 0) => ({ shock: "up", sad: "down", shy: "down", smug: "up" })[mood] || ["front", "front", "left", "front", "right"][n % 5];

const cache = new Map();
export function characterSvg(name, d, mood = "calm", { outfit, pose = "front" } = {}) {
  const fit = OUTFITS[outfit] ? outfit : d.f || "casual", key = `${name}|${JSON.stringify(d)}|${mood}|${fit}|${pose}`; if (cache.has(key)) return cache.get(key);
  const rot = { front: "", left: "rotate(-5 150 270)", right: "rotate(5 150 270)", up: "rotate(-2 150 270) translate(0 -6)", down: "rotate(2 150 270) translate(0 7)" }[pose] || "", safe = String(name).replace(/["<>&]/g, ""), body = outfitSvg(fit, d.c, d.a);
  let inner;
  if (d.k === "pitcher") {
    const lid = (x, y, s, r) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M-34 -30C-44 20 -28 56 0 58C28 56 44 20 34 -30Z" fill="${d.c}"/><path d="M-16 -26C-20 14 -12 40 -4 50M16 -26C20 14 12 40 4 50" stroke="#5e1020" stroke-width="3" fill="none"/><ellipse cy="-30" rx="36" ry="13" fill="#2a0a12"/><path d="M-36 -30a36 13 0 0 0 72 0" fill="none" stroke="#f2c2b0" stroke-width="5" stroke-dasharray="3 4"/><path d="M-32 -36C-30 -74 30 -74 32 -36C14 -46 -14 -46 -32 -36Z" fill="#a83446" stroke="#5e1020" stroke-width="2"/></g>`;
    inner = `<path d="M60 420C70 372 110 350 150 350C190 350 230 372 240 420Z" fill="#5a3a24"/><path d="M70 408C100 386 200 386 230 408" stroke="#3f7a3a" stroke-width="16" fill="none"/><g transform="${rot}">${lid(62, 280, .86, -18)}${lid(238, 280, .86, 18)}${lid(96, 160, .78, -10)}${lid(204, 160, .78, 10)}${lid(150, 322, .92, 0)}${lid(150, 196, 1.28, 0)}<g transform="translate(0 42)">${faceSvg(mood, "#f6e6a8", "#fff0d8", 150, 170, 22)}</g></g>`;
  } else
  if (d.sp && hasAnimal(d.sp)) {
    const a = acc((d.x || []).filter((k) => !["beard", "moustache", "beanie", "cap", "headband", "freckles"].includes(k)), d.c, d.a, 170, 40);
    const glass = d.k === "glasscat"; inner = animalSvg(d.sp, name, mood, { fur: d.fur, body: d.bare ? `<rect x="108" y="236" width="84" height="84" fill="${d.c}"/><path d="M56 420C62 340 104 292 150 292C196 292 238 340 244 420Z" fill="${d.c}"/><path d="M70 400q18 -30 36 -8M194 392q18 -22 36 8" stroke="${d.a}" stroke-width="5" fill="none"/>` : glass ? `<path d="M56 420C62 340 104 292 150 292C196 292 238 340 244 420Z" fill="#cfe9f2" opacity=".72" stroke="#fff" stroke-width="2"/><path d="M104 330l26 20l-8 30l24 22M196 326l-22 26l14 24" stroke="#e3b84a" stroke-width="3.4" fill="none"/><path d="M150 332c-14 -16 -34 2 -18 20l18 18l18 -18c16 -18 -4 -36 -18 -20z" fill="#d4163c" stroke="#ff8fa6"/><path d="M142 338l10 14l-4 12" stroke="#e3b84a" stroke-width="2" fill="none"/>` : body + a.under, headWrap: rot, overlay: (d.bare ? `<path d="M116 82q6 -34 22 -14q8 -34 24 -4q18 -24 22 18z" fill="#d8342c"/><path d="M142 238q8 26 16 0z" fill="#d8342c"/>` : "") + (glass ? `<g fill="#f08fb8" stroke="#c8508a" stroke-width="1.5" opacity=".92">${[[116, 108], [142, 94], [170, 100], [190, 120], [128, 128], [158, 122]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="15"/>`).join("")}</g><ellipse cx="118" cy="104" rx="22" ry="9" fill="#fff" opacity=".35" transform="rotate(-24 118 104)"/>` : "") + a.top, face: (m, ink) => faceSvg(m, d.e && ink !== "#fff" ? d.e : ink === "#fff" ? "#2a2420" : "#1b1a22", ink, 150, 170, 40) });
  } else {
    const skin = d.wax ? "#dfd4a8" : SKIN[d.sk % SKIN.length], hair = d.o ? OLD : d.h, a = acc(d.x, hair, d.a), ghost = d.k === "ghost", tone = d.k === "vampire" ? shadeHex(SKIN[0], .98) : ghost ? "#dfe8f6" : d.k === "android" ? "#c9d2de" : skin;
    const gid = `hg${name.replace(/\W/g, "")}`, paint = d.h2 ? `url(#${gid})` : hair, patch = d.k === "patchwork"; inner = `${d.h2 ? `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset=".15" stop-color="${hair}"/><stop offset=".9" stop-color="${d.h2}"/></linearGradient></defs>` : ""}${hairB(d.st, paint)}${patch ? ["#f2c030", "#3f7fd0", "#2fa868", "#e0562a", "#a855f7"].map((col, q) => `<path d="M${70 + q * 40} 96Q${60 + q * 42} 200 ${48 + q * 50} 310" stroke="${col}" stroke-width="9" fill="none" stroke-linecap="round"/>`).join("") : ""}<path d="M124 250H176V312L150 330L124 312Z" fill="${shadeHex(tone, .92)}"/>${body}${a.under}<g transform="${rot}"><g color="${tone}">${d.k === "elf" ? overlayTop("elf", d.c, d.a, hair) : ""}</g><ellipse cx="72" cy="190" rx="10" ry="16" fill="${tone}"/><ellipse cx="228" cy="190" rx="10" ry="16" fill="${tone}"/><path d="M72 150C72 90 228 90 228 150C230 214 196 270 150 270C104 270 70 214 72 150Z" fill="${tone}"/>${d.o ? `<path d="M108 222q8 5 16 2M176 224q8 3 16 -2M116 146q34 -8 68 0" stroke="#0003" stroke-width="2.2" fill="none"/>` : ""}${patch ? `<path d="M74 150L128 142L134 206L80 214Z" fill="#f7c8d8"/><path d="M170 226L224 196L214 250L176 262Z" fill="#bfe0ff"/><path d="M74 150L128 142L134 206L80 214ZM170 226L224 196L214 250L176 262Z" fill="none" stroke="#333" stroke-width="1.6" stroke-dasharray="4 3"/>` : ""}${hairF(d.st, paint)}${faceSvg(mood, d.e)}${patch ? [114, 186].map((bx) => `<circle cx="${bx}" cy="182" r="14" fill="#2c5aa8" stroke="#17305e" stroke-width="2"/>${[-4, 4].flatMap((q) => [-4, 4].map((v) => `<circle cx="${bx + q}" cy="${182 + v}" r="1.8" fill="#0c1a38"/>`)).join("")}`).join("") : ""}<path d="M150 198l-5 16h9" stroke="#0005" stroke-width="2.6" fill="none"/>${d.k === "vampire" ? `<path d="M138 232l4 10l4 -9M154 233l4 9l4 -10" fill="#fff"/>` : ""}${a.top}${d.k !== "elf" ? overlayTop(d.k, d.c, d.a, hair) : ""}</g>`;
    if (ghost) inner = `<g opacity=".82">${inner}</g>`;
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 420" width="100%" height="100%" role="img" aria-label="${safe}">${inner}</svg>`;
  if (cache.size > 900) cache.clear(); cache.set(key, svg); return svg;
}

// --- Merged from vnchoices.js ---
// Choices for the visual novels. Each story's full text always plays. Your choices decide who you stand with,
// which of their earlier lines come back to you, and which of the story's endings you reach.
const seedOf = hash;
const clean = (x) => String(x || "").replace(/^[“"]|[”"]$/g, "").trim();
const quotable = (x) => { const t = clean(x); return t.length >= 18 && t.length <= 175 && !/\b(?:fuck\w*|sex\w*|naked|cock|pussy|tits|cum|orgasm\w*)\b/i.test(t); };
export const STANCES = {
  hope: { label: "Hope it turns out all right", title: "The Bright Reading", line: "You kept hoping, all the way through. This is the line you carried out with you:" },
  wary: { label: "Brace for something worse", title: "The Long Shadow", line: "You never quite let your guard down. This is the line that stayed with you:" },
  curious: { label: "Look closer", title: "The Open Question", line: "You kept looking under things. This is the question you left with:" },
  watch: { label: "Hang back and watch", title: "The Witness", line: "You stayed out of it and saw everything. This is how you remember it:" },
};
const ASIDE = {
  hope: ["You let yourself believe it might be all right.", "Something in you leans toward the light of it.", "It could still go well. You decide to think so.", "You hold on to the good version of this for a little longer."],
  wary: ["You've read enough stories to know this feeling.", "Something about this sits wrong, and you keep it close.", "You make a note of the exits.", "You don't relax. Not yet."],
  curious: ["You look again, more slowly. There's more here than the first glance gave you.", "You turn the moment over, looking for the seam.", "A small detail snags on you. You keep it for later.", "You start to wonder who hasn't said what."],
  watch: ["You say nothing, and you miss nothing.", "You stay where you are and let it happen.", "Nobody is looking at you. That suits you.", "You keep your hands in your pockets and your eyes open."],
};
const PROMPTS = { many: ["Who do you stay with?", "Whose side are you on right now?", "Who do you believe?", "Who are you watching?", "Who do you follow from here?"], one: ["What do you make of {n}?", "Do you believe {n}?", "How do you feel about {n} right now?"], none: ["How does this feel to you?", "Where do you think this is going?", "What do you do with this moment?"] };

export function buildChoices(story, id, isOff = () => false) {
  const B = story.beats, stops = []; B.forEach((b, i) => { if (b.k === "s" || b.k === "n") stops.push(i); }); const n = stops.length; if (n < 12) return [];
  const want = Math.max(4, Math.min(16, Math.round(n / 65))), seed = seedOf(id), pick = (l, k) => l[(seed + k * 7) % l.length];
  // natural places: the last line before a new chapter or scene
  const natural = []; stops.forEach((bi, k) => { const nx = stops[k + 1]; if (nx == null) return; for (let j = bi + 1; j < nx; j++) if (B[j].k === "c" || (B[j].k === "b" && B[j].cap)) { natural.push(k); break; } });
  const lo = Math.ceil(n * .06), hi = Math.floor(n * .97), used = [], gap = Math.max(3, Math.floor(n / (want * 2.2)));
  for (let t = 1; t <= want; t++) { const target = Math.round((t / (want + 1)) * n); let best = natural.filter((k) => k >= lo && k <= hi && !used.some((u) => Math.abs(u - k) < gap)).sort((a, b) => Math.abs(a - target) - Math.abs(b - target))[0]; if (best == null || Math.abs(best - target) > n / want) { best = target; for (let d = 0; d < 12; d++) { const k = target + d; if (k < n && /\?[”"]?$/.test(B[stops[k]].x)) { best = k; break; } } } if (best >= lo && best <= hi && !used.some((u) => Math.abs(u - best) < gap)) used.push(best); }
  used.sort((a, b) => a - b);
  return used.map((k, idx) => {
    const counts = {}; for (let j = Math.max(0, k - 45); j <= k; j++) { const w = B[stops[j]].w; if (w && !/ And /.test(w) && !isOff(w)) counts[w] = (counts[w] || 0) + 1; }
    const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 3).map((x) => x[0]), memory = (name) => { for (let j = k - 3; j >= 0; j--) { const b = B[stops[j]]; if (b.w === name && quotable(b.x)) return `You remember what ${name} said: “${clean(b.x)}”`; } return `You keep ${name} in the corner of your eye.`; };
    let prompt, opts;
    if (top.length >= 2) { prompt = pick(PROMPTS.many, idx); opts = [...top.map((name) => ({ t: `${pick(["Stay close to", "Side with", "Listen to"], idx)} ${name}`, who: name, aside: memory(name) })), { t: STANCES.watch.label, st: "watch", aside: pick(ASIDE.watch, idx) }]; }
    else if (top.length === 1) { const name = top[0]; prompt = pick(PROMPTS.one, idx).replace("{n}", name); opts = [{ t: `Trust ${name}`, who: name, aside: memory(name) }, { t: `Don't trust ${name} yet`, st: "wary", aside: pick(ASIDE.wary, idx) }, { t: STANCES.curious.label, st: "curious", aside: pick(ASIDE.curious, idx) }]; }
    else { prompt = pick(PROMPTS.none, idx); opts = ["hope", "wary", "curious", "watch"].map((s) => ({ t: STANCES[s].label, st: s, aside: pick(ASIDE[s], idx) })); }
    return { at: stops[k], prompt, opts };
  });
}

const bestLine = (story, test, from = .35) => { const B = story.beats, start = Math.floor(B.length * from); let found = ""; for (let i = B.length - 1; i >= start; i--) { const b = B[i]; if ((b.k === "s" || b.k === "n") && quotable(b.x) && test(b)) { found = clean(b.x); break; } } return found; };
export function allEndings(story, choices) {
  const out = [], names = new Set(); for (const c of choices) for (const o of c.opts) if (o.who) names.add(o.who);
  const lines = {}; for (const b of story.beats) if (b.w) lines[b.w] = (lines[b.w] || 0) + 1;
  for (const n of [...names].sort((a, b) => (lines[b] || 0) - (lines[a] || 0)).slice(0, 6)) out.push({ id: "c:" + n, who: n, title: `${n}'s Ending` });
  const st = new Set(choices.flatMap((c) => c.opts.map((o) => o.st).filter(Boolean))); for (const s of ["hope", "wary", "curious", "watch"]) if (st.has(s)) out.push({ id: "s:" + s, st: s, title: STANCES[s].title });
  return out;
}
export function endingFor(story, choices, picks) {
  const all = allEndings(story, choices); if (!all.length) return null; const tally = {}; let last = null;
  for (const c of choices) { const o = c.opts[picks[c.at]]; if (!o) continue; const key = o.who ? "c:" + o.who : "s:" + o.st; tally[key] = (tally[key] || 0) + 1; last = key; }
  const known = Object.entries(tally).filter(([k]) => all.some((e) => e.id === k)).sort((a, b) => b[1] - a[1] || (a[0] === last ? -1 : b[0] === last ? 1 : 0));
  const e = all.find((x) => x.id === known[0]?.[0]) || all.find((x) => x.st === "watch") || all[0];
  if (e.who) { const q = bestLine(story, (b) => b.w === e.who && b.m !== "calm") || bestLine(story, (b) => b.w === e.who, 0) || clean(story.beats.filter((b) => b.w === e.who).at(-1)?.x).slice(0, 175); return { ...e, intro: `You stayed closest to ${e.who}. This is the line you carried out of the story:`, quote: q, tally }; }
  const test = { hope: (b) => b.m === "happy", wary: (b) => b.m === "sad" || b.m === "shock" || b.m === "angry", curious: (b) => /\?[”"]?$/.test(b.x), watch: (b) => b.k === "n" }[e.st];
  return { ...e, intro: STANCES[e.st].line, quote: bestLine(story, test) || bestLine(story, () => true, 0) || clean(story.beats.filter((b) => (b.k === "s" || b.k === "n") && b.x.length > 3).at(-1)?.x).slice(0, 175), tally };
}

// --- Merged from vnparse.js ---
// Turns any Kitsune story (prose or screenplay) into a visual novel: chapters, scenes, who is speaking,
// how they feel and where they are. No browser APIs here, so every story can be checked automatically.
const MAX = 235;
export function chunks(text, max = MAX) {
  const t = text.replace(/\s+/g, " ").trim(); if (!t) return []; if (t.length <= max) return [t];
  const parts = t.match(/[^.!?…]+(?:[.!?…]+["”’)\]]*\s*|$)/g) || [t], out = []; let cur = "";
  const push = (s) => { if (s.trim()) out.push(s.trim()); };
  for (let p of parts) {
    while (p.length > max) { let cut = p.lastIndexOf(", ", max); if (cut < max * .45) cut = p.lastIndexOf(" ", max); if (cut < 1) cut = max; if (cur) { push(cur); cur = ""; } push(p.slice(0, cut + 1)); p = p.slice(cut + 1); }
    if ((cur + p).length > max) { push(cur); cur = p; } else cur += p;
  }
  push(cur); return out;
}

const PLACES = [
  ["void", /\bbackrooms?\b|level \d|liminal|fluorescent|yellow (?:hall|room|wall|carpet)|endless (?:hall|corridor)|\bthe void\b|nothingness|heat death|afterlife|limbo/i],
  ["lighthouse", /lighthouse|beacon\b/i], ["train", /\btrain\b|carriage|railway|sleeper car|platform\b|subway|\bmetro\b/i],
  ["sea", /\bsea\b|\bocean\b|\bbeach\b|\bshore\b|\bharbou?r\b|jetty|\bdock|\bferry\b|\bboat\b|\bship\b|\bstrait\b|\blake\b|\bcoast\b|\bpier\b/i],
  ["market", /night market|\bmarket\b|\bstall\b|\bbazaar\b|festival|carnival|fairground/i], ["library", /\blibrary\b|bookshop|bookstore|archives?\b|bindery|\bshelves\b/i],
  ["classroom", /classroom|\bclass\b|lecture|\bschool\b|university|campus|\bdorm|quad\b|academy|auditorium/i], ["hospital", /hospital|\bward\b|infirmary|morgue|clinic|\bmedical\b|operating (?:room|theat)/i],
  ["cafe", /tea shop|\bcaf[eé]\b|diner|\bbar\b|\bpub\b|restaurant|kitchen|bakery|dining|cafeteria|\bcounter\b/i], ["office", /\boffice\b|post office|boardroom|headquarters|\blab\b|laborator|server room|control room|bureau|mortality services/i],
  ["castle", /castle|palace|throne|emerald city|cathedral|\bchurch\b|\bchapel\b|temple|shrine|\bhell\b|tower\b|\bgate\b/i], ["street", /\bstreet\b|\broad\b|alley|\bcity\b|\btown\b|sidewalk|parking|\bcar\b|highway|rooftop|\bpark\b|stadium|\bfield\b/i],
  ["forest", /forest|\bwoods?\b|\btrees?\b|garden|marsh|swamp|meadow|orchard|jungle|poppy|\bfarm\b/i], ["mountain", /mountain|\bpass\b|\bcliff|\bpeak\b|summit|\bhill\b|valley|tunnel|\bcave\b|desert/i],
  ["room", /\bbedroom\b|apartment|penthouse|living room|\bhouse\b|cottage|attic|basement|\broom\b|hallway|corridor|stairwell|\bstairs\b|\bcottage\b|\bhome\b/i],
];
export function placeOf(text, prev = "room") { for (const [k, re] of PLACES) if (re.test(text)) return k; return prev; }
const timeOf = (s, prev = "day") => /\bnight|midnight|\b2 ?a\.?m|\bdark\b|moon|stars?\b/i.test(s) ? "night" : /dusk|sunset|evening|twilight/i.test(s) ? "dusk" : /dawn|sunrise|first light/i.test(s) ? "dawn" : /\bday\b|morning|noon|afternoon|sunlight/i.test(s) ? "day" : prev;
const weatherOf = (s, prev = "") => /\bsnow|blizzard|frost|\bice\b/i.test(s) ? "snow" : /\brain|storm|downpour|drizzle/i.test(s) ? "rain" : /\binferno|in flames|engulfed|ablaze|bonfire|burning (?:building|house|city)/i.test(s) ? "embers" : /\bclear\b|sunny/i.test(s) ? "" : prev;
export function moodOf(t, note = "") {
  const s = `${note} ${t}`;
  if (/furious|angr|snarl|yell|shout|screams?\b|rage|through (?:his|her|their) teeth/i.test(note) || /[A-Z]{4,}!|!!/.test(t)) return "angry";
  if (/sob|cry|tear|whisper(?:s|ed)? brok|grief|quiet(?:ly)? devastat|sad|sorry|forgive|miss you|goodbye/i.test(s)) return "sad";
  if (/shock|stun|horror|terrif|gasp|what\?!|wait, what|oh no|oh god|\?!/i.test(s)) return "shock";
  if (/laugh|grin|smil|delight|cheer|haha|wonderful|thank you|beam/i.test(s) || (/!$/.test(t) && t.length < 60)) return "happy";
  if (/smirk|smug|wry|sly|teas|coy|knowing/i.test(note)) return "smug";
  if (/shy|embarrass|blush|fluster|mumbl|sheepish|awkward|nervous/i.test(note)) return "shy";
  if (/flat|deadpan|dry|sigh|unimpress|bored|tired/i.test(note)) return "flat";
  return "calm";
}

const HAIR = /(platinum|blonde?|black|raven|red|ginger|auburn|silver|white|grey|gray|brown|brunette|pink|blue|green|purple|violet|teal)[- ](?:\w+[- ]){0,2}?hair|hair (?:the colou?r of |of )?(platinum|blonde?|black|red|silver|white|grey|brown|pink|blue|green|purple)/i;
const NOT_CUE = /^(INT|EXT|FADE|CUT|SMASH|DISSOLVE|TEASER|TAG|ACT|END|THE END|COLD OPEN|TITLE|TITLES|CREDITS|SUPER|MONTAGE|FLASHBACK|BACK TO|LATER|CONTINUOUS|BLACK|WHITE|SILENCE|BEAT|PREMISE|LOGLINE|NOTE|EPISODE|CHAPTER|PART|PROLOGUE|EPILOGUE|INTERCUT|ON|CLOSE|WIDE|ANGLE|POV|MATCH|CHYRON|CARD|SONG|CHORUS|VERSE|BRIDGE|OUTRO|INTRO|MUSIC|SFX|TO BE CONTINUED|MID|POST|STINGER|SCENE|NEXT|WE|A|AN|THE|AND|BUT|NO|YES|IT|IS|NOT|OPENING|CLOSING|CONTENT WARNING|PREVIOUSLY|OVER|HARD CUT|TIME CUT)\b/;
const HEADING = /^(?:TEASER|COLD OPEN|TAG|STINGER|EPILOGUE|PROLOGUE|FINALE|ACT [A-Z0-9]+(?:\s*[—:-].*)?|PART [A-Z0-9]+(?:\s*[—:-].*)?|CHAPTER [A-Z0-9]+(?:\s*[—:-].*)?|EPISODE [A-Z0-9]+(?:\s*[—:-].*)?|MID-?CREDITS?.*|POST-?CREDITS?.*|ONE|TWO|THREE|FOUR|FIVE|SIX|SEVEN|EIGHT|NINE|TEN|ELEVEN|TWELVE|THIRTEEN|FOURTEEN|FIFTEEN|SIXTEEN|SEVENTEEN|EIGHTEEN|NINETEEN|TWENTY)[.:]?$/;
const cleanCue = (s) => s.replace(/\s*\([^)]*\)\s*/g, " ").replace(/\s+/g, " ").trim();
const titleCase = (s) => s.toLowerCase().replace(/(^|[\s.'’-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase()).replace(/\b(Ii|Iii|Iv)\b/g, (x) => x.toUpperCase());
const isCue = (l) => { const raw = l.trim(); if (raw.length < 2 || raw.length > 42 || /[a-z]{2}/.test(raw.replace(/\([^)]*\)/g, "")) || !/^[A-Z0-9“"]/.test(raw) || /[.!?:]$/.test(raw.replace(/\([^)]*\)/g, "").trim())) return false; const c = cleanCue(raw); return c.length > 1 && c.split(" ").length <= 4 && !NOT_CUE.test(c) && /^[A-Z][\p{Lu}0-9 .'’&-]*$/u.test(c); };

// Capitals are also used for on-screen text and shouting, so a "speaker" has to look like a person or group.
const CUE_WORDS = /\b(?:TO|THE|ME|MY|YOUR|OUR|WITH|FOR|FROM|SHE|HE|THEY|IT|IS|ARE|WAS|LET|GIVE|GET|DO|DON'T|DON’T|NOT|YOU|I|WE|THIS|THAT|WHAT|WHY|HOW|AMOUNT|BEGIN|ESCAPE|FALLS|MEMORY|WELCOME|UNIVERSITY|FUCKING)\b/;
const GROUP = /^(?:MAN|WOMAN|GUY|GIRL|BOY|ENSEMBLE|CHORUS|VOICE|STUDENT|STUDENTS|CROWD|GROUP|KID|TEACHER|OFFICER|NURSE|DOCTOR|OLD)\b/;
const goodCue = (c) => !CUE_WORDS.test(c) && (!/\b(?:OF|IN|A|AN)\b/.test(c) || GROUP.test(c));

function scriptBeats(text) {
  const out = [], lines = text.replace(/\r/g, "").split("\n"); let place = "room", time = "day", wx = "", i = 0, para = [], names = new Set();
  const addN = (x) => { for (const c of chunks(x)) out.push({ k: "n", x: c }); };
  const flush = () => { if (!para.length) return; const raw = para.join(" "); para = []; const nw = weatherOf(raw, wx); if (nw !== wx && nw) { wx = nw; out.push({ k: "b", b: `${place}:${time}:${wx}` }); } addN(raw); };
  while (i < lines.length) {
    const l = lines[i].trim();
    if (!l) { flush(); i++; continue; }
    if (/^(INT\.?|EXT\.?|INT\/EXT|I\/E)[\s./]/.test(l)) { flush(); place = placeOf(l, place); time = timeOf(l, time); wx = weatherOf(l, ""); out.push({ k: "b", b: `${place}:${time}:${wx}`, cap: l }); i++; continue; }
    if (HEADING.test(l)) { flush(); out.push({ k: "c", x: titleCase(l.replace(/[.:]$/, "")) }); i++; continue; }
    if (/^(FADE|CUT|SMASH CUT|DISSOLVE|HARD CUT|MATCH CUT|TIME CUT)\b.*[.:]?$/.test(l) && !/[a-z]/.test(l)) { flush(); out.push({ k: "f", x: /BLACK|OUT/.test(l) ? "black" : "white", t: l }); i++; continue; }
    if (isCue(l) && goodCue(cleanCue(l)) && lines[i + 1]?.trim() && !HEADING.test(lines[i + 1].trim())) {
      flush(); const before = out.length; const who = titleCase(cleanCue(l)); i++; let note = "", said = []; const tag = [...l.matchAll(/\(([^)]+)\)/g)].map((m) => m[1]).join(", ");
      let noteOpen = false; const emit = () => { const t = said.join(" ").trim(); if (t) noteOpen = false; if (t) for (const c of chunks(t)) out.push({ k: "s", w: who, x: c, m: moodOf(c, note), ...(note ? { n: note } : {}), ...(tag ? { t: tag } : {}) }); said = []; };
      while (i < lines.length && lines[i].trim()) { const x = lines[i].trim(); if (/^\(.*\)$/.test(x)) { emit(); if (noteOpen && note) out.push({ k: "n", x: `(${note})` }); note = x.slice(1, -1); noteOpen = true; } else if (isCue(x) && goodCue(cleanCue(x)) && lines[i + 1]?.trim()) break; else said.push(x); i++; }
      emit(); if (noteOpen && note) for (const c of chunks(`${who}: (${note})`)) out.push({ k: "n", x: c });
      if (out.length === before) out.push({ k: "n", x: l }); else if (out.slice(before).some((b) => b.w)) names.add(who); continue;
    }
    const one = l.match(/^([A-Z][\p{Lu}0-9.'’&-]*(?: [\p{Lu}0-9.'’&-]+){0,3})(?: \(([^)]+)\))? ((?:[A-Z“"‘'(][\p{Ll}’' ,.!?…—-]|I |A |[“"]).*)$/u);
    if (one && !NOT_CUE.test(one[1]) && goodCue(one[1]) && one[1].length > 1 && !para.length) { flush(); const who = titleCase(one[1]); names.add(who); const body = one[3].replace(/^\(([^)]+)\)\s*/, (m, n) => { one[2] = one[2] ? `${one[2]}; ${n}` : n; return ""; }); for (const c of chunks(body)) out.push({ k: "s", w: who, x: c, m: moodOf(c, one[2] || ""), ...(one[2] ? { n: one[2] } : {}) }); i++; continue; }
    para.push(l); i++;
  }
  flush(); return { beats: out, names: [...names] };
}

const STOP = new Set("The A An And But Then He She It They We You I His Her Their Our Your My Its This That These Those There Here What When Where Why How Who Which If So Or Nor For At In On Of To By With From As Is Was Were Be Not No Yes Well Oh Ah One Two Three Four Five Six Seven Eight Nine Ten Dear Yours Nobody Somebody Someone Everyone Everybody Anyone Nothing Something Everything After Before Once While Still Just Only Even Some Most All Each Every Both Other Another Now Today Tonight Tomorrow Monday Tuesday Wednesday Thursday Friday Saturday Sunday January February March April May June July August September October November December Part Chapter The God Mister Sir Madam".split(" "));
const NAME_RE = "(?:(?:Mrs?\\.|Ms\\.|Dr\\.|Master|Mother|Father|Professor|Captain|Aunt|Uncle|Grandmother|Grandfather|Old|Princess|Queen|King|Lady|Lord)\\s)?[A-Z][\\p{Ll}'’-]{1,}";
const VERB = "said|asked|replied|answered|whispered|called|shouted|cried|murmured|muttered|added|agreed|sighed|snapped|laughed|told|went on|continued|repeated|breathed|demanded|insisted|explained|wondered|announced|croaked|grunted|groaned|sniffed|yelled|hissed";
const after = new RegExp(`^[,\\s]*(?:(${VERB})\\s+(?:the\\s+\\w+\\s+)?(${NAME_RE})|(${NAME_RE})\\s+(?:${VERB}))`, "u"), before = new RegExp(`(${NAME_RE})\\s+(?:${VERB}|looked|turned|smiled|nodded|shook|paused|stopped|leaned|put|took|held)[^.“"]{0,60}[.,:]?\\s*$`, "u"), pron = new RegExp(`^[,\\s]*(?:(?:${VERB})\\s+(?:he|she|they)|(?:he|she|they)\\s+(?:${VERB}))\\b`, "i");
const SPECIES = "fox|vixen|kitsune|tanuki|badger|hedgehog|mouse|stoat|ibex|owl|squirrel|heron|crane|marmot|hare|rabbit|frog|toad|cat|kitten|dog|puppy|wolf|bear|deer|stag|tortoise|turtle|otter|moth|crow|raven|sparrow|goose|duck|goat|sheep|lamb|mole|bat|weasel|ferret|beaver|raccoon|lion|tiger|monkey|horse|pony|donkey|pig|cow|snake|lizard|dragon|scarecrow|robot";
const proper = (s) => { const w = s.replace(/^(?:Mrs?\.|Ms\.|Dr\.|Master|Mother|Father|Professor|Captain|Aunt|Uncle|Grandmother|Grandfather|Old|Princess|Queen|King|Lady|Lord)\s/, ""); return !STOP.has(w) && !STOP.has(s); };

function proseBeats(text) {
  if (text.split("\n").length < 12 && text.length > 3000) text = text.replace(/([.!?…”"])\s+(?=[A-Z][\p{L}’'-]+(?: [A-Z][\p{L}’'-]+){0,2}:\s)/gu, "$1\n\n").replace(/([”"])\s+(?=[“"])/g, "$1\n\n").replace(/([.!?…]”)\s+(?=[A-Z])/g, "$1\n\n");
  const out = [], paras = text.replace(/\r/g, "").split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean), seen = {};
  for (const m of text.matchAll(new RegExp(`[a-z,;“"] (${NAME_RE})`, "gu"))) if (proper(m[1])) seen[m[1]] = (seen[m[1]] || 0) + 1;
  const known = (n) => n && proper(n) && (seen[n] || 0) >= 1;
  let place = placeOf(paras.slice(0, 6).join(" "), "room"), time = timeOf(paras.slice(0, 6).join(" "), "day"), wx = weatherOf(paras.slice(0, 6).join(" "), ""), lastA = null, lastB = null, prevDialog = false;
  out.push({ k: "b", b: `${place}:${time}:${wx}` });
  const addSay = (who, q, ctx) => { const t = q.replace(/^[“"]|[”"]$/g, ""); for (const c of chunks(t)) out.push(who ? { k: "s", w: who, x: `“${c}”`, m: moodOf(c, ctx) } : { k: "s", w: "", x: `“${c}”`, m: "calm" }); };
  paras.forEach((para, pi) => {
    const oneLine = para.replace(/\s*\n\s*/g, " ");
    if (HEADING.test(oneLine) || (oneLine.length < 46 && oneLine === oneLine.toUpperCase() && /[A-Z]{3}/.test(oneLine) && !/[“"]/.test(oneLine))) { if (/^THE END/.test(oneLine)) { out.push({ k: "n", x: "The End" }); return; } out.push({ k: "c", x: titleCase(oneLine.replace(/[.:]$/, "")) }); const win = paras.slice(pi + 1, pi + 5).join(" "), np = placeOf(win, place), nt = timeOf(win, time), nw = weatherOf(win, ""); if (`${np}${nt}${nw}` !== `${place}${time}${wx}`) { place = np; time = nt; wx = nw; out.push({ k: "b", b: `${place}:${time}:${wx}` }); } lastA = lastB = null; prevDialog = false; return; }
    if (oneLine.length > 60) { const hits = PLACES.filter(([k, re]) => k !== place && new RegExp("\\b(?:into|through|reached|arrived (?:at|in)|came to|stepped (?:in|out|onto|into)|entered|walked (?:to|into|through|down|up)|climbed|ran (?:to|into)|up to|down to|back to|out onto|made (?:her|his|their) way to)\\b[^.!?]{0,34}(?:" + re.source + ")", "i").test(oneLine)); if (hits.length) { place = hits[0][0]; time = timeOf(oneLine, time); wx = weatherOf(oneLine, wx); out.push({ k: "b", b: `${place}:${time}:${wx}` }); } else { const nw = weatherOf(oneLine, wx); if (nw && nw !== wx) { wx = nw; out.push({ k: "b", b: `${place}:${time}:${wx}` }); } } }
    const parts = oneLine.split(/(“[^”]*”|"[^"]*")/).filter((s) => s.trim());
    if (!parts.some((s) => /^[“"]/.test(s))) { prevDialog = false; if (/^[A-Z][\p{L}’'-]+:\s/u.test(oneLine) && oneLine.length < 500 && !STOP.has(oneLine.split(":")[0])) { const w = oneLine.split(":")[0], t = oneLine.slice(w.length + 1).trim(); for (const c of chunks(t)) out.push({ k: "n", x: `${w}: ${c}` }); return; } for (const c of chunks(oneLine)) out.push({ k: "n", x: c }); return; }
    const tagged = oneLine.match(/^([A-Z][\p{L}’'-]+(?: [A-Z][\p{L}’'-]+){0,2}):\s/u);
    let paraWho = tagged && !STOP.has(tagged[1]) ? tagged[1] : null;
    for (let k = 0; k < parts.length && !paraWho; k++) { if (/^[“"]/.test(parts[k])) continue; const a = parts[k].match(after), b = parts[k].match(before); const n = a ? a[2] || a[3] : b ? b[1] : null; if (known(n)) paraWho = n; }
    let who = paraWho; if (!who && prevDialog && lastB && parts.some((s) => pron.test(s) === false)) who = lastB; if (!who && !prevDialog && parts.some((s) => pron.test(s))) who = lastA;
    parts.forEach((p) => { if (/^[“"]/.test(p)) addSay(who, p, oneLine); else { const t = p.replace(/^[\s,]+/, "").replace(/^[A-Z][\p{L}’'-]+(?: [A-Z][\p{L}’'-]+){0,2}:\s*/u, (m) => (tagged && m.startsWith(tagged[1]) ? "" : m)); if (t.replace(/[^\p{L}]/gu, "").length > 2) for (const c of chunks(t[0].toUpperCase() + t.slice(1))) out.push({ k: "n", x: c }); } });
    if (who && who !== lastA) { lastB = lastA; lastA = who; } else if (who === lastA && lastB) { /* the same person spoke again */ } prevDialog = true;
  });
  const names = [...new Set(out.filter((b) => b.k === "s" && b.w).map((b) => b.w))];
  return { beats: out, names };
}

// Comics: each page is shown whole, with its captions and speech read out line by line underneath.
export function parseComic(pages) {
  const beats = [{ k: "b", b: "room:day:" }], ent = (s) => s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'");
  pages.forEach((p, n) => {
    const lines = [...p.svg.matchAll(/<text\b([^>]*)>([\s\S]*?)<\/text>/g)].filter((m) => !/fill="#888"/.test(m[1])).map((m) => ({ a: m[1], t: ent(m[2].replace(/<\/tspan>\s*<tspan[^>]*>/g, " ").replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim() })).filter((x) => x.t);
    beats.push({ k: "c", x: `Page ${n + 1}`, page: p.url });
    if (!lines.length) beats.push({ k: "n", x: "…", page: p.url });
    for (const l of lines) for (const c of chunks(l.t)) beats.push(/font-style="italic"/.test(l.a) ? { k: "n", x: c, page: p.url } : { k: "s", w: "", x: c, m: moodOf(c), page: p.url });
  });
  const chapters = beats.map((b, i) => (b.k === "c" ? { i, t: b.x } : null)).filter(Boolean);
  return { beats, cast: {}, chapters, script: false, comic: true };
}

export function parseStory(raw, kindHint) {
  let text = String(raw || "").replace(/^﻿/, "").replace(/\r/g, "").replace(/^.*\n+A Kitsune Original\..*\n+/, "");
  const cueCount = (text.match(/^[A-Z][A-Z .'’-]{1,28}(?: \([^)]*\))?\n(?=\S)/gm) || []).length, slugs = (text.match(/^(INT\.|EXT\.)/gm) || []).length;
  const script = text.split("\n").length >= 12 && (kindHint === "script" || slugs >= 2 || cueCount > 12);
  const { beats, names } = script ? scriptBeats(text) : proseBeats(text);
  const cast = {};
  for (const n of names) {
    const key = n.replace(/^(?:Mrs?\.|Ms\.|Dr\.|Professor|Master|Captain)\s/, ""), esc2 = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), re = new RegExp(`\\b${esc2}\\b`, "i"), at = text.search(re), near = at >= 0 ? text.slice(at, at + 170) : "", info = {};
    const sp = !script && (text.match(new RegExp(`\\b${esc2}\\b[^.\\n]{0,45}?\\b(?:a|an|the)\\s(?:[\\w-]+\\s){0,3}?(${SPECIES})\\b`, "i")) || text.match(new RegExp(`\\b(?:a|an)\\s(?:[\\w-]+\\s){0,3}?(${SPECIES})\\s(?:called|named)\\s${esc2}\\b`, "i")) || text.match(new RegExp(`\\b${esc2}\\b\\s*\\((${SPECIES})\\)`, "i")));
    if (sp) info.sp = sp[1].toLowerCase(); const h = near.match(HAIR); if (h) info.hair = (h[1] || h[2]).toLowerCase(); cast[n] = info;
  }
  // a first beat that always sets the scene, and chapter stops for the menu
  if (beats[0]?.k !== "b") beats.unshift({ k: "b", b: "room:day:" });
  const list = beats.filter((b) => b.k !== "n" || b.x.trim()), chapters = []; list.forEach((b, i) => { if (b.k === "c") chapters.push({ i, t: b.x }); }); if (!chapters.length || chapters[0].i > 12) chapters.unshift({ i: 0, t: "Beginning" });
  return { beats: list, cast, chapters, script };
}
