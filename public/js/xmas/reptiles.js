// Unified Reptiles module (merged from reptileart, reptiledata)
import { today } from "../util.js";
import { species } from "./data.js";
import { REPTILE_ARRIVALS } from "./petrow-species.js";
import { EGG_ULTRA_CHASE_ID, ULTRA_CHASE_CHANCE, rollUltraChase } from "./ultra-chase.js";

// --- Merged from reptileart.js ---
// Clade- and species-accurate cute SVG renderers + signature animated behaviours for all 45 new reptiles.
// Monitors ("monitor") and False Water Cobras ("fwc") continue using their dedicated renderers in art.js.

export const REPTILE_FAMILIES = new Set([
  "gecko",
  "agamid",
  "skink",
  "chameleon",
  "snake",
  "chelonian",
  "croc",
]);

function eyesMarkup(mood, x1, x2, y, r = 4.6, iris = "#181a24", slit = false, slitCol = "#0c0d12") {
  if (mood === "sleepy") {
    return `<path d="M${x1 - r} ${y + 1}q${r} 4 ${r * 2} 0M${x2 - r} ${y + 1}q${r} 4 ${r * 2} 0" stroke="#181a24" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  }
  if (mood === "love") {
    return `<path d="M${x1} ${y + 3}l-4 -4a2.4 2.4 0 0 1 4 -2.4a2.4 2.4 0 0 1 4 2.4ZM${x2} ${y + 3}l-4 -4a2.4 2.4 0 0 1 4 -2.4a2.4 2.4 0 0 1 4 2.4Z" fill="#e0343e"/>`;
  }
  const pupil = slit
    ? `<ellipse cx="${x1}" cy="${y}" rx="${Math.max(1.3, r * 0.28)}" ry="${r * 0.84}" fill="${slitCol}"/><ellipse cx="${x2}" cy="${y}" rx="${Math.max(1.3, r * 0.28)}" ry="${r * 0.84}" fill="${slitCol}"/>`
    : "";
  const brow = mood === "sad"
    ? `<path d="M${x1 - r - 1} ${y - r - 1}l${r * 1.8} -2.2M${x2 + r + 1} ${y - r - 1}l-${r * 1.8} -2.2" stroke="#181a24" stroke-width="2" stroke-linecap="round"/>`
    : "";
  return `
    <circle cx="${x1}" cy="${y}" r="${r}" fill="${iris}"/>
    <circle cx="${x2}" cy="${y}" r="${r}" fill="${iris}"/>
    ${pupil}
    <circle cx="${x1 + r * 0.34}" cy="${y - r * 0.32}" r="${Math.max(1.4, r * 0.34)}" fill="#fff"/>
    <circle cx="${x2 + r * 0.34}" cy="${y - r * 0.32}" r="${Math.max(1.4, r * 0.34)}" fill="#fff"/>
    ${brow}`;
}

const festAcc = (stage, scarfY = 66, hatY = 26) => ({
  scarf: stage >= 2
    ? `<path d="M40 ${scarfY}Q60 ${scarfY + 10} 80 ${scarfY}L82 ${scarfY + 7}Q60 ${scarfY + 17} 38 ${scarfY + 7}Z" fill="#d3312f"/><path d="M68 ${scarfY + 6}l7 13l-7 -2l-5 -9Z" fill="#b52228"/>`
    : "",
  hat: stage >= 3
    ? `<g transform="translate(0 ${hatY - 26})"><path d="M45 26Q55 6 74 12Q80 16 79 27Q62 20 45 26Z" fill="#d3312f"/><path d="M41 27Q60 20 81 27" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"/><circle cx="81" cy="14" r="4.6" fill="#fff"/></g>`
    : "",
});

const REPTILE_CSS = `<style>
@keyframes rkHogRoll{0%{transform:rotate(-8deg) translateY(0)}40%{transform:rotate(5deg) translateY(1px)}100%{transform:rotate(0deg) translateY(0)}}
@keyframes rkHogTongue{0%,100%{transform:rotate(0deg)}50%{transform:rotate(12deg) scaleY(1.08)}}
@keyframes rkFrillPop{0%{transform:scale(.58)}50%{transform:scale(1.07)}100%{transform:scale(1)}}
@keyframes rkFrillSway{0%,100%{transform:rotate(-4deg) translateY(0)}50%{transform:rotate(4deg) translateY(-3px)}}
@keyframes rkFrillLegL{0%,100%{transform:rotate(24deg)}50%{transform:rotate(-26deg)}}
@keyframes rkFrillLegR{0%,100%{transform:rotate(-26deg)}50%{transform:rotate(24deg)}}
@keyframes rkFrillArms{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
@keyframes rkBtsWave{0%,100%{transform:rotate(-7deg) scaleY(1)}50%{transform:rotate(7deg) scaleY(1.12)}}
@keyframes rkBtsBlep{0%,62%,100%{transform:scaleY(.62);opacity:.85}75%,90%{transform:scaleY(1.06);opacity:1}}
@keyframes rkBtsGlint{0%,100%{opacity:.2;transform:scale(.7)}50%{opacity:1;transform:scale(1.15)}}
@keyframes rkOuroSpin{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}
@keyframes rkLeafCamo{0%,100%{opacity:.4}50%{opacity:.52}}
@keyframes rkLeafWave{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(6deg)}}
@keyframes rkGeckoEyeLick{0%,45%,100%{transform:scaleY(.2);opacity:0}60%,82%{transform:scaleY(1);opacity:1}}
@keyframes rkSnapWorm{0%,100%{transform:rotate(-16deg) scaleX(.95)}50%{transform:rotate(18deg) scaleX(1.08)}}
@keyframes rkSnapRipple{0%{opacity:.7;transform:scale(.8)}100%{opacity:0;transform:scale(1.45)}}
@keyframes rkMataGulp{0%,32%{transform:scale(1,1)}45%{transform:scale(1.22,.82) translateY(3px)}62%{transform:scale(.94,1.12) translateY(-2px)}100%{transform:scale(1,1)}}
@keyframes rkMataStream{0%{opacity:0;transform:translate(0,0)}45%{opacity:.95}100%{opacity:0;transform:translate(0,18px)}}
@keyframes rkChamEyeL{0%,100%{transform:translate(0,0)}35%{transform:translate(-2px,-1px)}70%{transform:translate(2px,1px)}}
@keyframes rkChamEyeR{0%,100%{transform:translate(0,0)}40%{transform:translate(2px,-1.5px)}80%{transform:translate(-1.5px,1.5px)}}
@keyframes rkChamShiftBody{0%,100%{fill:#1eb8d8}28%{fill:#ff9e1b}56%{fill:#c8f5e4}82%{fill:#62c848}}
@keyframes rkChamShiftBars{0%,100%{stroke:#ff4858}28%{stroke:#e81c5a}56%{stroke:#cfa0e8}82%{stroke:#248a68}}
@keyframes rkChamZap{0%,55%,100%{transform:scaleX(.05);opacity:0}65%,85%{transform:scaleX(1);opacity:1}}
.rk-hog-dead{transform-origin:60px 76px;animation:rkHogRoll 1.4s ease-in-out infinite alternate}
.rk-hog-tongue{transform-origin:60px 56px;animation:rkHogTongue 1.6s ease-in-out infinite}
.rk-frill-disk{transform-origin:60px 44px;animation:rkFrillPop .9s ease-out infinite alternate}
.rk-frill-pop{transform-origin:60px 84px;animation:rkFrillSway .34s ease-in-out infinite}
.rk-frill-legl{transform-origin:50px 88px;animation:rkFrillLegL .28s linear infinite}
.rk-frill-legr{transform-origin:70px 88px;animation:rkFrillLegR .28s linear infinite}
.rk-frill-arms{animation:rkFrillArms .34s ease-in-out infinite}
.rk-bts-flash{transform-origin:60px 61px;animation:rkBtsWave .5s ease-in-out infinite}
.rk-bts-blep{transform-origin:60px 61px;animation:rkBtsBlep 2.8s ease-in-out infinite}
.rk-bts-glint{transform-box:fill-box;transform-origin:center;animation:rkBtsGlint .9s ease-in-out infinite}
.rk-ouro-wheel{transform-origin:60px 68px;animation:rkOuroSpin 3.2s linear infinite}
.rk-leaf-camo{animation:rkLeafCamo 2.4s ease-in-out infinite}
.rk-leaf-sig{transform-origin:80px 88px;animation:rkLeafWave 1.6s ease-in-out infinite}
.rk-gecko-lick{transform-origin:48px 58px;animation:rkGeckoEyeLick 2.2s ease-in-out infinite}
.rk-snap-lure{transform-origin:60px 84px;animation:rkSnapWorm .7s ease-in-out infinite}
.rk-snap-ring{transform-origin:60px 86px;animation:rkSnapRipple 1.6s ease-out infinite}
.rk-mata-gulp{transform-origin:60px 74px;animation:rkMataGulp 1.5s ease-in-out infinite}
.rk-mata-in{animation:rkMataStream 1.5s ease-in infinite}
.rk-cham-eyel{animation:rkChamEyeL 2.6s ease-in-out infinite}
.rk-cham-eyer{animation:rkChamEyeR 3.1s ease-in-out infinite}
.rk-cham-sig .rk-cham-body{animation:rkChamShiftBody 3.6s ease-in-out infinite}
.rk-cham-sig .rk-cham-bars{animation:rkChamShiftBars 3.6s ease-in-out infinite}
.rk-cham-zap{transform-origin:38px 51px;animation:rkChamZap 2.2s ease-in-out infinite}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>`;

const CHAM_PALETTES = {
  pantherchameleon: {
    happy: { c: "#1eb8d8", b: "#ffffff", a: "#ff4858", casque: "#169bb8", bar2: "#ffd052" },
    love: { c: "#ff9e1b", b: "#fff275", a: "#e81c5a", casque: "#ff7228", bar2: "#3df5b0" },
    sleepy: { c: "#c8f5e4", b: "#fffbe8", a: "#cfa0e8", casque: "#b4e8d4", bar2: "#e8dcf8" },
    sad: { c: "#2d2236", b: "#bdb4c8", a: "#d96226", casque: "#3e2f4a", bar2: "#7a5c48" },
  },
  veiledchameleon: {
    happy: { c: "#62c848", b: "#f4dc58", a: "#248a68", casque: "#4ca838", bar2: "#9ef27a" },
    love: { c: "#a4e82c", b: "#ff9428", a: "#1fa8ff", casque: "#28c8a0", bar2: "#ff5ca8" },
    sleepy: { c: "#dcf5d8", b: "#f7f3ce", a: "#9ad0ae", casque: "#bce6b8", bar2: "#e2f5dc" },
    sad: { c: "#2e3324", b: "#f2d03b", a: "#6b6428", casque: "#444830", bar2: "#f2d03b" },
  },
};

