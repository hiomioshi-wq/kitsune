// WebSim Celebration Event (#websim): interactive timeline of WebSim's history,
// nostalgic Imagined URL Simulator, history trivia, and Koban celebration rewards.
import { $, $$, esc, icon, toast, today } from "../util.js";
import { setCrumbs } from "../main.js";
import { earnCurrency, earnGoldKoban } from "../currency.js";
import { EXTRA_CREATORS } from "./websim-creators.js";
import { WEBSIM_AVATARS, REAL_WEBSIM_CREATORS } from "./websim-avatars.js";
import { WEBSIM_WIKI, search as wikiSearch, random as wikiRandom, wikiStats, recentChanges, preview as wikiPreview } from "../mediawiki.js";

const STORE_KEY = "kitsune.websimEvent.v1";

const MILESTONES = [
  {
    id: "2023-hackathon",
    era: "2023 · Origin",
    title: "The 1-Day Hackathon Spark",
    summary: "WebSim began as a one-day hackathon experiment inspired by Karan Malhotra's WorldSim, built by co-founders Rob Haisfield, Max Bittker, and Sean Lee with backing from South Park Commons, True Ventures, and Abstract Ventures.",
    badge: "⚡ Hackathon Spark",
  },
  {
    id: "2024-imagined-web",
    era: "Mid-2024 · Viral Launch",
    title: "The Imagined Internet Simulator",
    summary: "Launching as Websim.ai, it let anyone type any fictional URL or prompt and watch AI synthesize a living web page—complete with clickable hyperlinks that spun up brand-new imagined sites on the fly.",
    badge: "🌐 Imagined Web",
  },
  {
    id: "2024-remix",
    era: "Late 2024 · Community Boom",
    title: "Remix Culture & Multiplayer Toys",
    summary: "Every creation became instantly remixable. Creators built retro OS simulators, 3D worlds, data visualizers, and real-time multiplayer mini-games using natural-language 'vibe coding' directly in the browser.",
    badge: "🔁 Remix Culture",
  },
  {
    id: "2025-studio",
    era: "2025 · Websim 2.0",
    title: "Browser-Based Creator Studio",
    summary: "Moving beyond a simulated browser, WebSim matured into a full creation suite with multi-model AI backends (Claude, GPT, Gemini, DeepSeek), game editors, user profiles, and community hubs.",
    badge: "🎨 Creator Studio",
  },
  {
    id: "2026-agent",
    era: "2026 · Connected Ecosystem",
    title: "Websim Agent & Connected Apps",
    summary: "Autonomous Websim Agent workflows, multiplayer/database tooling, and rapid prototyping—powering rich interactive web apps like Kitsune's own embedded WebSim experience.",
    badge: "🚀 Websim Agent",
  },
];

const SIM_URLS = [
  {
    url: "https://kitsune.95/den.exe",
    title: "Kitsune 95 · Retro Desktop Den",
    tag: "Simulated OS · 1995",
    bg: "linear-gradient(135deg, #1b3b5a, #2c6b74)",
    body: "A cozy 16-bit desktop where Kit naps in a CRT window, sticky notes hold your reading quotes, and every double-click opens a public-domain classic.",
    cta: ["Visit your Den", "#den"],
  },
  {
    url: "https://moonwake.bay/midnight-fm",
    title: "Moonwake Bay · Midnight Lo-Fi Radio",
    tag: "Audio Stream · Simulated",
    bg: "linear-gradient(135deg, #171a38, #4d2c5e)",
    body: "Soft ocean waves, lantern chimes, and late-night book recommendations drifting across the harbor frequency.",
    cta: ["Explore Kitsune World", "#world"],
  },
  {
    url: "https://blackwood.edu/east-stairwell-archive",
    title: "Blackwood University · East Stairwell Archive",
    tag: "Lore Terminal · Unlisted",
    bg: "linear-gradient(135deg, #211829, #5a2b36)",
    body: "Scanned campus newsletters, annotated margin notes, and whispers from Kitsune Originals' flagship mystery.",
    cta: ["Open Originals Wiki", "#lore"],
  },
  {
    url: "https://akiba.neon/arcade-99",
    title: "Akiba Neon Arcade · High Score Hall",
    tag: "Multiplayer · 60 FPS",
    bg: "linear-gradient(135deg, #0d102b, #1d4a6e)",
    body: "Glowing cabinet bezels, synthwave leaderboards, and instant remix buttons for every mini-game on the floor.",
    cta: ["Open Manga Hub", "#manga"],
  },
];

const TRIVIA = [
  {
    q: "What concept originally inspired WebSim's 2023 one-day hackathon prototype?",
    opts: ["WorldSim", "Netscape 99", "HyperCard Cloud", "Second Life"],
    ans: 0,
  },
  {
    q: "Which trio co-founded WebSim?",
    opts: [
      "Rob Haisfield, Max Bittker, and Sean Lee",
      "Evan You, Rich Harris, and Dan Abramov",
      "Guillermo Rauch, Paul Copplestone, and Lee Robinson",
    ],
    ans: 0,
  },
  {
    q: "What made WebSim's mid-2024 launch go viral?",
    opts: [
      "A desktop C++ compiler",
      "Typing any fictional URL or prompt to synthesize a live, clickable simulated website",
      "A hardware VR headset",
    ],
    ans: 1,
  },
  {
    q: "What community mechanic lets WebSim users spin off anyone else's public app or game?",
    opts: ["Remixing", "Fork-locking", "Cold-booting"],
    ans: 0,
  },
];

const REMIX_APPS = [
  {
    id: "tamagotchi",
    prompt: "Retro 95 Fox Tamagotchi with a feed & pat meter",
    title: "Kitsune-gotchi '95",
    model: "Claude 3.5 Sonnet · Vibe-Coded",
    renderMini: () => `<div class="ws-mini-tama"><div class="ws-mini-fox" aria-hidden="true">🦊</div><p class="mono" style="margin:0;font-size:12px">Mood: Cozy · Hunger: 100%</p><button type="button" class="btn btn-sm btn-accent" data-ws-mini-act="Feed berry 🍓">Feed berry 🍓</button></div>`,
  },
  {
    id: "oracle",
    prompt: "Starlight reading fortune oracle that picks my next mood",
    title: "Starlight Reading Oracle",
    model: "Gemini · Prompt-to-App",
    renderMini: () => `<div class="ws-mini-tama"><div class="ws-mini-fox" aria-hidden="true">🔮</div><p class="mono" style="margin:0;font-size:12px" id="ws-oracle-out">Draw a card for tonight's reading vibe.</p><button type="button" class="btn btn-sm btn-accent" data-ws-mini-oracle>Draw fortune ✨</button></div>`,
  },
  {
    id: "synth",
    prompt: "Lo-fi rainy bookstore ambient chime pad",
    title: "Rainy Bookshop Synth",
    model: "Websim Agent · Audio Toy",
    renderMini: () => `<div class="ws-mini-tama"><div class="ws-mini-fox" aria-hidden="true">🎧</div><p class="mono" style="margin:0;font-size:12px">Soft rain + warm lantern chimes</p><div style="display:flex;gap:6px;flex-wrap:wrap"><button type="button" class="btn btn-sm" data-ws-mini-act="Rain patters softly…">🌧️ Rain</button><button type="button" class="btn btn-sm" data-ws-mini-act="Wind chime rings ♪">🎐 Chime</button><button type="button" class="btn btn-sm" data-ws-mini-act="Page turns…">📖 Page</button></div></div>`,
  },
];

const SPARK_REWARDS = [
  { id: "koban-pack", name: "Spark → Koban Pack", cost: 50, repeatable: true, badge: "🪙 +75 Koban", desc: "Convert 50 Simulation Sparks into +75 Koban." },
  { id: "pioneer", name: "Imagined Web Pioneer", cost: 75, repeatable: false, badge: "🌐 Pioneer", desc: "Commemorative WebSim 2024 pioneer keepsake." },
  { id: "remix-sovereign", name: "Remix Sovereign", cost: 125, repeatable: false, badge: "🔁 Remix Pro", desc: "Celebrates 2024–2026 community remix culture." },
  { id: "gold-synth", name: "Gold Koban Synthesizer", cost: 200, repeatable: true, badge: "✨ +1 Gold Koban", desc: "Synthesize 200 Sparks into +1 Gold Koban." },
];

const GACHA_BANNERS = [
  { id: "founders", name: "Founders & Legends", desc: "Rate-up for @Trey6383, @SLAY, @rob, @maxbittker & @sean", boost: ["trey-legend", "slay-legend", "trey-mythic", "slay-mythic", "rob-sand", "max-sandspiel", "sean-arch", "karan-worldsim"] },
  { id: "arcade", name: "Retro Arcade & 3D", desc: "Rate-up for Sonic 1 JS, Deltarune 3D, Roblox, Win95 & Bean Arcade", boost: ["trey-mythic", "trey-roblox", "bean-arcade", "win95-sim", "peer-pong", "doom-port", "voxel-craft", "neon-runner"] },
  { id: "ai-os", name: "AI Tools & Aesthetic OS", desc: "Rate-up for KitsuneOS, AI-pedia, Linux Terminal, aura rng & Agent", boost: ["slay-mythic", "slay-legend", "trey-linux", "slay-aipedia", "slay-aura", "agent-2026", "shader-lab", "synth-mv"] },
  { id: "contests", name: "Contests, Jams & Awards", desc: "Rate-up for Websim Awards, 72h Game Jam, 500K Music Contest & Jams", boost: ["awards-legend", "jam-72h", "mv-500k", "neon-runner", "halloween-jam", "contest-1225", "math-jam", "abgj-5"] },
];

