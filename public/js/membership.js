// Kitsune Membership: Free ($0), Plus ($3/mo), and Premium ($8/mo).
// Local-first state with a ready-to-wire Stripe Checkout / Payment Link hook.
// Existing Kitsune features remain free — Plus and Premium unlock new extras.
import { kvGet, kvSet } from "./store.js";

export const MEMBERSHIP_KEY = "kitsune.membership.v1";
export const BILLING_CFG_KEY = "kitsune.billingConfig.v1";

export const TIER_ORDER = { free: 0, plus: 1, premium: 2 };

export const PLANS = [
  {
    id: "free",
    name: "Free",
    tagline: "Everything Kitsune already offers, forever free.",
    monthly: 0,
    annual: 0,
    badge: "Reader",
    cta: "Current plan",
    features: [
      "Unlimited local manga, books & audiobooks",
      "Full manga, prose & LibriVox readers",
      "Discover, Wikis, Feeds & Kitsune Browser",
      "Stats, Notebook, flashcards & AI Helper",
      "Browse & read Global Shared Books",
      "Offline service worker & .zip backup",
      "Optional ads off by default (never on Kids profiles)",
    ],
  },
  {
    id: "plus",
    name: "Plus",
    tagline: "Cozy visual upgrades, timers, rituals, Browser Pro & personal flair.",
    monthly: 3,
    annual: 30,
    badge: "Plus",
    highlight: true,
    cta: "Upgrade to Plus",
    features: [
      "Everything in Free",
      "10 exclusive Plus themes + Custom Accent Color Picker",
      "Screen Warmth & Dimming Eye-Comfort Filter",
      "Layout Corner Radius & Content Width Tuner",
      "Custom profile flair (5 Plus badges) & personal motto",
      "2 Plus Typography Presets (Editorial Serif & Large Comfort)",
      "Offline Ambient Soundscape mixer (4 Web Audio tracks)",
      "Focus Reading Timer (15/25/45/60m) with bell chime",
      "Interactive Reading Bingo (9 goals) & Next-Read Roulette",
      "Reading Speed (WPM) Test & Annual Goal Pace Tracker",
      "Quote Collector Vault (up to 50 quotes; send to Poster Maker)",
      "Mood Ritual Picker (6 theme, sound & timer presets)",
      "TBR Wishlist Queue (up to 60 titles with priority)",
      "Browser Pro: AI Briefings, Notes, Queue, Smart Rules, Focus Shield & Analytics (25 snapshots)",
    ],
  },
  {
    id: "premium",
    name: "Premium",
    tagline: "Collector skins, PNG studios, Wrapped, streaks & Shared Books.",
    monthly: 8,
    annual: 80,
    badge: "Premium",
    cta: "Upgrade to Premium",
    features: [
      "Everything in Plus",
      "14 Collector themes (24 exclusive themes total)",
      "6 exclusive Premium flair badges (11 total) & Studio Mono typography",
      "Collectible Member Card Studio (4 foil styles, PNG export)",
      "Quote Poster Maker (4 canvas styles, PNG export)",
      "Year-in-Review Wrapped Card Generator (PNG export + summary copy)",
      "14-Day Reading Check-In Streak Heatmap",
      "Trophy Case (8 automatic shelf & streak milestones)",
      "Reading Journal Log (up to 100 dated entries, Markdown export)",
      "Tag Cloud & Shelf Explorer",
      "Series Completion Tracker & Progress Bars",
      "Auto-saved Reading Scratchpad (with .txt export)",
      "Weekly Reading Digest, Full CSV & JSON Exporters",
      "Local Snapshot Vault (up to 20 checkpoints with one-click Restore)",
      "Expanded AI Reading Prompt Library (18 templates)",
      "Global Shared Books: publish books (EPUB, PDF, TXT, MD, CBZ, ZIP up to 12 MB, or text)",
      "Browser Premium: Multi-Tab Synthesis, 24K briefing context & 250 snapshots",
      "Exclusive Kitsune World Zone: Gilded Sanctuary with 10 Premium-only pets, Gilded Hatchery & live companion badge",
      "Glowing Premium profile halo & animated foil shimmer",
    ],
  },
];

export const TIER_LIMITS = {
  free: {
    requestsPerMinute: 15,
    requestsPerDay: 150,
    flagshipPerDay: 10,
    imagesPerDay: 10,
    audioPerDay: 10,
    omniScenesPerDay: 5,
    maxOutputTokens: 256,
    bestOfN: 1,
    maxConcurrent: 1,
    memoryEntries: 16,
    snapshotSlots: 5,
    bookUploads: 0,
  },
  plus: {
    requestsPerMinute: 60,
    requestsPerDay: 1000,
    flagshipPerDay: 100,
    imagesPerDay: 100,
    audioPerDay: 100,
    omniScenesPerDay: 50,
    maxOutputTokens: 1024,
    bestOfN: 3,
    maxConcurrent: 3,
    memoryEntries: 64,
    snapshotSlots: 25,
    bookUploads: 0,
  },
  premium: {
    requestsPerMinute: 600,
    requestsPerDay: 25000,
    flagshipPerDay: 5000,
    imagesPerDay: 2500,
    audioPerDay: 2500,
    omniScenesPerDay: 1500,
    maxOutputTokens: 8192,
    bestOfN: 8,
    maxConcurrent: 12,
    memoryEntries: 512,
    snapshotSlots: 250,
    bookUploads: 500,
  },
};