function drawGecko(id, c, b, a, mood, stage, act = "") {
  const leaf = id === "leaftailgecko";
  const crest = id === "crestedgecko";
  const tokay = id === "tokaygecko";
  const leachie = id === "leachianus";
  const leo = id === "leopardgecko";
  const isCamo = leaf && act === "camo";
  const isLeafSig = leaf && act === "signature";

  const autumnBed = leaf
    ? `<g class="rk-leaf-bed">
        <path d="M12 104C24 84 44 76 62 94C48 112 24 114 12 104Z" fill="#5e2d1f" stroke="#3c1b12" stroke-width="1.5"/>
        <path d="M16 102L54 94M30 92l6 8M44 90l5 7" stroke="#8f4c30" stroke-width="1.4" opacity=".8"/>
        <path d="M58 98C72 78 96 74 110 92C96 112 72 114 58 98Z" fill="#703624" stroke="#441f14" stroke-width="1.5"/>
        <path d="M62 96L104 91M76 89l5 9M90 88l4 8" stroke="#a65a38" stroke-width="1.4" opacity=".8"/>
        <path d="M18 46C34 26 60 28 64 48C48 64 26 60 18 46Z" fill="#82402b" stroke="#4f2417" stroke-width="1.5"/>
        <path d="M64 42C78 22 104 26 108 46C94 64 72 60 64 42Z" fill="#632f20" stroke="#3e1c12" stroke-width="1.5"/>
        <path d="M26 70C46 56 80 56 96 72C80 90 42 90 26 70Z" fill="#8f4a2e" stroke="#4f2417" stroke-width="1.5" opacity=".9"/>
       </g>`
    : "";

  const tail = leaf
    ? `<g class="${isLeafSig ? "rk-leaf-sig" : ""}"><path d="M78 90C96 86 112 72 110 56C108 42 92 48 86 58L94 60L84 68C79 75 76 83 78 90Z" fill="#633223" stroke="#422016" stroke-width="1.8"/><path d="M80 87C91 79 101 67 107 54" stroke="#c88a68" stroke-width="1.6" fill="none"/></g>`
    : leo
    ? `<path d="M76 92C98 96 114 84 106 66C101 56 91 61 90 70C89 77 82 84 74 86Z" fill="#f2e2fa" stroke="${c}" stroke-width="2"/><path d="M90 73q6 4 12 0M86 82q6 4 12 1" stroke="#3a2e38" stroke-width="2" fill="none"/><circle cx="98" cy="70" r="2.2" fill="#3a2e38"/><circle cx="94" cy="81" r="2" fill="#3a2e38"/>`
    : crest
    ? `<path d="M78 90C102 92 112 72 102 58C95 49 84 55 88 64C90 69 96 68 95 62" stroke="${c}" stroke-width="7.5" stroke-linecap="round" fill="none"/><circle cx="95" cy="61" r="3" fill="${b}"/>`
    : leachie
    ? `<path d="M76 90C98 95 108 82 102 68C97 58 88 66 84 76Z" fill="${c}"/><ellipse cx="94" cy="79" rx="5" ry="3" fill="${b}" opacity=".65"/>`
    : `<path d="M76 90C102 94 114 76 105 56C102 50 96 54 97 60" stroke="${c}" stroke-width="8" stroke-linecap="round" fill="none"/>${tokay ? `<circle cx="94" cy="84" r="2.5" fill="${a}"/><circle cx="102" cy="74" r="2.5" fill="${a}"/><circle cx="103" cy="62" r="2.2" fill="${a}"/>` : ""}`;

  const feet = `
    <path d="M36 86L22 94M22 94l-4 -3M22 94l-4 1M22 94l-2 4" stroke="${c}" stroke-width="3.6" stroke-linecap="round"/>
    <path d="M84 86L98 94M98 94l4 -3M98 94l4 1M98 94l2 4" stroke="${c}" stroke-width="3.6" stroke-linecap="round"/>
    <path d="M40 104L26 112M26 112l-4 -2M26 112l-3 3M26 112l0 4" stroke="${c}" stroke-width="3.6" stroke-linecap="round"/>
    <path d="M80 104L94 112M94 112l4 -2M94 112l3 3M94 112l0 4" stroke="${c}" stroke-width="3.6" stroke-linecap="round"/>`;

  const bodyPat = leo
    ? `<circle cx="46" cy="78" r="2.4" fill="#3a2e38"/><circle cx="62" cy="76" r="2.8" fill="#3a2e38"/><circle cx="72" cy="84" r="2.3" fill="#3a2e38"/><circle cx="52" cy="90" r="2.6" fill="#3a2e38"/><circle cx="66" cy="95" r="2.2" fill="#3a2e38"/><circle cx="48" cy="30" r="2" fill="#3a2e38"/><circle cx="68" cy="32" r="2" fill="#3a2e38"/>`
    : tokay
    ? `<circle cx="45" cy="78" r="2.8" fill="${a}"/><circle cx="60" cy="74" r="3" fill="${a}"/><circle cx="73" cy="82" r="2.6" fill="${a}"/><circle cx="50" cy="92" r="2.8" fill="${a}"/><circle cx="67" cy="94" r="2.5" fill="${a}"/><circle cx="46" cy="32" r="2.3" fill="${a}"/><circle cx="72" cy="34" r="2.3" fill="${a}"/>`
    : leachie
    ? `<path d="M36 86q4 14 10 18M84 86q-4 14 -10 18" stroke="#424a30" stroke-width="2.5" fill="none"/><ellipse cx="48" cy="82" rx="5" ry="3" fill="${b}" opacity=".6"/><ellipse cx="70" cy="88" rx="6" ry="3.2" fill="${b}" opacity=".6"/>`
    : crest
    ? `<path d="M43 74l5 3l4 -3l5 3l4 -3l5 3l4 -3M45 34L40 24L48 29L44 21L52 27M75 34L80 24L72 29L76 21L68 27" stroke="${b}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`
    : leaf
    ? `<path d="M42 32L34 18L47 28ZM78 32L86 18L73 28Z" fill="${isCamo ? "#5e2d1f" : a}"/><path d="M44 76l8 6l8 -6l8 6l8 -6M60 44V104" stroke="${isCamo ? "#a65a38" : a}" stroke-width="2.2" fill="none" opacity=".75"/>`
    : "";

  const irisCol = leaf ? (isCamo ? "#7a2c1c" : "#e84a28") : tokay ? "#ffbe3b" : crest ? "#d97828" : "#222430";
  const eyeR = leaf || crest ? 6.2 : 5.4;
  const gEyes = isCamo
    ? eyesMarkup(mood, 45, 75, 44, 4.4, "#5c2418", true, "#140806")
    : eyesMarkup(mood, 45, 75, 44, eyeR, irisCol, true, "#0b0c12");
  const { scarf, hat } = festAcc(stage, 66, 23);

  const eyeLick = isLeafSig
    ? `<path class="rk-gecko-lick" d="M55 60Q40 57 42 42Q45 36 51 44Q48 53 58 58Z" fill="#ff7494" stroke="#b83456" stroke-width="1"/>`
    : "";

  const geckoCore = `<g class="${isCamo ? "rk-leaf-camo" : isLeafSig ? "rk-leaf-sig" : ""}" ${isCamo ? `opacity=".44"` : ""}>
    ${tail}${feet}
    <ellipse cx="60" cy="90" rx="${leachie ? 25 : 21}" ry="19" fill="${isCamo ? "#6e3424" : c}"/>
    <ellipse cx="60" cy="94" rx="14" ry="13" fill="${isCamo ? "#854430" : b}" opacity=".92"/>
    <path d="M32 48C32 28 45 22 60 22C75 22 88 28 88 48C88 61 73 69 60 69C47 69 32 61 32 48Z" fill="${isCamo ? "#6e3424" : c}"/>
    <ellipse cx="60" cy="59" rx="14" ry="7.5" fill="${isCamo ? "#854430" : b}" opacity=".88"/>
    ${bodyPat}
    ${isCamo ? "" : `<ellipse cx="37" cy="54" rx="4.5" ry="2.6" fill="#ff8fa8" opacity=".52"/><ellipse cx="83" cy="54" rx="4.5" ry="2.6" fill="#ff8fa8" opacity=".52"/>`}
    ${gEyes}
    <path d="M51 59Q60 65 69 59" stroke="#181a24" stroke-width="2" stroke-linecap="round" fill="none"/>
    ${eyeLick}
    ${!leaf && mood !== "sad" ? `<path d="M60 62q3 5 0 7q-3 -2 0 -7Z" fill="#ff7694"/>` : ""}
    ${isCamo ? "" : `${scarf}${hat}`}
  </g>`;

  return `${autumnBed}${geckoCore}`;
}