const GACHA_POOL = [
  // Legend 6★
  { id: "trey-legend", rarity: 6, tier: "Legend", creator: "@Trey6383", title: "Grandmaster Engine Architect", icon: "👑", desc: "Creator of Multiplayer Sonic 1 JS, Deltarune 3D, Real Linux Terminal & Free AI Stuff." },
  { id: "slay-legend", rarity: 6, tier: "Legend", creator: "@SLAY", title: "KitsuneOS Sovereign", icon: "💠", desc: "Visionary behind KitsuneOS, WebAI, AI-pedia, aura rng, and atmospheric web worlds." },
  { id: "founders-legend", rarity: 6, tier: "Legend", creator: "Rob, Max & Sean", title: "Genesis of the Imagined Web", icon: "🌟", desc: "The founders who sparked WebSim from a one-day hackathon into a global creator studio." },
  { id: "awards-legend", rarity: 6, tier: "Legend", creator: "Websim Awards", title: "Grand Websim Awards Trophy", icon: "🏆", desc: "Annual community-voted showcase honoring WebSim's most inventive creations." },
  { id: "websaken-legend", rarity: 6, tier: "Legend", creator: "Websaken", title: "Websaken Collaborative Universe", icon: "🌀", desc: "Iconic community-driven collaborative universe chronicled on the Websim Wiki." },
  // Mythic 5★
  { id: "trey-mythic", rarity: 5, tier: "Mythic", creator: "@Trey6383", title: "Deltarune 3D & Sonic 1 JS", icon: "🎮", desc: "Retro engine legend behind Multiplayer Sonic 1 JS and Deltarune 3D." },
  { id: "slay-mythic", rarity: 5, tier: "Mythic", creator: "@SLAY", title: "KitsuneOS & WebAI", icon: "🦊", desc: "Prolific creator of KitsuneOS, atmospheric custom OS workspaces, and WebAI." },
  { id: "rob-sand", rarity: 5, tier: "Mythic", creator: "@rob", title: "3D Falling Sand & BFDI Sim", icon: "⏳", desc: "WebSim co-founder Rob Haisfield's viral 3D falling sand sim and BFDI Episode Simulator." },
  { id: "max-sandspiel", rarity: 5, tier: "Mythic", creator: "@maxbittker", title: "Creative Web Sandbox", icon: "🌌", desc: "Co-founder Max Bittker's playful physics, cellular automata, and web-toy craft." },
  { id: "sean-arch", rarity: 5, tier: "Mythic", creator: "@infinitefun_", title: "Sean Lee · Core Runtime", icon: "⚙️", desc: "Co-founder & CEO Sean Lee's real-time synthesis pipeline and browser sandbox." },
  { id: "rob-x", rarity: 5, tier: "Mythic", creator: "@RobertHaisfield", title: "Rob Haisfield · WorldSim Vision", icon: "🧭", desc: "Co-founder & COO Rob Haisfield's interactive web-simulation architecture." },
  { id: "mr-void", rarity: 5, tier: "Mythic", creator: "Mr void", title: "Mr void · Websim Wiki Legend", icon: "🕳️", desc: "Prominent community creator and Websim Wiki lore figure." },
  { id: "karan-worldsim", rarity: 5, tier: "Mythic", creator: "Karan Malhotra", title: "WorldSim Inspiration", icon: "🪐", desc: "The simulated-universe demo that directly inspired WebSim's first prototype." },
  { id: "mv-500k", rarity: 5, tier: "Mythic", creator: "Websim Contest", title: "500K Music Video Contest", icon: "🎬", desc: "Blockbuster community contest with 500,000-credit prize pools." },
  // Epic 4★
  { id: "trey-linux", rarity: 4, tier: "Epic", creator: "@Trey6383", title: "Real Linux Terminal", icon: "💻", desc: "Simulated Linux terminal with internet running right inside the browser." },
  { id: "trey-rpg", rarity: 4, tier: "Epic", creator: "@Trey6383", title: "Earthbound & FF Concepts", icon: "⚔️", desc: "Tribute RPG prototypes blending classic turn-based combat with WebSim." },
  { id: "slay-aipedia", rarity: 4, tier: "Epic", creator: "@SLAY", title: "AI-pedia & AI Tier List", icon: "📚", desc: "Community encyclopedia and interactive AI ranking powerhouse." },
  { id: "slay-glitch", rarity: 4, tier: "Epic", creator: "@SLAY", title: "GLITCH & Manga Readers", icon: "📺", desc: "Atmospheric experimental readers and glitch-art interactive experiences." },
  { id: "founders-spark", rarity: 4, tier: "Epic", creator: "Rob, Max & Sean", title: "Mistral Hackathon Spark", icon: "⚡", desc: "The hackathon origin that turned WorldSim's dream into WebSim." },
  { id: "kat-studio", rarity: 4, tier: "Epic", creator: "@kat", title: "Cozy Web-Toy Atelier", icon: "🎨", desc: "Beloved community creator crafting tactile widgets and aesthetic sandboxes." },
  { id: "fox-archive", rarity: 4, tier: "Epic", creator: "@fox", title: "Foxfire Shrine & Readers", icon: "🏮", desc: "Atmospheric reading rooms, manga viewers, and nocturnal UI experiments." },
  { id: "shader-lab", rarity: 4, tier: "Epic", creator: "@pixel", title: "WebGL Shader Forge", icon: "🪩", desc: "Real-time raymarching, CRT filters, and procedural 3D worlds in one prompt." },
  { id: "jam-72h", rarity: 4, tier: "Epic", creator: "Websim Jam", title: "72-Hour Game Jam", icon: "⏱️", desc: "High-adrenaline 72-hour sprint shipping playable browser games." },
  { id: "abgj-5", rarity: 4, tier: "Epic", creator: "AI Jam", title: "AI Browser Game Jam 5", icon: "🔥", desc: "300+ vibecoded entries built around tight light & survival loops." },
  { id: "synth-mv", rarity: 4, tier: "Epic", creator: "@synth", title: "Websim Music Challenge", icon: "🎵", desc: "Audio-reactive visualizers and AI music-video entries." },
  // Rare 3★
  { id: "slay-aura", rarity: 3, tier: "Rare", creator: "@SLAY", title: "aura rng", icon: "🔮", desc: "Addictive RNG aura-rolling mini-game with glowing rarity tiers." },
  { id: "trey-roblox", rarity: 3, tier: "Rare", creator: "@Trey6383", title: "Modern Roblox Recreation", icon: "🧱", desc: "Blocky multiplayer sandbox ported directly into WebSim." },
  { id: "trey-freeai", rarity: 3, tier: "Rare", creator: "@gigachadtrey", title: "Free AI Stuff Hub", icon: "🤖", desc: "Playground of integrated LLM, image, and video API experiments." },
  { id: "bean-arcade", rarity: 3, tier: "Rare", creator: "@bean", title: "Retro Bean Arcade", icon: "🕹️", desc: "Bite-sized high-score arcade games and CRT shader experiments." },
  { id: "doom-port", rarity: 3, tier: "Rare", creator: "Community", title: "Browser Raycaster 95", icon: "🧨", desc: "Classic 90s corridor shooter running smoothly inside a simulated tab." },
  { id: "voxel-craft", rarity: 3, tier: "Rare", creator: "Community", title: "Mini Voxel World", icon: "🗺️", desc: "3D block-building sandbox generated from a single WebSim prompt." },
  { id: "remix-tree", rarity: 3, tier: "Rare", creator: "Community", title: "The Remix Tree", icon: "🔁", desc: "Every public project remixable with a single natural-language prompt." },
  { id: "mp-peer", rarity: 3, tier: "Rare", creator: "WebSim Arcade", title: "Multiplayer Peer Room", icon: "👥", desc: "Real-time WebRTC & PeerJS mini-games and shared chatrooms." },
  { id: "win95-sim", rarity: 3, tier: "Rare", creator: "Community", title: "Windows 95 Simulator", icon: "🖥️", desc: "Nostalgic 90s desktop complete with Minesweeper and dial-up chimes." },
  { id: "lofi-synth", rarity: 3, tier: "Rare", creator: "@milo", title: "WebAudio Chime Studio", icon: "🎹", desc: "Browser step-sequencer and synthwave drum machine." },
  { id: "neon-runner", rarity: 3, tier: "Rare", creator: "Community Jam", title: "Neon Runner Challenge", icon: "🏃", desc: "Fast-paced cyber-runner entries built for community speedruns." },
  { id: "halloween-jam", rarity: 3, tier: "Rare", creator: "Seasonal Jam", title: "Halloween Challenge", icon: "🎃", desc: "Spooky haunted-OS sims and nocturnal horror mini-games." },
  { id: "nova-3d", rarity: 3, tier: "Rare", creator: "@nova", title: "Three.js Starfield Lab", icon: "🌠", desc: "Interactive orbital sandboxes and procedural planet generators." },
  // Common 2★
  { id: "imagined-url", rarity: 2, tier: "Common", creator: "Websim.ai", title: "Imagined URL Bar", icon: "🌐", desc: "Type any fictional URL and watch AI synthesize a living website." },
  { id: "vibe-prompt", rarity: 2, tier: "Common", creator: "Creator Studio", title: "Vibe-Coding Prompt", icon: "✨", desc: "Describe an idea in plain English and ship a playable web app." },
  { id: "top-100", rarity: 2, tier: "Common", creator: "Leaderboard", title: "Top 100 Creators Feed", icon: "🏆", desc: "Tracking trending views, likes, followers, and remix trees." },
  { id: "peer-pong", rarity: 2, tier: "Common", creator: "WebSim Arcade", title: "Peer-to-Peer Pong", icon: "🏓", desc: "Classic real-time browser Pong built from a single multiplayer prompt." },
  { id: "tier-maker", rarity: 2, tier: "Common", creator: "Community", title: "Community Tier Maker", icon: "📊", desc: "Meta-apps ranking favorite WebSim games, models, and creators." },
  { id: "websim-2", rarity: 2, tier: "Common", creator: "WebSim 2.0", title: "Game Editor Suite", icon: "🛠️", desc: "Enhanced 2025 creator profiles, publishing, and upload tools." },
  { id: "agent-2026", rarity: 2, tier: "Common", creator: "WebSim 2026", title: "Websim Agent", icon: "🚀", desc: "Autonomous multi-step coding agent for full-stack web toys." },
  { id: "crt-shader", rarity: 2, tier: "Common", creator: "Community", title: "CRT Scanline Toy", icon: "📡", desc: "Retro phosphor glow filter for any simulated web page." },
  { id: "pet-widget", rarity: 2, tier: "Common", creator: "Community", title: "Desktop Fox Widget", icon: "🐾", desc: "Tiny virtual pet wandering across simulated browser windows." },
  { id: "fake-news", rarity: 2, tier: "Common", creator: "Websim.ai", title: "Imagined Gazette", icon: "📰", desc: "Procedural fictional newspapers from alternate-timeline internets." },
  { id: "math-jam", rarity: 2, tier: "Common", creator: "Community Jam", title: "Math Jam Entry", icon: "📐", desc: "Clever puzzle toys and geometric visualizers from Math Jam." },
  { id: "contest-1225", rarity: 2, tier: "Common", creator: "Seasonal", title: "Contest- 12/25", icon: "🎄", desc: "Festive holiday countdown entries and winter mini-apps." },
  { id: "retro-dev", rarity: 2, tier: "Common", creator: "@retro_dev", title: "CRT Guestbook 98", icon: "💾", desc: "Classic 90s webring guestbook with animated hit counters." },
];
const baseCreators = new Set([...GACHA_POOL, ...EXTRA_CREATORS].map((c) => String(c.creator || "").replace(/^@/, "").toLowerCase()));
const REAL_CARDS = REAL_WEBSIM_CREATORS
  .filter((r) => r.username && !baseCreators.has(r.username.toLowerCase()))
  .map((r, idx) => {
    const rarity = idx < 10 ? 5 : idx < 38 ? 4 : 3;
    const tier = rarity === 5 ? "Mythic" : rarity === 4 ? "Epic" : "Rare";
    return {
      id: `ws-real-${r.username.toLowerCase().replace(/[^a-z0-9_-]/g, "")}`,
      rarity,
      tier,
      creator: `@${r.username}`,
      title: r.title || "WebSim Creation",
      icon: "🌐",
      avatar: r.avatar,
      desc: `Featured WebSim creator @${r.username} — ${r.title || "community creation"}.`,
    };
  });
const ALL_GACHA = [...GACHA_POOL, ...EXTRA_CREATORS, ...REAL_CARDS];

function avatarUrlFor(itemOrHandle) {
  if (!itemOrHandle) return "";
  if (typeof itemOrHandle === "object" && itemOrHandle.avatar) return itemOrHandle.avatar;
  const raw = typeof itemOrHandle === "string" ? itemOrHandle : (itemOrHandle.creator || itemOrHandle.handle || "");
  const clean = raw.replace(/^@/, "").replace(/\.$/, "").trim().toLowerCase();
  return WEBSIM_AVATARS[clean] || "";
}

function avatarHtml(itemOrHandle, fallbackIcon = "✨", cls = "ws-avatar") {
  const url = avatarUrlFor(itemOrHandle);
  if (!url) return esc(fallbackIcon);
  return `<img class="${cls}" src="${esc(url)}" alt="" loading="lazy" referrerpolicy="no-referrer" data-fb="${esc(fallbackIcon)}" onerror="this.replaceWith(Object.assign(document.createElement('span'),{textContent:this.dataset.fb||'✨'}))">`;
}

const CONTESTS = [
  { id: "awards", title: "Websim Awards Showcase", tag: "Annual Event", sparks: 35, koban: 25, desc: "Submit your favorite remix for the community-voted Websim Awards." },
  { id: "jam72", title: "72-Hour Game Jam", tag: "Timed Sprint", sparks: 35, koban: 25, desc: "Ship a tight, responsive browser game loop in 72 hours." },
  { id: "mv500k", title: "Music Video Contest (500K)", tag: "Music & Visuals", sparks: 40, koban: 30, desc: "Build an audio-reactive music visualizer worthy of the 500k credit pool." },
  { id: "neon", title: "Neon Runner Challenge", tag: "Speedrun", sparks: 30, koban: 20, desc: "High-speed synthwave runner challenge with instant restarts." },
  { id: "halloween", title: "Halloween Challenge", tag: "Seasonal", sparks: 30, koban: 20, desc: "Creepy CRT terminals, haunted desktops, and spooky folklore." },
  { id: "dec25", title: "Holiday Contest 12/25", tag: "Winter Event", sparks: 35, koban: 25, desc: "Festive snowglobes, advent toys, and cozy winter simulations." },
];

const SYNERGIES = [
  { id: "trey-slay", name: "Trey × SLAY Alliance", req: ["trey-mythic", "slay-mythic"], reward: 100, sparks: 40, desc: "Collect both @Trey6383 & @SLAY 5★ Mythic cards." },
  { id: "founders-trio", name: "Founders' Circle", req: ["rob-sand", "max-sandspiel", "sean-arch"], reward: 150, sparks: 60, desc: "Collect @rob, @maxbittker, and @sean." },
  { id: "arcade-night", name: "Midnight Arcade", req: ["trey-roblox", "bean-arcade", "win95-sim", "peer-pong"], reward: 80, sparks: 35, desc: "Collect 4 classic arcade & OS simulator cards." },
];

function rollGachaCard(bannerId, forceFivePlus = false) {
  const banner = GACHA_BANNERS.find((b) => b.id === bannerId) || GACHA_BANNERS[0];
  const r = Math.random();
  const rarity = forceFivePlus ? (r < 0.25 ? 6 : 5) : r < 0.04 ? 6 : r < 0.16 ? 5 : r < 0.40 ? 4 : r < 0.72 ? 3 : 2;
  const bucket = ALL_GACHA.filter((c) => c.rarity === rarity);
  const boosted = bucket.filter((c) => banner.boost.includes(c.id));
  if (boosted.length && Math.random() < 0.55) return boosted[Math.floor(Math.random() * boosted.length)];
  return bucket[Math.floor(Math.random() * bucket.length)] || ALL_GACHA[0];
}

const TERMINAL_CODES = {
  trey6383: { sparks: 40, koban: 30, msg: "Loaded @Trey6383's Sonic 1 JS engine! +40 ✨, +30 🪙" },
  slay: { sparks: 40, koban: 30, msg: "Booted @SLAY's KitsuneOS desktop! +40 ✨, +30 🪙" },
  worldsim: { sparks: 50, koban: 25, msg: "Accessed 2023 WorldSim archive! +50 ✨, +25 🪙" },
  "500k": { sparks: 45, koban: 35, msg: "500K Music Video Contest vault unlocked! +45 ✨, +35 🪙" },
  kitsuneos: { sparks: 40, koban: 30, msg: "KitsuneOS × Kitsune Reader bridge synced! +40 ✨, +30 🪙" },
  websim2026: { sparks: 60, koban: 50, msg: "Connected to 2026 Websim Agent! +60 ✨, +50 🪙" },
  mrvoid: { sparks: 45, koban: 35, msg: "Entered Mr void's Websim Wiki archive! +45 ✨, +35 🪙" },
  websaken: { sparks: 50, koban: 40, msg: "Joined the Websaken collaborative universe! +50 ✨, +40 🪙" },
  websimwiki: { sparks: 65, koban: 50, msg: "Live Websim Wiki MediaWiki bridge synced! +65 ✨, +50 🪙" },
  fandom: { sparks: 40, koban: 30, msg: "Indexed websim.fandom.com lore vaults! +40 ✨, +30 🪙" },
  viral2026: { sparks: 55, koban: 45, msg: "Viral Studio holographic shader unlocked! +55 ✨, +45 🪙" },
  kitsunev2: { sparks: 70, koban: 60, msg: "Kitsune V2 Overhaul telemetry online! +70 ✨, +60 🪙" },
};

const HALL_OF_FAME = [
  { handle: "@Trey6383", title: "Deltarune 3D & Sonic 1 JS", score: 1200 },
  { handle: "@SLAY", title: "KitsuneOS & AI-pedia", score: 1100 },
  { handle: "@rob", title: "3D Falling Sand & BFDI Sim", score: 900 },
  { handle: "@maxbittker", title: "Creative Web Sandbox", score: 750 },
  { handle: "@sean", title: "WebSim Core Runtime", score: 600 },
  ...REAL_CARDS.slice(0, 8).map((c, idx) => ({
    handle: c.creator,
    title: c.title,
    score: 540 - idx * 45,
    avatar: c.avatar,
  })),
];

const ARENA_BOSSES = [
  { id: "502-dragon", name: "The 502 Gateway Dragon", power: 40, sparks: 35, koban: 20, icon: "🐉", desc: "Breathes upstream timeouts. Easily tamed by a couple of 3★–4★ creators." },
  { id: "css-hydra", name: "Legacy CSS Hydra", power: 110, sparks: 55, koban: 35, icon: "🐍", desc: "Grows two !important heads for every float you clear." },
  { id: "context-kraken", name: "Infinite Context Kraken", power: 220, sparks: 85, koban: 55, icon: "🦑", desc: "Tests your 5★ Mythics and ascended WebSim creator deck." },
  { id: "y2k-glitch", name: "Y2K Clockwork Sovereign", power: 400, sparks: 140, koban: 100, icon: "👾", desc: "Ultimate simulation boss. Requires 6★ Legends or Awakened cards!" },
];