export function getTierLimits(tier = "free") {
  return TIER_LIMITS[tier] || TIER_LIMITS.free;
}

export function getCurrentLimits() {
  try {
    return getTierLimits(getMembership().tier || "free");
  } catch {
    return TIER_LIMITS.free;
  }
}

export const PREMIUM_AI_MODELS = {
  cloudFlagships: [
    "gpt-6-astra", "gpt-6-sol", "gpt-6-luna",
    "gpt-5.6-sol", "gpt-5.6-terra", "gpt-5.6-luna", "gpt-5.3-codex",
    "claude-fable-5-2", "claude-opus-5-6", "claude-sonnet-5-6", "claude-haiku-5-5",
    "gemini-4-carbon", "gemini-4-neon", "gemini-helium", "gemini-3.8-flash",
    "grok-4.7", "grok-4.6",
    "deepseek-v4-pro", "deepseek-v4.1-flash",
    "mistral-large-4", "mistral-5-flash",
    "qwen4-max", "qwen3.6-plus",
    "llama-4-maverick",
  ],
  browserHeavy: [
    "Qwen/Qwen3-4B-GGUF",
    "bartowski/Llama-3.2-3B-Instruct-GGUF",
    "bartowski/Qwen2.5-3B-Instruct-GGUF",
    "Qwen/Qwen3-1.7B-GGUF",
  ],
  webgpuFlagships: [
    "Qwen2.5-7B-Instruct",
    "Llama-3.1-8B-Instruct",
    "gemma-2-9b-it",
    "Qwen3-4B",
    "Qwen2.5-3B-Instruct",
  ],
  localKitsunePro: [
    "kitsune-25m",
    "kitsune-50m",
    "kitsune-100m",
    "kitsune-image-pro",
    "kitsune-audio-pro",
    "kitsune-omni-pro",
  ],
};