function drawAgamid(id, c, b, a, tl, mood, stage, act = "") {
  const beardie = id === "beardeddragon";
  const frilled = id === "frilledlizard";
  const uro = id === "uromastyx";
  const gIguana = id === "greeniguana";
  const wDragon = id === "waterdragon";
  const rhinoIg = id === "rhinoiguana";
  const armadillo = id === "armadillolizard";
  const gila = id === "gilamonster";
  const tuatara = id === "tuatara";

  // Signature #5: Armadillo Girdled Lizard bites its own tail & rolls into a spiny ouroboros wheel!
  if (armadillo && act === "signature") {
    const spines = Array.from({ length: 12 }, (_, i) => {
      const ang = i * 30;
      return `<polygon points="56,31 60,21 64,31" fill="${a}" stroke="#4a3010" stroke-width="1" transform="rotate(${ang} 60 68)"/>`;
    }).join("");
    const plates = Array.from({ length: 10 }, (_, i) => {
      const ang = i * 36;
      return `<line x1="60" y1="36" x2="60" y2="51" stroke="${a}" stroke-width="2.4" transform="rotate(${ang} 60 68)"/>`;
    }).join("");
    return `<g class="rk-ouro-wheel">
      ${spines}
      <circle cx="60" cy="68" r="30" fill="none" stroke="${c}" stroke-width="16"/>
      <circle cx="60" cy="68" r="24" fill="none" stroke="${b}" stroke-width="5" opacity=".75"/>
      ${plates}
      <ellipse cx="75" cy="43" rx="14" ry="11" fill="${c}" stroke="#593c18" stroke-width="1.5"/>
      <path d="M64 46L51 43L61 38Z" fill="${a}"/>
      <ellipse cx="78" cy="40" rx="4" ry="3.2" fill="#fff"/>
      <circle cx="79" cy="40" r="2.2" fill="#181a24"/>
      <path d="M63 45L54 43" stroke="#181a24" stroke-width="2" stroke-linecap="round"/>
    </g>`;
  }

  // Signature #3: Frilled Lizard pops full 360 sunburst collar & sprints on hind legs!
  if (frilled && act === "signature") {
    const rays = Array.from({ length: 12 }, (_, i) => {
      const ang = -155 + i * 28;
      return `<path d="M60 44L54 4L66 4Z" fill="${i % 2 ? a : b}" stroke="${c}" stroke-width="1.2" transform="rotate(${ang} 60 44)"/>`;
    }).join("");
    const { scarf, hat } = festAcc(stage, 65, 21);
    return `<g class="rk-frill-pop">
      <path d="M76 92C102 98 114 82 108 58" stroke="${c}" stroke-width="7" stroke-linecap="round" fill="none"/>
      <path class="rk-frill-legl" d="M51 86L38 106L30 112M38 106L42 114" stroke="${c}" stroke-width="6.5" stroke-linecap="round" fill="none"/>
      <path class="rk-frill-legr" d="M69 86L82 106L90 112M82 106L78 114" stroke="${c}" stroke-width="6.5" stroke-linecap="round" fill="none"/>
      <g class="rk-frill-disk">
        <circle cx="60" cy="44" r="40" fill="${c}" stroke="${a}" stroke-width="3"/>
        ${rays}
        <circle cx="60" cy="44" r="28" fill="${a}" opacity=".82"/>
      </g>
      <ellipse cx="60" cy="80" rx="15" ry="18" fill="${c}"/>
      <ellipse cx="60" cy="82" rx="9" ry="12" fill="${b}"/>
      <g class="rk-frill-arms">
        <path d="M46 72L28 64L23 68M74 72L92 64L97 68" stroke="${c}" stroke-width="4.5" stroke-linecap="round" fill="none"/>
      </g>
      <ellipse cx="60" cy="44" rx="19" ry="16" fill="${c}" stroke="#592e14" stroke-width="1.5"/>
      <ellipse cx="60" cy="54" rx="12" ry="7" fill="#ff7d95" stroke="#181a24" stroke-width="1.8"/>
      <path d="M53 53q7 -3 14 0" stroke="#ffe49e" stroke-width="2" fill="none"/>
      ${eyesMarkup(mood, 50, 70, 39, 4.4, "#221810")}
      ${scarf}${hat}
    </g>`;
  }

  const tail = uro
    ? `<path d="M74 92C96 96 112 86 108 70C105 62 96 66 96 74" stroke="${c}" stroke-width="13" stroke-linecap="round" fill="none"/><path d="M84 86l3 10M92 84l4 9M100 79l6 6M103 71l7 2" stroke="${a}" stroke-width="2.6" stroke-linecap="round"/>`
    : armadillo
    ? `<path d="M74 92C98 95 110 82 104 62C100 50 90 52 90 60" stroke="${c}" stroke-width="10" stroke-linecap="round" fill="none"/><path d="M84 88l3 -6M93 84l5 -5M100 76l6 -4M102 66l6 -1" stroke="${a}" stroke-width="3" stroke-linecap="round"/>`
    : gila
    ? `<path d="M74 92C96 96 110 88 106 74C103 68 96 71 96 78" stroke="${c}" stroke-width="13" stroke-linecap="round" fill="none"/><path d="M85 88v10M96 82l4 9M103 74l5 5" stroke="${b}" stroke-width="4" stroke-linecap="round"/>`
    : `<path d="M74 92C102 96 114 78 109 50C107 40 100 42 100 49" stroke="${c}" stroke-width="${beardie ? 9 : 7.5}" stroke-linecap="round" fill="none"/>${gIguana || wDragon || frilled ? `<path d="M88 92l2 -5M98 85l4 -4M106 72l5 -3M108 58l5 -2" stroke="${a}" stroke-width="3" stroke-linecap="round"/>` : ""}`;

  const frill = frilled
    ? `<g><path d="M40 44C26 42 26 60 39 62Z" fill="${a}" stroke="${c}" stroke-width="2"/><path d="M80 44C94 42 94 60 81 62Z" fill="${a}" stroke="${c}" stroke-width="2"/></g>`
    : "";

  const crest = gIguana || wDragon || rhinoIg || tuatara
    ? `<path d="M56 14L60 22L64 14M44 72l4 -6l4 6M56 71l4 -6l4 6M68 72l4 -6l4 6" stroke="${tuatara ? b : a}" stroke-width="2.4" stroke-linejoin="round" fill="none"/>`
    : "";

  const beard = beardie
    ? `<path d="M35 58L32 67L41 64L45 73L53 67L60 76L67 67L75 73L79 64L88 67L85 58Z" fill="${a}" stroke="#2a1d14" stroke-width="1.2"/>`
    : gIguana || wDragon
    ? `<path d="M49 62Q60 80 71 62Z" fill="${gIguana ? "#e88a38" : "#2890d8"}" opacity=".9"/>`
    : "";

  const horns = rhinoIg
    ? `<path d="M55 48L57 40L59 48ZM60 46L60 36L62 46ZM61 48L63 40L65 48Z" fill="#d8dadc" stroke="#222" stroke-width="1"/>`
    : tuatara
    ? `<circle cx="60" cy="31" r="2.3" fill="${a}" stroke="#283424" stroke-width="1"/>`
    : "";

  const bodyPat = gila
    ? `<path d="M40 78Q60 72 80 78M38 88Q60 82 82 88M42 98Q60 92 78 98" stroke="${b}" stroke-width="5.5" stroke-dasharray="4 3" stroke-linecap="round" fill="none"/><circle cx="48" cy="34" r="2.6" fill="${b}"/><circle cx="72" cy="34" r="2.6" fill="${b}"/>`
    : armadillo
    ? `<path d="M38 78H82M37 86H83M39 94H81M44 72v28M55 71v30M66 71v30M76 72v28" stroke="${a}" stroke-width="2.1" opacity=".82"/>`
    : uro
    ? `<circle cx="46" cy="80" r="2.5" fill="${b}"/><circle cx="60" cy="76" r="2.5" fill="${b}"/><circle cx="72" cy="82" r="2.5" fill="${b}"/><circle cx="54" cy="90" r="2.5" fill="${b}"/><circle cx="67" cy="92" r="2.5" fill="${b}"/>`
    : wDragon || gIguana
    ? `<path d="M40 78Q60 84 80 78M40 88Q60 94 80 88" stroke="${a}" stroke-width="2.5" fill="none" opacity=".8"/>${gIguana ? `<circle cx="38" cy="55" r="4.5" fill="${b}" stroke="#1f4d24" stroke-width="1.3"/><circle cx="82" cy="55" r="4.5" fill="${b}" stroke="#1f4d24" stroke-width="1.3"/>` : ""}`
    : beardie
    ? `<path d="M35 80l-4 3l4 3M85 80l4 3l-4 3M34 90l-4 3l4 3M86 90l4 3l-4 3" stroke="${a}" stroke-width="2.2" fill="none"/>`
    : "";

  const legs = `
    <path d="M36 86L23 97L28 103L40 94ZM84 86L97 97L92 103L80 94ZM40 102L28 112L35 115L46 106ZM80 102L92 112L85 115L74 106Z" fill="${c}"/>`;

  const eyeIris = tuatara || gila ? "#141418" : beardie ? "#b86a18" : "#1c1f28";
  const aEyes = eyesMarkup(mood, 46, 74, 44, 4.8, eyeIris, tuatara || beardie, "#0d0e12");
  const { scarf, hat } = festAcc(stage, 67, 22);

  return `${tail}${legs}${frill}
    <ellipse cx="60" cy="89" rx="${beardie || uro || gila ? 26 : 22}" ry="19" fill="${c}"/>
    <ellipse cx="60" cy="93" rx="15" ry="13" fill="${b}" opacity="${gila ? 0.5 : 0.9}"/>
    ${bodyPat}${beard}${crest}
    <path d="M33 48C34 28 46 21 60 21C74 21 86 28 87 48C87 61 73 69 60 69C47 69 33 61 33 48Z" fill="${c}"/>
    <ellipse cx="60" cy="58" rx="14" ry="8" fill="${b}" opacity="${gila ? 0.3 : 0.85}"/>
    ${horns}
    <ellipse cx="38" cy="53" rx="4.2" ry="2.4" fill="#ff8fa8" opacity=".46"/>
    <ellipse cx="82" cy="53" rx="4.2" ry="2.4" fill="#ff8fa8" opacity=".46"/>
    ${aEyes}
    <path d="M51 59Q60 64 69 59" stroke="#181a24" stroke-width="2" stroke-linecap="round" fill="none"/>
    ${scarf}${hat}`;
}

function drawSkink(id, c, b, a, mood, stage, act = "") {
  const bts = id === "bluetongueskink";
  const shingle = id === "shingleback";
  const tegu = id === "argentinetegu";
  const blueFlash = (bts || shingle) && act === "signature";

  const tail = shingle
    ? `<path d="M74 92C92 98 106 94 104 80C102 70 88 73 80 82Z" fill="${c}" stroke="#2d2218" stroke-width="2"/>`
    : `<path d="M74 92C102 96 114 80 107 58C105 51 98 53 99 60" stroke="${c}" stroke-width="${bts ? 11 : 9}" stroke-linecap="round" fill="none"/>`;

  const bands = shingle
    ? `<path d="M40 78l5 -4l5 4l5 -4l5 4l5 -4l5 4l5 -4l5 4M38 88l5 -4l5 4l5 -4l5 4l5 -4l5 4l5 -4l5 4" stroke="${b}" stroke-width="2.2" fill="none"/>`
    : tegu
    ? `<path d="M38 78Q60 72 82 78M37 87Q60 81 83 87M40 96Q60 90 80 96" stroke="#f4f4f8" stroke-width="4" stroke-dasharray="3 3" stroke-linecap="round" fill="none"/><ellipse cx="37" cy="54" rx="7" ry="6" fill="#24262c"/><ellipse cx="83" cy="54" rx="7" ry="6" fill="#24262c"/>`
    : `<path d="M39 78Q60 72 81 78M38 88Q60 82 82 88M42 98Q60 92 78 98" stroke="#3c2618" stroke-width="4.5" stroke-linecap="round" fill="none"/>`;

  // Signature #4: Blue-tongued skink & Shingleback gapes pink & flashes broad UV-cobalt tongue!
  const tongue = blueFlash
    ? `<g>
        <ellipse cx="60" cy="60" rx="10.5" ry="6" fill="#ff9eb5" stroke="#181a24" stroke-width="1.6"/>
        <g class="rk-bts-flash">
          <path d="M51 60Q60 88 69 60Z" fill="#1d6bff" stroke="#123aa0" stroke-width="1.5"/>
          <path d="M56 62Q60 80 64 62Z" fill="#78c0ff" opacity=".85"/>
        </g>
        <path class="rk-bts-glint" d="M36 69l2 -4l2 4l4 2l-4 2l-2 4l-2 -4l-4 -2Z" fill="#78d4ff"/>
        <path class="rk-bts-glint" d="M82 71l1.5 -3l1.5 3l3 1.5l-3 1.5l-1.5 3l-1.5 -3l-3 -1.5Z" fill="#78d4ff"/>
       </g>`
    : bts || shingle
    ? `<path class="rk-bts-blep" d="M55 61Q60 77 65 61Z" fill="#2f7bff" stroke="#1842a8" stroke-width="1.2"/>`
    : mood === "sad"
    ? ""
    : `<path d="M60 62v8M60 70l-3 4M60 70l3 4" stroke="#ff6e8a" stroke-width="2.2" stroke-linecap="round" fill="none"/>`;

  const { scarf, hat } = festAcc(stage, 66, 22);
  return `${tail}
    <path d="M36 88L26 98L31 103L40 94ZM84 88L94 98L89 103L80 94ZM41 103L32 112L38 115L46 106ZM79 103L88 112L82 115L74 106Z" fill="${c}"/>
    <ellipse cx="60" cy="89" rx="25" ry="20" fill="${c}"/>
    <ellipse cx="60" cy="94" rx="15" ry="13" fill="${b}"/>
    ${bands}
    <path d="M33 48C33 28 45 21 60 21C75 21 87 28 87 48C87 60 74 68 60 68C46 68 33 60 33 48Z" fill="${c}"/>
    <ellipse cx="60" cy="58" rx="14" ry="8" fill="${b}"/>
    <ellipse cx="38" cy="53" rx="4.2" ry="2.4" fill="#ff8fa8" opacity=".48"/>
    <ellipse cx="82" cy="53" rx="4.2" ry="2.4" fill="#ff8fa8" opacity=".48"/>
    ${eyesMarkup(mood, 46, 74, 44, 4.8, "#181a24")}
    ${blueFlash ? "" : `<path d="M50 58Q60 63 70 58" stroke="#181a24" stroke-width="2" fill="none"/>`}
    ${tongue}${scarf}${hat}`;
}

