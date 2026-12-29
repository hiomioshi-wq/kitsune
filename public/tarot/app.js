// Kitsune Tarot — Standalone Shrine Oracle & Arcana Desk
const $ = (s) => document.querySelector(s);
const $$ = (s) => Array.from(document.querySelectorAll(s));
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const KEYS = {
  prefs: "kitsuneTarot.prefs",
  journal: "kitsuneTarot.journal",
  daily: "kitsuneTarot.daily",
};

const loadJSON = (k, fb) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fb; } catch { return fb; } };
const saveJSON = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

const EL_COLOR = {
  Fire: "#ef6f53",
  Water: "#56b6c2",
  Earth: "#72c48c",
  Air: "#9aa8f5",
  Spirit: "#f0b15a",
};

// 22 Major Arcana reimagined through Kitsune shrine folklore
const DECK = [
  { id: 0, num: "0", name: "The Kitsune", archetype: "The Fool", element: "Air", motif: "fox", kanji: "狐",
    keywords: ["Beginnings", "Curiosity", "Leap", "Wonder"],
    upright: "Step onto the mossy path without needing the whole map. Beginner's mind keeps your lantern bright; trust the playful spark that pulls you forward.",
    reversed: "Pause before leaping into fog. Restlessness or scattered curiosity may be disguising a refusal to check the bridge ahead.",
    proverb: "Even a nine-tailed fox once chased its first firefly.",
    prompt: "Where are you waiting for certainty before taking one small, honest step?" },
  { id: 1, num: "I", name: "The Lantern-Keeper", archetype: "The Magician", element: "Fire", motif: "lantern", kanji: "灯",
    keywords: ["Skill", "Will", "Focus", "Creation"],
    upright: "Everything you need is already resting on your desk. Gather your attention into a single flame and shape thought into tangible craft.",
    reversed: "Your energy is leaking through too many open doors. Beware clever shortcuts or promising more than your hands can build today.",
    proverb: "One steady wick lights a whole veranda; ten scattered sparks burn nothing.",
    prompt: "Which single tool or talent deserves your undivided focus right now?" },
  { id: 2, num: "II", name: "The Shrine Maiden", archetype: "The High Priestess", element: "Water", motif: "moon-water", kanji: "巫",
    keywords: ["Intuition", "Stillness", "Secrets", "Depth"],
    upright: "Let the surface ripple settle before you answer. Quiet observation reveals what loud advice keeps obscuring.",
    reversed: "You may be second-guessing your own quiet knowing or keeping a truth locked away long after it needs fresh air.",
    proverb: "The pond does not speak to show you the moon; it only becomes still.",
    prompt: "What subtle signal have you been explaining away lately?" },
  { id: 3, num: "III", name: "The Blossom Empress", archetype: "The Empress", element: "Earth", motif: "blossom", kanji: "桜",
    keywords: ["Abundance", "Care", "Growth", "Warmth"],
    upright: "Tend the garden that is already sprouting. Creativity, comfort, and steady patience compound faster than forced urgency.",
    reversed: "Giving endlessly without refilling your own teacup leaves the roots dry. Check where over-nurturing has turned into depletion.",
    proverb: "Cherries bloom when the soil is rested, not when the branch is pulled.",
    prompt: "What in your life would flourish if you gave it gentleness instead of pressure?" },
  { id: 4, num: "IV", name: "The Torii Emperor", archetype: "The Emperor", element: "Fire", motif: "torii", kanji: "門",
    keywords: ["Structure", "Order", "Boundaries", "Steadiness"],
    upright: "Draw clear borders and build reliable rituals. A firm frame protects what is precious inside it.",
    reversed: "Control has stiffened into rigidity. Ask whether a rule still serves the people standing beneath the gate.",
    proverb: "The gate stands straight so travelers may pass freely.",
    prompt: "Which boundary would bring calm instead of friction?" },
  { id: 5, num: "V", name: "The Inari Sage", archetype: "The Hierophant", element: "Earth", motif: "scroll", kanji: "巻",
    keywords: ["Lineage", "Craft", "Mentorship", "Tradition"],
    upright: "Honor proven methods before inventing new ones. Study with a mentor, a classic book, or a community that holds shared standards.",
    reversed: "Inherited scripts may no longer fit the chapter you are living. Keep the wisdom, release the hollow formality.",
    proverb: "Copy the master's brushstroke ten times; on the eleventh, your hand appears.",
    prompt: "Which tradition grounds you, and which habit is simply leftover expectation?" },
  { id: 6, num: "VI", name: "The Red Thread", archetype: "The Lovers", element: "Air", motif: "knot", kanji: "縁",
    keywords: ["Alignment", "Choice", "Trust", "Bond"],
    upright: "A meaningful choice asks for honesty over convenience. Whether with another soul or your own calling, choose what feels deeply coherent.",
    reversed: "Mixed signals or divided loyalties are pulling the thread taut. Name what you actually value before agreeing.",
    proverb: "A red thread may tangle in the wind, yet it never forgets both ends.",
    prompt: "If you chose strictly by integrity today, what would shift?" },
  { id: 7, num: "VII", name: "The Paper Chariot", archetype: "The Chariot", element: "Water", motif: "wave-wheel", kanji: "車",
    keywords: ["Momentum", "Drive", "Resolve", "Travel"],
    upright: "Harness opposing urges and steer them toward a single ridge. Disciplined momentum turns hesitation into arrival.",
    reversed: "Speed without direction wears down the axle. Slow down enough to re-aim before pushing harder.",
    proverb: "Two wild horses pull forward only when they share one rein.",
    prompt: "Which competing goals are draining your momentum by pulling sideways?" },
  { id: 8, num: "VIII", name: "The Silent Blade", archetype: "Strength", element: "Fire", motif: "lotus-sun", kanji: "忍",
    keywords: ["Courage", "Composure", "Patience", "Grace"],
    upright: "True strength lowers its voice. Meet fear or frustration with steady breathing and calm persistence rather than force.",
    reversed: "Self-doubt or brittle pride is whispering loudly. Step back from proving anything and recover your center.",
    proverb: "The sharpest blade rests longest inside its cedar sheath.",
    prompt: "Where could quiet composure accomplish more than pushing harder?" },
  { id: 9, num: "IX", name: "The Bamboo Hermit", archetype: "The Hermit", element: "Earth", motif: "bamboo", kanji: "竹",
    keywords: ["Solitude", "Inquiry", "Light", "Clarity"],
    upright: "Withdraw briefly from the market noise. One unhurried hour alone with your own lantern will outshine a dozen borrowed opinions.",
    reversed: "Solitude is tipping into isolation. Let a trusted voice walk part of the grove with you.",
    proverb: "Bend with the snow, then rise empty and clear.",
    prompt: "What question can only be answered when you close every extra tab?" },
  { id: 10, num: "X", name: "Wheel of Seasons", archetype: "Wheel of Fortune", element: "Spirit", motif: "wheel", kanji: "輪",
    keywords: ["Cycles", "Timing", "Shift", "Luck"],
    upright: "The cedar wheel turns whether pushed or resisted. Notice the wind changing and position yourself to catch the next season.",
    reversed: "An overdue turn feels stuck in late winter. Tend to the small levers you can actually move until thaw arrives.",
    proverb: "No lantern burns all winter, and no dusk lasts forever.",
    prompt: "How can you work with the season you're in instead of fighting it?" },
  { id: 11, num: "XI", name: "The Mirror Scale", archetype: "Justice", element: "Air", motif: "mirror", kanji: "鏡",
    keywords: ["Truth", "Balance", "Accountability", "Fairness"],
    upright: "Look cleanly into the brass mirror. Cause and effect are lining up; make the honest adjustment and accept its weight.",
    reversed: "Something is slightly off-kilter—an unkept promise, a hidden bias, or harsh self-judgment. Re-level the beam gently.",
    proverb: "A clean mirror neither flatters the fox nor hides its tail.",
    prompt: "Where does reality need to be weighed more honestly?" },
  { id: 12, num: "XII", name: "The Hanging Bell", archetype: "The Hanged Man", element: "Water", motif: "bell", kanji: "鈴",
    keywords: ["Pause", "Perspective", "Surrender", "Insight"],
    upright: "Turn the puzzle upside down and let the stillness do the heavy lifting. A willing pause reveals a door invisible at full speed.",
    reversed: "Delay has stopped teaching and started stalling. Stop circling the courtyard and decide what you're ready to release.",
    proverb: "A bell rings loudest because it is hollow inside.",
    prompt: "What happens if you stop trying to force an answer for 48 hours?" },
  { id: 13, num: "XIII", name: "The Autumn Gate", archetype: "Death", element: "Water", motif: "leaf-gate", kanji: "秋",
    keywords: ["Ending", "Renewal", "Release", "Change"],
    upright: "A chapter is completing itself with grace. Clearing withered maple leaves makes room for green shoots beneath.",
    reversed: "Clinging to an expired role prolongs the chill. Thank what it gave you, then gently close the shoji door.",
    proverb: "The maple lets go of every leaf so the trunk may greet spring.",
    prompt: "What finished season are you still carrying out of habit?" },
  { id: 14, num: "XIV", name: "The Tea Master", archetype: "Temperance", element: "Fire", motif: "teacup", kanji: "茶",
    keywords: ["Measure", "Harmony", "Blending", "Patience"],
    upright: "Balance heat with cool water, ambition with rest. Small, measured pours create a brew richer than any extreme.",
    reversed: "One ingredient has overwhelmed the bowl—too much hurry, too little sleep, or too many cooks. Return to the middle line.",
    proverb: "Pour from too high and the tea cools; pour with care and the room warms.",
    prompt: "Which two extremes in your week need to meet in the middle?" },
  { id: 15, num: "XV", name: "The Nine-Tailed Shadow", archetype: "The Devil", element: "Earth", motif: "mask", kanji: "影",
    keywords: ["Attachment", "Habit", "Illusion", "Agency"],
    upright: "Notice the golden leash you hold in your own hand. Naming a craving, fear, or loop takes away half of its spell.",
    reversed: "You are ready to untie a knotted habit. Celebrate the moment you realize the cage door was never latched.",
    proverb: "Every fox shadow looks twice as tall by a single candle.",
    prompt: "What comfort loop is quietly charging you more than it gives?" },
  { id: 16, num: "XVI", name: "The Lightning Pagoda", archetype: "The Tower", element: "Fire", motif: "pagoda", kanji: "雷",
    keywords: ["Breakthrough", "Truth", "Shakeup", "Clearing"],
    upright: "A sudden flash exposes a wobbly beam. Though startling, clearing brittle assumptions lets you rebuild on solid stone.",
    reversed: "You sense a shift humming in the eaves. Addressing the small crack calmly now spares you a storm later.",
    proverb: "Thunder does not destroy the mountain; it only wakes the valley.",
    prompt: "Which shaky assumption would actually free you if it gave way?" },
  { id: 17, num: "XVII", name: "The Firefly Star", archetype: "The Star", element: "Air", motif: "star", kanji: "星",
    keywords: ["Hope", "Healing", "Guidance", "Calm"],
    upright: "After the rain, the lantern air feels silver-clean. Keep walking toward the faint, steady light you can already see.",
    reversed: "Fatigue may be dimming the sky. Borrow no doom from tomorrow; nourish hope with one small restorative ritual.",
    proverb: "One firefly in the pines is enough to prove the night is alive.",
    prompt: "What small sign of progress proves you are already healing or growing?" },
  { id: 18, num: "XVIII", name: "The Mist Moon", archetype: "The Moon", element: "Water", motif: "moon", kanji: "月",
    keywords: ["Dreams", "Uncertainty", "Mood", "Imagination"],
    upright: "Shapes bend in silver mist. Honor your dreams and intuition, yet check assumptions in morning daylight before acting.",
    reversed: "The fog is beginning to lift. Confusion turns into plain fact as soon as you ask the direct question.",
    proverb: "Shadows on the paper screen are rarely as large as the night makes them.",
    prompt: "What story is your imagination amplifying right now without proof?" },
  { id: 19, num: "XIX", name: "The Dawn Sun", archetype: "The Sun", element: "Fire", motif: "sun", kanji: "日",
    keywords: ["Joy", "Vitality", "Clarity", "Warmth"],
    upright: "Clear skies and warm tatami light. Speak plainly, share your work, and let uncomplicated gladness do its work.",
    reversed: "Clouds are passing over a bright field, not erasing it. Give yourself permission to enjoy small wins without perfectionism.",
    proverb: "The morning sun never asks whether the roof deserves its gold.",
    prompt: "Where can you trade complexity for straightforward warmth today?" },
  { id: 20, num: "XX", name: "The Foxfire Call", archetype: "Judgement", element: "Spirit", motif: "flame", kanji: "焔",
    keywords: ["Awakening", "Calling", "Reckoning", "Rise"],
    upright: "A clear bell echoes across the ridge. You are outgrowing an older version of yourself—answer the call without apology.",
    reversed: "Hesitation or harsh self-critique is muting the chime. Forgive past detours so you can actually step forward.",
    proverb: "When the shrine bell sounds twice, the sleeper already knows.",
    prompt: "What next chapter keeps knocking because you are ready for it?" },
  { id: 21, num: "XXI", name: "The Living Shrine", archetype: "The World", element: "Spirit", motif: "shrine", kanji: "社",
    keywords: ["Completion", "Wholeness", "Mastery", "Integration"],
    upright: "A full circle closes in harmony. Celebrate what you carried across the finish line and integrate the lesson before beginning again.",
    reversed: "One loose lantern string remains unknotted. Finish the final 5% cleanly so the cycle can truly rest.",
    proverb: "Every journey returns to the shrine—only the traveler has changed.",
    prompt: "What accomplishment deserves to be properly honored before you start the next?" },
];