export const EXCLUSIVE_THEMES = [
  {
    id: "aurora-velvet",
    name: "Aurora Velvet",
    tier: "plus",
    mode: "dark",
    swatches: ["#0d1326", "#182342", "#5de4c7", "#a78bfa"],
    css: `html:root[data-kt-member-theme="aurora-velvet"] {
  --bg: #0c1222; --bg-2: #080d1a; --surface: #141d35; --surface-2: #1c2847;
  --ink: #ecf5ff; --ink-2: #bfd1ea; --muted: #8499b8; --line: #263559; --line-2: #354978;
  --accent: #5de4c7; --accent-ink: #071916;
  --accent-soft: color-mix(in srgb, #5de4c7 15%, #141d35);
  color-scheme: dark;
}`,
  },
  {
    id: "matcha-mist",
    name: "Matcha Mist",
    tier: "plus",
    mode: "light",
    swatches: ["#eff4ea", "#f9fcf6", "#4b7b3e", "#8fb377"],
    css: `html:root[data-kt-member-theme="matcha-mist"] {
  --bg: #eef3ea; --bg-2: #e3ebdc; --surface: #fafdf7; --surface-2: #f1f6ec;
  --ink: #1d2a1c; --ink-2: #384c35; --muted: #62755f; --line: #cfd9c7; --line-2: #b6c5aa;
  --accent: #4b7b3e; --accent-ink: #ffffff;
  --accent-soft: color-mix(in srgb, #4b7b3e 14%, #fafdf7);
  color-scheme: light;
}`,
  },
  {
    id: "paper-espresso",
    name: "Paper Espresso",
    tier: "plus",
    mode: "light",
    swatches: ["#f3ece1", "#fbf7f0", "#8b542f", "#c9956b"],
    css: `html:root[data-kt-member-theme="paper-espresso"] {
  --bg: #f3ece1; --bg-2: #e8ded0; --surface: #fbf7f0; --surface-2: #f1e9dc;
  --ink: #2c2017; --ink-2: #4f3b2c; --muted: #7a6452; --line: #d8cbb8; --line-2: #c2b19a;
  --accent: #8b542f; --accent-ink: #ffffff;
  --accent-soft: color-mix(in srgb, #8b542f 14%, #fbf7f0);
  color-scheme: light;
}`,
  },
  {
    id: "nordic-slate",
    name: "Nordic Slate",
    tier: "plus",
    mode: "dark",
    swatches: ["#141920", "#1e2630", "#7cc4fa", "#a3d9a5"],
    css: `html:root[data-kt-member-theme="nordic-slate"] {
  --bg: #141920; --bg-2: #0f1318; --surface: #1d242e; --surface-2: #252e3b;
  --ink: #e9eff6; --ink-2: #c3d0de; --muted: #8b9bb0; --line: #303b4a; --line-2: #404f63;
  --accent: #7cc4fa; --accent-ink: #0a1622;
  --accent-soft: color-mix(in srgb, #7cc4fa 15%, #1d242e);
  color-scheme: dark;
}`,
  },
  {
    id: "obsidian-gold",
    name: "Obsidian Gold",
    tier: "premium",
    mode: "dark",
    swatches: ["#0d0c0f", "#18161b", "#e8c068", "#f6df9e"],
    css: `html:root[data-kt-member-theme="obsidian-gold"] {
  --bg: #0c0b0e; --bg-2: #080709; --surface: #16141a; --surface-2: #1f1c24;
  --ink: #f7f3ea; --ink-2: #d6cebe; --muted: #9a9180; --line: #2d2934; --line-2: #413b4a;
  --accent: #e8c068; --accent-ink: #161209;
  --accent-soft: color-mix(in srgb, #e8c068 16%, #16141a);
  color-scheme: dark;
}`,
  },
  {
    id: "sakura-midnight",
    name: "Sakura Midnight",
    tier: "premium",
    mode: "dark",
    swatches: ["#181020", "#251830", "#ff8fb8", "#ffd0e2"],
    css: `html:root[data-kt-member-theme="sakura-midnight"] {
  --bg: #160f1e; --bg-2: #100a16; --surface: #22172d; --surface-2: #2d1f3b;
  --ink: #fdf1f6; --ink-2: #dfc3d1; --muted: #a68899; --line: #3a2747; --line-2: #4f3661;
  --accent: #ff8fb8; --accent-ink: #220915;
  --accent-soft: color-mix(in srgb, #ff8fb8 16%, #22172d);
  color-scheme: dark;
}`,
  },
  {
    id: "cyber-ink",
    name: "Cyber Ink",
    tier: "premium",
    mode: "dark",
    swatches: ["#070b14", "#101829", "#ff5fa2", "#38bdf8"],
    css: `html:root[data-kt-member-theme="cyber-ink"] {
  --bg: #070b14; --bg-2: #04070e; --surface: #0f1729; --surface-2: #17233d;
  --ink: #eef6ff; --ink-2: #bed3ef; --muted: #7f98bc; --line: #213254; --line-2: #314875;
  --accent: #ff5fa2; --accent-ink: #1a0610;
  --accent-soft: color-mix(in srgb, #ff5fa2 16%, #0f1729);
  color-scheme: dark;
}`,
  },
  {
    id: "imperial-jade",
    name: "Imperial Jade",
    tier: "premium",
    mode: "dark",
    swatches: ["#091714", "#102721", "#38d9a9", "#d4b46a"],
    css: `html:root[data-kt-member-theme="imperial-jade"] {
  --bg: #091714; --bg-2: #06100e; --surface: #102620; --surface-2: #16332b;
  --ink: #eaf7f2; --ink-2: #bed8ce; --muted: #7da395; --line: #204238; --line-2: #2d594c;
  --accent: #38d9a9; --accent-ink: #041d15;
  --accent-soft: color-mix(in srgb, #38d9a9 15%, #102620);
  color-scheme: dark;
}`,
  },
  {
    id: "crimson-lantern",
    name: "Crimson Lantern",
    tier: "premium",
    mode: "dark",
    swatches: ["#1a0e11", "#281519", "#ff7b54", "#f5c26b"],
    css: `html:root[data-kt-member-theme="crimson-lantern"] {
  --bg: #180d10; --bg-2: #11080a; --surface: #251317; --surface-2: #321a1f;
  --ink: #fdf0ec; --ink-2: #e0c3bc; --muted: #a6847d; --line: #42242a; --line-2: #59313a;
  --accent: #ff7b54; --accent-ink: #240c06;
  --accent-soft: color-mix(in srgb, #ff7b54 16%, #251317);
  color-scheme: dark;
}`,
  },
  {
    id: "parchment-royal",
    name: "Parchment Royal",
    tier: "premium",
    mode: "light",
    swatches: ["#f6f0e2", "#fffaf0", "#7c2638", "#c49a45"],
    css: `html:root[data-kt-member-theme="parchment-royal"] {
  --bg: #f6f0e2; --bg-2: #ebe2cd; --surface: #fffaf0; --surface-2: #f4ecda;
  --ink: #261b18; --ink-2: #4a3530; --muted: #786058; --line: #d8ccb4; --line-2: #c2b294;
  --accent: #7c2638; --accent-ink: #ffffff;
  --accent-soft: color-mix(in srgb, #7c2638 14%, #fffaf0);
  color-scheme: light;
}`,
  },
  {
    id: "bento-mint",
    name: "Bento Mint",
    tier: "plus",
    mode: "light",
    swatches: ["#eaf7f4", "#f8fffd", "#0e8a78", "#5ad1bd"],
    css: `html:root[data-kt-member-theme="bento-mint"] {
  --bg: #eaf6f3; --bg-2: #dcedea; --surface: #f8fffd; --surface-2: #eefaf7;
  --ink: #122825; --ink-2: #2b4c47; --muted: #52736e; --line: #c4ded9; --line-2: #a5cbc4;
  --accent: #0e8a78; --accent-ink: #ffffff;
  --accent-soft: color-mix(in srgb, #0e8a78 13%, #f8fffd);
  color-scheme: light;
}`,
  },
  {
    id: "rainy-tokyo",
    name: "Rainy Tokyo",
    tier: "plus",
    mode: "dark",
    swatches: ["#111824", "#1b2638", "#67b7dc", "#e88b9c"],
    css: `html:root[data-kt-member-theme="rainy-tokyo"] {
  --bg: #101722; --bg-2: #0a1019; --surface: #182233; --surface-2: #212e45;
  --ink: #e8f1fa; --ink-2: #bdd0e5; --muted: #7f97b3; --line: #2a3a54; --line-2: #384e70;
  --accent: #67b7dc; --accent-ink: #071620;
  --accent-soft: color-mix(in srgb, #67b7dc 15%, #182233);
  color-scheme: dark;
}`,
  },
  {
    id: "velvet-indigo",
    name: "Velvet Indigo",
    tier: "premium",
    mode: "dark",
    swatches: ["#120f24", "#1d1838", "#a78bfa", "#f472b6"],
    css: `html:root[data-kt-member-theme="velvet-indigo"] {
  --bg: #110e22; --bg-2: #0b0917; --surface: #1a1633; --surface-2: #241f45;
  --ink: #f2efff; --ink-2: #cdc6eb; --muted: #8e85b8; --line: #312a57; --line-2: #443b75;
  --accent: #a78bfa; --accent-ink: #120c26;
  --accent-soft: color-mix(in srgb, #a78bfa 16%, #1a1633);
  color-scheme: dark;
}`,
  },
  {
    id: "solarized-amber",
    name: "Solarized Amber",
    tier: "premium",
    mode: "dark",
    swatches: ["#002b36", "#073642", "#e69f28", "#2aa198"],
    css: `html:root[data-kt-member-theme="solarized-amber"] {
  --bg: #002b36; --bg-2: #00212b; --surface: #073642; --surface-2: #0e4654;
  --ink: #eee8d5; --ink-2: #c9c3af; --muted: #839496; --line: #174f5e; --line-2: #24687a;
  --accent: #e69f28; --accent-ink: #1a1102;
  --accent-soft: color-mix(in srgb, #e69f28 16%, #073642);
  color-scheme: dark;
}`,
  },
  {
    id: "rose-quartz",
    name: "Rose Quartz",
    tier: "premium",
    mode: "light",
    swatches: ["#fbf1f3", "#fffafc", "#b8456c", "#e598b2"],
    css: `html:root[data-kt-member-theme="rose-quartz"] {
  --bg: #fbf1f3; --bg-2: #f4e4e8; --surface: #fffafc; --surface-2: #f9edf0;
  --ink: #2b1820; --ink-2: #52303e; --muted: #825b6b; --line: #e3cbd2; --line-2: #cfaab6;
  --accent: #b8456c; --accent-ink: #ffffff;
  --accent-soft: color-mix(in srgb, #b8456c 13%, #fffafc);
  color-scheme: light;
}`,
  },
  {
    id: "gilded-library",
    name: "Gilded Library",
    tier: "premium",
    mode: "dark",
    swatches: ["#14110e", "#201b16", "#d9a441", "#a36c46"],
    css: `html:root[data-kt-member-theme="gilded-library"] {
  --bg: #14110e; --bg-2: #0e0b09; --surface: #1f1a15; --surface-2: #2a231c;
  --ink: #f5ede2; --ink-2: #d6c8b6; --muted: #998976; --line: #382f26; --line-2: #4d4034;
  --accent: #d9a441; --accent-ink: #1a1204;
  --accent-soft: color-mix(in srgb, #d9a441 16%, #1f1a15);
  color-scheme: dark;
}`,
  },
  {
    id: "kyoto-fog",
    name: "Kyoto Fog",
    tier: "plus",
    mode: "light",
    swatches: ["#eceef2", "#f8f9fb", "#52658f", "#8f9eb8"],
    css: `html:root[data-kt-member-theme="kyoto-fog"] {
  --bg: #eceef2; --bg-2: #e1e4ea; --surface: #f8f9fb; --surface-2: #eef0f5;
  --ink: #1e2430; --ink-2: #3d4659; --muted: #677287; --line: #cdd3df; --line-2: #b4bccb;
  --accent: #52658f; --accent-ink: #ffffff;
  --accent-soft: color-mix(in srgb, #52658f 14%, #f8f9fb);
  color-scheme: light;
}`,
  },
  {
    id: "deep-harbor",
    name: "Deep Harbor",
    tier: "plus",
    mode: "dark",
    swatches: ["#0b1620", "#122333", "#4db6ac", "#ffd166"],
    css: `html:root[data-kt-member-theme="deep-harbor"] {
  --bg: #0b1620; --bg-2: #071018; --surface: #122333; --surface-2: #193044;
  --ink: #e8f3fa; --ink-2: #bcd1e0; --muted: #7f9bb0; --line: #233c52; --line-2: #31526e;
  --accent: #4db6ac; --accent-ink: #041c1a;
  --accent-soft: color-mix(in srgb, #4db6ac 15%, #122333);
  color-scheme: dark;
}`,
  },
  {
    id: "amethyst-nocturne",
    name: "Amethyst Nocturne",
    tier: "premium",
    mode: "dark",
    swatches: ["#140c1f", "#201330", "#c084fc", "#f9a8d4"],
    css: `html:root[data-kt-member-theme="amethyst-nocturne"] {
  --bg: #140c1f; --bg-2: #0d0815; --surface: #201330; --surface-2: #2b1a40;
  --ink: #f7f0ff; --ink-2: #d6c3eb; --muted: #9b83b5; --line: #3a2454; --line-2: #503373;
  --accent: #c084fc; --accent-ink: #190826;
  --accent-soft: color-mix(in srgb, #c084fc 16%, #201330);
  color-scheme: dark;
}`,
  },
  {
    id: "sunlit-apricot",
    name: "Sunlit Apricot",
    tier: "premium",
    mode: "light",
    swatches: ["#fdf3eb", "#fffaf5", "#c85a2b", "#f0a068"],
    css: `html:root[data-kt-member-theme="sunlit-apricot"] {
  --bg: #fdf3eb; --bg-2: #f6e7db; --surface: #fffaf5; --surface-2: #faefe6;
  --ink: #2b1b14; --ink-2: #523528; --muted: #846050; --line: #e6cfc0; --line-2: #d4b4a0;
  --accent: #c85a2b; --accent-ink: #ffffff;
  --accent-soft: color-mix(in srgb, #c85a2b 14%, #fffaf5);
  color-scheme: light;
}`,
  },
  {
    id: "peach-blossom",
    name: "Peach Blossom",
    tier: "plus",
    mode: "light",
    swatches: ["#fff1f0", "#fff9f8", "#d65d6c", "#f5a7b1"],
    css: `html:root[data-kt-member-theme="peach-blossom"] {
  --bg: #fff1f0; --bg-2: #f7e3e2; --surface: #fff9f8; --surface-2: #fcf0ee;
  --ink: #2c1a1c; --ink-2: #543438; --muted: #856065; --line: #e8cdcb; --line-2: #d4b0ae;
  --accent: #d65d6c; --accent-ink: #ffffff;
  --accent-soft: color-mix(in srgb, #d65d6c 13%, #fff9f8);
  color-scheme: light;
}`,
  },
  {
    id: "slate-forest",
    name: "Slate Forest",
    tier: "plus",
    mode: "dark",
    swatches: ["#101716", "#182321", "#68b58b", "#a9d6be"],
    css: `html:root[data-kt-member-theme="slate-forest"] {
  --bg: #101716; --bg-2: #0a100f; --surface: #182321; --surface-2: #202f2c;
  --ink: #ebf4f0; --ink-2: #c2d6cc; --muted: #84a092; --line: #293c38; --line-2: #39524d;
  --accent: #68b58b; --accent-ink: #071b10;
  --accent-soft: color-mix(in srgb, #68b58b 15%, #182321);
  color-scheme: dark;
}`,
  },
  {
    id: "midnight-cobalt",
    name: "Midnight Cobalt",
    tier: "premium",
    mode: "dark",
    swatches: ["#091024", "#101b38", "#60a5fa", "#a5b4fc"],
    css: `html:root[data-kt-member-theme="midnight-cobalt"] {
  --bg: #091024; --bg-2: #060b1a; --surface: #101b38; --surface-2: #17274f;
  --ink: #eef4ff; --ink-2: #c1d3f5; --muted: #829bc9; --line: #203363; --line-2: #2f4887;
  --accent: #60a5fa; --accent-ink: #051126;
  --accent-soft: color-mix(in srgb, #60a5fa 16%, #101b38);
  color-scheme: dark;
}`,
  },
  {
    id: "champagne-velvet",
    name: "Champagne Velvet",
    tier: "premium",
    mode: "light",
    swatches: ["#f7f3ec", "#fffdf9", "#9c7a3c", "#d4b472"],
    css: `html:root[data-kt-member-theme="champagne-velvet"] {
  --bg: #f7f3ec; --bg-2: #ede6d9; --surface: #fffdf9; --surface-2: #f5efe4;
  --ink: #262018; --ink-2: #4a4032; --muted: #7a6d59; --line: #dcd2c0; --line-2: #c7b89e;
  --accent: #9c7a3c; --accent-ink: #ffffff;
  --accent-soft: color-mix(in srgb, #9c7a3c 14%, #fffdf9);
  color-scheme: light;
}`,
  },
];