function drawChameleon(id, c, b, a, mood, stage, act = "") {
  const veiled = id === "veiledchameleon";
  const pal = (CHAM_PALETTES[id] || CHAM_PALETTES.pantherchameleon)[mood] || CHAM_PALETTES.pantherchameleon.happy;
  const sig = act === "signature";
  const bodyCol = pal.c;
  const bellyCol = pal.b;
  const barCol = pal.a;
  const casqueCol = pal.casque;

  const casque = veiled
    ? `<path class="rk-cham-body" d="M46 36Q56 6 70 16L74 38Z" fill="${casqueCol}" stroke="#206834" stroke-width="2"/>`
    : `<path class="rk-cham-body" d="M46 34Q58 21 72 28Z" fill="${casqueCol}"/>`;

  const stressSpots = id === "veiledchameleon" && mood === "sad"
    ? `<circle cx="48" cy="52" r="2.2" fill="#f2d03b"/><circle cx="62" cy="50" r="2.5" fill="#f2d03b"/><circle cx="71" cy="56" r="2" fill="#f2d03b"/><circle cx="52" cy="64" r="2" fill="#f2d03b"/>`
    : "";

  const bars = `<path class="rk-cham-bars" d="M42 46Q48 56 44 68M55 44Q60 56 56 72M68 46Q72 57 69 72" stroke="${barCol}" stroke-width="5" stroke-linecap="round" fill="none" opacity=".9"/><path d="M36 59H78" stroke="${bellyCol}" stroke-width="2.5" stroke-linecap="round" opacity=".88"/>${stressSpots}`;

  // Independent swiveling conical turret eyes
  const cEyes = mood === "sleepy"
    ? `<path d="M42 43q4 3 8 0M53 43q3 3 7 0" stroke="#30323c" stroke-width="2.2" fill="none" stroke-linecap="round"/>`
    : mood === "love"
    ? eyesMarkup("love", 45, 56, 42, 4.4)
    : `<g>
        <circle cx="44" cy="42" r="5.2" fill="${pal.bar2}" opacity=".7"/>
        <circle cx="56" cy="42" r="4.6" fill="${pal.bar2}" opacity=".7"/>
        <g class="rk-cham-eyel"><circle cx="44" cy="42" r="3" fill="#181a24"/><circle cx="45" cy="40.8" r="1.1" fill="#fff"/></g>
        <g class="rk-cham-eyer"><circle cx="56" cy="42" r="2.8" fill="#181a24"/><circle cx="57" cy="41" r="1" fill="#fff"/></g>
       </g>`;

  const zapTongue = sig
    ? `<g class="rk-cham-zap"><path d="M38 51L10 47" stroke="#ff6c9a" stroke-width="3.6" stroke-linecap="round"/><circle cx="8" cy="47" r="4.2" fill="#ff487c"/></g>`
    : "";

  const { scarf, hat } = festAcc(stage, 72, veiled ? 15 : 22);

  return `<g class="${sig ? "rk-cham-sig" : ""}">
    <path d="M12 88Q60 80 108 90" stroke="#6d482a" stroke-width="9" stroke-linecap="round" fill="none"/>
    <path class="rk-cham-body" d="M74 72C94 74 104 60 98 46C92 34 78 40 80 51C82 58 90 58 90 51" stroke="${bodyCol}" stroke-width="7.5" stroke-linecap="round" fill="none"/>
    <ellipse class="rk-cham-body" cx="58" cy="58" rx="23" ry="18" fill="${bodyCol}"/>
    ${bars}
    <path class="rk-cham-body" d="M42 73L40 85M46 73L47 85M68 73L66 85M72 73L74 85" stroke="${bodyCol}" stroke-width="4.5" stroke-linecap="round"/>
    ${casque}
    <circle class="rk-cham-body" cx="48" cy="43" r="14" fill="${bodyCol}"/>
    <circle cx="48" cy="43" r="9.5" fill="${bellyCol}" opacity=".28"/>
    ${zapTongue}
    ${cEyes}
    <path d="M38 51Q47 55 55 50" stroke="#181a24" stroke-width="2" stroke-linecap="round" fill="none"/>
    <ellipse cx="40" cy="49" rx="3.4" ry="2" fill="#ff8fa8" opacity=".55"/>
    ${scarf}${hat}
  </g>`;
}

function drawSnake(id, c, b, a, tl, mood, stage, act = "") {
  const perch = tl === "perch";
  const blueViper = id === "bluepitviper";
  const emBoa = id === "emeraldtreeboa";
  const boom = id === "boomslang";
  const hood = id === "kingcobra";
  const hognose = id === "hognose";
  const sand = id === "sandboa";
  const rainbow = id === "rainbowboa";
  const retic = id === "reticpython";
  const rhino = id === "rhinoviper";
  const spider = id === "spiderviper";

  // Signature #1: Western Hognose dramatic upside-down belly-up play-dead + limp hanging tongue!
  if (hognose && act === "signature") {
    const { scarf, hat } = festAcc(stage, 60, 26);
    return `<g class="rk-hog-dead">
      <path d="M84 92C102 90 108 78 100 68" stroke="${c}" stroke-width="7" stroke-linecap="round" fill="none"/>
      <ellipse cx="60" cy="84" rx="33" ry="15" fill="#2a2832"/>
      <ellipse cx="60" cy="81" rx="30" ry="12" fill="${b}"/>
      <path d="M34 80v8M43 76v10M52 75v11M61 75v11M70 76v10M79 78v9M86 80v7" stroke="#2a2832" stroke-width="2.6" opacity=".82"/>
      <path d="M36 96Q60 88 84 96" stroke="${c}" stroke-width="8" stroke-linecap="round" fill="none"/>
      <ellipse cx="60" cy="56" rx="18" ry="14" fill="${b}" stroke="${a}" stroke-width="1.5"/>
      <path d="M51 66L60 73L69 66Q60 61 51 66Z" fill="${c}" stroke="${a}" stroke-width="1.4"/>
      <ellipse cx="60" cy="58" rx="9" ry="5.5" fill="#ff8ca4" stroke="#181a24" stroke-width="1.4"/>
      <g class="rk-hog-tongue">
        <path d="M60 58C68 62 72 72 79 74M79 74l4 -1M79 74l2 4" stroke="#ff4f7d" stroke-width="2.6" stroke-linecap="round" fill="none"/>
      </g>
      <path d="M44 45l6 6M50 45l-6 6M70 45l6 6M76 45l-6 6" stroke="#181a24" stroke-width="2.4" stroke-linecap="round"/>
      ${scarf}${hat}
    </g>`;
  }

  if (perch) {
    const tailTip = blueViper
      ? `<path d="M88 68C98 86 92 104 82 104" stroke="${a}" stroke-width="6.5" stroke-linecap="round" fill="none"/>`
      : `<path d="M88 68C96 84 91 99 84 102" stroke="${c}" stroke-width="5.5" stroke-linecap="round" fill="none"/>`;
    const marks = emBoa
      ? `<path d="M35 74L40 66L45 74ZM57 74L62 66L67 74ZM79 74L84 66L89 74Z" fill="#fff"/>`
      : id === "greentreepython"
      ? `<circle cx="40" cy="70" r="2.6" fill="${b}"/><circle cx="62" cy="70" r="2.8" fill="${a}"/><circle cx="84" cy="70" r="2.6" fill="${b}"/>`
      : "";
    const headPts = boom ? `<circle cx="46" cy="45" r="6.4" fill="${b}"/><circle cx="74" cy="45" r="6.4" fill="${b}"/>` : "";
    const eyeCol = blueViper ? "#e05228" : boom ? "#185a2c" : "#d89a1c";
    const sEyes = eyesMarkup(mood, 46, 74, 45, boom ? 6 : 4.8, eyeCol, !boom, "#0c0e14");
    const pits = blueViper || emBoa ? `<circle cx="43" cy="54" r="1.4" fill="#182026"/><circle cx="77" cy="54" r="1.4" fill="#182026"/>` : "";
    const { scarf, hat } = festAcc(stage, 62, 24);
    return `
      <path d="M12 78H108" stroke="#6c4a2d" stroke-width="8" stroke-linecap="round"/>
      ${tailTip}
      <path d="M28 76C26 58 46 58 48 76C50 92 66 92 68 76C70 58 90 58 88 76" stroke="${c}" stroke-width="11" stroke-linecap="round" fill="none"/>
      <path d="M32 76C30 62 42 62 44 76M72 76C74 62 86 62 84 76" stroke="${b}" stroke-width="3.5" fill="none" opacity=".55"/>
      ${marks}
      <path d="M36 46C35 30 46 24 60 24C74 24 85 30 84 46C83 56 71 63 60 63C49 63 37 56 36 46Z" fill="${c}"/>
      ${headPts}${pits}
      <ellipse cx="40" cy="51" rx="3.8" ry="2.2" fill="#ff8fa8" opacity=".48"/>
      <ellipse cx="80" cy="51" rx="3.8" ry="2.2" fill="#ff8fa8" opacity=".48"/>
      ${sEyes}
      ${mood !== "sad" ? `<path d="M60 61v7M60 68l-3 4M60 68l3 4" stroke="#ff6e8a" stroke-width="2" stroke-linecap="round" fill="none"/>` : ""}
      ${scarf}${hat}`;
  }

  if (hood) {
    const { scarf, hat } = festAcc(stage, 58, 22);
    return `
      <ellipse cx="60" cy="100" rx="36" ry="14" fill="${c}"/>
      <ellipse cx="60" cy="90" rx="28" ry="11" fill="${c}"/>
      <path d="M38 96Q60 88 82 96M42 87Q60 80 78 87" stroke="${b}" stroke-width="3" fill="none" opacity=".82"/>
      <path d="M41 72C33 52 38 35 60 35C82 35 87 52 79 72Q60 80 41 72Z" fill="${c}"/>
      <path d="M46 66Q60 72 74 66Q70 50 60 50Q50 50 46 66Z" fill="${b}" opacity=".9"/>
      <path d="M46 54Q60 47 74 54" stroke="${a}" stroke-width="2.5" fill="none"/>
      <ellipse cx="60" cy="40" rx="18" ry="14" fill="${c}"/>
      <path d="M51 28h7v6h-7ZM62 28h7v6h-7Z" fill="${a}" opacity=".45"/>
      ${eyesMarkup(mood, 49, 49 + 22, 39, 4.6, "#c89020", false)}
      ${mood !== "sad" ? `<path d="M60 52v7M60 59l-3 3.5M60 59l3 3.5" stroke="#ff6e8a" stroke-width="2" stroke-linecap="round" fill="none"/>` : ""}
      ${scarf}${hat}`;
  }

  // Coiled terrestrial snakes
  const coilMarks = retic
    ? `<path d="M30 88L40 80L50 88L40 96ZM50 88L60 80L70 88L60 96ZM70 88L80 80L90 88L80 96Z" stroke="${a}" stroke-width="2.4" fill="none"/><circle cx="40" cy="88" r="2.2" fill="${b}"/><circle cx="60" cy="88" r="2.2" fill="${b}"/><circle cx="80" cy="88" r="2.2" fill="${b}"/>`
    : rhino
    ? `<path d="M32 88L42 80L48 92ZM54 84L60 75L66 84ZM72 92L78 80L88 88Z" fill="${a}"/><circle cx="44" cy="84" r="3" fill="${b}"/><circle cx="76" cy="84" r="3" fill="${b}"/>`
    : rainbow
    ? `<path d="M26 88Q60 70 94 88" stroke="#68d8ff" stroke-width="3" fill="none" opacity=".55"/><path d="M29 94Q60 77 91 94" stroke="#ff76e8" stroke-width="2.5" fill="none" opacity=".42"/><circle cx="42" cy="88" r="5" fill="none" stroke="#1f1512" stroke-width="2.5"/><circle cx="60" cy="83" r="5" fill="none" stroke="#1f1512" stroke-width="2.5"/><circle cx="78" cy="88" r="5" fill="none" stroke="#1f1512" stroke-width="2.5"/>`
    : sand
    ? `<ellipse cx="40" cy="88" rx="6" ry="4" fill="${a}"/><ellipse cx="61" cy="84" rx="7" ry="4.5" fill="${a}"/><ellipse cx="81" cy="90" rx="6" ry="4" fill="${a}"/><ellipse cx="52" cy="99" rx="6" ry="4" fill="${a}"/>`
    : id === "ballpython"
    ? `<ellipse cx="42" cy="88" rx="7" ry="5" fill="${a}"/><circle cx="42" cy="88" r="2" fill="${c}"/><ellipse cx="62" cy="84" rx="7" ry="5" fill="${a}"/><circle cx="62" cy="84" r="2" fill="${c}"/><ellipse cx="80" cy="90" rx="6" ry="4.5" fill="${a}"/>`
    : `<path d="M30 88Q40 80 50 88M52 84Q60 77 68 84M72 88Q82 80 92 88M38 100Q50 93 62 100M66 100Q78 93 88 100" stroke="${a}" stroke-width="4.5" stroke-linecap="round" fill="none" opacity=".88"/>`;

  const tailFeature = spider
    ? `<path d="M88 94C102 88 108 74 103 58" stroke="${c}" stroke-width="5.5" stroke-linecap="round" fill="none"/><ellipse cx="102" cy="54" rx="4.5" ry="5.5" fill="${a}"/><path d="M97 50l-6 -4M96 54l-7 0M97 58l-6 4M107 50l6 -4M108 54l7 0M107 58l6 4" stroke="${a}" stroke-width="1.6" stroke-linecap="round"/>`
    : `<path d="M86 102C105 100 112 86 103 75C98 69 91 75 95 82" stroke="${c}" stroke-width="7.5" stroke-linecap="round" fill="none"/>`;

  const noseExtras = hognose
    ? `<path d="M52 57L60 49L68 57Q60 63 52 57Z" fill="${b}" stroke="${a}" stroke-width="1.6"/>`
    : rhino
    ? `<path d="M54 52L56 38L59 52ZM61 52L64 38L66 52Z" fill="#f0d878" stroke="#1b1d28" stroke-width="1"/>`
    : spider
    ? `<path d="M40 34L38 25L45 32ZM80 34L82 25L75 32Z" fill="${a}"/>`
    : "";

  const eyeY = sand ? 41 : 47;
  const eyeOff = sand ? 9 : 13;
  const eyeCol = retic || rhino ? "#d88a20" : "#181a24";
  const { scarf, hat } = festAcc(stage, 64, 27);

  return `${tailFeature}
    <ellipse cx="60" cy="96" rx="34" ry="15" fill="${c}"/>
    <ellipse cx="60" cy="100" rx="24" ry="9" fill="${b}" opacity=".9"/>
    <ellipse cx="60" cy="86" rx="28" ry="13" fill="${c}"/>
    ${coilMarks}
    <ellipse cx="60" cy="48" rx="${hognose || sand ? 18 : 21}" ry="15" fill="${c}"/>
    <ellipse cx="60" cy="56" rx="13" ry="7.5" fill="${b}" opacity=".9"/>
    ${noseExtras}
    <ellipse cx="40" cy="52" rx="3.8" ry="2.2" fill="#ff8fa8" opacity=".48"/>
    <ellipse cx="80" cy="52" rx="3.8" ry="2.2" fill="#ff8fa8" opacity=".48"/>
    ${eyesMarkup(mood, 60 - eyeOff, 60 + eyeOff, eyeY, sand ? 3.8 : 4.8, eyeCol, rhino || spider, "#0a0b10")}
    ${mood !== "sad" ? `<path d="M60 61v7M60 68l-3 4M60 68l3 4" stroke="#ff6e8a" stroke-width="2" stroke-linecap="round" fill="none"/>` : ""}
    ${scarf}${hat}`;
}