const SPREADS = {
  daily: {
    title: "Daily Draw",
    positions: [{ label: "Today's Lantern", role: "the tone and quiet lesson of your day" }],
  },
  ppf: {
    title: "Past · Present · Future",
    positions: [
      { label: "Past", role: "the roots and echoes behind this moment" },
      { label: "Present", role: "the active energy shaping your ground right now" },
      { label: "Future", role: "the horizon unfolding if you stay on this path" },
    ],
  },
  newyear2027: {
    title: "2027 Year Ahead",
    positions: [
      { label: "Release · 2026", role: "what to gratefully leave behind at midnight" },
      { label: "Threshold · Midnight", role: "the quiet truth carrying you into the new year" },
      { label: "Lantern · 2027", role: "the brightest promise guiding your year ahead" },
    ],
  },
  decision: {
    title: "Foxfire Decision",
    positions: [
      { label: "If You Wait", role: "what ripens or cools with patience" },
      { label: "If You Act", role: "what awakens when you step forward" },
      { label: "Hidden Truth", role: "the overlooked factor guiding the whole choice" },
    ],
  },
  cross: {
    title: "Five-Element Cross",
    layoutClass: "cross-layout",
    positions: [
      { label: "Heart", role: "the core situation at the center" },
      { label: "Crossing", role: "the tension or catalyst intersecting it" },
      { label: "Root", role: "the foundation beneath your awareness" },
      { label: "Crown", role: "the highest possibility to aim toward" },
      { label: "Horizon", role: "the emerging outcome taking shape" },
    ],
  },
};