export const FLAIR_BADGES = [
  { id: "none", label: "None", glyph: "", tier: "free" },
  { id: "star", label: "Star", glyph: "✦", tier: "plus" },
  { id: "moon", label: "Moon", glyph: "☾", tier: "plus" },
  { id: "lantern", label: "Lantern", glyph: "🏮", tier: "plus" },
  { id: "petal", label: "Petal", glyph: "🌸", tier: "plus" },
  { id: "flame", label: "Flame", glyph: "🔥", tier: "plus" },
  { id: "torii", label: "Torii", glyph: "⛩", tier: "premium" },
  { id: "crown", label: "Crown", glyph: "♛", tier: "premium" },
  { id: "fox", label: "Fox Seal", glyph: "🦊", tier: "premium" },
  { id: "key", label: "Key", glyph: "🗝", tier: "premium" },
  { id: "quill", label: "Quill", glyph: "✒", tier: "premium" },
  { id: "gem", label: "Gem", glyph: "💎", tier: "premium" },
];

export const TYPOGRAPHY_PRESETS = [
  { id: "default", name: "Default", desc: "Kitsune standard sans", tier: "free", css: "" },
  {
    id: "editorial",
    name: "Editorial Serif",
    desc: "Literata bookshop feel",
    tier: "plus",
    css: `body { --f-body: "Literata", Georgia, serif; }`,
  },
  {
    id: "comfort",
    name: "Large Comfort",
    desc: "Lexend, spacious reading",
    tier: "plus",
    css: `body { --f-body: "Lexend", system-ui, sans-serif; font-size: 16px; line-height: 1.65; }`,
  },
  {
    id: "mono",
    name: "Studio Mono",
    desc: "Crisp IBM Plex Mono",
    tier: "premium",
    css: `body { --f-body: "IBM Plex Mono", ui-monospace, Menlo, monospace; font-size: 14px; }`,
  },
];