function drawChelonian(id, c, b, a, mood, stage, act = "") {
  const radiated = id === "radiatedtortoise";
  const sulcata = id === "sulcata";
  const box = id === "boxturtle";
  const redfoot = id === "redfoottortoise";
  const galap = id === "galapagostortoise";
  const mata = id === "matamata";
  const snapper = id === "alligatorsnapper";
  const pignose = id === "pignoseturtle";
  const snapSig = snapper && act === "signature";
  const mataSig = mata && act === "signature";

  const legsCol = redfoot ? a : c;
  const limbs = pignose
    ? `<path d="M36 86Q14 78 14 96Q22 104 38 98ZM84 86Q106 78 106 96Q98 104 82 98ZM40 102Q30 116 44 114ZM80 102Q90 116 76 114Z" fill="${c}"/>`
    : `<ellipse cx="38" cy="108" rx="9" ry="7" fill="${legsCol}"/><ellipse cx="82" cy="108" rx="9" ry="7" fill="${legsCol}"/><circle cx="32" cy="106" r="2.2" fill="${a}"/><circle cx="38" cy="103" r="2.2" fill="${a}"/><circle cx="82" cy="103" r="2.2" fill="${a}"/><circle cx="88" cy="106" r="2.2" fill="${a}"/>`;

  const shell = snapper
    ? `<path d="M22 92C22 50 42 42 60 42C78 42 98 50 98 92Z" fill="${c}" stroke="#26231d" stroke-width="2.5"/><path d="M40 50l5 -8l6 8M56 44l4 -9l4 9M72 50l5 -8l6 8M35 70l4 -6l5 6M56 66l4 -7l4 7M76 70l4 -6l5 6" fill="${c}" stroke="#221e19" stroke-width="1.8"/>`
    : galap
    ? `<path d="M24 94C24 46 38 34 60 36C82 34 96 46 96 94Z" fill="${c}" stroke="#28282c" stroke-width="2"/>`
    : `<path d="M24 92C24 48 40 38 60 38C80 38 96 48 96 92Z" fill="${c}" stroke="#24201c" stroke-width="2"/>`;

  const shellPat = radiated
    ? `<path d="M44 62l-10 -8M44 62l10 -10M44 62v12M44 62h-12M76 62l10 -8M76 62l-10 -10M76 62v12M76 62h12M60 76l-11 -9M60 76l11 -9M60 76v12" stroke="${b}" stroke-width="2" stroke-linecap="round"/>`
    : box
    ? `<path d="M44 62l-8 -7M44 62l8 -7M44 62v9M76 62l8 -7M76 62l-8 -7M76 62v9M60 54v16" stroke="${b}" stroke-width="2.4" stroke-linecap="round"/>`
    : sulcata || redfoot
    ? `<ellipse cx="44" cy="64" rx="7" ry="6" fill="${b}" opacity=".65"/><ellipse cx="76" cy="64" rx="7" ry="6" fill="${b}" opacity=".65"/><ellipse cx="60" cy="76" rx="8" ry="6" fill="${b}" opacity=".65"/>`
    : mata
    ? `<path d="M35 64l10 -6l15 6l15 -6l10 6" stroke="${b}" stroke-width="3" fill="none" opacity=".7"/>`
    : pignose
    ? `<path d="M26 90Q60 96 94 90" stroke="${b}" stroke-width="4" fill="none"/>`
    : "";

  const snapLureMarkup = snapper
    ? `<path d="M48 77L60 88L72 77Q70 70 60 70Q50 70 48 77Z" fill="${snapSig ? "#26181c" : "#2c2922"}" stroke="#181a24" stroke-width="1.4"/>
       ${snapSig ? `<circle class="rk-snap-ring" cx="60" cy="86" r="14" fill="none" stroke="#8de8ff" stroke-width="1.5"/>` : ""}
       <path class="rk-snap-lure" d="M55 83Q60 79 65 83Q62 87 58 84Q54 81 51 85" stroke="#ff5c8d" stroke-width="${snapSig ? 3.2 : 2.3}" stroke-linecap="round" fill="none"/>`
    : "";

  const mataGulpMarkup = mata
    ? `<g class="${mataSig ? "rk-mata-gulp" : ""}">
        <path d="M40 76L50 56L70 56L80 76Q60 88 40 76Z" fill="${b}" stroke="${a}" stroke-width="1.8"/>
        <path d="M36 74l-5 -3M37 78l-6 1M84 74l5 -3M83 78l6 1" stroke="${b}" stroke-width="2.5" stroke-linecap="round"/>
        <rect x="58" y="49" width="4" height="8" rx="2" fill="${b}"/>
        ${mataSig
          ? `<ellipse cx="60" cy="79" rx="11" ry="7.5" fill="#2c1412" stroke="#180b0a" stroke-width="1.5"/>
             <path class="rk-mata-in" d="M47 54L56 72M73 54L64 72M54 48L59 70M66 48L61 70" stroke="#7fe8ff" stroke-width="2.2" stroke-linecap="round"/>
             <circle class="rk-mata-in" cx="56" cy="56" r="2.2" fill="#bfefff"/>
             <circle class="rk-mata-in" cx="65" cy="54" r="1.8" fill="#bfefff"/>`
          : `<path d="M48 77Q60 83 72 77" stroke="#2c1810" stroke-width="2" fill="none"/>`}
       </g>`
    : "";

  const head = mata
    ? mataGulpMarkup
    : pignose
    ? `<circle cx="60" cy="73" r="14" fill="${c}"/><ellipse cx="60" cy="77" rx="6.5" ry="4.5" fill="${a}"/><circle cx="57.8" cy="77" r="1.4" fill="#3a2024"/><circle cx="62.2" cy="77" r="1.4" fill="#3a2024"/>`
    : `<ellipse cx="60" cy="74" rx="${galap ? 12 : 14}" ry="${snapSig ? 15 : 13}" fill="${c}"/><ellipse cx="60" cy="79" rx="10" ry="6" fill="${b}" opacity=".85"/>${redfoot ? `<circle cx="60" cy="68" r="4" fill="${a}"/>` : ""}${snapLureMarkup}`;

  const tEyeCol = box ? "#e84a28" : "#181a24";
  const tEyes = eyesMarkup(mood, 51, 69, mata ? 66 : 70, 3.6, tEyeCol);
  const { scarf, hat } = festAcc(stage, 84, 30);

  return `
    ${limbs}${shell}${shellPat}
    <ellipse cx="60" cy="94" rx="34" ry="8" fill="${b}" opacity=".9"/>
    ${head}
    ${tEyes}
    ${mataSig || snapSig ? "" : `<path d="M54 81Q60 85 66 81" stroke="#181a24" stroke-width="1.8" stroke-linecap="round" fill="none"/>`}
    ${scarf}${hat}`;
}

function drawCroc(id, c, b, a, mood, stage) {
  const gharial = id === "gharial";
  const spec = id === "spectacledcaiman";
  const dwarf = id === "dwarfcaiman";

  const tail = `<path d="M74 92C102 96 113 78 106 56C104 49 97 51 98 58" stroke="${c}" stroke-width="10" stroke-linecap="round" fill="none"/><path d="M86 89l4 -5M96 81l5 -4M104 68l5 -2" stroke="${a}" stroke-width="3" stroke-linecap="round"/>`;
  const snout = gharial
    ? `<path d="M52 54L56 80L64 80L68 54Z" fill="${c}" stroke="#293d2e" stroke-width="1.4"/><circle cx="60" cy="80" r="6" fill="${a}" stroke="#293d2e" stroke-width="1.5"/><path d="M55 62l-2 1M55 68l-2 1M55 74l-2 1M65 62l2 1M65 68l2 1M65 74l2 1" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/>`
    : `<ellipse cx="60" cy="60" rx="${dwarf ? 13 : 16}" ry="${dwarf ? 9 : 11}" fill="${c}"/><ellipse cx="60" cy="62" rx="12" ry="6.5" fill="${b}" opacity=".9"/><path d="M47 61l2 4M54 64l1.5 3.5M66 64l-1.5 3.5M73 61l-2 4" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>`;
  const specBridge = spec
    ? `<path d="M47 44Q60 39 73 44" stroke="${a}" stroke-width="3" stroke-linecap="round" fill="none"/>`
    : "";
  const { scarf, hat } = festAcc(stage, 72, 22);

  return `${tail}
    <path d="M35 86L23 96L28 102L40 94ZM85 86L97 96L92 102L80 94ZM40 102L28 112L35 115L46 106ZM80 102L92 112L85 115L74 106Z" fill="${c}"/>
    <ellipse cx="60" cy="90" rx="24" ry="19" fill="${c}"/>
    <ellipse cx="60" cy="94" rx="15" ry="13" fill="${b}"/>
    <path d="M42 78h36M40 87h40M44 96h32" stroke="${a}" stroke-width="2.2" stroke-dasharray="4 4" opacity=".65"/>
    <ellipse cx="60" cy="45" rx="22" ry="16" fill="${c}"/>
    ${specBridge}
    ${snout}
    <ellipse cx="40" cy="52" rx="4" ry="2.2" fill="#ff8fa8" opacity=".45"/>
    <ellipse cx="80" cy="52" rx="4" ry="2.2" fill="#ff8fa8" opacity=".45"/>
    ${eyesMarkup(mood, 46, 74, 43, dwarf ? 5.2 : 4.6, "#181a24", !dwarf, "#0d0e12")}
    ${scarf}${hat}`;
}