// Procedural SVG card art with antique gold filigree
function cardSVG(card) {
  const c = EL_COLOR[card.element] || "#f0b15a";
  const id = `g-${card.id}-${Math.random().toString(36).slice(2, 6)}`;
  const motifs = {
    fox: `<path d="M52 108 L40 62 L66 78 L80 68 L94 78 L120 62 L108 108 Q80 144 52 108 Z" fill="none" stroke="${c}" stroke-width="2.2"/><circle cx="66" cy="98" r="3" fill="${c}"/><circle cx="94" cy="98" r="3" fill="${c}"/><path d="M80 112 L75 120 L85 120 Z" fill="${c}"/>`,
    lantern: `<line x1="80" y1="30" x2="80" y2="54" stroke="${c}" stroke-width="2"/><rect x="56" y="54" width="48" height="10" rx="3" fill="${c}" opacity=".8"/><ellipse cx="80" cy="96" rx="28" ry="34" fill="url(#${id})" stroke="${c}" stroke-width="2"/><path d="M56 76 Q80 84 104 76 M52 96 Q80 105 108 96 M56 116 Q80 124 104 116" fill="none" stroke="#141726" stroke-width="1.3" opacity=".55"/><rect x="58" y="130" width="44" height="9" rx="3" fill="${c}" opacity=".8"/><line x1="80" y1="139" x2="80" y2="162" stroke="${c}" stroke-width="2"/>`,
    "moon-water": `<path d="M90 52 A32 32 0 1 0 90 108 A24 24 0 1 1 90 52 Z" fill="${c}" opacity=".9"/><path d="M28 128 Q54 116 80 128 T132 128 M34 144 Q58 134 80 144 T126 144 M46 158 Q64 152 80 158 T114 158" fill="none" stroke="${c}" stroke-width="2" opacity=".75"/>`,
    blossom: `<g transform="translate(80 96)">${[0,72,144,216,288].map((a) => `<ellipse cx="0" cy="-28" rx="14" ry="22" transform="rotate(${a})" fill="${c}" opacity=".26" stroke="${c}" stroke-width="1.6"/>`).join("")}<circle r="10" fill="${c}"/></g>`,
    torii: `<path d="M26 62 Q80 48 134 62" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round"/><line x1="38" y1="80" x2="122" y2="80" stroke="${c}" stroke-width="4"/><line x1="50" y1="60" x2="46" y2="152" stroke="${c}" stroke-width="5"/><line x1="110" y1="60" x2="114" y2="152" stroke="${c}" stroke-width="5"/><rect x="72" y="61" width="16" height="19" fill="${c}" opacity=".85"/><line x1="32" y1="152" x2="128" y2="152" stroke="${c}" stroke-width="2" opacity=".5"/>`,
    scroll: `<rect x="46" y="48" width="68" height="96" rx="4" fill="${c}" opacity=".14" stroke="${c}" stroke-width="2"/><rect x="38" y="42" width="84" height="10" rx="5" fill="${c}" opacity=".85"/><rect x="38" y="140" width="84" height="10" rx="5" fill="${c}" opacity=".85"/><path d="M62 72 H98 M62 88 H98 M62 104 H88 M62 120 H94" stroke="${c}" stroke-width="2" opacity=".75"/>`,
    knot: `<circle cx="64" cy="96" r="24" fill="none" stroke="${c}" stroke-width="3"/><circle cx="96" cy="96" r="24" fill="none" stroke="${c}" stroke-width="3"/><path d="M64 120 Q80 144 56 160 M96 120 Q80 144 104 160" fill="none" stroke="${c}" stroke-width="2.2"/>`,
    "wave-wheel": `<circle cx="80" cy="92" r="36" fill="none" stroke="${c}" stroke-width="2.4"/><circle cx="80" cy="92" r="10" fill="${c}" opacity=".8"/>${[0,45,90,135].map((a)=>`<line x1="80" y1="56" x2="80" y2="128" transform="rotate(${a} 80 92)" stroke="${c}" stroke-width="1.6"/>`).join("")}<path d="M26 146 Q53 132 80 146 T134 146" fill="none" stroke="${c}" stroke-width="2.2"/>`,
    "lotus-sun": `<circle cx="80" cy="86" r="26" fill="url(#${id})" stroke="${c}" stroke-width="2"/><path d="M80 34 V48 M80 124 V138 M28 86 H42 M118 86 H132" stroke="${c}" stroke-width="2"/><path d="M40 132 Q80 112 120 132 Q80 154 40 132 Z" fill="${c}" opacity=".25" stroke="${c}" stroke-width="1.8"/>`,
    bamboo: `<line x1="66" y1="36" x2="66" y2="158" stroke="${c}" stroke-width="4"/><line x1="94" y1="52" x2="94" y2="158" stroke="${c}" stroke-width="3.2" opacity=".75"/><line x1="59" y1="74" x2="73" y2="74" stroke="#141726" stroke-width="2"/><line x1="59" y1="114" x2="73" y2="114" stroke="#141726" stroke-width="2"/><path d="M66 72 Q96 58 118 68 Q94 78 66 72 Z" fill="${c}" opacity=".65"/><path d="M94 106 Q120 94 134 102 Q114 114 94 106 Z" fill="${c}" opacity=".55"/>`,
    wheel: `<circle cx="80" cy="96" r="44" fill="none" stroke="${c}" stroke-width="2.2"/><circle cx="80" cy="96" r="26" fill="none" stroke="${c}" stroke-width="1.2" stroke-dasharray="4 4"/>${[0,30,60,90,120,150].map((a)=>`<line x1="80" y1="52" x2="80" y2="140" transform="rotate(${a} 80 96)" stroke="${c}" stroke-width="1.3" opacity=".8"/>`).join("")}<circle cx="80" cy="96" r="7" fill="${c}"/>`,
    mirror: `<ellipse cx="80" cy="88" rx="34" ry="44" fill="url(#${id})" stroke="${c}" stroke-width="2.5"/><line x1="80" y1="132" x2="80" y2="162" stroke="${c}" stroke-width="4"/><line x1="58" y1="162" x2="102" y2="162" stroke="${c}" stroke-width="2.5"/><line x1="60" y1="68" x2="96" y2="108" stroke="#fff" stroke-width="1.2" opacity=".35"/>`,
    bell: `<line x1="80" y1="28" x2="80" y2="54" stroke="${c}" stroke-width="2.4"/><path d="M50 118 C50 68 62 54 80 54 C98 54 110 68 110 118 Z" fill="url(#${id})" stroke="${c}" stroke-width="2.2"/><ellipse cx="80" cy="118" rx="30" ry="7" fill="none" stroke="${c}" stroke-width="2"/><circle cx="80" cy="126" r="6" fill="${c}"/><line x1="80" y1="132" x2="80" y2="156" stroke="${c}" stroke-width="1.8" stroke-dasharray="3 3"/>`,
    "leaf-gate": `<path d="M44 150 V72 Q80 42 116 72 V150" fill="none" stroke="${c}" stroke-width="2.5"/><path d="M80 62 C62 84 62 110 80 128 C98 110 98 84 80 62 Z" fill="url(#${id})" stroke="${c}" stroke-width="2"/><line x1="80" y1="66" x2="80" y2="136" stroke="${c}" stroke-width="1.6"/>`,
    teacup: `<path d="M46 86 H114 Q112 134 80 134 Q48 134 46 86 Z" fill="url(#${id})" stroke="${c}" stroke-width="2.2"/><line x1="58" y1="142" x2="102" y2="142" stroke="${c}" stroke-width="3"/><path d="M68 72 Q62 58 70 46 M82 70 Q88 54 80 42 M96 74 Q90 62 96 52" fill="none" stroke="${c}" stroke-width="1.8" stroke-linecap="round" opacity=".75"/>`,
    mask: `<path d="M44 82 L54 44 L72 68 L88 68 L106 44 L116 82 Q112 136 80 148 Q48 136 44 82 Z" fill="${c}" opacity=".14" stroke="${c}" stroke-width="2.2"/><path d="M58 92 Q66 86 74 92 M86 92 Q94 86 102 92" fill="none" stroke="${c}" stroke-width="2.4"/><path d="M80 100 V126 M68 122 Q80 132 92 122" fill="none" stroke="${c}" stroke-width="2"/>`,
    pagoda: `<path d="M48 148 H112 M56 124 H104 L96 102 H64 Z M48 102 H112 L94 76 H66 Z M56 76 H104 L80 46 Z" fill="${c}" opacity=".2" stroke="${c}" stroke-width="2" stroke-linejoin="round"/><path d="M98 34 L82 64 L96 64 L76 96" fill="none" stroke="#ffd875" stroke-width="2.6" stroke-linejoin="round"/>`,
    star: `<polygon points="80,38 92,76 130,86 92,98 80,136 68,98 30,86 68,76" fill="url(#${id})" stroke="${c}" stroke-width="2"/><circle cx="44" cy="54" r="3" fill="${c}"/><circle cx="118" cy="58" r="2.5" fill="${c}"/><circle cx="116" cy="134" r="3" fill="${c}"/>`,
    moon: `<circle cx="80" cy="78" r="30" fill="url(#${id})" stroke="${c}" stroke-width="2"/><path d="M26 120 Q52 108 80 120 T134 120 M28 138 Q56 128 80 138 T132 138 M42 154 Q62 146 80 154 T118 154" fill="none" stroke="${c}" stroke-width="1.8" opacity=".65"/>`,
    sun: `<circle cx="80" cy="96" r="26" fill="${c}" opacity=".85"/>${[0,30,60,90,120,150,180,210,240,270,300,330].map((a)=>`<line x1="80" y1="42" x2="80" y2="58" transform="rotate(${a} 80 96)" stroke="${c}" stroke-width="2.2" stroke-linecap="round"/>`).join("")}`,
    flame: `<path d="M80 38 C108 72 118 96 106 124 C98 142 62 142 54 124 C42 96 52 72 80 38 Z" fill="url(#${id})" stroke="${c}" stroke-width="2.2"/><path d="M80 76 C92 94 96 108 88 122 C84 128 76 128 72 122 C64 108 68 94 80 76 Z" fill="${c}" opacity=".85"/>`,
    shrine: `<circle cx="80" cy="96" r="46" fill="none" stroke="${c}" stroke-width="1.6" stroke-dasharray="4 5"/><path d="M40 78 Q80 62 120 78" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round"/><rect x="52" y="84" width="56" height="46" fill="${c}" opacity=".16" stroke="${c}" stroke-width="2"/><path d="M70 130 V106 H90 V130" fill="none" stroke="${c}" stroke-width="2"/><circle cx="80" cy="54" r="6" fill="${c}"/>`,
  };

  return `<svg viewBox="0 0 160 192" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(card.name)} illustration">
    <defs>
      <radialGradient id="${id}" cx="50%" cy="45%" r="55%">
        <stop offset="0%" stop-color="${c}" stop-opacity="0.52"/>
        <stop offset="100%" stop-color="${c}" stop-opacity="0.06"/>
      </radialGradient>
    </defs>
    <rect x="6" y="6" width="148" height="180" rx="8" fill="none" stroke="${c}" stroke-opacity="0.28" stroke-width="1"/>
    <circle cx="80" cy="96" r="56" fill="none" stroke="${c}" stroke-opacity="0.16" stroke-width="1"/>
    <path d="M12 22 V12 H22 M138 12 H148 V22 M148 170 V180 H138 M22 180 H12 V170" fill="none" stroke="${c}" stroke-opacity="0.55" stroke-width="1.5"/>
    ${motifs[card.motif] || ""}
    <text x="80" y="178" text-anchor="middle" fill="${c}" fill-opacity="0.45" font-family="Newsreader, Georgia, serif" font-size="14">${card.kanji}</text>
  </svg>`;
}