export const AI_PROMPT_PACK = [
  { title: "Spoiler-Free Recap", cat: "Recap", prompt: "Give me a concise, spoiler-free recap of the plot and key characters up to chapter [X] of [TITLE]." },
  { title: "Vibe-Match Recommendations", cat: "Discover", prompt: "I loved [TITLE 1] and [TITLE 2] for their atmosphere and pacing. Recommend 5 lesser-known manga or books with a similar mood." },
  { title: "Character Relationship Map", cat: "Analysis", prompt: "Create a clean bullet-point relationship map of the main cast in [TITLE] without spoiling past volume [X]." },
  { title: "Book Club Questions", cat: "Social", prompt: "Write 6 thoughtful, open-ended book club discussion questions for [TITLE], mixing character motives, themes, and worldbuilding." },
  { title: "Reading Mood Picker", cat: "Discover", prompt: "I have 45 minutes and feel [MOOD]. Pick one short story, novella, or manga chapter from my taste profile ([GENRES]) and pitch it in 2 sentences." },
  { title: "Deep Theme Essay", cat: "Analysis", prompt: "Break down the 3 core themes and recurring motifs in [TITLE], quoting brief conceptual examples and explaining how they evolve." },
  { title: "Author Deep Dive", cat: "Research", prompt: "Summarize [AUTHOR]'s bibliography in chronological reading order, noting which works are best starting points and how their style changed." },
  { title: "Translate & Nuance", cat: "Language", prompt: "Translate this quote into natural English and explain any cultural nuance, idioms, or wordplay: \"[QUOTE]\"" },
  { title: "Reading Challenge Plan", cat: "Goals", prompt: "Build a 12-book annual reading challenge balanced across fiction, classic manga, public-domain prose, and one wildcard pick." },
  { title: "Panel-by-Panel Critique", cat: "Creator", prompt: "Help me tighten the pacing and dialogue of this comic page outline so each panel lands with stronger visual flow: [OUTLINE]" },
  { title: "Worldbuilding Lore Bible", cat: "Creator", prompt: "Turn this rough story idea into a concise worldbuilding bible with magic/tech rules, 3 factions, and 5 signature locations: [IDEA]" },
  { title: "Vocabulary Flashcard Deck", cat: "Language", prompt: "Extract the 10 most interesting or challenging words from this passage, with definitions and short example sentences: [PASSAGE]" },
  { title: "Reading Mood Playlist", cat: "Atmosphere", prompt: "Curate an instrumental music vibe and 6 ambient sound cues that match the emotional tone of [TITLE]." },
  { title: "Alternate Ending Pitch", cat: "Creative", prompt: "Pitch 3 distinct alternate endings for [TITLE] that stay faithful to the characters' arcs: [BRIEF CONTEXT]." },
  { title: "Compare Two Series", cat: "Analysis", prompt: "Compare [TITLE A] and [TITLE B] across pacing, character depth, visual/prose style, and who would enjoy each one most." },
  { title: "Speed-Reading Briefing", cat: "Recap", prompt: "Summarize the core premise, stakes, and tone of [TITLE] in exactly 5 punchy bullet points with zero spoilers." },
  { title: "Adaptation Comparison", cat: "Analysis", prompt: "Compare the manga/book version of [TITLE] against its anime/film adaptation: key changes, strengths, and what to read next." },
  { title: "Writing Style Coach", cat: "Creator", prompt: "Analyze the voice and rhythm of this paragraph I wrote, then suggest 3 specific edits to make it sharper: [PARAGRAPH]" },
];