export function reptileSvg(id, name, rar, c, b, a, ear, tl, stage = 1, mood = "happy", size = 0, act = "") {
  const scale = stage === 1 ? 0.85 : stage === 2 ? 0.93 : 1;
  const glow = rar === "l" ? `<circle cx="60" cy="64" r="54" fill="${a}" opacity=".15"/>` : "";
  const body =
    ear === "gecko" ? drawGecko(id, c, b, a, mood, stage, act)
    : ear === "agamid" ? drawAgamid(id, c, b, a, tl, mood, stage, act)
    : ear === "skink" ? drawSkink(id, c, b, a, mood, stage, act)
    : ear === "chameleon" ? drawChameleon(id, c, b, a, mood, stage, act)
    : ear === "snake" ? drawSnake(id, c, b, a, tl, mood, stage, act)
    : ear === "chelonian" ? drawChelonian(id, c, b, a, mood, stage, act)
    : drawCroc(id, c, b, a, mood, stage);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 124" ${size ? `width="${size}" height="${size}"` : ""} role="img" aria-label="${name}">${REPTILE_CSS}${glow}<g transform="translate(${60 - 60 * scale} ${124 - 122 * scale}) scale(${scale})"><ellipse cx="60" cy="116" rx="35" ry="4.5" fill="#000" opacity=".15"/>${body}</g></svg>`;
}

// --- Merged from reptiledata.js ---
// Sunscale Reptile House catalog, habitats, and Terrarium Pod drop probabilities.

export const REPTILE_TIERS = {
  c: { key: "c", label: "Common", color: "#8aa0b8", pct: 55, totalPct: "55%" },
  r: { key: "r", label: "Rare", color: "#3f8fe0", pct: 28, totalPct: "28%" },
  e: { key: "e", label: "Epic", color: "#9a5be0", pct: 12, totalPct: "12%" },
  l: { key: "l", label: "Legendary", color: "#f2a81d", pct: 4.785, totalPct: "4.785%" },
  chase: { key: "chase", label: "Chase", color: "#ff5cb8", totalPct: "0.215%", perPct: "0.005%–0.05%", note: "0.215% total (1 in 2,000 to 1 in 20,000)" },
};

export const HABITATS = {
  mesa: { id: "mesa", name: "Arid Basking Mesa", badge: "🪨", color: "#d9924c", desc: "Sun-warmed sandstone ledges, burrow sand, and succulent plots." },
  canopy: { id: "canopy", name: "Emerald Canopy Atrium", badge: "🌿", color: "#35b868", desc: "High bromeliad vines, misting branches, and cloud-forest moss." },
  lagoon: { id: "lagoon", name: "Sunlit Mangrove Lagoon", badge: "💧", color: "#38a8d8", desc: "Clear crystal shallows, cypress roots, and basking driftwood." },
  outback: { id: "outback", name: "Outback Varanid Pavilion", badge: "🦎", color: "#b8f23a", desc: "Red-rock terraces, hollow logs, and eucalyptus trunks." },
};

// [id, scientificName, regionNote, tierKey, chaseChanceLabel, habitatId]
const ROWS = [
  // Common
  ["leopardgecko", "Eublepharis macularius", "Rocky Deserts", "c", null, "mesa"],
  ["crestedgecko", "Correlophus ciliatus", "New Caledonia", "c", null, "canopy"],
  ["beardeddragon", "Pogona vitticeps", "Central Australia", "c", null, "mesa"],
  ["cornsnake", "Pantherophis guttatus", "Pine Woodlands", "c", null, "mesa"],
  ["ballpython", "Python regius", "West African Savanna", "c", null, "mesa"],
  ["hognose", "Heterodon nasicus", "Prairie Dunes", "c", null, "mesa"],
  ["sandboa", "Eryx colubrinus", "East African Sands", "c", null, "mesa"],
  ["greensnake", "Opheodrys aestivus", "Leafy Vines", "c", null, "canopy"],
  ["boxturtle", "Terrapene carolina", "Woodland Floor", "c", null, "lagoon"],
  ["redfoottortoise", "Chelonoidis carbonarius", "Neotropical Edges", "c", null, "canopy"],
  ["savannahmonitor", "Varanus exanthematicus", "Sub-Saharan Savanna", "c", null, "outback"],
  ["ackiemonitor", "Varanus acanthurus", "Australian Outback", "c", null, "outback"],
  ["fwc_normal", "Hydrodynastes gigas (Normal)", "Wetland Marshes", "c", null, "lagoon"],
  ["anole", "Anolis carolinensis", "Southeastern Gardens", "c", null, "canopy"],
  ["garter", "Thamnophis sirtalis", "Meadow Streams", "c", null, "lagoon"],
  ["redearedslider", "Trachemys scripta", "Sunlit Ponds", "c", null, "lagoon"],
  ["daygecko", "Phelsuma grandis", "Madagascar Palms", "c", null, "canopy"],

  // Rare
  ["bluetongueskink", "Tiliqua scincoides", "Australian Scrub", "r", null, "outback"],
  ["waterdragon", "Physignathus cocincinus", "Stream Overhangs", "r", null, "lagoon"],
  ["uromastyx", "Uromastyx aegyptia", "Sunbaked Gravel", "r", null, "mesa"],
  ["greeniguana", "Iguana iguana", "River Canopy", "r", null, "canopy"],
  ["tokaygecko", "Gekko gecko", "Tropical Groves", "r", null, "canopy"],
  ["shingleback", "Tiliqua rugosa", "Mallee Bushland", "r", null, "outback"],
  ["rainbowboa", "Epicrates cenchria", "Humid Forest", "r", null, "canopy"],
  ["sulcata", "Centrochelys sulcata", "Sahel Grasslands", "r", null, "mesa"],
  ["nilemonitor", "Varanus niloticus", "Riverbanks & Reeds", "r", null, "outback"],
  ["watermonitor", "Varanus salvator", "Mangroves & Lagoons", "r", null, "outback"],
  ["argusmonitor", "Varanus panoptes", "Northern Grasslands", "r", null, "outback"],
  ["fwc_hypo", "Hydrodynastes gigas (Hypo)", "Caramel Morph", "r", null, "lagoon"],
  ["kingsnake", "Lampropeltis californiae", "Chaparral Scrub", "r", null, "mesa"],
  ["milksnake", "Lampropeltis triangulum", "Tropical Forest Floor", "r", null, "canopy"],
  ["emeraldanole", "Anolis equestris", "High Crown Branches", "r", null, "canopy"],
  ["collaredlizard", "Crotaphytus collaris", "Boulders & Canyons", "r", null, "mesa"],

  // Epic
  ["argentinetegu", "Salvator merianae", "Pampas & Woods", "e", null, "outback"],
  ["leachianus", "Rhacodactylus leachianus", "Grande Terre Trees", "e", null, "canopy"],
  ["pantherchameleon", "Furcifer pardalis", "Coastal Forests", "e", null, "canopy"],
  ["veiledchameleon", "Chamaeleo calyptratus", "Highland Plateaus", "e", null, "canopy"],
  ["frilledlizard", "Chlamydosaurus kingii", "Eucalyptus Savanna", "e", null, "outback"],
  ["rhinoiguana", "Cyclura cornuta", "Limestone Caves", "e", null, "mesa"],
  ["armadillolizard", "Ouroborus cataphractus", "Karoo Rock Crevices", "e", null, "mesa"],
  ["leaftailgecko", "Uroplatus phantasticus", "Cloud Leaf Litter", "e", null, "canopy"],
  ["gilamonster", "Heloderma suspectum", "Sonoran Burrows", "e", null, "mesa"],
  ["greentreepython", "Morelia viridis", "Rainforest Vines", "e", null, "canopy"],
  ["emeraldtreeboa", "Corallus batesii", "Amazon Canopy", "e", null, "canopy"],
  ["matamata", "Chelus fimbriata", "Still Blackwater", "e", null, "lagoon"],
  ["spectacledcaiman", "Caiman crocodilus", "Warm Wetlands", "e", null, "lagoon"],
  ["dwarfcaiman", "Paleosuchus palpebrosus", "Flooded Forests", "e", null, "lagoon"],
  ["lacemonitor", "Varanus varius", "Eucalyptus Canopy", "e", null, "outback"],
  ["perentie", "Varanus giganteus", "Red Desert Outcrops", "e", null, "outback"],
  ["treemonitor", "Varanus prasinus", "Emerald Rainforest", "e", null, "outback"],
  ["bluemonitor", "Varanus doreanus", "Papuan River Forests", "e", null, "outback"],
  ["fwc_superhypo", "Hydrodynastes gigas (Super Hypo)", "Honey-Apricot Morph", "e", null, "lagoon"],
  ["parsonschameleon", "Calumma parsonii", "Humid Cloud Forest", "e", null, "canopy"],
  ["thornydevil", "Moloch horridus", "Red Spinifex Sands", "e", null, "mesa"],
  ["marineiguana", "Amblyrhynchus cristatus", "Galápagos Lava Shores", "e", null, "lagoon"],
  ["emeraldskink", "Lamprolepis smaragdina", "Coconut Palms", "e", null, "canopy"],
  ["softshell", "Apalone spinifera", "Sandy Riverbeds", "e", null, "lagoon"],

  // Legendary
  ["reticpython", "Malayopython reticulatus", "Island Jungles", "l", null, "canopy"],
  ["kingcobra", "Ophiophagus hannah", "Bamboo Highlands", "l", null, "canopy"],
  ["boomslang", "Dispholidus typus", "Acacia Crowns", "l", null, "canopy"],
  ["rhinoviper", "Bitis nasicornis", "Equatorial Streams", "l", null, "canopy"],
  ["spiderviper", "Pseudocerastes urarachnoides", "Gypsum Cliffs", "l", null, "mesa"],
  ["alligatorsnapper", "Macrochelys temminckii", "Deep Cypress Rivers", "l", null, "lagoon"],
  ["pignoseturtle", "Carettochelys insculpta", "Fly River Shallows", "l", null, "lagoon"],
  ["radiatedtortoise", "Astrochelys radiata", "Spiny Thickets", "l", null, "mesa"],
  ["galapagostortoise", "Chelonoidis niger", "Volcanic Highlands", "l", null, "mesa"],
  ["gharial", "Gavialis gangeticus", "Clear River Sandbars", "l", null, "lagoon"],
  ["chinesealligator", "Alligator sinensis", "Yangtze Reedbeds", "l", null, "lagoon"],
  ["tuatara", "Sphenodon punctatus", "Cook Strait Isles", "l", null, "mesa"],
  ["crocmonitor", "Varanus salvadorii", "High Papuan Canopy", "l", null, "outback"],
  ["komodo", "Varanus komodoensis", "Sunlit Volcanic Isles", "l", null, "outback"],
  ["fwc_truehypo", "Hydrodynastes gigas (True Hypo)", "Recessive Pastel Morph", "l", null, "lagoon"],
  ["blackmamba", "Dendroaspis polylepis", "Rocky Savanna", "l", null, "outback"],
  ["eyelashviper", "Bothriechis schlegelii", "Heliconia Blooms", "l", null, "canopy"],
  ["saltie", "Crocodylus porosus", "Estuary Mangroves", "l", null, "lagoon"],
  ["aldabra", "Aldabrachelys gigantea", "Coral Atoll Meadows", "l", null, "mesa"],

  // Chase odds vary by species.
  ["blackdragon", "Varanus salvator (Melanistic Morph)", "Melanistic Water Morph", "chase", "0.05% (1 in 2,000)", "outback"],
  ["fwc_lavender", "Hydrodynastes gigas (Lavender)", "Chase Lavender Morph", "chase", "0.05% (1 in 2,000)", "lagoon"],
  ["bluepitviper", "Trimeresurus insularis", "Komodo Blue Pit Viper", "chase", "0.05% (1 in 2,000)", "canopy"],
  ["fwc_patternless", "Hydrodynastes gigas (Patternless Lavender)", "Ultra-Rare Morph", "chase", "0.005% (1 in 20,000)", "lagoon"],
  ...REPTILE_ARRIVALS.map(({ row: [id, , rarity], zone, tier = rarity, chance = null }) => [id, "Kitsune World original", HABITATS[zone].name, tier, chance, zone]),
];

for (const [key, tier] of Object.entries(REPTILE_TIERS)) {
  tier.count = ROWS.filter((row) => row[3] === key).length;
  if (key === "chase") continue;
  tier.perPct = `${+(tier.pct / tier.count).toFixed(3)}%`;
  tier.note = `${tier.totalPct} total (${tier.perPct} each)`;
}