// ==================== WEB AUDIO ====================
let audioCtx = null;
function ensureAudio() {
  if (!prefs.sound) return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
  return audioCtx;
}
function playChime(freq = 440, dur = 1.15, gainPeak = 0.09) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const g = ctx.createGain();
  osc1.type = "sine";
  osc2.type = "triangle";
  osc1.frequency.setValueAtTime(freq, now);
  osc2.frequency.setValueAtTime(freq * 2.003, now);
  g.gain.setValueAtTime(0.0001, now);
  g.gain.exponentialRampToValueAtTime(gainPeak, now + 0.03);
  g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  osc1.connect(g);
  osc2.connect(g);
  g.connect(ctx.destination);
  osc1.start(now);
  osc2.start(now);
  osc1.stop(now + dur + 0.05);
  osc2.stop(now + dur + 0.05);
}
function playShuffle() {
  const ctx = ensureAudio();
  if (!ctx) return;
  [293.66, 329.63, 392.0, 440.0].forEach((f, i) => {
    setTimeout(() => playChime(f, 0.55, 0.045), i * 65);
  });
}

// ==================== STATE ====================
const prefs = { theme: "dark", sound: true, allowReversals: true, ...loadJSON(KEYS.prefs, {}) };
let journal = loadJSON(KEYS.journal, []);
let daily = loadJSON(KEYS.daily, { date: "", cardId: null, reversed: false, streak: 0 });
let currentSpreadKey = "daily";
let currentDraw = []; // [{ card, reversed, flipped, position }]
let currentIntention = "";
let activeGalleryEl = "all";