function cardPower(card, count = 1, rank = 1) {
  const base = card.rarity * 12;
  return base + (rank - 1) * (card.rarity * 8) + Math.min(5, Math.max(0, count - 1)) * 3;
}

function loadState() {
  try {
    return {
      giftClaimed: false,
      explored: {},
      triviaDone: {},
      rewardsOwned: {},
      gachaOwned: {},
      gachaRank: {},
      gachaPulls: 0,
      pity5: 0,
      synergiesClaimed: {},
      gachaMasterClaimed: false,
      arenaWins: 0,
      vibeCombo: 0,
      contestsEntered: {},
      contestChampClaimed: false,
      codesRedeemed: {},
      top1Claimed: false,
      myRemixes: [],
      checkInDay: "",
      checkInStreak: 0,
      sparks: 0,
      simCount: 0,
      remixCount: 0,
      multiplayer: true,
      ...JSON.parse(localStorage.getItem(STORE_KEY) || "{}"),
    };
  } catch {
    return { giftClaimed: false, explored: {}, triviaDone: {}, rewardsOwned: {}, gachaOwned: {}, gachaRank: {}, gachaPulls: 0, pity5: 0, synergiesClaimed: {}, gachaMasterClaimed: false, arenaWins: 0, vibeCombo: 0, myRemixes: [], checkInDay: "", checkInStreak: 0, sparks: 0, simCount: 0, remixCount: 0, multiplayer: true };
  }
}

function saveState(st) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(st)); } catch {}
}