export const BINGO_PROMPTS = [
  "Read a classic manga",
  "Finish a book in one weekend",
  "Try a new genre",
  "Listen to an audiobook",
  "Save 5 highlights",
  "Read 20+ mins before bed",
  "Re-read a favorite",
  "Read a translated work",
  "Clear a series volume",
];

const DEFAULT_STATE = {
  tier: "free",
  cycle: "monthly", // "monthly" | "annual"
  status: "active", // "active" | "canceled"
  mode: "local", // "local" | "stripe"
  since: null,
  renewsAt: null,
  activeTheme: "",
  customAccent: "",
  comfortWarmth: 0,
  comfortDim: 0,
  typoPreset: "default",
  flairBadge: "none",
  customTitle: "",
  glowAvatar: false,
  shimmer: false,
  cardStyle: "obsidian",
  bingoDone: [],
  scratchpad: "",
  radiusPx: 8,
  maxWidthPx: 1320,
  annualGoal: 24,
  wpm: 0,
  savedQuotes: [],
  checkIns: [],
  wishlist: [],
  journal: [],
};

const listeners = new Set();

function readLocal(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeLocal(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

export function getMembership() {
  const saved = readLocal(MEMBERSHIP_KEY, null);
  const tier = saved && TIER_ORDER[saved.tier] != null ? saved.tier : "free";
  return {
    ...DEFAULT_STATE,
    ...(saved && typeof saved === "object" ? saved : {}),
    tier,
    cycle: saved?.cycle === "annual" ? "annual" : "monthly",
  };
}

export function getTier() {
  const m = getMembership();
  return m.tier;
}

export function getPlan(tier = getTier()) {
  return PLANS.find((p) => p.id === tier) || PLANS[0];
}

export function hasTier(required = "free") {
  return (TIER_ORDER[getTier()] || 0) >= (TIER_ORDER[required] || 0);
}

export function onMembershipChange(cb) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

function emit(state) {
  listeners.forEach((cb) => {
    try { cb(state); } catch {}
  });
  try {
    document.dispatchEvent(new CustomEvent("kitsune:membership", { detail: state }));
  } catch {}
}

export function saveMembership(patch = {}) {
  const next = { ...getMembership(), ...patch };
  if (TIER_ORDER[next.tier] == null) next.tier = "free";
  writeLocal(MEMBERSHIP_KEY, next);
  try { kvSet("membership", next); } catch {}
  applyMembershipCosmetics(next);
  emit(next);
  return next;
}

export async function hydrateMembership() {
  try {
    const local = readLocal(MEMBERSHIP_KEY, null);
    if (local) {
      applyMembershipCosmetics(getMembership());
      return getMembership();
    }
    const remote = await kvGet("membership", null);
    if (remote && typeof remote === "object") {
      writeLocal(MEMBERSHIP_KEY, remote);
      const state = getMembership();
      applyMembershipCosmetics(state);
      emit(state);
      return state;
    }
  } catch {}
  return getMembership();
}

export function getBillingConfig() {
  const saved = readLocal(BILLING_CFG_KEY, null);
  return {
    checkoutEndpoint: "", // e.g. "/api/billing/checkout"
    plusMonthlyUrl: "",
    plusAnnualUrl: "",
    premiumMonthlyUrl: "",
    premiumAnnualUrl: "",
    ...(saved && typeof saved === "object" ? saved : {}),
  };
}

export function saveBillingConfig(patch = {}) {
  const next = { ...getBillingConfig(), ...patch };
  writeLocal(BILLING_CFG_KEY, next);
  return next;
}

export function getStripePaymentLink(tier, cycle = "monthly") {
  const cfg = getBillingConfig();
  if (tier === "plus") return (cycle === "annual" ? cfg.plusAnnualUrl : cfg.plusMonthlyUrl).trim();
  if (tier === "premium") return (cycle === "annual" ? cfg.premiumAnnualUrl : cfg.premiumMonthlyUrl).trim();
  return "";
}

export async function startCheckout(tier, cycle = "monthly") {
  if (tier === "free") {
    return { mode: "local", state: cancelMembership() };
  }
  const link = getStripePaymentLink(tier, cycle);
  if (link) {
    try {
      const url = new URL(link, location.href);
      if (url.protocol === "https:" || url.protocol === "http:") {
        window.open(url.href, "_blank", "noopener");
        return { mode: "stripe-link", url: url.href };
      }
    } catch {}
  }
  const cfg = getBillingConfig();
  if (cfg.checkoutEndpoint) {
    const res = await fetch(cfg.checkoutEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tier, cycle, returnUrl: location.href }),
    });
    if (!res.ok) throw new Error(`Checkout endpoint returned ${res.status}`);
    const data = await res.json().catch(() => null);
    if (data?.url && /^https?:\/\//i.test(String(data.url))) {
      window.open(data.url, "_blank", "noopener,noreferrer");
      return { mode: "stripe-session", url: data.url };
    }
  }
  // Instant local activation when no Stripe URL/endpoint is configured.
  const now = new Date();
  const renews = new Date(now);
  if (cycle === "annual") renews.setFullYear(renews.getFullYear() + 1);
  else renews.setMonth(renews.getMonth() + 1);
  const state = saveMembership({
    tier,
    cycle,
    status: "active",
    mode: "local",
    since: now.toISOString(),
    renewsAt: renews.toISOString(),
    flairBadge: tier === "premium" ? (getMembership().flairBadge !== "none" ? getMembership().flairBadge : "fox") : (getMembership().flairBadge !== "none" ? getMembership().flairBadge : "star"),
    glowAvatar: tier === "premium",
    shimmer: tier === "premium",
  });
  return { mode: "local", state };
}