function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function yesterdayStr() {
  const d = new Date(Date.now() - 86400000);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function showToast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove("show"), 2400);
}

function syncHeader() {
  document.documentElement.dataset.theme = prefs.theme;
  $("#reversal-toggle").checked = !!prefs.allowReversals;
  $("#journal-count").textContent = journal.length;
  $("#streak-label").textContent = `${daily.streak || 0}d streak`;
  $("#sound-btn").style.opacity = prefs.sound ? "1" : "0.48";
}

// ==================== SHUFFLE & DRAW ====================
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function performDraw() {
  const spread = SPREADS[currentSpreadKey];
  currentIntention = $("#intention-input").value.trim();
  const picked = shuffle(DECK).slice(0, spread.positions.length);

  currentDraw = spread.positions.map((pos, i) => ({
    card: picked[i],
    reversed: prefs.allowReversals ? Math.random() < 0.34 : false,
    flipped: false,
    position: pos,
  }));

  if (currentSpreadKey === "daily") {
    const t = todayStr();
    if (daily.date !== t) {
      daily.streak = daily.date === yesterdayStr() ? (daily.streak || 0) + 1 : 1;
      daily.date = t;
    }
    daily.cardId = currentDraw[0].card.id;
    daily.reversed = currentDraw[0].reversed;
    saveJSON(KEYS.daily, daily);
    syncHeader();
  }

  playShuffle();
  renderSpread();
  $("#altar-empty").hidden = true;
  $("#card-spread").hidden = false;
  $("#reveal-all-btn").hidden = false;
  $("#save-reading-btn").hidden = true;
  $("#copy-reading-btn").hidden = true;
  $("#reading-panel").hidden = true;
  $("#reading-note").value = "";
  $("#draw-btn-label").textContent = "Draw Again";
}