export async function render(view) {
  setCrumbs([["WebSim Celebration", "websim"]]);
  const st = loadState();
  let activeSim = SIM_URLS[0];
  let activeRemix = REMIX_APPS[0];
  let lastPulls = [];
  let codexFilter = "all";
  let codexQuery = "";
  let codexLimit = 24;
  let activeBanner = "founders";

  function playWebSimIntro(force = false) {
    const playedKey = "kitsune.wsIntroPlayed.v1";
    try {
      if (!force && sessionStorage.getItem(playedKey)) return;
      sessionStorage.setItem(playedKey, "1");
    } catch {}
    if (!force && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    document.querySelector(".ws-intro-stage")?.remove();

    const featured = ALL_GACHA.filter((c) => !!avatarUrlFor(c));
    const pool = [...featured.slice(0, 42), ...GACHA_POOL.slice(0, 12)];
    const row1 = pool.slice(0, 18);
    const row2 = pool.slice(18, 36);
    const row3 = pool.slice(36, 54);
    const renderRibbon = (list) => {
      const doubled = [...list, ...list];
      return doubled.map((c) => `<div class="ws-intro-chip">
        <span class="ws-intro-chip-av">${avatarHtml(c, c.icon, "ws-avatar ws-avatar-sm")}</span>
        <span><strong>${esc(c.creator)}</strong><small>${esc(c.title)}</small></span>
      </div>`).join("");
    };

    const spotlights = [
      { year: "2023", creator: "@rob", title: "3D Falling Sand & BFDI Sim", url: "https://worldsim.ai/2023-hackathon-spark", icon: "⏳", log: "> booting worldsim-inspired hackathon prototype (2023)..." },
      { year: "2023", creator: "@maxbittker", title: "Sandspiel & Creative Web Sandbox", url: "https://websim.ai/@maxbittker/sandspiel", icon: "🎨", log: "> founders online: @rob · @maxbittker · @sean" },
      { year: "2024", creator: "@Trey6383", title: "Deltarune 3D & Sonic 1 JS Engine", url: "https://websim.ai/@Trey6383/deltarune-3d", icon: "⚔️", log: "> remixing 2024 viral hits: Deltarune 3D · Sonic 1 JS · Modern Roblox" },
      { year: "2024", creator: "@SLAY", title: "KitsuneOS & AI-pedia Desktop", url: "https://websim.ai/@SLAY/kitsune-os", icon: "🖥️", log: "> booting KitsuneOS · Peer-to-Peer Pong · CRT Guestbook 98" },
      { year: "2025", creator: REAL_CARDS[0]?.creator || "Websim Contest", title: REAL_CARDS[0]?.title || "500K Music Video Contest", url: "https://websim.ai/500k-music-video-contest", icon: "🎬", avatar: REAL_CARDS[0]?.avatar, log: "> loading 500K Music Video Contest · 72h Game Jam · Websim Awards" },
      { year: "2025", creator: REAL_CARDS[1]?.creator || "Websaken", title: REAL_CARDS[1]?.title || "Websaken Collaborative Universe", url: "https://websim.ai/websim-2.0-studio", icon: "🌀", avatar: REAL_CARDS[1]?.avatar, log: "> launching WebSim 2.0 Game Editors & Multiplayer Rooms..." },
      { year: "2026", creator: REAL_CARDS[2]?.creator || "Websim Agent", title: REAL_CARDS[2]?.title || "Autonomous Websim Agent", url: "https://kitsune.websim.ai/2026-agent-celebration", icon: "🚀", avatar: REAL_CARDS[2]?.avatar, log: "> activating 2026 Websim Agent & Kitsune Celebration... 200 OK" },
    ];

    const stage = document.createElement("div");
    stage.className = "ws-intro-stage";
    stage.setAttribute("role", "dialog");
    stage.setAttribute("aria-label", "WebSim Celebration opening animation");
    stage.innerHTML = `
      <canvas class="ws-intro-fx" aria-hidden="true"></canvas>
      <div class="ws-intro-grid" aria-hidden="true"></div>
      <div class="ws-intro-glow" aria-hidden="true"></div>
      <div class="ws-intro-scan" aria-hidden="true"></div>
      <button type="button" class="btn btn-sm ws-intro-skip" id="ws-intro-skip">Skip intro <kbd>Esc</kbd></button>
      <div class="ws-intro-ribbons" aria-hidden="true">
        <div class="ws-intro-ribbon is-left">${renderRibbon(row1)}</div>
        <div class="ws-intro-ribbon is-right">${renderRibbon(row2.length ? row2 : row1)}</div>
        <div class="ws-intro-ribbon is-left is-slow">${renderRibbon(row3.length ? row3 : row1)}</div>
      </div>
      <div class="ws-intro-center">
        <div class="ws-intro-eras">
          <span class="is-on" data-era-idx="0">2023 Spark</span>
          <span data-era-idx="1">2024 Viral Web</span>
          <span data-era-idx="2">2025 WebSim 2.0</span>
          <span data-era-idx="3">2026 Agent</span>
        </div>
        <div class="ws-intro-urlbar mono" id="ws-intro-urlwrap">
          <span class="ws-intro-dot"></span>
          <span id="ws-intro-url">${esc(spotlights[0].url)}</span>
        </div>
        <h2 class="ws-intro-title">2023 → 2026<span>The Imagined Internet</span></h2>
        <div class="ws-intro-spotlight" id="ws-intro-spotlight"></div>
        <p class="ws-intro-sub">Honoring <strong>@rob</strong>, <strong>@maxbittker</strong>, <strong>@sean</strong>, <strong>@Trey6383</strong>, <strong>@SLAY</strong> &amp; ${featured.length}+ community creators</p>
        <div class="ws-intro-log mono" id="ws-intro-log">${esc(spotlights[0].log)}</div>
        <div class="ws-intro-bar"><i id="ws-intro-prog"></i></div>
      </div>`;
    document.body.append(stage);

    // 60fps 3D Warp Starfield + Particle Burst Canvas
    const canvas = $(".ws-intro-fx", stage);
    const ctx = canvas?.getContext("2d");
    let rafId = 0;
    const sparks = [];
    const stars = Array.from({ length: 140 }, () => ({
      x: (Math.random() - 0.5) * 2,
      y: (Math.random() - 0.5) * 2,
      z: Math.random(),
      hue: [190, 325, 48][Math.floor(Math.random() * 3)],
    }));
    const resizeFx = () => {
      if (!canvas) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.max(320, innerWidth * dpr);
      canvas.height = Math.max(240, innerHeight * dpr);
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resizeFx();
    window.addEventListener("resize", resizeFx);

    const emitBurst = (cx, cy, count = 28) => {
      for (let i = 0; i < count; i++) {
        const a = (Math.PI * 2 * i) / count + Math.random() * 0.3;
        const sp = 2 + Math.random() * 6.5;
        sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          life: 1,
          r: 1.8 + Math.random() * 2.8,
          hue: [190, 325, 48][i % 3],
        });
      }
    };
    const onMove = (ev) => {
      if (sparks.length < 220) {
        sparks.push({
          x: ev.clientX,
          y: ev.clientY,
          vx: (Math.random() - 0.5) * 2,
          vy: (Math.random() - 0.5) * 2 - 0.5,
          life: 0.85,
          r: 2 + Math.random() * 2,
          hue: 190 + Math.random() * 140,
        });
      }
    };
    stage.addEventListener("pointermove", onMove, { passive: true });

    let warpSpeed = 0.016;
    const tickFx = () => {
      if (!ctx || closed) return;
      const w = innerWidth, h = innerHeight;
      ctx.clearRect(0, 0, w, h);
      const cx = w / 2, cy = h / 2;
      for (const s of stars) {
        s.z -= warpSpeed;
        if (s.z <= 0.02) { s.z = 1; s.x = (Math.random() - 0.5) * 2; s.y = (Math.random() - 0.5) * 2; }
        const px = cx + (s.x / s.z) * w * 0.45;
        const py = cy + (s.y / s.z) * h * 0.45;
        const prevZ = Math.min(1, s.z + warpSpeed * 2.4);
        const ox = cx + (s.x / prevZ) * w * 0.45;
        const oy = cy + (s.y / prevZ) * h * 0.45;
        const alpha = Math.min(0.95, (1 - s.z) * 1.1);
        ctx.strokeStyle = `hsla(${s.hue}, 95%, 72%, ${alpha})`;
        ctx.lineWidth = Math.max(1, (1 - s.z) * 2.8);
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.lineTo(px, py);
        ctx.stroke();
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i];
        p.x += p.vx; p.y += p.vy; p.vx *= 0.96; p.vy *= 0.96; p.life -= 0.022;
        if (p.life <= 0) { sparks.splice(i, 1); continue; }
        ctx.fillStyle = `hsla(${p.hue}, 95%, 70%, ${p.life})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * p.life, 0, Math.PI * 2);
        ctx.fill();
      }
      rafId = requestAnimationFrame(tickFx);
    };

    let closed = false;
    const timers = [];
    const closeIntro = () => {
      if (closed) return;
      closed = true;
      cancelAnimationFrame(rafId);
      timers.forEach(clearTimeout);
      window.removeEventListener("resize", resizeFx);
      document.removeEventListener("keydown", onKey);
      stage.classList.add("is-leaving");
      setTimeout(() => stage.remove(), 450);
    };
    const onKey = (ev) => { if (ev.key === "Escape" || ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); closeIntro(); } };
    document.addEventListener("keydown", onKey);
    $("#ws-intro-skip", stage)?.addEventListener("click", closeIntro);
    stage.addEventListener("click", (ev) => { if (ev.target === stage) closeIntro(); });

    rafId = requestAnimationFrame(tickFx);
    emitBurst(innerWidth / 2, innerHeight / 2, 36);

    const urlWrap = $("#ws-intro-urlwrap", stage);
    const urlEl = $("#ws-intro-url", stage);
    const logEl = $("#ws-intro-log", stage);
    const spotEl = $("#ws-intro-spotlight", stage);
    const progEl = $("#ws-intro-prog", stage);
    const eraEls = [...stage.querySelectorAll("[data-era-idx]")];
    requestAnimationFrame(() => { if (progEl) progEl.style.width = "100%"; });

    const showSpotlight = (sp, idx) => {
      if (urlEl) urlEl.textContent = sp.url;
      if (logEl) logEl.textContent = sp.log;
      if (urlWrap) {
        urlWrap.classList.remove("is-flash");
        void urlWrap.offsetWidth;
        urlWrap.classList.add("is-flash");
      }
      if (spotEl) {
        spotEl.innerHTML = `<div class="ws-spot-card">
          <span class="ws-spot-av">${avatarHtml(sp, sp.icon, "ws-avatar")}</span>
          <div class="ws-spot-txt">
            <span class="ws-spot-year mono">${esc(sp.year)}</span>
            <strong>${esc(sp.creator)}</strong>
            <small>${esc(sp.title)}</small>
          </div>
        </div>`;
      }
      const eraIdx = Math.min(3, Math.floor((idx / spotlights.length) * 4));
      eraEls.forEach((el, ei) => el.classList.toggle("is-on", ei <= eraIdx));
      if (idx > 0) emitBurst(innerWidth / 2 + (Math.random() - 0.5) * 180, innerHeight / 2 + (Math.random() - 0.5) * 80, 22);
      if (idx === spotlights.length - 1) warpSpeed = 0.032;
    };

    spotlights.forEach((sp, i) => {
      timers.push(setTimeout(() => showSpotlight(sp, i), i * 820));
    });
    timers.push(setTimeout(() => emitBurst(innerWidth / 2, innerHeight / 2, 48), 5500));
    timers.push(setTimeout(closeIntro, 6100));
  }

  const synthSim = (rawUrl) => {
    const clean = String(rawUrl || "").trim() || "https://kitsune.websim.ai/surprise";
    const match = SIM_URLS.find((s) => s.url.toLowerCase() === clean.toLowerCase());
    if (match) return match;
    let h = 0;
    for (const ch of clean) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    const host = clean.replace(/^https?:\/\//i, "").split("/")[0] || "imagined.web";
    const palettes = [
      "linear-gradient(135deg, #1b1738, #4b2b63)",
      "linear-gradient(135deg, #102a36, #1f6466)",
      "linear-gradient(135deg, #2d1b24, #70353a)",
      "linear-gradient(135deg, #17233b, #385880)",
    ];
    return {
      url: clean.startsWith("http") ? clean : `https://${clean}`,
      title: `${host} · Simulated Page`,
      tag: "Imagined Internet · Live Synthesis",
      bg: palettes[h % palettes.length],
      body: `Rendered from "${esc(clean)}" in the spirit of WebSim's 2024 imagined web browser—where every typed URL became a brand-new interactive playground.`,
      cta: ["Browse Kitsune Originals", "#books/free"],
    };
  };

  const draw = () => {
    const exploredCount = MILESTONES.filter((m) => st.explored[m.id]).length;
    const triviaCount = TRIVIA.filter((_, i) => st.triviaDone[i]).length;
    const checkedInToday = st.checkInDay === today();
    const gachaCount = ALL_GACHA.filter((c) => st.gachaOwned?.[c.id]).length;

    const curBanner = GACHA_BANNERS.find((b) => b.id === activeBanner) || GACHA_BANNERS[0];
    const excessDupes = Object.values(st.gachaOwned || {}).reduce((s, n) => s + Math.max(0, n - 1), 0);
    const totalPower = ALL_GACHA.reduce((sum, c) => {
      const cnt = st.gachaOwned?.[c.id] || 0;
      if (!cnt) return sum;
      return sum + cardPower(c, cnt, st.gachaRank?.[c.id] || 1);
    }, 0);
    const myScore = totalPower + (st.arenaWins || 0) * 25 + (st.remixCount || 0) * 15 + Object.keys(st.contestsEntered || {}).length * 30;
    const board = [...HALL_OF_FAME, { handle: "You (Kitsune)", title: "Celebration Creator", score: myScore, isYou: true }]
      .sort((a, b) => b.score - a.score);
    const myRank = board.findIndex((r) => r.isYou) + 1;
    return view.innerHTML = `
      <div class="ws-page">
        <section class="ws-hero">
          <div class="ws-hero-bg" aria-hidden="true"></div>
          <div class="ws-hero-in">
            <span class="ws-pill">✨ Open Event · WebSim History &amp; Celebration (All Features Open)</span>
            <h1 class="h1">From Hackathon Spark to Imagined Internet</h1>
            <p class="lede">Celebrating WebSim's journey from a 2023 hackathon prototype inspired by WorldSim to a browser-based creator studio powering remixable apps, multiplayer toys, and Kitsune itself.</p>
            <div class="ws-hero-stats">
              <div class="ws-stat"><strong class="mono">${st.sparks}</strong><span>Simulation Sparks</span></div>
              <div class="ws-stat"><strong class="mono">${totalPower}</strong><span>Creator Deck Power</span></div>
              <div class="ws-stat"><strong class="mono">${exploredCount}/${MILESTONES.length}</strong><span>Eras Explored</span></div>
              <div class="ws-stat"><strong class="mono">${triviaCount}/${TRIVIA.length}</strong><span>Trivia Solved</span></div>
            </div>
            <div class="ws-hero-actions">
              <button class="btn btn-accent btn-lg" type="button" id="ws-claim-gift" ${st.giftClaimed ? "disabled" : ""}>
                ${st.giftClaimed ? `${icon("check")} Celebration Gift Claimed` : `${icon("spark")} Claim +150 Koban &amp; +1 Gold Koban`}
              </button>
              <button class="btn btn-lg" type="button" id="ws-vibe-boost">
                ⚡ Vibe-Code Boost (+5 ✨ · ${st.vibeCombo || 0}/10)
              </button>
              <button class="btn btn-lg" type="button" id="ws-checkin" ${checkedInToday ? "disabled" : ""}>
                ${checkedInToday ? `${icon("check")} Checked In (${st.checkInStreak}d)` : `${icon("fire")} Daily Check-In (+25 ✨, +15 🪙)`}
              </button>
              <button class="btn btn-lg" type="button" id="ws-open-all">
                🔓 Unlock All ${ALL_GACHA.length} Cards &amp; +1,000 ✨
              </button>
              <a class="btn btn-lg" href="#world/websim">${icon("atlas")} Enter WebSim Plaza</a>
              <a class="btn btn-lg" href="#wiki/websim-fandom-com">${icon("globe")} Websim Wiki</a>
              <a class="btn btn-lg" href="#viral/websim">${icon("spark")} Share Passport Card</a>
              <button class="btn btn-lg" type="button" id="ws-replay-intro">${icon("play")} Replay Opening</button>
              <a class="btn btn-lg" href="#treasury">${icon("coin")} Visit Treasury</a>
            </div>
          </div>
        </section>

        <section class="section">
          <div class="wsw-spotlight" id="ws-wiki-bridge">
            <div class="wsw-head">
              <div>
                <span class="eyebrow" style="color:#5ee6ff">Live Bridge · websim.fandom.com</span>
                <h2 class="h2" style="margin:2px 0 4px">Websim Wiki Explorer</h2>
                <p class="lede" style="margin:0;font-size:13.5px">Search live Websim Wiki articles, browse recent community edits, preview lore inline, or open any page in Kitsune's distraction-free wiki reader (+15 ✨ per discovery).</p>
              </div>
              <div class="wsw-stats" id="ws-wiki-stats">
                <span class="wsw-stat">🌐 Live MediaWiki API</span>
                <span class="wsw-stat mono">📖 ${st.wikiReads || 0} read</span>
              </div>
            </div>
            <form class="search" id="ws-wiki-form" role="search" style="margin:0">
              ${icon("search")}<input class="field" id="ws-wiki-q" type="search" placeholder="Search Websim Wiki (e.g. Websaken, Creators, Contests, Updates, Models)…">
              <button class="btn btn-accent" type="submit">Search Wiki</button>
            </form>
            <div class="chips">
              ${["Websim Wiki", "Websaken", "Contests", "Updates", "Models", "Creators"].map((topic) => `<button type="button" class="chip" data-ws-wiki-topic="${esc(topic)}">${esc(topic)}</button>`).join("")}
              <button type="button" class="chip" id="ws-wiki-rand">${icon("spark")}Random Article (+15 ✨)</button>
              <a class="chip" href="#wiki/websim-fandom-com">Open Full Wiki →</a>
            </div>
            <div id="ws-wiki-preview" hidden></div>
            <div id="ws-wiki-results"><p class="muted" style="margin:0">Loading live Websim Wiki recent edits…</p></div>
          </div>
        </section>

        <section class="section">
          <div class="section-head">
            <div><h2 class="h2">WebSim Timeline (2023–2026)</h2><p class="lede" style="margin-top:4px">Tap each milestone to explore WebSim's history and earn +25 Simulation Sparks.</p></div>
            <span class="pill">${exploredCount} / ${MILESTONES.length} explored</span>
          </div>
          <div class="ws-timeline">
            ${MILESTONES.map((m) => {
              const done = !!st.explored[m.id];
              return `<article class="panel ws-era${done ? " is-done" : ""}">
                <div class="ws-era-top">
                  <span class="eyebrow">${esc(m.era)}</span>
                  <span class="pill">${done ? "✓ Explored" : "+25 Sparks"}</span>
                </div>
                <h3 class="h3">${esc(m.title)}</h3>
                <p class="muted">${esc(m.summary)}</p>
                <button class="btn btn-sm ${done ? "" : "btn-accent"}" type="button" data-ws-era="${esc(m.id)}">
                  ${done ? esc(m.badge) : `Explore milestone (+25 ✨)`}
                </button>
              </article>`;
            }).join("")}
          </div>
        </section>

        <section class="section">
          <div class="section-head">
            <div><h2 class="h2">Imagined URL Simulator</h2><p class="lede" style="margin-top:4px">A nostalgic tribute to WebSim's 2024 browser—enter any fictional URL or pick a preset.</p></div>
            <span class="pill mono">${st.simCount} simulated</span>
          </div>
          <div class="panel ws-sim">
            <form class="ws-sim-bar" id="ws-sim-form">
              <span class="ws-sim-dots" aria-hidden="true"><i></i><i></i><i></i></span>
              <input class="field mono" id="ws-sim-url" type="text" value="${esc(activeSim.url)}" aria-label="Simulated URL">
              <button class="btn btn-sm btn-accent" type="submit">Simulate</button>
              <button class="btn btn-sm" type="button" id="ws-sim-rand">Surprise URL</button>
            </form>
            <div class="ws-sim-screen" style="background:${activeSim.bg}">
              ${st.multiplayer ? `<div class="ws-mp-cursors" aria-hidden="true"><span class="ws-mp-tag" style="--dx:18%;--dy:16%">@kit_95</span><span class="ws-mp-tag" style="--dx:74%;--dy:24%">@vibe_coder</span><span class="ws-mp-tag" style="--dx:58%;--dy:72%">@neon_fox</span></div>` : ""}
              <span class="ws-sim-tag">${esc(activeSim.tag)}</span>
              <h3>${activeSim.title}</h3>
              <p>${activeSim.body}</p>
              <div class="ws-sim-foot">
                <a class="btn btn-sm btn-accent" href="${esc(activeSim.cta[1])}">${esc(activeSim.cta[0])} ${icon("next")}</a>
                <button type="button" class="btn btn-sm" id="ws-mp-toggle">${st.multiplayer ? "👥 Multiplayer Pulse: On" : "👥 Multiplayer Pulse: Off"}</button>
                <div class="ws-sim-presets">
                  ${SIM_URLS.map((s, idx) => `<button type="button" class="chip" data-ws-preset="${idx}">${esc(s.url.replace("https://", ""))}</button>`).join("")}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section class="section">
          <div class="section-head">
            <div><h2 class="h2">Vibe-Coding Remix Studio</h2><p class="lede" style="margin-top:4px">Pick a starter prompt or type your own to remix a live mini-app (+20 Sparks per remix).</p></div>
            <span class="pill mono">${st.remixCount || 0} remixed</span>
          </div>
          <div class="panel ws-remix-box">
            <form class="ws-sim-bar" id="ws-remix-form">
              <input class="field" id="ws-remix-prompt" type="text" value="${esc(activeRemix.prompt)}" aria-label="Vibe-coding prompt">
              <button class="btn btn-sm btn-accent" type="submit">${icon("spark")} Generate &amp; Remix (+20 ✨)</button>
            </form>
            <div class="ws-remix-body">
              <div class="ws-remix-presets">
                ${REMIX_APPS.map((r) => `<button type="button" class="chip" data-ws-remix-pick="${esc(r.id)}" aria-pressed="${activeRemix.id === r.id}">${esc(r.title)}</button>`).join("")}
              </div>
              <div class="ws-remix-stage">
                <div class="ws-era-top"><strong style="font-size:16px">${esc(activeRemix.title)}</strong><span class="pill">${esc(activeRemix.model)}</span></div>
                ${activeRemix.renderMini()}
              </div>
              ${(st.myRemixes || []).length ? `<div class="ws-my-remixes">
                <span class="eyebrow">Your Recent Remixes</span>
                <div class="ws-remix-feed">${st.myRemixes.map((rm, idx) => `<div class="ws-remix-chip"><strong>${esc(rm.title)}</strong><div style="display:flex;gap:4px"><button type="button" class="btn btn-sm" data-ws-load-remix="${idx}">Load</button><button type="button" class="btn btn-sm btn-ghost" data-ws-del-remix="${idx}" aria-label="Remove remix">×</button></div></div>`).join("")}</div>
              </div>` : ""}
            </div>
          </div>
        </section>

        <section class="section">
          <div class="section-head">
            <div><h2 class="h2">WebSim Creator Gacha</h2><p class="lede" style="margin-top:4px">Pull from ${ALL_GACHA.length} creator &amp; milestone cards featuring @Trey6383, @SLAY, @rob, @maxbittker, and 200+ WebSim community creators.</p></div>
            <span class="pill mono">${gachaCount} / ${ALL_GACHA.length} collected · ${st.gachaPulls || 0} pulls</span>
          </div>
          <div class="panel ws-gacha-banner">
            <div class="ws-banner-tabs" role="tablist" aria-label="Gacha banners">
              ${GACHA_BANNERS.map((b) => `<button type="button" role="tab" class="btn btn-sm ${activeBanner === b.id ? "btn-accent" : ""}" data-ws-banner="${b.id}" aria-selected="${activeBanner === b.id}">${esc(b.name)}</button>`).join("")}
            </div>
            <div class="ws-gacha-head">
              <div>
                <strong>${esc(curBanner.name)} · ${ALL_GACHA.length} Cards</strong>
                <p class="hint" style="margin:3px 0 0">${esc(curBanner.desc)} · Pity: <strong class="mono">${st.pity5 || 0}/15</strong> to 5★+ · 6★ Legend (4%)</p>
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap">
                <button type="button" class="btn btn-sm btn-accent" data-ws-pull="1">Pull 1× (${st.sparks >= 25 ? "25 ✨" : "Open Free"})</button>
                <button type="button" class="btn btn-sm btn-accent" data-ws-pull="5">Pull 5× (${st.sparks >= 100 ? "100 ✨" : "Open Free"})</button>
                <button type="button" class="btn btn-sm btn-accent" data-ws-pull="10">Pull 10× (${st.sparks >= 180 ? "180 ✨" : "Open Free"})</button>
                ${excessDupes > 0 ? `<button type="button" class="btn btn-sm" id="ws-recycle-dupes">♻️ Recycle ${excessDupes} Dupes (+${excessDupes * 10} ✨)</button>` : ""}
              </div>
            </div>
            ${lastPulls.length ? `<div class="ws-pull-stage">
              ${lastPulls.map((p) => `<article class="ws-gacha-card r-${p.card.rarity}${p.isNew ? " is-new" : ""}">
                <div class="ws-gc-top"><span class="ws-gc-stars">${"★".repeat(p.card.rarity)}</span><span class="pill">${p.isNew ? "NEW!" : `+${p.dupeKoban} 🪙`}</span></div>
                <div class="ws-gc-ico" aria-hidden="true">${avatarHtml(p.card, p.card.icon)}</div>
                <small class="mono">${esc(p.card.creator)}</small>
                <strong>${esc(p.card.title)}</strong>
              </article>`).join("")}
            </div>` : ""}
            <div class="ws-synergies">
              ${SYNERGIES.map((syn) => {
                const ready = syn.req.every((id) => (st.gachaOwned?.[id] || 0) > 0);
                const claimed = !!st.synergiesClaimed?.[syn.id];
                return `<div class="ws-syn-card${claimed ? " is-done" : ""}">
                  <div><strong>${esc(syn.name)}</strong><p class="hint" style="margin:2px 0 0">${esc(syn.desc)}</p></div>
                  <button type="button" class="btn btn-sm ${ready && !claimed ? "btn-accent" : ""}" data-ws-syn="${syn.id}" ${!ready || claimed ? "disabled" : ""}>
                    ${claimed ? "✓ Claimed" : `Claim +${syn.reward} 🪙 +${syn.sparks} ✨`}
                  </button>
                </div>`;
              }).join("")}
            </div>
            <div class="px-row" role="group" aria-label="Filter creator codex" style="align-items:center">
              ${[["all", `All (${ALL_GACHA.length})`], ["real", `Real Avatars (${ALL_GACHA.filter((c) => !!avatarUrlFor(c)).length})`], ["owned", `Collected (${gachaCount})`], ["6", "6★ Legend"], ["5", "5★ Mythic"], ["4", "4★ Epic"], ["3", "3★ Rare"], ["2", "2★ Common"]].map(([k, l]) => `<button type="button" class="btn btn-sm ${codexFilter === k ? "btn-accent" : ""}" data-ws-codex="${k}" aria-pressed="${codexFilter === k}">${l}</button>`).join("")}
              <input type="search" class="field" id="ws-codex-q" value="${esc(codexQuery)}" placeholder="Search ${ALL_GACHA.length} creators…" aria-label="Search creator codex" style="max-width:210px;height:34px;font-size:13px;margin-inline-start:auto">
            </div>
            ${(() => {
              const q = codexQuery.trim().toLowerCase();
              const filtered = ALL_GACHA.filter((c) => {
                if (codexFilter === "real" && !avatarUrlFor(c)) return false;
                if (codexFilter === "owned" && !(st.gachaOwned?.[c.id] > 0)) return false;
                if (["2", "3", "4", "5", "6"].includes(codexFilter) && String(c.rarity) !== codexFilter) return false;
                if (q && !`${c.creator} ${c.title} ${c.desc}`.toLowerCase().includes(q)) return false;
                return true;
              });
              const shown = filtered.slice(0, codexLimit);
              return `<div class="ws-codex">
                ${shown.map((c) => {
                  const count = st.gachaOwned?.[c.id] || 0;
                  const rank = st.gachaRank?.[c.id] || 1;
                  const canAscend = count >= 2 && rank < 5;
                  return `<article class="ws-gacha-card r-${c.rarity}${count ? " is-owned" : ""}">
                    <div class="ws-gc-top"><span class="ws-gc-stars">${"★".repeat(c.rarity)}</span><span class="mono">${count ? `Lv.${rank} · ×${count}` : "Open"}</span></div>
                    <div class="ws-gc-ico" aria-hidden="true">${avatarHtml(c, c.icon)}</div>
                    <small class="mono">${esc(c.creator)}</small>
                    <strong>${esc(c.title)}</strong>
                    <p class="hint">${esc(c.desc)}</p>
                    <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
                      ${c.avatar ? `<a class="link-btn" href="https://websim.com/${esc(c.creator)}" target="_blank" rel="noopener noreferrer" style="font-size:11.5px">Profile ↗</a>` : ""}
                      <button type="button" class="link-btn" data-ws-wiki-lookup="${esc(c.creator.replace(/^@/, ""))}" style="font-size:11.5px">📖 Wiki</button>
                    </div>
                    ${canAscend ? `<button type="button" class="btn btn-sm btn-accent" data-ws-ascend="${esc(c.id)}">⬆ Ascend (1 Dupe → +25 🪙)</button>` : !count ? `<button type="button" class="btn btn-sm btn-accent" data-ws-collect="${esc(c.id)}">+ Collect Card</button>` : ""}
                  </article>`;
                }).join("")}
              </div>
              ${filtered.length > shown.length ? `<div style="text-align:center;margin-top:8px"><button type="button" class="btn btn-sm" id="ws-codex-more">Show more (${filtered.length - shown.length} remaining)</button></div>` : ""}`;
            })()}
          </div>
        </section>

        <section class="section">
          <div class="section-head">
            <div><h2 class="h2">WebSim Contests &amp; Jams Hall</h2><p class="lede" style="margin-top:4px">Enter iconic WebSim community contests and game jams to earn Sparks &amp; Koban. Enter all ${CONTESTS.length} for the Grand Jam Champion bonus!</p></div>
            <span class="pill mono">${CONTESTS.filter((c) => st.contestsEntered?.[c.id]).length} / ${CONTESTS.length} entered</span>
          </div>
          <div class="ws-timeline">
            ${CONTESTS.map((ct) => {
              const done = !!st.contestsEntered?.[ct.id];
              return `<article class="panel ws-era${done ? " is-done" : ""}">
                <div class="ws-era-top"><span class="eyebrow">${esc(ct.tag)}</span><span class="pill">${done ? "✓ Entered" : `+${ct.sparks} ✨ · +${ct.koban} 🪙`}</span></div>
                <h3 class="h3">${esc(ct.title)}</h3>
                <p class="muted">${esc(ct.desc)}</p>
                <button type="button" class="btn btn-sm ${done ? "" : "btn-accent"}" data-ws-contest="${esc(ct.id)}" ${done ? "disabled" : ""}>
                  ${done ? "✓ Entry Submitted" : "Submit Remix Entry"}
                </button>
              </article>`;
            }).join("")}
          </div>
        </section>

        <section class="section">
          <div class="section-head">
            <div><h2 class="h2">WebSim Remix Arena</h2><p class="lede" style="margin-top:4px">Challenge simulated bosses with your Creator Deck Power (currently <strong class="mono">${totalPower}</strong>) to earn Sparks and Koban.</p></div>
            <span class="pill mono">${st.arenaWins || 0} wins</span>
          </div>
          <div class="ws-timeline">
            ${ARENA_BOSSES.map((b) => {
              const ready = totalPower >= b.power;
              return `<article class="panel ws-era">
                <div class="ws-era-top"><span style="font-size:24px">${b.icon}</span><span class="pill mono">${ready ? `Power: ${b.power} ✓` : `Rec. Power: ${b.power}`}</span></div>
                <h3 class="h3">${esc(b.name)}</h3>
                <p class="muted">${esc(b.desc)}</p>
                <button type="button" class="btn btn-sm btn-accent" data-ws-boss="${esc(b.id)}">
                  ${ready ? `⚔️ Battle (+${b.sparks} ✨, +${b.koban} 🪙)` : `⚔️ Open Challenge (+${b.sparks} ✨, +${b.koban} 🪙)`}
                </button>
              </article>`;
            }).join("")}
          </div>
        </section>

        <section class="section">
          <div class="section-head">
            <div><h2 class="h2">Simulation Sparks Vault</h2><p class="lede" style="margin-top:4px">Spend the Sparks you earned from exploring WebSim history, remixing, and trivia.</p></div>
            <span class="pill mono">✨ ${st.sparks} Sparks</span>
          </div>
          <div class="ws-timeline">
            ${SPARK_REWARDS.map((rw) => {
              const owned = !rw.repeatable && !!st.rewardsOwned?.[rw.id];
              const canAfford = st.sparks >= rw.cost;
              return `<article class="panel ws-era${owned ? " is-done" : ""}">
                <div class="ws-era-top"><strong>${esc(rw.name)}</strong><span class="pill mono">${canAfford ? `${rw.cost} ✨` : "Open Free"}</span></div>
                <p class="muted">${esc(rw.desc)}</p>
                <button type="button" class="btn btn-sm ${owned ? "" : "btn-accent"}" data-ws-redeem="${esc(rw.id)}" ${owned ? "disabled" : ""}>
                  ${owned ? `✓ ${esc(rw.badge)}` : `Redeem (${rw.badge})`}
                </button>
              </article>`;
            }).join("")}
          </div>
        </section>

        <section class="section">
          <div class="section-head">
            <div><h2 class="h2">Playable WebSim Arcade</h2><p class="lede" style="margin-top:4px">Play live tribute mini-games inspired by @rob's Falling Sand, Peer-to-Peer Pong, WebAudio Synths, Websim Wiki Lore, and Prompt-Craft to earn Sparks &amp; Koban.</p></div>
            <span class="pill mono">5 live playable games</span>
          </div>
          <div class="ws-arcade-grid">
            <article class="panel ws-arcade-card">
              <div class="ws-era-top"><strong>⏳ Falling Sand Sandbox</strong><span class="pill mono">@rob · @maxbittker</span></div>
              <div class="ws-sand-tools">
                <button type="button" class="btn btn-sm btn-accent" data-sand-mat="1">Sand</button>
                <button type="button" class="btn btn-sm" data-sand-mat="2">Water</button>
                <button type="button" class="btn btn-sm" data-sand-mat="3">Stone</button>
                <button type="button" class="btn btn-sm" data-sand-mat="4">Fire</button>
                <button type="button" class="btn btn-sm" data-sand-mat="5">Plant</button>
                <button type="button" class="btn btn-sm btn-ghost" id="ws-sand-clear">Clear</button>
              </div>
              <canvas class="ws-arcade-canvas" id="ws-sand-canvas" width="240" height="150" aria-label="Falling Sand physics canvas"></canvas>
              <div class="ws-arcade-foot">
                <small class="muted">Drag to paint live pixel physics</small>
                <button type="button" class="btn btn-sm btn-accent" id="ws-sand-claim">Save Creation (+25 ✨)</button>
              </div>
            </article>

            <article class="panel ws-arcade-card">
              <div class="ws-era-top"><strong>🏓 Neon Peer Pong</strong><span class="pill mono" id="ws-pong-score">0 — 0</span></div>
              <canvas class="ws-arcade-canvas" id="ws-pong-canvas" width="280" height="150" aria-label="Neon Pong canvas"></canvas>
              <div class="ws-arcade-foot">
                <small class="muted">Move pointer over arena · First to 3 wins</small>
                <button type="button" class="btn btn-sm btn-accent" id="ws-pong-start">Start Match</button>
              </div>
            </article>

            <article class="panel ws-arcade-card">
              <div class="ws-era-top"><strong>⚡ Prompt-Craft Speed Typer</strong><span class="pill mono" id="ws-typer-streak">0 cleared</span></div>
              <div class="ws-typer-target mono" id="ws-typer-target">websim.ai/@Trey6383/deltarune-3d</div>
              <input type="text" class="field mono" id="ws-typer-in" placeholder="Type the prompt above…" autocomplete="off" spellcheck="false">
              <div class="ws-arcade-foot">
                <small class="muted" id="ws-typer-msg">Complete a prompt for +20 ✨ &amp; +15 🪙</small>
                <button type="button" class="btn btn-sm" id="ws-typer-next">Skip</button>
              </div>
            </article>

            <article class="panel ws-arcade-card">
              <div class="ws-era-top"><strong>🎹 Neon Wave-Synth</strong><span class="pill mono" id="ws-synth-combo">0 notes</span></div>
              <canvas class="ws-synth-vis" id="ws-synth-vis" width="280" height="64" aria-label="Synth waveform visualizer"></canvas>
              <div class="ws-synth-pads" id="ws-synth-pads">
                ${[
                  ["C4", 261.63, "#5ee6ff"], ["D4", 293.66, "#7a9cff"], ["E4", 329.63, "#b682ff"], ["G4", 392.00, "#ff6db8"],
                  ["A4", 440.00, "#ff8b66"], ["C5", 523.25, "#ffd86b"], ["D5", 587.33, "#6be8a8"], ["E5", 659.25, "#5ee6ff"],
                ].map(([note, freq, col]) => `<button type="button" class="ws-synth-pad" data-synth-freq="${freq}" style="--pad-c:${col}">${note}</button>`).join("")}
              </div>
              <div class="ws-arcade-foot">
                <small class="muted">Play 8 notes for +20 ✨ &amp; +15 🪙</small>
                <button type="button" class="btn btn-sm btn-accent" id="ws-synth-arp">✨ Auto-Arp</button>
              </div>
            </article>

            <article class="panel ws-arcade-card">
              <div class="ws-era-top"><strong>📖 Wiki Lore Speedrun</strong><span class="pill mono" id="ws-lore-score">${st.wikiReads || 0} explored</span></div>
              <div id="ws-lore-card" style="display:grid;gap:6px;min-height:94px">
                <strong style="font-size:14px">Draw a live Websim Wiki article</strong>
                <p class="muted" style="margin:0;font-size:12px">Pulls a real random page from <code>websim.fandom.com</code>. Read the snippet or jump into the full wiki page for +25 ✨ &amp; +15 🪙!</p>
              </div>
              <div class="ws-arcade-foot">
                <button type="button" class="btn btn-sm btn-accent" id="ws-lore-draw">🎲 Draw Random Lore</button>
                <a class="btn btn-sm" id="ws-lore-open" href="#wiki/websim-fandom-com" hidden>Read Full →</a>
              </div>
            </article>
          </div>
        </section>

        <section class="section">
          <div class="section-head">
            <div><h2 class="h2">Top Creators Leaderboard &amp; KitsuneOS Terminal</h2><p class="lede" style="margin-top:4px">Climb the WebSim Hall of Fame (currently <strong class="mono">#${myRank}</strong> with <strong class="mono">${myScore}</strong> pts) or enter secret creator codes in the terminal.</p></div>
            ${myRank === 1 && !st.top1Claimed ? `<button type="button" class="btn btn-sm btn-accent" id="ws-claim-top1">👑 Claim #1 Reward (+200 🪙 +1 ✨Gold)</button>` : `<span class="pill mono">Rank #${myRank} of ${board.length}</span>`}
          </div>
          <div class="ws-two-col">
            <div class="panel ws-board">
              ${board.map((row, idx) => `<div class="ws-board-row${row.isYou ? " is-you" : ""}">
                <span class="mono ws-rank">#${idx + 1}</span>
                <span class="ws-board-av" aria-hidden="true">${avatarHtml(row, row.isYou ? "🦊" : "👤", "ws-avatar ws-avatar-sm")}</span>
                <div style="min-width:0;flex:1"><strong>${esc(row.handle)}</strong><small class="muted">${esc(row.title)}</small></div>
                <span class="mono pill">${row.score.toLocaleString()} pts</span>
              </div>`).join("")}
            </div>
            <div class="panel ws-term">
              <div class="ws-era-top"><strong class="mono">kitsuneos@websim:~$</strong><span class="pill mono">${Object.keys(st.codesRedeemed || {}).length}/${Object.keys(TERMINAL_CODES).length} codes</span></div>
              <p class="hint" style="margin:0">Try commands: <code class="mono">trey6383</code>, <code class="mono">slay</code>, <code class="mono">worldsim</code>, <code class="mono">500k</code>, <code class="mono">kitsuneos</code>, <code class="mono">websim2026</code></p>
              <form class="ws-sim-bar" id="ws-term-form" style="padding:0;background:none;border:0">
                <input class="field mono" id="ws-term-in" type="text" placeholder="Type a code or 'help'…" aria-label="KitsuneOS terminal command">
                <button type="submit" class="btn btn-sm btn-accent">Run</button>
                <button type="button" class="btn btn-sm" id="ws-term-all">Redeem All</button>
              </form>
              <div class="ws-term-out mono" id="ws-term-out">Ready. Enter a creator code to unlock bonus Sparks &amp; Koban.</div>
            </div>
          </div>
        </section>

        <section class="section">
          <div class="section-head">
            <div><h2 class="h2">WebSim History Trivia</h2><p class="lede" style="margin-top:4px">Answer correctly to earn +30 Koban and +20 Sparks per question.</p></div>
            <span class="pill">${triviaCount} / ${TRIVIA.length} solved</span>
          </div>
          <div class="ws-trivia-grid">
            ${TRIVIA.map((item, qi) => {
              const solved = !!st.triviaDone[qi];
              return `<article class="panel ws-q${solved ? " is-done" : ""}">
                <div class="ws-era-top"><span class="eyebrow">Question ${qi + 1}</span><span class="pill">${solved ? "✓ +30 Koban" : "+30 Koban"}</span></div>
                <strong>${esc(item.q)}</strong>
                <div class="ws-q-opts">
                  ${item.opts.map((opt, oi) => `<button type="button" class="btn btn-sm${solved && oi === item.ans ? " btn-accent" : ""}" data-ws-q="${qi}" data-ws-o="${oi}" ${solved ? "disabled" : ""}>${esc(opt)}</button>`).join("")}
                </div>
              </article>`;
            }).join("")}
          </div>
        </section>
      </div>`;
    mountArcade();
  };

  let arcadeStop = () => {};
  const TYPER_PROMPTS = [
    "websim.ai/@Trey6383/deltarune-3d",
    "websim.ai/@SLAY/kitsune-os",
    "websim.ai/@rob/3d-falling-sand",
    "websim.ai/@maxbittker/sandspiel",
    "websim.ai/500k-music-video-contest",
    "websim.ai/72h-game-jam",
    "websim.ai/websaken-universe",
    "websim.ai/peer-to-peer-pong",
    "kitsune.websim.ai/2026-agent",
    "worldsim.ai/2023-hackathon",
  ];
  let typerIdx = 0;
  let typerCleared = 0;

  function mountArcade() {
    arcadeStop();
    const stops = [];
    arcadeStop = () => stops.forEach((fn) => { try { fn(); } catch {} });

    // 1. Falling Sand Sandbox
    const sandCanvas = $("#ws-sand-canvas", view);
    if (sandCanvas) {
      const ctx = sandCanvas.getContext("2d");
      const S = 3, W = 80, H = 50;
      const grid = new Uint8Array(W * H);
      const colors = { 0: "#0c0a18", 1: "#f4c85b", 2: "#42b8ff", 3: "#7c8499", 4: "#ff5a36", 5: "#46d878" };
      let mat = 1, drawing = false, sandRaf = 0;
      // Seed a tiny starter pile
      for (let x = 32; x < 48; x++) grid[(H - 2) * W + x] = 3;
      for (let x = 35; x < 45; x++) grid[8 * W + x] = 1;

      const paintAt = (ev) => {
        const rect = sandCanvas.getBoundingClientRect();
        const gx = Math.floor(((ev.clientX - rect.left) / rect.width) * W);
        const gy = Math.floor(((ev.clientY - rect.top) / rect.height) * H);
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            const nx = gx + dx, ny = gy + dy;
            if (nx >= 0 && nx < W && ny >= 0 && ny < H && (dx * dx + dy * dy <= 5)) {
              if (mat === 3 || Math.random() < 0.72) grid[ny * W + nx] = mat;
            }
          }
        }
      };
      sandCanvas.addEventListener("pointerdown", (ev) => { drawing = true; sandCanvas.setPointerCapture(ev.pointerId); paintAt(ev); });
      sandCanvas.addEventListener("pointermove", (ev) => { if (drawing) paintAt(ev); });
      sandCanvas.addEventListener("pointerup", () => { drawing = false; });
      view.querySelectorAll("[data-sand-mat]").forEach((btn) => {
        btn.onclick = () => {
          mat = Number(btn.dataset.sandMat);
          view.querySelectorAll("[data-sand-mat]").forEach((b) => b.classList.toggle("btn-accent", b === btn));
        };
      });
      const clearBtn = $("#ws-sand-clear", view);
      if (clearBtn) clearBtn.onclick = () => grid.fill(0);
      const claimBtn = $("#ws-sand-claim", view);
      if (claimBtn) claimBtn.onclick = () => {
        st.sparks += 25;
        st.remixCount = (st.remixCount || 0) + 1;
        saveState(st);
        toast("Sandbox creation saved! +25 ✨ Simulation Sparks!");
        draw();
      };

      const stepSand = () => {
        if (!sandCanvas.isConnected) return;
        for (let y = H - 2; y >= 0; y--) {
          const dir = Math.random() < 0.5 ? 1 : -1;
          for (let i = 0; i < W; i++) {
            const x = dir === 1 ? i : W - 1 - i;
            const idx = y * W + x, v = grid[idx];
            if (v === 1) { // Sand
              const b = (y + 1) * W + x;
              if (grid[b] === 0 || grid[b] === 2) { const tmp = grid[b]; grid[b] = 1; grid[idx] = tmp; }
              else if (x + dir >= 0 && x + dir < W && (grid[b + dir] === 0 || grid[b + dir] === 2)) { const tmp = grid[b + dir]; grid[b + dir] = 1; grid[idx] = tmp; }
            } else if (v === 2) { // Water
              const b = (y + 1) * W + x;
              if (grid[b] === 0) { grid[b] = 2; grid[idx] = 0; }
              else if (x + dir >= 0 && x + dir < W && grid[idx + dir] === 0) { grid[idx + dir] = 2; grid[idx] = 0; }
              else if (x - dir >= 0 && x - dir < W && grid[idx - dir] === 0) { grid[idx - dir] = 2; grid[idx] = 0; }
            } else if (v === 4) { // Fire
              if (Math.random() < 0.14) { grid[idx] = 0; continue; }
              if (y > 0 && grid[(y - 1) * W + x] === 0) { grid[(y - 1) * W + x] = 4; grid[idx] = 0; }
              for (const o of [-1, 1, -W, W]) { if (grid[idx + o] === 5 && Math.random() < 0.25) grid[idx + o] = 4; }
            } else if (v === 5) { // Plant drinks water
              for (const o of [-1, 1, -W, W]) { if (grid[idx + o] === 2 && Math.random() < 0.08) grid[idx + o] = 5; }
            }
          }
        }
        ctx.fillStyle = colors[0];
        ctx.fillRect(0, 0, W * S, H * S);
        for (let y = 0; y < H; y++) {
          for (let x = 0; x < W; x++) {
            const v = grid[y * W + x];
            if (!v) continue;
            ctx.fillStyle = v === 4 && Math.random() < 0.4 ? "#ffd84d" : colors[v];
            ctx.fillRect(x * S, y * S, S, S);
          }
        }
        sandRaf = requestAnimationFrame(stepSand);
      };
      sandRaf = requestAnimationFrame(stepSand);
      stops.push(() => cancelAnimationFrame(sandRaf));
    }

    // 2. Neon Peer Pong
    const pongCanvas = $("#ws-pong-canvas", view);
    const pongScoreEl = $("#ws-pong-score", view);
    const pongStart = $("#ws-pong-start", view);
    if (pongCanvas) {
      const ctx = pongCanvas.getContext("2d");
      const PW = 280, PH = 150;
      let running = false, pongRaf = 0, py = 55, ay = 55, bx = 140, by = 75, vx = 2.8, vy = 2.1, ps = 0, as = 0;
      const drawPong = () => {
        ctx.fillStyle = "#080716";
        ctx.fillRect(0, 0, PW, PH);
        ctx.strokeStyle = "rgba(94,230,255,.22)";
        ctx.setLineDash([4, 6]);
        ctx.beginPath(); ctx.moveTo(PW / 2, 0); ctx.lineTo(PW / 2, PH); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "#5ee6ff"; ctx.fillRect(10, py, 6, 36);
        ctx.fillStyle = "#ff9ec4"; ctx.fillRect(PW - 16, ay, 6, 36);
        ctx.fillStyle = "#ffd84d"; ctx.beginPath(); ctx.arc(bx, by, 5, 0, Math.PI * 2); ctx.fill();
      };
      drawPong();
      pongCanvas.addEventListener("pointermove", (ev) => {
        const rect = pongCanvas.getBoundingClientRect();
        py = Math.max(4, Math.min(PH - 40, ((ev.clientY - rect.top) / rect.height) * PH - 18));
      });
      const stepPong = () => {
        if (!running || !pongCanvas.isConnected) return;
        bx += vx; by += vy;
        if (by <= 5 || by >= PH - 5) vy *= -1;
        ay += Math.sign(by - (ay + 18)) * 2.15;
        ay = Math.max(4, Math.min(PH - 40, ay));
        if (bx <= 20 && bx >= 10 && by >= py - 4 && by <= py + 40) { vx = Math.abs(vx) * 1.04; vy += (by - (py + 18)) * 0.06; }
        if (bx >= PW - 20 && bx <= PW - 10 && by >= ay - 4 && by <= ay + 40) { vx = -Math.abs(vx) * 1.03; }
        if (bx < 0) { as++; bx = PW / 2; by = PH / 2; vx = 2.8; vy = (Math.random() - 0.5) * 3.5; }
        if (bx > PW) { ps++; bx = PW / 2; by = PH / 2; vx = -2.8; vy = (Math.random() - 0.5) * 3.5; }
        if (pongScoreEl) pongScoreEl.textContent = `${ps} — ${as}`;
        drawPong();
        if (ps >= 3 || as >= 3) {
          running = false;
          if (ps >= 3) {
            st.sparks += 35;
            st.arenaWins = (st.arenaWins || 0) + 1;
            saveState(st);
            earnCurrency(25, "WebSim Neon Pong Victory", { silent: true }).catch(() => {});
            toast("🏓 Pong Victory! +35 ✨ Sparks & +25 🪙 Koban!");
            draw();
          } else {
            toast("AI took that round — click Start Match to rematch!");
          }
          return;
        }
        pongRaf = requestAnimationFrame(stepPong);
      };
      if (pongStart) pongStart.onclick = () => {
        ps = 0; as = 0; bx = PW / 2; by = PH / 2; vx = 2.8; vy = 2.1; running = true;
        if (pongScoreEl) pongScoreEl.textContent = "0 — 0";
        cancelAnimationFrame(pongRaf);
        pongRaf = requestAnimationFrame(stepPong);
      };
      stops.push(() => { running = false; cancelAnimationFrame(pongRaf); });
    }

    // 3. Prompt-Craft Speed Typer
    const typerTarget = $("#ws-typer-target", view);
    const typerIn = $("#ws-typer-in", view);
    const typerStreak = $("#ws-typer-streak", view);
    const typerMsg = $("#ws-typer-msg", view);
    const typerNext = $("#ws-typer-next", view);
    if (typerTarget && typerIn) {
      const renderTarget = () => {
        typerTarget.textContent = TYPER_PROMPTS[typerIdx % TYPER_PROMPTS.length];
        if (typerStreak) typerStreak.textContent = `${typerCleared} cleared`;
      };
      renderTarget();
      if (typerNext) typerNext.onclick = () => { typerIdx++; typerIn.value = ""; renderTarget(); typerIn.focus(); };
      typerIn.addEventListener("input", () => {
        const want = TYPER_PROMPTS[typerIdx % TYPER_PROMPTS.length];
        const val = typerIn.value.trim();
        if (val === want) {
          typerCleared++;
          typerIdx++;
          typerIn.value = "";
          st.sparks += 20;
          saveState(st);
          earnCurrency(15, "WebSim Prompt-Craft Typer", { silent: true }).catch(() => {});
          if (typerMsg) typerMsg.textContent = `200 OK! +20 ✨ & +15 🪙 (Streak: ${typerCleared})`;
          renderTarget();
          const sparkStat = $(".ws-hero-stats .ws-stat strong", view);
          if (sparkStat) sparkStat.textContent = String(st.sparks);
        }
      });
    }

    // 4. Neon Pentatonic Wave-Synth (WebAudio + Canvas Visualizer)
    const synthPads = $("#ws-synth-pads", view);
    const synthVis = $("#ws-synth-vis", view);
    const synthComboEl = $("#ws-synth-combo", view);
    if (synthPads && synthVis) {
      let audioCtx = null, synthNotes = 0, waveAmp = 0, waveFreq = 320, visRaf = 0;
      const vctx = synthVis.getContext("2d");
      const playTone = (freq) => {
        try {
          audioCtx ||= new (window.AudioContext || window.webkitAudioContext)();
          if (audioCtx.state === "suspended") audioCtx.resume();
          const now = audioCtx.currentTime;
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = "triangle";
          osc.frequency.setValueAtTime(freq, now);
          gain.gain.setValueAtTime(0.001, now);
          gain.gain.exponentialRampToValueAtTime(0.18, now + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start(now);
          osc.stop(now + 0.44);
        } catch {}
        waveAmp = 22;
        waveFreq = freq;
        synthNotes++;
        if (synthComboEl) synthComboEl.textContent = `${synthNotes} notes`;
        if (synthNotes > 0 && synthNotes % 8 === 0) {
          st.sparks += 20;
          saveState(st);
          earnCurrency(15, "WebSim Neon Wave-Synth Jam", { silent: true }).catch(() => {});
          toast("🎹 Synth Jam Combo! +20 ✨ Sparks & +15 🪙 Koban!");
          const sparkStat = $(".ws-hero-stats .ws-stat strong", view);
          if (sparkStat) sparkStat.textContent = String(st.sparks);
        }
      };
      synthPads.querySelectorAll("[data-synth-freq]").forEach((btn) => {
        btn.onclick = () => {
          btn.classList.add("is-hit");
          setTimeout(() => btn.classList.remove("is-hit"), 160);
          playTone(Number(btn.dataset.synthFreq));
        };
      });
      const arpBtn = $("#ws-synth-arp", view);
      let arpTimer = 0;
      if (arpBtn) {
        arpBtn.onclick = () => {
          clearInterval(arpTimer);
          const pads = [...synthPads.querySelectorAll("[data-synth-freq]")];
          let step = 0;
          arpTimer = setInterval(() => {
            if (!synthPads.isConnected || step >= pads.length) { clearInterval(arpTimer); return; }
            pads[step].click();
            step++;
          }, 150);
        };
      }
      let phase = 0;
      const drawWave = () => {
        if (!synthVis.isConnected) return;
        const W = synthVis.width, H = synthVis.height;
        vctx.fillStyle = "#080917";
        vctx.fillRect(0, 0, W, H);
        vctx.strokeStyle = "#5ee6ff";
        vctx.lineWidth = 2;
        vctx.beginPath();
        for (let x = 0; x < W; x += 2) {
          const y = H / 2 + Math.sin((x / W) * (waveFreq / 28) + phase) * waveAmp;
          if (x === 0) vctx.moveTo(x, y); else vctx.lineTo(x, y);
        }
        vctx.stroke();
        waveAmp *= 0.93;
        phase += 0.18;
        visRaf = requestAnimationFrame(drawWave);
      };
      visRaf = requestAnimationFrame(drawWave);
      stops.push(() => { clearInterval(arpTimer); cancelAnimationFrame(visRaf); try { audioCtx?.close(); } catch {} });
    }

    // 5. WebSim Wiki Lore Speedrun + Live Bridge
    const wikiEnc = (s) => encodeURIComponent(s).replace(/%20/g, "_");
    const showWikiPreview = async (title, reward = false) => {
      const box = $("#ws-wiki-preview", view);
      if (!box) return;
      box.hidden = false;
      box.innerHTML = `<div class="wsw-preview"><p class="muted" style="margin:0">Loading “${esc(title)}” from websim.fandom.com…</p></div>`;
      try {
        const p = await wikiPreview(WEBSIM_WIKI, title);
        if (!box.isConnected) return;
        if (reward) {
          st.sparks += 15;
          st.wikiReads = (st.wikiReads || 0) + 1;
          saveState(st);
          const sparkStat = $(".ws-hero-stats .ws-stat strong", view);
          if (sparkStat) sparkStat.textContent = String(st.sparks);
        }
        box.innerHTML = `<div class="wsw-preview">
          <div class="wsw-preview-in">
            ${p?.thumb ? `<img src="${esc(p.thumb)}" alt="" loading="lazy" onerror="this.remove()">` : ""}
            <div style="min-width:0;flex:1;display:grid;gap:6px">
              <div class="ws-era-top"><strong>${esc(p?.title || title)}</strong><span class="pill mono">websim.fandom.com</span></div>
              <p class="muted" style="margin:0;font-size:13px;line-height:1.5">${esc(p?.extract || "Open the full article in Kitsune's distraction-free wiki reader to explore this lore entry.")}</p>
              <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:4px">
                <a class="btn btn-sm btn-accent" href="#wiki/${esc(WEBSIM_WIKI.id)}/${esc(wikiEnc(p?.title || title))}">Read Full Article in Kitsune →</a>
                <button type="button" class="btn btn-sm btn-ghost" id="ws-wiki-close-prev">Dismiss</button>
              </div>
            </div>
          </div>
        </div>`;
        $("#ws-wiki-close-prev", box)?.addEventListener("click", () => { box.hidden = true; });
      } catch (err) {
        box.innerHTML = `<div class="wsw-preview"><p class="muted" style="margin:0">${esc(err?.message || "Could not load article preview.")}</p></div>`;
      }
    };

    const runWikiSearch = async (query) => {
      const resEl = $("#ws-wiki-results", view);
      if (!resEl) return;
      resEl.innerHTML = `<p class="muted" style="margin:0">Searching Websim Wiki for “${esc(query)}”…</p>`;
      try {
        const d = await wikiSearch(WEBSIM_WIKI, query);
        if (!resEl.isConnected) return;
        if (!d.results.length) {
          resEl.innerHTML = `<p class="muted" style="margin:0">No Websim Wiki articles matched “${esc(query)}”. Try another creator or topic!</p>`;
          return;
        }
        resEl.innerHTML = `<div class="eyebrow" style="margin-bottom:6px">${d.total != null ? d.total.toLocaleString() : d.results.length} live matches on websim.fandom.com</div>
          <div class="wsw-results">${d.results.slice(0, 6).map((r) => `<article class="wsw-art">
            <strong>${esc(r.title)}</strong>
            <p>${esc(r.snippet || "Websim Wiki article")}</p>
            <div class="wsw-art-acts">
              <button type="button" class="btn btn-sm" data-ws-wiki-prev="${esc(r.title)}">Preview</button>
              <a class="btn btn-sm btn-accent" href="#wiki/${esc(WEBSIM_WIKI.id)}/${esc(wikiEnc(r.title))}">Read →</a>
            </div>
          </article>`).join("")}</div>`;
      } catch (err) {
        resEl.innerHTML = `<p class="muted" style="margin:0">${esc(err?.message || "Could not search Websim Wiki right now.")}</p>`;
      }
    };

    const bridge = $("#ws-wiki-bridge", view);
    if (bridge) {
      const statsEl = $("#ws-wiki-stats", bridge);
      const resEl = $("#ws-wiki-results", bridge);
      wikiStats(WEBSIM_WIKI).then((s) => {
        if (!s || !statsEl?.isConnected) return;
        statsEl.innerHTML = `<span class="wsw-stat">📄 ${Number(s.articles || 0).toLocaleString()} articles</span><span class="wsw-stat">✏️ ${Number(s.edits || 0).toLocaleString()} edits</span><span class="wsw-stat mono">📖 ${st.wikiReads || 0} read</span>`;
      }).catch(() => {});
      recentChanges(WEBSIM_WIKI, 8).then((rc) => {
        if (!rc?.length || !resEl?.isConnected || resEl.dataset.searched) return;
        const seen = new Set();
        const uniq = rc.filter((c) => !seen.has(c.title) && seen.add(c.title)).slice(0, 6);
        resEl.innerHTML = `<div class="eyebrow" style="margin-bottom:6px">Live Recent Community Edits</div>
          <div class="wsw-results">${uniq.map((c) => `<article class="wsw-art">
            <strong>${esc(c.title)}</strong>
            <p>${esc(c.comment || `Edited by ${c.user || "contributor"}`)}</p>
            <div class="wsw-art-acts">
              <button type="button" class="btn btn-sm" data-ws-wiki-prev="${esc(c.title)}">Preview</button>
              <a class="btn btn-sm btn-accent" href="#wiki/${esc(WEBSIM_WIKI.id)}/${esc(wikiEnc(c.title))}">Read →</a>
            </div>
          </article>`).join("")}</div>`;
      }).catch(() => {
        if (resEl?.isConnected && !resEl.dataset.searched) resEl.innerHTML = `<p class="muted" style="margin:0">Search above or click a topic pill to explore websim.fandom.com live.</p>`;
      });

      $("#ws-wiki-form", bridge)?.addEventListener("submit", (e) => {
        e.preventDefault();
        const q = $("#ws-wiki-q", bridge).value.trim();
        if (!q) return;
        resEl.dataset.searched = "1";
        runWikiSearch(q);
      });
      bridge.querySelectorAll("[data-ws-wiki-topic]").forEach((btn) => {
        btn.onclick = () => {
          const topic = btn.dataset.wsWikiTopic;
          $("#ws-wiki-q", bridge).value = topic;
          resEl.dataset.searched = "1";
          runWikiSearch(topic);
        };
      });
      $("#ws-wiki-rand", bridge)?.addEventListener("click", async (e) => {
        const b = e.currentTarget;
        b.disabled = true;
        try {
          const title = await wikiRandom(WEBSIM_WIKI);
          if (title) {
            await showWikiPreview(title, true);
            toast(`Discovered "${title}" on Websim Wiki! +15 ✨ Sparks!`);
          }
        } catch (err) { toast(err?.message || "Couldn't fetch random wiki article."); }
        b.disabled = false;
      });
      bridge.addEventListener("click", (e) => {
        const prevBtn = e.target.closest("[data-ws-wiki-prev]");
        if (prevBtn) showWikiPreview(prevBtn.dataset.wsWikiPrev, true);
      });
    }

    const loreDraw = $("#ws-lore-draw", view);
    if (loreDraw) {
      loreDraw.onclick = async () => {
        loreDraw.disabled = true;
        const card = $("#ws-lore-card", view);
        const openA = $("#ws-lore-open", view);
        const scoreEl = $("#ws-lore-score", view);
        if (card) card.innerHTML = `<p class="muted" style="margin:0">Fetching a random page from websim.fandom.com…</p>`;
        try {
          const title = await wikiRandom(WEBSIM_WIKI);
          const p = title ? await wikiPreview(WEBSIM_WIKI, title) : null;
          if (title && card?.isConnected) {
            st.sparks += 25;
            st.wikiReads = (st.wikiReads || 0) + 1;
            saveState(st);
            earnCurrency(15, "WebSim Wiki Lore Speedrun", { silent: true }).catch(() => {});
            card.innerHTML = `<strong style="font-size:14.5px">${esc(p?.title || title)}</strong><p class="muted" style="margin:0;font-size:12px;line-height:1.45">${esc((p?.extract || "Live community lore entry from websim.fandom.com.").slice(0, 180))}${(p?.extract || "").length > 180 ? "…" : ""}</p>`;
            if (openA) { openA.href = `#wiki/${WEBSIM_WIKI.id}/${wikiEnc(p?.title || title)}`; openA.hidden = false; }
            if (scoreEl) scoreEl.textContent = `${st.wikiReads} explored`;
            const sparkStat = $(".ws-hero-stats .ws-stat strong", view);
            if (sparkStat) sparkStat.textContent = String(st.sparks);
            toast(`📖 Lore Speedrun: "${p?.title || title}" (+25 ✨, +15 🪙)`);
          }
        } catch (err) {
          if (card) card.innerHTML = `<p class="muted" style="margin:0">${esc(err?.message || "Could not reach Websim Wiki.")}</p>`;
        }
        loreDraw.disabled = false;
      };
    }

    // Wire Creator Codex → WebSim Wiki quick lookup
    view.querySelectorAll("[data-ws-wiki-lookup]").forEach((btn) => {
      btn.onclick = () => {
        const name = btn.dataset.wsWikiLookup;
        const qIn = $("#ws-wiki-q", view);
        const resEl = $("#ws-wiki-results", view);
        if (qIn && resEl) {
          qIn.value = name;
          resEl.dataset.searched = "1";
          runWikiSearch(name);
          $("#ws-wiki-bridge", view)?.scrollIntoView({ behavior: "smooth", block: "start" });
          toast(`Searching Websim Wiki for ${name}…`);
        } else {
          location.hash = `wiki/${WEBSIM_WIKI.id}`;
        }
      };
    });
  }

  draw();

  view.addEventListener("click", async (e) => {
    const giftBtn = e.target.closest("#ws-claim-gift");
    if (giftBtn && !st.giftClaimed) {
      st.giftClaimed = true;
      st.sparks += 100;
      saveState(st);
      await earnCurrency(150, "WebSim Celebration Gift", { silent: true });
      await earnGoldKoban(1, "WebSim Celebration Gift", { silent: true });
      toast("Celebration gift claimed! +150 Koban, +1 Gold Koban & +100 Sparks!");
      return draw();
    }

    if (e.target.closest("#ws-replay-intro")) {
      playWebSimIntro(true);
      return;
    }

    if (e.target.closest("#ws-term-all")) {
      let totalSparks = 0, totalKoban = 0, redeemed = 0;
      st.codesRedeemed ||= {};
      for (const [cmd, hit] of Object.entries(TERMINAL_CODES)) {
        if (!st.codesRedeemed[cmd]) {
          st.codesRedeemed[cmd] = true;
          totalSparks += hit.sparks;
          totalKoban += hit.koban;
          redeemed++;
        }
      }
      if (!redeemed) { toast("All terminal codes are already redeemed!"); return; }
      st.sparks += totalSparks;
      saveState(st);
      await earnCurrency(totalKoban, "WebSim All Terminal Codes", { silent: true });
      toast(`Redeemed ${redeemed} codes! +${totalSparks} ✨ & +${totalKoban} 🪙!`);
      return draw();
    }

    if (e.target.closest("#ws-open-all")) {
      st.gachaOwned ||= {};
      for (const c of ALL_GACHA) st.gachaOwned[c.id] = Math.max(1, st.gachaOwned[c.id] || 0);
      st.sparks += 1000;
      saveState(st);
      toast(`Open Event: All ${ALL_GACHA.length} Creator Codex cards unlocked & +1,000 Sparks added!`);
      return draw();
    }

    const collectBtn = e.target.closest("[data-ws-collect]");
    if (collectBtn) {
      const id = collectBtn.dataset.wsCollect;
      const card = ALL_GACHA.find((c) => c.id === id);
      if (card) {
        (st.gachaOwned ||= {})[id] = Math.max(1, st.gachaOwned[id] || 0);
        saveState(st);
        toast(`Collected ${card.title} (${card.creator})!`);
        return draw();
      }
    }

    if (e.target.closest("#ws-vibe-boost")) {
      st.vibeCombo = (st.vibeCombo || 0) + 1;
      let bonus = 5;
      let msg = "+5 Simulation Sparks!";
      if (st.vibeCombo >= 10) {
        st.vibeCombo = 0;
        bonus += 25;
        msg = "⚡ 10× VIBE OVERDRIVE! +30 Simulation Sparks!";
      }
      st.sparks += bonus;
      saveState(st);
      toast(msg);
      return draw();
    }

    const ascBtn = e.target.closest("[data-ws-ascend]");
    if (ascBtn) {
      const id = ascBtn.dataset.wsAscend;
      const count = st.gachaOwned?.[id] || 0;
      const rank = (st.gachaRank?.[id] || 1);
      if (count >= 2 && rank < 5) {
        st.gachaOwned[id] = count - 1;
        (st.gachaRank ||= {})[id] = rank + 1;
        saveState(st);
        await earnCurrency(25, "WebSim Card Ascension", { silent: true });
        toast(`Card ascended to Lv.${rank + 1}! +25 Koban!`);
        return draw();
      }
    }

    if (e.target.closest("#ws-claim-top1") && !st.top1Claimed) {
      st.top1Claimed = true;
      saveState(st);
      await earnCurrency(200, "WebSim Leaderboard #1", { silent: true });
      await earnGoldKoban(1, "WebSim Leaderboard #1", { silent: true });
      toast("👑 #1 on the WebSim Hall of Fame! +200 Koban & +1 Gold Koban!");
      return draw();
    }

    const ctBtn = e.target.closest("[data-ws-contest]");
    if (ctBtn) {
      const ct = CONTESTS.find((c) => c.id === ctBtn.dataset.wsContest);
      if (ct && !st.contestsEntered?.[ct.id]) {
        (st.contestsEntered ||= {})[ct.id] = true;
        st.sparks += ct.sparks;
        const allEntered = CONTESTS.every((c) => st.contestsEntered[c.id]);
        let champ = false;
        if (allEntered && !st.contestChampClaimed) {
          st.contestChampClaimed = true;
          champ = true;
        }
        saveState(st);
        await earnCurrency(ct.koban + (champ ? 150 : 0), `WebSim Contest: ${ct.title}`, { silent: true });
        if (champ) await earnGoldKoban(1, "Grand Jam Champion", { silent: true });
        toast(champ ? `🏆 GRAND JAM CHAMPION! +${ct.sparks} ✨, +${ct.koban + 150} 🪙 & +1 Gold Koban!` : `Entered ${ct.title}! +${ct.sparks} ✨ & +${ct.koban} 🪙!`);
        return draw();
      }
    }

    const bossBtn = e.target.closest("[data-ws-boss]");
    if (bossBtn) {
      const boss = ARENA_BOSSES.find((b) => b.id === bossBtn.dataset.wsBoss);
      if (boss) {
        st.sparks += boss.sparks;
        st.arenaWins = (st.arenaWins || 0) + 1;
        saveState(st);
        await earnCurrency(boss.koban, `WebSim Arena: ${boss.name}`, { silent: true });
        toast(`Victory over ${boss.name}! +${boss.sparks} Sparks & +${boss.koban} Koban!`);
        return draw();
      }
    }

    if (e.target.closest("#ws-checkin") && st.checkInDay !== today()) {
      const yest = new Date(Date.now() - 86400_000).toISOString().slice(0, 10);
      st.checkInStreak = st.checkInDay === yest ? (st.checkInStreak || 0) + 1 : 1;
      st.checkInDay = today();
      st.sparks += 25;
      saveState(st);
      await earnCurrency(15, "WebSim Daily Check-In", { silent: true });
      toast(`Checked in! Day ${st.checkInStreak} · +25 Sparks & +15 Koban!`);
      return draw();
    }

    const eraBtn = e.target.closest("[data-ws-era]");
    if (eraBtn) {
      const id = eraBtn.dataset.wsEra;
      if (!st.explored[id]) {
        st.explored[id] = true;
        st.sparks += 25;
        const allDone = MILESTONES.every((m) => st.explored[m.id]);
        saveState(st);
        if (allDone) {
          await earnCurrency(100, "WebSim Timeline Complete", { silent: true });
          toast("All 5 WebSim eras explored! Bonus +100 Koban!");
        } else {
          toast("Milestone explored! +25 Simulation Sparks");
        }
        return draw();
      }
    }

    const presetBtn = e.target.closest("[data-ws-preset]");
    if (presetBtn) {
      activeSim = SIM_URLS[Number(presetBtn.dataset.wsPreset)] || SIM_URLS[0];
      st.simCount++;
      saveState(st);
      return draw();
    }

    const randBtn = e.target.closest("#ws-sim-rand");
    if (randBtn) {
      const next = SIM_URLS[(SIM_URLS.indexOf(activeSim) + 1) % SIM_URLS.length];
      activeSim = next;
      st.simCount++;
      saveState(st);
      return draw();
    }

    if (e.target.closest("#ws-mp-toggle")) {
      st.multiplayer = !st.multiplayer;
      saveState(st);
      return draw();
    }

    const rPick = e.target.closest("[data-ws-remix-pick]");
    if (rPick) {
      activeRemix = REMIX_APPS.find((r) => r.id === rPick.dataset.wsRemixPick) || REMIX_APPS[0];
      return draw();
    }

    const loadRm = e.target.closest("[data-ws-load-remix]");
    if (loadRm) {
      const rm = st.myRemixes?.[Number(loadRm.dataset.wsLoadRemix)];
      if (rm) {
        activeRemix = {
          id: "saved-" + Date.now(),
          prompt: rm.prompt,
          title: rm.title,
          model: "Websim Agent · Saved Remix",
          renderMini: () => `<div class="ws-mini-tama"><div class="ws-mini-fox" aria-hidden="true">⚡</div><p class="mono" style="margin:0;font-size:12px">Remixed from: "${esc(rm.prompt)}"</p><button type="button" class="btn btn-sm btn-accent" data-ws-mini-act="Remix sparkles! ✨">Test remix ✨</button></div>`,
        };
        return draw();
      }
    }

    const delRm = e.target.closest("[data-ws-del-remix]");
    if (delRm) {
      st.myRemixes = (st.myRemixes || []).filter((_, i) => i !== Number(delRm.dataset.wsDelRemix));
      saveState(st);
      return draw();
    }

    const miniAct = e.target.closest("[data-ws-mini-act]");
    if (miniAct) {
      toast(miniAct.dataset.wsMiniAct);
      return;
    }

    if (e.target.closest("[data-ws-mini-oracle]")) {
      const fortunes = ["Cozy slice-of-life manga tonight.", "A forgotten public-domain mystery awaits.", "Listen to 15 minutes of an audiobook under warm light.", "Explore Moonwake Bay in Kitsune World."];
      const out = $("#ws-oracle-out", view);
      if (out) out.textContent = fortunes[Math.floor(Math.random() * fortunes.length)];
      return;
    }

    const bannerBtn = e.target.closest("[data-ws-banner]");
    if (bannerBtn) {
      activeBanner = bannerBtn.dataset.wsBanner;
      return draw();
    }

    if (e.target.closest("#ws-recycle-dupes")) {
      let recycled = 0;
      for (const k of Object.keys(st.gachaOwned || {})) {
        if (st.gachaOwned[k] > 1) {
          recycled += st.gachaOwned[k] - 1;
          st.gachaOwned[k] = 1;
        }
      }
      if (recycled > 0) {
        st.sparks += recycled * 10;
        saveState(st);
        toast(`Recycled ${recycled} duplicates into +${recycled * 10} Sparks!`);
        return draw();
      }
    }

    const synBtn = e.target.closest("[data-ws-syn]");
    if (synBtn) {
      const syn = SYNERGIES.find((s) => s.id === synBtn.dataset.wsSyn);
      if (syn && !st.synergiesClaimed?.[syn.id] && syn.req.every((id) => (st.gachaOwned?.[id] || 0) > 0)) {
        (st.synergiesClaimed ||= {})[syn.id] = true;
        st.sparks += syn.sparks;
        saveState(st);
        await earnCurrency(syn.reward, `WebSim Synergy: ${syn.name}`, { silent: true });
        toast(`Synergy unlocked: ${syn.name}! +${syn.reward} Koban & +${syn.sparks} Sparks!`);
        return draw();
      }
    }

    const codexBtn = e.target.closest("[data-ws-codex]");
    if (codexBtn) {
      codexFilter = codexBtn.dataset.wsCodex;
      codexLimit = 24;
      return draw();
    }

    if (e.target.closest("#ws-codex-more")) {
      codexLimit += 36;
      return draw();
    }

    const pullBtn = e.target.closest("[data-ws-pull]");
    if (pullBtn) {
      const count = Number(pullBtn.dataset.wsPull);
      const cost = count === 10 ? 180 : count === 5 ? 100 : 25;
      st.sparks = Math.max(0, st.sparks - cost);
      st.gachaPulls = (st.gachaPulls || 0) + count;
      st.gachaOwned ||= {};
      const pulls = [];
      let dupeKobanTotal = 0;
      let hasFourPlus = false;
      for (let i = 0; i < count; i++) {
        st.pity5 = (st.pity5 || 0) + 1;
        const pityHit = st.pity5 >= 15;
        let card = rollGachaCard(activeBanner, pityHit);
        if (count === 10 && i === 9 && !hasFourPlus && card.rarity < 4) {
          const high = ALL_GACHA.filter((c) => c.rarity >= 4);
          card = high[Math.floor(Math.random() * high.length)] || card;
        }
        if (card.rarity >= 5) st.pity5 = 0;
        if (card.rarity >= 4) hasFourPlus = true;
        const prev = st.gachaOwned[card.id] || 0;
        st.gachaOwned[card.id] = prev + 1;
        const dupeKoban = prev > 0 ? (card.rarity === 6 ? 60 : card.rarity === 5 ? 40 : card.rarity === 4 ? 25 : 15) : 0;
        dupeKobanTotal += dupeKoban;
        pulls.push({ card, isNew: prev === 0, dupeKoban });
      }
      lastPulls = pulls;
      const allCollected = ALL_GACHA.every((c) => (st.gachaOwned[c.id] || 0) > 0);
      let masterBonus = false;
      if (allCollected && !st.gachaMasterClaimed) {
        st.gachaMasterClaimed = true;
        masterBonus = true;
      }
      saveState(st);
      if (dupeKobanTotal > 0) await earnCurrency(dupeKobanTotal, "WebSim Gacha Duplicates", { silent: true });
      if (masterBonus) {
        await earnCurrency(200, "WebSim Creator Codex Complete", { silent: true });
        await earnGoldKoban(2, "WebSim Creator Codex Complete", { silent: true });
        toast("Codex Complete! +200 Koban & +2 Gold Koban!");
      } else {
        const best = Math.max(...pulls.map((p) => p.card.rarity));
        toast(`Pulled ${count}×!${best === 6 ? " 🌟 LEGEND 6★!" : best === 5 ? " ✨ MYTHIC 5★!" : ""}${dupeKobanTotal ? ` (+${dupeKobanTotal} Koban from dupes)` : ""}`);
      }
      return draw();
    }

    const redeemBtn = e.target.closest("[data-ws-redeem]");
    if (redeemBtn) {
      const rw = SPARK_REWARDS.find((r) => r.id === redeemBtn.dataset.wsRedeem);
      if (!rw) return;
      if (!rw.repeatable && st.rewardsOwned?.[rw.id]) return;
      st.sparks = Math.max(0, st.sparks - rw.cost);
      if (!rw.repeatable) (st.rewardsOwned ||= {})[rw.id] = true;
      saveState(st);
      if (rw.id === "koban-pack") await earnCurrency(75, "WebSim Sparks Exchange", { silent: true });
      if (rw.id === "gold-synth") await earnGoldKoban(1, "WebSim Gold Synthesizer", { silent: true });
      toast(`Redeemed ${rw.name}! (${rw.badge})`);
      return draw();
    }

    const qBtn = e.target.closest("[data-ws-q]");
    if (qBtn) {
      const qi = Number(qBtn.dataset.wsQ), oi = Number(qBtn.dataset.wsO);
      if (st.triviaDone[qi]) return;
      if (TRIVIA[qi].ans === oi) {
        st.triviaDone[qi] = true;
        st.sparks += 20;
        saveState(st);
        await earnCurrency(30, "WebSim Trivia", { silent: true });
        toast("Correct! +30 Koban & +20 Sparks!");
        return draw();
      } else {
        toast("Not quite—check the WebSim Timeline above for a hint!");
      }
    }
  });

  view.addEventListener("input", (e) => {
    if (e.target.id === "ws-codex-q") {
      codexQuery = e.target.value;
      codexLimit = 24;
      const pos = e.target.selectionStart;
      draw();
      const next = $("#ws-codex-q", view);
      if (next) { next.focus(); next.setSelectionRange(pos, pos); }
    }
  });

  view.addEventListener("submit", (e) => {
    const form = e.target.closest("#ws-sim-form");
    if (form) {
      e.preventDefault();
      const val = $("#ws-sim-url", view)?.value;
      activeSim = synthSim(val);
      st.simCount++;
      saveState(st);
      return draw();
    }
    const rForm = e.target.closest("#ws-remix-form");
    if (rForm) {
      e.preventDefault();
      const p = ($("#ws-remix-prompt", view)?.value || "").trim() || "Custom WebSim Remix";
      const match = REMIX_APPS.find((r) => r.prompt.toLowerCase() === p.toLowerCase());
      activeRemix = match || {
        id: "custom-" + Date.now(),
        prompt: p,
        title: p.slice(0, 34) + (p.length > 34 ? "…" : ""),
        model: "Websim Agent · Custom Remix",
        renderMini: () => `<div class="ws-mini-tama"><div class="ws-mini-fox" aria-hidden="true">⚡</div><p class="mono" style="margin:0;font-size:12px">Remixed from: "${esc(p)}"</p><button type="button" class="btn btn-sm btn-accent" data-ws-mini-act="Remix sparkles! ✨">Test remix ✨</button></div>`,
      };
      st.remixCount = (st.remixCount || 0) + 1;
      st.sparks += 20;
      st.myRemixes = [{ title: activeRemix.title, prompt: p }, ...(st.myRemixes || [])].slice(0, 6);
      saveState(st);
      toast("Remixed! +20 Simulation Sparks");
      return draw();
    }
    const tForm = e.target.closest("#ws-term-form");
    if (tForm) {
      e.preventDefault();
      const cmd = ($("#ws-term-in", view)?.value || "").trim().toLowerCase();
      const out = $("#ws-term-out", view);
      if (cmd === "help") {
        if (out) out.textContent = "Codes: trey6383, slay, worldsim, 500k, kitsuneos, websim2026";
        return;
      }
      const hit = TERMINAL_CODES[cmd];
      if (!hit) {
        if (out) out.textContent = `Unknown command "${cmd}". Type 'help' for codes.`;
        return;
      }
      if (st.codesRedeemed?.[cmd]) {
        if (out) out.textContent = `Code "${cmd}" already redeemed.`;
        return;
      }
      (st.codesRedeemed ||= {})[cmd] = true;
      st.sparks += hit.sparks;
      saveState(st);
      earnCurrency(hit.koban, `WebSim Code: ${cmd}`, { silent: true }).catch(() => {});
      toast(hit.msg);
      draw();
    }
  });
  playWebSimIntro(false);
}