export const REPTILE_LIST = ROWS.map(([id, sci, habit, tier, chance, zone]) => ({
  id,
  sci,
  habit,
  tier,
  chance: chance || REPTILE_TIERS[tier].perPct,
  zone,
}));

export const REPTILE_META = Object.fromEntries(
  REPTILE_LIST.map(({ id, sci, habit, tier, chance, zone }) => [id, [sci, habit, tier, chance, zone]])
);

export const REPTILE_IDS = ROWS.map(([id]) => id);

export const COMMON_REPTILES = ROWS.filter((r) => r[3] === "c").map((r) => r[0]);
export const RARE_REPTILES = ROWS.filter((r) => r[3] === "r").map((r) => r[0]);
export const EPIC_REPTILES = ROWS.filter((r) => r[3] === "e").map((r) => r[0]);
export const LEGENDARY_REPTILES = ROWS.filter((r) => r[3] === "l").map((r) => r[0]);
export const CHASE_REPTILES = ROWS.filter((r) => r[3] === "chase").map((r) => r[0]);

export const DAILY_POD_CAP = 15;
export const DAILY_CRICKET_CAP = 3;

function previousCalendarDay(day) {
  const date = new Date(`${day}T12:00:00Z`);
  if (!Number.isFinite(date.getTime())) return "";
  date.setUTCDate(date.getUTCDate() - 1);
  return date.toISOString().slice(0, 10);
}

export function ensureSanctuary(s) {
  if (!s || typeof s !== "object") return { day: today(), plays: 0, freeDay: "", adopts: 0 };
  let sc = s.sanctuary;
  if (!sc || typeof sc !== "object" || Array.isArray(sc)) {
    sc = {};
    s.sanctuary = sc;
  }
  if (!Number.isSafeInteger(sc.plays) || sc.plays < 0) sc.plays = 0;
  if (!Number.isSafeInteger(sc.adopts) || sc.adopts < 0) sc.adopts = 0;
  if (!Array.isArray(sc.morphStudyList)) sc.morphStudyList = [];
  else sc.morphStudyList = [...new Set(sc.morphStudyList.filter((id) => MORPH_LAB_IDS.has(id)))];
  if (!sc.morphStudyProgress || typeof sc.morphStudyProgress !== "object" || Array.isArray(sc.morphStudyProgress)) {
    sc.morphStudyProgress = {};
  } else {
    sc.morphStudyProgress = Object.fromEntries(Object.entries(sc.morphStudyProgress)
      .filter(([id, level]) => MORPH_LAB_IDS.has(id) && Number.isFinite(level))
      .map(([id, level]) => [id, Math.max(0, Math.min(2, Math.floor(level)))]));
  }
  if (!sc.morphStudyStats || typeof sc.morphStudyStats !== "object" || Array.isArray(sc.morphStudyStats)) sc.morphStudyStats = {};
  for (const key of ["rounds", "questions", "correct", "perfect", "streak"]) {
    if (!Number.isSafeInteger(sc.morphStudyStats[key]) || sc.morphStudyStats[key] < 0) sc.morphStudyStats[key] = 0;
  }
  if (typeof sc.morphStudyStats.lastDay !== "string") sc.morphStudyStats.lastDay = "";
  if (sc.day !== today()) {
    sc.day = today();
    sc.plays = 0;
    sc.adopts = 0;
  }
  return sc;
}

export function morphStudyStreak(s, day = today()) {
  const stats = ensureSanctuary(s).morphStudyStats;
  return stats.lastDay === day || stats.lastDay === previousCalendarDay(day) ? stats.streak : 0;
}

export function rollReptileId(u = Math.random() * 100) {
  if (u < 55) {
    const idx = Math.min(COMMON_REPTILES.length - 1, Math.floor((u / 55) * COMMON_REPTILES.length));
    return { id: COMMON_REPTILES[idx], tier: "c" };
  }
  if (u < 83) {
    const idx = Math.min(RARE_REPTILES.length - 1, Math.floor(((u - 55) / 28) * RARE_REPTILES.length));
    return { id: RARE_REPTILES[idx], tier: "r" };
  }
  if (u < 95) {
    const idx = Math.min(EPIC_REPTILES.length - 1, Math.floor(((u - 83) / 12) * EPIC_REPTILES.length));
    return { id: EPIC_REPTILES[idx], tier: "e" };
  }
  if (u < 99.785) {
    const idx = Math.min(LEGENDARY_REPTILES.length - 1, Math.floor(((u - 95) / REPTILE_TIERS.l.pct) * LEGENDARY_REPTILES.length));
    return { id: LEGENDARY_REPTILES[idx], tier: "l" };
  }
  if (u < 99.795) return { id: "pr_chase_amberglass_cham", tier: "chase" };
  if (u < 99.81) return { id: "pr_chase_moonopal_fwc", tier: "chase" };
  if (u < 99.825) return { id: "pr_chase_violet_viper", tier: "chase" };
  if (u < 99.845) return { id: "pr_chase_eclipse_monitor", tier: "chase" };
  if (u < 99.895) return { id: "blackdragon", tier: "chase" };
  if (u < 99.945) return { id: "fwc_lavender", tier: "chase" };
  if (u < 99.995) return { id: "bluepitviper", tier: "chase" };
  return { id: "fwc_patternless", tier: "chase" };
}

export function rollReptilePod(X) {
  const id = rollUltraChase() || rollReptileId().id;
  const ultraMeta = id === EGG_ULTRA_CHASE_ID
    ? ["Vulpes vulpes (storybook kitsune)", "Universal Egg Chase", "chase", ULTRA_CHASE_CHANCE, "universal"]
    : null;
  return adoptReptile(X, id, ultraMeta);
}

function adoptReptile(X, id, suppliedMeta = null) {
  const s = X.xs();
  const meta = suppliedMeta || REPTILE_META[id];
  const tier = meta?.[2] || "chase";
  const sp = species(id);
  if (s.pets[id]) {
    s.pets[id].xp = (s.pets[id].xp || 0) + 60;
    s.pets[id].joy = 100;
    X.save();
    return { dupe: true, id, sp, tier, meta };
  }
  s.pets[id] = {
    sp: id,
    name: sp[1],
    xp: 0,
    hunger: 92,
    joy: 96,
    at: Date.now(),
    born: today(),
  };
  if (!s.active) s.active = id;
  X.save();
  return { dupe: false, id, sp, tier, meta };
}

export const MORPH_STUDY_COST = 3;
const studyCatalog = REPTILE_ARRIVALS.filter(({ morph, tier }) => morph && tier !== "chase");

export function dailyMorphBrief(day = today()) {
  let seed = 2166136261;
  for (const char of day) seed = Math.imul(seed ^ char.charCodeAt(0), 16777619);
  const habitats = Object.keys(HABITATS);
  return { day, habitat: habitats[(seed >>> 0) % habitats.length], need: 3, mon: 18, bells: 12 };
}

export function morphBriefStatus(s, day = today()) {
  const brief = dailyMorphBrief(day);
  const sc = ensureSanctuary(s);
  if (!sc.morphBrief || sc.morphBrief.day !== day || !Array.isArray(sc.morphBrief.ids)) {
    sc.morphBrief = { day, ids: [], claimed: false };
  } else {
    sc.morphBrief.ids = [...new Set(sc.morphBrief.ids.filter((id) => MORPH_LAB_IDS.has(id) && REPTILE_META[id][4] === brief.habitat))];
    sc.morphBrief.claimed = !!sc.morphBrief.claimed;
  }
  const count = sc.morphBrief.ids.length;
  return { ...brief, count, complete: count >= brief.need, claimed: sc.morphBrief.claimed, canClaim: count >= brief.need && !sc.morphBrief.claimed };
}

export function claimMorphBrief(s, day = today()) {
  const status = morphBriefStatus(s, day);
  if (!status.canClaim) return null;
  s.sanctuary.morphBrief.claimed = true;
  return { mon: status.mon, bells: status.bells };
}

export function morphFieldwork(s, zone, day = today()) {
  const sc = ensureSanctuary(s);
  const progress = sc.morphFieldwork?.[zone];
  const missing = studyCatalog.filter((record) => record.zone === zone && !s.pets[record.row[0]]);
  const care = sc.habCare?.[zone];
  const canCollect = !!HABITATS[zone] && care?.day === day && care.mask === 7 && progress?.day !== day;
  return { notes: progress?.notes || 0, collected: progress?.day === day, canCollect, missing };
}

export function collectMorphNote(s, zone, day = today()) {
  const status = morphFieldwork(s, zone, day);
  if (!status.canCollect) return false;
  const fieldwork = (s.sanctuary.morphFieldwork ||= {});
  fieldwork[zone] = { ...fieldwork[zone], day, notes: status.notes + 1 };
  return true;
}

export function canEarnMorphSurveyNote(s, zone, id, day = today()) {
  return MORPH_LAB_IDS.has(id) && !!s.pets[id] && REPTILE_META[id][4] === zone &&
    s.sanctuary?.morphFieldwork?.[zone]?.surveyDay !== day;
}

export function recordMorphSurvey(s, zone, id, day = today()) {
  if (!canEarnMorphSurveyNote(s, zone, id, day)) return false;
  const fieldwork = (ensureSanctuary(s).morphFieldwork ||= {});
  const progress = (fieldwork[zone] ||= {});
  progress.surveyDay = day;
  progress.notes = (progress.notes || 0) + 1;
  return true;
}

export function redeemMorphStudy(X, zone, id) {
  const s = X.xs();
  const status = morphFieldwork(s, zone);
  if (status.notes < MORPH_STUDY_COST || !status.missing.some(({ row }) => row[0] === id)) return null;
  s.sanctuary.morphFieldwork[zone].notes -= MORPH_STUDY_COST;
  return adoptReptile(X, id);
}

export const MORPH_EXHIBITS = [
  { id: "family", name: "Family resemblance", rule: "Two morphs that share a reptile family.", mon: 30, bells: 12,
    matches: (a, b) => species(a)[6] === species(b)[6] },
  { id: "habitats", name: "Across habitats", rule: "Two morphs from different habitats.", mon: 35, bells: 15,
    matches: (a, b) => REPTILE_META[a][4] !== REPTILE_META[b][4] },
  { id: "coats", name: "Coat contrast", rule: "Two morphs wearing different variant coats. Both must have a coat equipped.", mon: 55, bells: 22,
    matches: (a, b, pets) => !!pets[a].variant && !!pets[b].variant && pets[a].variant !== pets[b].variant },
  { id: "chase", name: "Chase spotlight", rule: "Two morphs, including at least one Chase.", mon: 65, bells: 28,
    matches: (a, b) => [a, b].some((id) => REPTILE_META[id][2] === "chase") },
];

const EXHIBIT_AWARDS = [
  { id: "briefs", name: "Complete every brief", need: MORPH_EXHIBITS.length, mon: 120, bells: 50 },
  { id: "specimens", name: "Exhibit ten different morphs", need: 10, mon: 170, bells: 65 },
  { id: "habitats", name: "Exhibit morphs from all four habitats", need: Object.keys(HABITATS).length, mon: 100, bells: 40 },
];

export function morphExhibitPortfolio(s) {
  const exhibit = s.sanctuary?.morphExhibit;
  const briefs = [...new Set([...(exhibit?.briefs || []), exhibit?.brief].filter((id) => MORPH_EXHIBITS.some((brief) => brief.id === id)))];
  const specimens = [...new Set([...(exhibit?.specimens || []), ...(exhibit?.pair || [])].filter((id) => MORPH_LAB_IDS.has(id)))];
  const habitats = new Set(specimens.map((id) => REPTILE_META[id][4])).size;
  const counts = { briefs: briefs.length, specimens: specimens.length, habitats };
  const awards = EXHIBIT_AWARDS.map((award) => ({ ...award, count: counts[award.id], claimed: !!exhibit?.awards?.[award.id] }));
  return { briefs, specimens, awards };
}