function renderSpread() {
  const spread = SPREADS[currentSpreadKey];
  const container = $("#card-spread");
  container.className = `card-spread ${spread.layoutClass || ""}`;
  container.innerHTML = currentDraw.map((item, i) => `
    <div class="tarot-slot slot-pos-${i}" style="animation-delay:${i * 75}ms">
      <span class="slot-label">${esc(item.position.label)}</span>
      <button class="tarot-card ${item.flipped ? "flipped" : ""}" data-idx="${i}" type="button"
        aria-label="${item.flipped ? `${item.card.name}${item.reversed ? " reversed" : ""}. Click to inspect.` : `Face-down card for ${item.position.label}. Click to reveal.`}">
        <div class="tarot-inner">
          <div class="tarot-face tarot-back">
            <div class="tarot-back-inner">
              <div class="back-emblem" aria-hidden="true">狐</div>
              <span class="back-hint">Turn Card</span>
            </div>
          </div>
          <div class="tarot-face tarot-front ${item.reversed ? "is-reversed" : ""}">
            <div class="tarot-front-inner">
              <div class="card-num-row">
                <span>${item.card.num}</span>
                <span style="color:${EL_COLOR[item.card.element]}">${item.card.element}</span>
              </div>
              <div class="card-svg-wrap">${cardSVG(item.card)}</div>
              <div class="card-caption">
                <strong>${esc(item.card.name)}</strong>
                <span>${item.reversed ? '<em class="rev-tag">Reversed</em>' : esc(item.card.archetype)}</span>
              </div>
            </div>
          </div>
        </div>
      </button>
      <span class="slot-hint">${item.flipped ? "Click to study" : "Tap to reveal"}</span>
    </div>
  `).join("");

  $$("#card-spread .tarot-card").forEach((btn) => {
    btn.onclick = () => {
      const i = Number(btn.dataset.idx);
      const item = currentDraw[i];
      if (!item.flipped) {
        flipCard(i, btn);
      } else {
        openModal(item.card, item.reversed);
      }
    };
  });
}

function flipCard(i, btnEl) {
  const item = currentDraw[i];
  if (!item || item.flipped) return;
  item.flipped = true;
  if (btnEl) {
    btnEl.classList.add("flipped");
    btnEl.setAttribute("aria-label", `${item.card.name}${item.reversed ? " reversed" : ""}. Click to inspect.`);
    const hint = btnEl.closest(".tarot-slot")?.querySelector(".slot-hint");
    if (hint) hint.textContent = "Click to study";
  }
  const scale = [392, 440, 523.25, 587.33, 659.25];
  playChime(scale[i % scale.length], 1.25, 0.085);

  if (currentDraw.every((d) => d.flipped)) {
    $("#reveal-all-btn").hidden = true;
    $("#save-reading-btn").hidden = false;
    $("#copy-reading-btn").hidden = false;
    setTimeout(renderReadingPanel, 360);
  }
}

function revealAll() {
  const buttons = $$("#card-spread .tarot-card");
  let delay = 0;
  currentDraw.forEach((d, i) => {
    if (!d.flipped) {
      setTimeout(() => flipCard(i, buttons[i]), delay);
      delay += 170;
    }
  });
}

function synthesizeReading(draw, spreadTitle) {
  const counts = {};
  let revCount = 0;
  for (const d of draw) {
    counts[d.card.element] = (counts[d.card.element] || 0) + 1;
    if (d.reversed) revCount++;
  }
  const sortedEls = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const dominant = sortedEls[0][0];
  const elTone = {
    Fire: "action, creative heat, and decisive willpower",
    Water: "emotional honesty, intuition, and quiet reflection",
    Earth: "patient craft, grounding routines, and tangible care",
    Air: "clarity of mind, honest dialogue, and fresh perspective",
    Spirit: "major turning points, alignment, and bigger-picture meaning",
  }[dominant];

  const cardNames = draw.map((d) => `${d.card.name}${d.reversed ? " (reversed)" : ""}`);
  let text = `This ${spreadTitle} leans strongly toward ${dominant}—inviting ${elTone}. `;
  if (draw.length === 1) {
    const d = draw[0];
    text += `Walk with ${d.card.name} today: keep "${d.card.keywords[0]}" and "${d.card.keywords[1]}" close to your lantern.`;
  } else {
    text += `The arc moves through ${cardNames.join(", ")}. `;
    if (revCount === 0) {
      text += "Every card stands upright, suggesting clear momentum and energy that is ready to flow.";
    } else if (revCount === draw.length) {
      text += "Every card turned reversed—a gentle signal to slow down, look inward, and clear friction before committing.";
    } else {
      text += `With ${revCount} reversed ${revCount === 1 ? "card" : "cards"}, notice where the shrine asks you to pause and adjust rather than rush.`;
    }
  }
  return { counts, text };
}