export function cancelMembership() {
  const prev = getMembership();
  const state = saveMembership({
    ...prev,
    tier: "free",
    status: "active",
    mode: "local",
    since: null,
    renewsAt: null,
    activeTheme: "",
    customAccent: "",
    comfortWarmth: 0,
    comfortDim: 0,
    typoPreset: "default",
    flairBadge: "none",
    customTitle: "",
    glowAvatar: false,
    shimmer: false,
  });
  return state;
}

export function applyMembershipCosmetics(state = getMembership()) {
  const root = document.documentElement;
  const styleId = "kt-membership-theme";
  let styleEl = document.getElementById(styleId);
  const chosen = EXCLUSIVE_THEMES.find((t) => t.id === state.activeTheme);
  const allowed = chosen && (TIER_ORDER[state.tier] || 0) >= (TIER_ORDER[chosen.tier] || 0);
  if (allowed && chosen) {
    root.dataset.ktMemberTheme = chosen.id;
    root.dataset.theme = chosen.mode;
    if (!styleEl) {
      styleEl = document.createElement("style");
      styleEl.id = styleId;
      document.head.appendChild(styleEl);
    }
    styleEl.textContent = chosen.css;
  } else {
    delete root.dataset.ktMemberTheme;
    if (styleEl) styleEl.remove();
  }

  // Custom accent color override (Plus & Premium)
  const accentId = "kt-membership-accent";
  let accentEl = document.getElementById(accentId);
  const validHex = /^#[0-9a-f]{6}$/i.test(state.customAccent || "");
  if (state.tier !== "free" && validHex) {
    if (!accentEl) {
      accentEl = document.createElement("style");
      accentEl.id = accentId;
      document.head.appendChild(accentEl);
    }
    accentEl.textContent = `html:root { --accent: ${state.customAccent}; --accent-soft: color-mix(in srgb, ${state.customAccent} 16%, var(--surface)); }`;
  } else if (accentEl) {
    accentEl.remove();
  }

  // Screen warmth & dim overlay (Plus & Premium)
  const overlayId = "kt-comfort-overlay";
  let overlay = document.getElementById(overlayId);
  const warmth = state.tier !== "free" ? Math.max(0, Math.min(60, Number(state.comfortWarmth) || 0)) : 0;
  const dim = state.tier !== "free" ? Math.max(0, Math.min(55, Number(state.comfortDim) || 0)) : 0;
  if (warmth > 0 || dim > 0) {
    if (!overlay) {
      overlay = document.createElement("div");
      overlay.id = overlayId;
      overlay.setAttribute("aria-hidden", "true");
      overlay.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:9999;transition:background .12s ease;";
      document.body?.appendChild(overlay);
    }
    const layers = [];
    if (warmth > 0) layers.push(`rgba(255, 148, 52, ${(warmth / 100) * 0.42})`);
    if (dim > 0) layers.push(`rgba(0, 0, 0, ${(dim / 100) * 0.72})`);
    overlay.style.background = layers.length === 2
      ? `linear-gradient(${layers[0]}, ${layers[0]}), linear-gradient(${layers[1]}, ${layers[1]})`
      : layers[0];
  } else if (overlay) {
    overlay.remove();
  }

  const typoId = "kt-membership-typo";
  let typoEl = document.getElementById(typoId);
  const typo = TYPOGRAPHY_PRESETS.find((p) => p.id === state.typoPreset);
  const typoAllowed = typo && typo.css && (TIER_ORDER[state.tier] || 0) >= (TIER_ORDER[typo.tier] || 0);
  if (typoAllowed) {
    if (!typoEl) {
      typoEl = document.createElement("style");
      typoEl.id = typoId;
      document.head.appendChild(typoEl);
    }
    typoEl.textContent = typo.css;
  } else if (typoEl) {
    typoEl.remove();
  }

  // Layout radius & width tuner (Plus & Premium)
  const layoutId = "kt-membership-layout";
  let layoutEl = document.getElementById(layoutId);
  const rad = state.tier !== "free" ? Number(state.radiusPx) : NaN;
  const maxW = state.tier !== "free" ? Number(state.maxWidthPx) : NaN;
  if (state.tier !== "free" && (Number.isFinite(rad) && rad !== 8 || Number.isFinite(maxW) && maxW !== 1320)) {
    if (!layoutEl) {
      layoutEl = document.createElement("style");
      layoutEl.id = layoutId;
      document.head.appendChild(layoutEl);
    }
    const r = Number.isFinite(rad) ? Math.max(0, Math.min(20, rad)) : 8;
    const w = Number.isFinite(maxW) ? Math.max(960, Math.min(1600, maxW)) : 1320;
    layoutEl.textContent = `html:root { --r: ${r}px; --r-sm: ${Math.max(0, r - 3)}px; } #view, .topbar-in { max-width: ${w}px; }`;
  } else if (layoutEl) {
    layoutEl.remove();
  }

  root.dataset.ktTier = state.tier;
  root.classList.toggle("kt-member-glow", state.tier === "premium" && !!state.glowAvatar);
  root.classList.toggle("kt-member-shimmer", state.tier === "premium" && !!state.shimmer);
}