export function claimMorphExhibitAward(s, id) {
  const award = morphExhibitPortfolio(s).awards.find((entry) => entry.id === id);
  if (!award || award.claimed || award.count < award.need) return null;
  const exhibit = s.sanctuary.morphExhibit;
  (exhibit.awards ||= {})[id] = true;
  s.bells = (s.bells || 0) + award.bells;
  return award;
}

export function completeMorphExhibit(s, briefId, pair, day = today()) {
  const sc = ensureSanctuary(s);
  if (sc.morphExhibit?.day === day) return null;
  const brief = MORPH_EXHIBITS.find(({ id }) => id === briefId);
  const [a, b] = pair;
  if (!brief || a === b || ![a, b].every((id) => MORPH_LAB_IDS.has(id) && s.pets[id]) ||
      !brief.matches(a, b, s.pets)) return null;

  const history = morphExhibitPortfolio(s);
  sc.morphExhibit = {
    ...sc.morphExhibit, day, brief: brief.id, pair: [a, b], total: (sc.morphExhibit?.total || 0) + 1,
    briefs: [...new Set([...history.briefs, brief.id])],
    specimens: [...new Set([...history.specimens, a, b])],
  };
  s.bells = (s.bells || 0) + brief.bells;
  for (const id of [a, b]) s.pets[id].xp = (s.pets[id].xp || 0) + 20;
  return brief;
}

const MORPH_LAB_ENTRIES = [
  ["fwc_hypo", "Hypomelanistic FWC", "Reduced black pigment; warm caramel saddles."],
  ["fwc_superhypo", "Super Hypo FWC", "Homozygous hypo; bright amber & cream bands."],
  ["fwc_truehypo", "True Hypo FWC", "Clean translucent scales & ruby-amber eyes."],
  ["fwc_lavender", "Lavender FWC", "Cool lilac-grey ground with soft violet markings."],
  ["fwc_patternless", "Patternless Lavender FWC", "Ultra-rare solid lavender shimmer with zero pattern."],
  ["blackdragon", "Black Dragon (Water Monitor)", "Melanistic obsidian scales across every crest."],
  ["bluepitviper", "Blue Island Pit Viper", "Cyan-blue Komodo island morph with gold iris."],
  ["pr_chase_violet_viper", "Violet Glass Viper", "Violet scales with a pale lilac belly."],
  ...REPTILE_ARRIVALS.filter(({ morph }) => morph).map(({ row: [id, name, , , , , , , note] }) => [id, name, note]),
  ["eyelashviper", "Golden Eyelash Viper", "Oropel sunlit yellow phase with horned scales."],
];
const MORPH_LAB_SEEN = new Set();
export const MORPH_LAB_CATALOG = MORPH_LAB_ENTRIES.filter(([id, name, note]) => {
  if (typeof id !== "string" || !id || typeof name !== "string" || !name.trim() ||
      !REPTILE_META[id] || !species(id)?.[1] || MORPH_LAB_SEEN.has(id)) return false;
  MORPH_LAB_SEEN.add(id);
  return true;
}).map(([id, name, note]) => [
  id,
  name.trim(),
  typeof note === "string" && note.trim() ? note.trim() : "A documented Sunscale Reptile House morph.",
]);
const MORPH_LAB_IDS = new Set(MORPH_LAB_CATALOG.map(([id]) => id));

export function dailyMorphQuiz(day = today(), habitat = "", studyIds = null, count = 3) {
  let seed = 2166136261;
  for (const char of day) seed = Math.imul(seed ^ char.charCodeAt(0), 16777619);
  const shuffle = (items) => {
    const order = items.slice();
    for (let i = order.length - 1; i > 0; i--) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const j = seed % (i + 1);
      [order[i], order[j]] = [order[j], order[i]];
    }
    return order;
  };
  const pool = MORPH_LAB_CATALOG.filter(([id]) => (!habitat || REPTILE_META[id][4] === habitat) && (!studyIds || studyIds.has(id)));
  return shuffle(pool).slice(0, count).map(([id, , note]) => {
    const zone = REPTILE_META[id][4];
    const peers = MORPH_LAB_CATALOG.filter(([candidate]) => candidate !== id && REPTILE_META[candidate][4] === zone);
    const others = MORPH_LAB_CATALOG.filter(([candidate]) => REPTILE_META[candidate][4] !== zone);
    const answerName = species(id)?.[1];
    const choiceNames = new Set(answerName ? [answerName] : []);
    const decoys = [];
    for (const [candidate] of [...shuffle(peers), ...shuffle(others)]) {
      const label = species(candidate)?.[1];
      if (!label || choiceNames.has(label)) continue;
      choiceNames.add(label);
      decoys.push(candidate);
      if (decoys.length === 3) break;
    }
    return { id, zone, note, choices: shuffle([id, ...decoys]) };
  });
}

export function recordMorphStudyRound(s, quiz, answers) {
  if (!Array.isArray(quiz) || !quiz.length || !Array.isArray(answers) || answers.length !== quiz.length ||
      !quiz.every((question, index) => question && MORPH_LAB_IDS.has(question.id) &&
        Array.isArray(question.choices) && question.choices.includes(question.id) && question.choices.includes(answers[index]))) return null;
  const sc = ensureSanctuary(s);
  const stats = sc.morphStudyStats;
  const score = quiz.filter(({ id }, index) => id === answers[index]).length;
  stats.rounds++;
  stats.questions += quiz.length;
  stats.correct += score;
  stats.perfect += Number(score === quiz.length);
  const day = today();
  if (stats.lastDay !== day) stats.streak = stats.lastDay === previousCalendarDay(day) ? stats.streak + 1 : 1;
  stats.lastDay = day;
  const progress = (sc.morphStudyProgress ||= {});
  const brief = morphBriefStatus(s, day);
  const briefIds = new Set(sc.morphBrief.ids);
  for (const [index, { id }] of quiz.entries()) {
    progress[id] = id === answers[index] ? Math.min(2, (progress[id] || 0) + 1) : 0;
    if (id === answers[index] && REPTILE_META[id][4] === brief.habitat) briefIds.add(id);
  }
  sc.morphBrief.ids = [...briefIds];
  return { score, total: quiz.length, perfect: score === quiz.length };
}

export function finishMorphQuiz(s, answers, day = today()) {
  const sc = ensureSanctuary(s);
  if (sc.morphQuiz?.day === day) return null;
  const quiz = dailyMorphQuiz(day);
  if (answers.length !== quiz.length || !quiz.every((q, i) => q.choices.includes(answers[i]))) return null;
  recordMorphStudyRound(s, quiz, answers);
  const score = quiz.filter((q, i) => q.id === answers[i]).length;
  const mon = [0, 12, 25, 45][score], bells = [0, 5, 10, 20][score];
  sc.morphQuiz = {
    day, score, quiz, answers: [...answers],
    attempts: (sc.morphQuiz?.attempts || 0) + 1,
    perfect: (sc.morphQuiz?.perfect || 0) + Number(score === quiz.length),
  };
  s.bells = (s.bells || 0) + bells;
  return { score, mon, bells };
}

const FWC_SIG = {
  kind: "hood",
  tag: "Hood Flare",
  btn: "Flare Hood!",
  desc: "Spreads its neck ribs horizontally into a wide, flat Hydrodynastes cobra hood!",
};
const BTS_SIG = {
  kind: "bluetongue",
  tag: "Blue Tongue Flash",
  btn: "Flash Blue Tongue!",
  desc: "Gapes wide and flashes a broad ultraviolet-cobalt warning tongue!",
};
const CHAM_SIG = {
  kind: "chromashift",
  tag: "Mood Colour Shift",
  btn: "Shift Mood Colours!",
  desc: "Shifts chromatophore pigments across Calm, Fired-Up Love, Sleepy Pastel & Stressed Dark!",
};

export const SIGNATURE_BEHAVIOURS = {
  hognose: {
    kind: "playdead",
    tag: "Plays Dead",
    btn: "Startle (Play Dead!)",
    desc: "Rolls belly-up with mouth agape and forked tongue hanging limp when startled!",
  },
  fwc_normal: FWC_SIG,
  fwc_hypo: FWC_SIG,
  fwc_superhypo: FWC_SIG,
  fwc_truehypo: FWC_SIG,
  fwc_lavender: FWC_SIG,
  fwc_patternless: FWC_SIG,
  frilledlizard: {
    kind: "frillrun",
    tag: "Frill & Bipedal Run",
    btn: "Pop Frill & Run!",
    desc: "Snaps open its pleated sunburst collar and bolts upright on its two hind legs!",
  },
  bluetongueskink: BTS_SIG,
  shingleback: BTS_SIG,
  armadillolizard: {
    kind: "tailring",
    tag: "Tail-Bite Ring",
    btn: "Bite Tail & Roll!",
    desc: "Clamps its spiny tail in its jaws to form an armored ouroboros wheel and rolls!",
  },
  leaftailgecko: {
    kind: "leafcamo",
    tag: "Leaf Camouflage",
    btn: "Blend into Leaves!",
    desc: "Vanishes into veined dead autumn foliage until you spot its slit eye!",
  },
  alligatorsnapper: {
    kind: "wormlure",
    tag: "Worm-Lure Tongue",
    btn: "Wiggle Worm Lure!",
    desc: "Rests motionless with hooked beak wide open, wriggling its pink worm-shaped tongue lure!",
  },
  matamata: {
    kind: "suctiongulp",
    tag: "Suction-Gulp",
    btn: "Suction-Gulp Feed!",
    desc: "Drops its fringed throat like a bellows to vacuum-gulp water and prey in milliseconds!",
  },
  pantherchameleon: CHAM_SIG,
  veiledchameleon: CHAM_SIG,
  parsonschameleon: CHAM_SIG,
  tokaygecko: {
    kind: "chromashift",
    tag: "Blue-Spot Bark",
    btn: "Bark Loudly!",
    desc: "Curls into an arched posture with sky-blue slate bands and lets out its signature 'to-kay!' call!",
  },
  beardeddragon: {
    kind: "hood",
    tag: "Slow Arm Wave & Beard",
    btn: "Wave & Puff Beard!",
    desc: "Puffs a jet-black throat beard and gives a slow royal wave from its sandstone ledge!",
  },
  leopardgecko: {
    kind: "wormlure",
    tag: "Tail Wag",
    btn: "Wag Fat Tail!",
    desc: "Lashes its plump polka-dot tail tip in slow hypnotic waves before pouncing!",
  },
  crestedgecko: {
    kind: "leafcamo",
    tag: "Eyelash Leap",
    btn: "Lick Eyeball!",
    desc: "Wipes both lidless eyes clean with its pink tongue, then leaps cleanly between broad leaves!",
  },
  greentreepython: {
    kind: "wormlure",
    tag: "Saddle Coil",
    btn: "Draped Perch!",
    desc: "Folds symmetrical chartreuse loops symmetrically over a horizontal mossy branch!",
  },
  kingcobra: {
    kind: "hood",
    tag: "High Crown Hood",
    btn: "Lift Sovereign Hood!",
    desc: "Rears a third of its body off the heated moss and flares its narrow chevron-barred hood!",
  },
  reticpython: {
    kind: "chromashift",
    tag: "Iridescent Prism",
    btn: "Shimmer Scales!",
    desc: "Catches the conservatory skylight across geometric lavender-and-gold rainbow scales!",
  },
  tokay_golden: {
    kind: "chromashift",
    tag: "Sun-Gold Glimmer",
    btn: "Glimmer!",
    desc: "Pulses warm honey-gold beneath the UV basking lamps!",
  },
};

export const BEHAVIOUR_SHOWCASE = [
  "hognose",
  "fwc_normal",
  "frilledlizard",
  "bluetongueskink",
  "armadillolizard",
  "leaftailgecko",
  "alligatorsnapper",
  "matamata",
  "pantherchameleon",
  "tokaygecko",
  "beardeddragon",
  "leopardgecko",
  "crestedgecko",
  "greentreepython",
  "kingcobra",
  "reticpython",
];