function renderReadingPanel() {
  const spread = SPREADS[currentSpreadKey];
  const { counts, text } = synthesizeReading(currentDraw, spread.title);

  $("#reading-eyebrow").textContent = spread.title;
  $("#reading-title").textContent = currentDraw.length === 1
    ? `${currentDraw[0].card.name}${currentDraw[0].reversed ? " (Reversed)" : ""}`
    : "Your Shrine Reading";

  const intEl = $("#reading-intention");
  if (currentIntention) {
    intEl.hidden = false;
    intEl.textContent = `“${currentIntention}”`;
  } else {
    intEl.hidden = true;
  }

  $("#element-balance").innerHTML = Object.entries(counts)
    .map(([el, n]) => `<span class="el-pill" style="--el-c:${EL_COLOR[el]}">${el} · ${n}</span>`).join("");

  $("#reading-cards").innerHTML = currentDraw.map((d, i) => `
    <div class="reading-item" data-idx="${i}">
      <div class="reading-item-top">
        <span class="reading-pos">${esc(d.position.label)}</span>
        <span class="rev-tag">${d.reversed ? "Reversed" : "Upright"}</span>
      </div>
      <h3>${d.card.num} · ${esc(d.card.name)}</h3>
      <p>${esc(d.reversed ? d.card.reversed : d.card.upright)}</p>
      <div class="reading-proverb">“${esc(d.card.proverb)}”</div>
    </div>
  `).join("");

  $$("#reading-cards .reading-item").forEach((el) => {
    el.onclick = () => {
      const d = currentDraw[Number(el.dataset.idx)];
      openModal(d.card, d.reversed);
    };
  });

  $("#reading-synthesis").innerHTML = `<h3>Lantern Synthesis</h3><p>${esc(text)}</p>`;
  const panel = $("#reading-panel");
  panel.hidden = false;
  panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function readingMarkdown() {
  const spread = SPREADS[currentSpreadKey];
  const { text } = synthesizeReading(currentDraw, spread.title);
  const lines = [
    `# Kitsune Tarot — ${spread.title}`,
    currentIntention ? `> Question: ${currentIntention}` : "",
    "",
    ...currentDraw.map((d) => `- **${d.position.label}:** ${d.card.num} · ${d.card.name} (${d.reversed ? "Reversed" : "Upright"}) — ${d.reversed ? d.card.reversed : d.card.upright}`),
    "",
    `**Synthesis:** ${text}`,
  ];
  const note = $("#reading-note").value.trim();
  if (note) lines.push("", `**Reflection:** ${note}`);
  return lines.filter((l, i) => l !== "" || lines[i - 1] !== "").join("\n");
}

function saveReading() {
  if (!currentDraw.length || !currentDraw.every((d) => d.flipped)) return;
  const spread = SPREADS[currentSpreadKey];
  const entry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    ts: new Date().toISOString(),
    spread: spread.title,
    intention: currentIntention,
    note: $("#reading-note").value.trim(),
    cards: currentDraw.map((d) => ({ id: d.card.id, name: d.card.name, pos: d.position.label, reversed: d.reversed })),
  };
  journal.unshift(entry);
  saveJSON(KEYS.journal, journal);
  syncHeader();
  renderJournal();
  playChime(587.33, 1.0, 0.08);
  showToast("Saved to your Reading Journal");
}

// ==================== GALLERY ====================
function renderGallery() {
  const list = DECK.filter((c) => activeGalleryEl === "all" || c.element === activeGalleryEl);
  $("#gallery-grid").innerHTML = list.map((c) => `
    <button class="gallery-card" data-id="${c.id}" type="button">
      <div class="gallery-card-art">${cardSVG(c)}</div>
      <div class="gallery-card-meta">
        <span>${c.num}</span>
        <span style="color:${EL_COLOR[c.element]}">${c.element}</span>
      </div>
      <div>
        <strong>${esc(c.name)}</strong>
        <small>${esc(c.archetype)}</small>
      </div>
    </button>
  `).join("");
  $$("#gallery-grid .gallery-card").forEach((el) => {
    el.onclick = () => openModal(DECK[Number(el.dataset.id)], false);
  });
}

// ==================== JOURNAL ====================
function renderJournal(q = "") {
  const low = q.trim().toLowerCase();
  const rows = journal.filter((e) => !low || JSON.stringify(e).toLowerCase().includes(low));
  const list = $("#journal-list");
  if (!rows.length) {
    list.innerHTML = `<div class="journal-empty">${journal.length ? "No journal entries match your search." : "No saved readings yet. Draw a spread on the Oracle Desk and click <strong>Save to Journal</strong>."}</div>`;
    return;
  }
  list.innerHTML = rows.map((e) => `
    <article class="journal-entry">
      <div class="journal-entry-head">
        <div>
          <span class="journal-entry-meta">${esc(e.spread)} · ${new Date(e.ts).toLocaleString()}</span>
          <h3>${e.intention ? `“${esc(e.intention)}”` : esc(e.spread)}</h3>
        </div>
        <div class="journal-actions">
          <button class="btn-del" data-del="${esc(e.id)}" type="button">Delete</button>
        </div>
      </div>
      <div class="journal-cards-row">
        ${e.cards.map((c) => `<span class="j-chip ${c.reversed ? "rev" : ""}">${esc(c.pos)}: ${esc(c.name)}${c.reversed ? " (R)" : ""}</span>`).join("")}
      </div>
      ${e.note ? `<p class="journal-note">${esc(e.note)}</p>` : ""}
    </article>
  `).join("");
  $$("[data-del]").forEach((btn) => {
    btn.onclick = () => {
      journal = journal.filter((e) => e.id !== btn.dataset.del);
      saveJSON(KEYS.journal, journal);
      syncHeader();
      renderJournal($("#journal-search").value);
      showToast("Entry removed");
    };
  });
}