export function getActiveFlairGlyph(state = getMembership()) {
  if (state.tier === "free" || !state.flairBadge || state.flairBadge === "none") return "";
  const badge = FLAIR_BADGES.find((b) => b.id === state.flairBadge);
  if (!badge) return "";
  if ((TIER_ORDER[state.tier] || 0) < (TIER_ORDER[badge.tier] || 0)) return "";
  return badge.glyph;
}

// Snapshot vault (Premium perk)
const VAULT_KEY = "kitsune.vaultSnapshots.v1";

export function listSnapshots() {
  const list = readLocal(VAULT_KEY, []);
  return Array.isArray(list) ? list : [];
}

export function createSnapshot(label, payload) {
  const list = listSnapshots();
  const snap = {
    id: `snap-${Date.now().toString(36)}`,
    label: String(label || "").trim().slice(0, 60) || `Snapshot ${new Date().toLocaleDateString()}`,
    createdAt: new Date().toISOString(),
    itemCount: Array.isArray(payload?.items) ? payload.items.length : 0,
    payload,
  };
  const next = [snap, ...list].slice(0, 20);
  writeLocal(VAULT_KEY, next);
  return snap;
}

export function deleteSnapshot(id) {
  const next = listSnapshots().filter((s) => s.id !== id);
  writeLocal(VAULT_KEY, next);
  return next;
}