// ==================== MODAL ====================
function openModal(card, reversed = false) {
  const art = $("#modal-art");
  art.innerHTML = cardSVG(card);
  art.classList.toggle("is-reversed", !!reversed);
  $("#modal-num").textContent = card.num;
  const elBadge = $("#modal-element");
  elBadge.textContent = card.element;
  elBadge.style.color = EL_COLOR[card.element];
  $("#modal-orientation").hidden = !reversed;
  $("#modal-title").textContent = card.name;
  $("#modal-archetype").textContent = `Classic archetype: ${card.archetype}`;
  $("#modal-keywords").innerHTML = card.keywords.map((k) => `<span class="kw">${esc(k)}</span>`).join("");
  $("#modal-upright").textContent = card.upright;
  $("#modal-reversed").textContent = card.reversed;
  $("#modal-proverb").textContent = `“${card.proverb}”`;
  $("#modal-prompt").textContent = card.prompt;
  $("#card-modal").hidden = false;
  $("#modal-close").focus();
}
function closeModal() { $("#card-modal").hidden = true; }

// ==================== FOXFIRE EMBERS ====================
function startEmbers() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const canvas = $("#ember-canvas");
  const ctx = canvas.getContext("2d");
  let w, h;
  const resize = () => { w = canvas.width = window.innerWidth; h = canvas.height = window.innerHeight; };
  resize();
  window.addEventListener("resize", resize);

  const dots = Array.from({ length: 36 }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    r: 1 + Math.random() * 2.1,
    vy: 0.14 + Math.random() * 0.32,
    vx: (Math.random() - 0.5) * 0.22,
    a: 0.18 + Math.random() * 0.45,
    ph: Math.random() * Math.PI * 2,
  }));

  function tick() {
    ctx.clearRect(0, 0, w, h);
    const t = performance.now() * 0.001;
    const isLight = document.documentElement.dataset.theme === "light";
    for (const d of dots) {
      d.y -= d.vy;
      d.x += d.vx + Math.sin(t + d.ph) * 0.12;
      if (d.y < -10) { d.y = h + 10; d.x = Math.random() * w; }
      const alpha = d.a * (0.55 + 0.45 * Math.sin(t * 1.4 + d.ph));
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fillStyle = isLight ? `rgba(184, 108, 31, ${alpha * 0.65})` : `rgba(244, 191, 106, ${alpha})`;
      ctx.fill();
    }
    requestAnimationFrame(tick);
  }
  tick();
}

// ==================== WIRE EVENTS ====================
$$(".tab-btn").forEach((btn) => {
  btn.onclick = () => {
    const view = btn.dataset.view;
    $$(".tab-btn").forEach((b) => { b.classList.toggle("active", b === btn); b.setAttribute("aria-selected", String(b === btn)); });
    $$(".view").forEach((v) => { const on = v.id === `view-${view}`; v.hidden = !on; v.classList.toggle("active", on); });
    if (view === "gallery") renderGallery();
    if (view === "journal") renderJournal($("#journal-search").value);
  };
});

$$(".spread-chip").forEach((btn) => {
  btn.onclick = () => {
    currentSpreadKey = btn.dataset.spread;
    $$(".spread-chip").forEach((b) => b.classList.toggle("active", b === btn));
    $("#draw-btn-label").textContent = "Shuffle & Draw";
  };
});

$$(".filter-chip").forEach((btn) => {
  btn.onclick = () => {
    activeGalleryEl = btn.dataset.el;
    $$(".filter-chip").forEach((b) => b.classList.toggle("active", b === btn));
    renderGallery();
  };
});

$("#reversal-toggle").onchange = (e) => {
  prefs.allowReversals = e.target.checked;
  saveJSON(KEYS.prefs, prefs);
};

$("#sound-btn").onclick = () => {
  prefs.sound = !prefs.sound;
  saveJSON(KEYS.prefs, prefs);
  syncHeader();
  if (prefs.sound) playChime(523.25, 0.7, 0.06);
  showToast(prefs.sound ? "Chimes enabled" : "Chimes muted");
};

$("#theme-btn").onclick = () => {
  prefs.theme = prefs.theme === "dark" ? "light" : "dark";
  saveJSON(KEYS.prefs, prefs);
  syncHeader();
};

$("#draw-btn").onclick = performDraw;
$("#reveal-all-btn").onclick = revealAll;
$("#save-reading-btn").onclick = saveReading;
$("#copy-reading-btn").onclick = async () => {
  try {
    await navigator.clipboard.writeText(readingMarkdown());
    showToast("Reading copied as Markdown");
  } catch {
    showToast("Could not access clipboard");
  }
};

$("#journal-search").oninput = (e) => renderJournal(e.target.value);
$("#export-journal-btn").onclick = () => {
  const blob = new Blob([JSON.stringify(journal, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `kitsune-tarot-journal-${todayStr()}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
};

$("#modal-close").onclick = closeModal;
$("#card-modal").onclick = (e) => { if (e.target.id === "card-modal") closeModal(); };
window.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });

// Init
syncHeader();
renderGallery();
renderJournal();
startEmbers();
