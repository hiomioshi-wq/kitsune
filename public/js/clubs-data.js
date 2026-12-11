// Clubs & Club Wars: data, state persistence, reading integration, and tactical war engine.
import { kvGet, kvSet, allProgress, lib, progressPct } from "./store.js";
import { earnCurrency, earnGoldKoban, spendCurrency } from "./currency.js";
import { today, toast, uid } from "./util.js";

const KV_KEY = "clubs.v1";

export const WAR_TERRITORIES = [
  { id: "archive", name: "Great Archive Tower", icon: "🏛️", aura: "+25% Reading Surge when controlled", desc: "High-ground shelves that amplify Reading Surge points." },
  { id: "bridge", name: "Lantern Crossing", icon: "🏮", aura: "+1 Energy on even rounds when controlled", desc: "Central span connecting every district of Foxhold." },
  { id: "harbor", name: "Moonwake Harbor Gate", icon: "⚓", aura: "-15% Rival Raid Damage when controlled", desc: "Sea-wind bastion that guards the club's supply ships." },
];

export const CLUB_MISSIONS = [
  { id: "m_progress", name: "Advance Club Progress", icon: "📈", target: 40, koban: 35, treasury: 25, xp: 40, desc: "Contribute 40+ Progress Points to your club today." },
  { id: "m_war", name: "Banner in the Field", icon: "⚔️", target: 1, koban: 45, treasury: 30, xp: 50, desc: "Complete 1 Club War (win or lose)." },
  { id: "m_surge", name: "Power of the Page", icon: "📚", target: 1, koban: 30, treasury: 20, xp: 35, desc: "Trigger 1 Reading Surge during a Club War." },
  { id: "m_donate", name: "Patron of the Hall", icon: "🪙", target: 20, koban: 25, treasury: 0, xp: 30, desc: "Donate 20+ Koban to your Club Treasury." },
  { id: "m_chat", name: "Rally the Club", icon: "📣", target: 1, koban: 15, treasury: 10, xp: 20, desc: "Post a battle cry on the Club Noticeboard." },
];

export const WAR_TIERS = [
  { id: "skirmish", name: "Quick Skirmish", rounds: 5, energyMax: 6, kobanWin: 65, kobanLoss: 20, xpWin: 90, xpLoss: 35, ratingWin: 18, goldWin: 0, desc: "Fast 5-round clash to test your squad." },
  { id: "ranked", name: "Ranked Club War", rounds: 7, energyMax: 8, kobanWin: 150, kobanLoss: 45, xpWin: 200, xpLoss: 75, ratingWin: 34, goldWin: 0, desc: "Standard 7-round league war for Rating & Koban." },
  { id: "championship", name: "Grand Championship", rounds: 9, energyMax: 10, kobanWin: 280, kobanLoss: 80, xpWin: 360, xpLoss: 120, ratingWin: 60, goldWin: 1, desc: "9-round premier war. Awards a Gold Koban on victory!" },
];

export const WAR_MOVES = [
  { id: "blitz", name: "All-Out Blitz", cost: 1, icon: "⚔️", desc: "Deal strong direct War Points to the selected territory." },
  { id: "fortify", name: "Lantern Shield", cost: 1, icon: "🛡️", desc: "Add territory points and raise a shield against rival counter-attacks." },
  { id: "ambush", name: "Ink Ambush", cost: 2, icon: "🦊", desc: "Pierce shields, deal heavy points, and siphon rival territory control." },
  { id: "rally", name: "Club Rally Cry", cost: 3, icon: "🔥", desc: "Unleash your entire active roster for massive multi-territory points." },
];

export const CLUB_FACILITIES = [
  { id: "hall", name: "Reading Hall", icon: "📚", maxLevel: 5, baseCost: 60, desc: "+1 Max War Energy & +15% Reading Surge power per level." },
  { id: "banner", name: "War Banner", icon: "🚩", maxLevel: 5, baseCost: 75, desc: "+10% Attack & Raid War Points per level." },
  { id: "bastion", name: "Lantern Bastion", icon: "🏯", maxLevel: 5, baseCost: 70, desc: "-10% Rival Counter-Attack damage & +12% Shield strength per level." },
  { id: "vault", name: "Archive Vault", icon: "🪙", maxLevel: 5, baseCost: 90, desc: "+15% Koban & Club XP rewards from Club Wars per level." },
];

export const RECRUITABLE_MEMBERS = [
  { id: "npc-mira", name: "Captain Mira", role: "Vanguard", emblem: "⚓", power: 24, cost: 50, quote: "First to board, last to leave the deck." },
  { id: "npc-rowan", name: "Archivist Rowan", role: "Archivist", emblem: "📜", power: 22, cost: 45, quote: "I've indexed every weak point in their defense." },
  { id: "npc-sasha", name: "Sasha Vance", role: "Tactician", emblem: "🦉", power: 26, cost: 65, quote: "Check the east stairwell before you strike." },
  { id: "npc-hina", name: "Hina Kitsune", role: "Guardian", emblem: "🦊", power: 25, cost: 60, quote: "No rival crosses the lantern gate tonight." },
  { id: "npc-orion", name: "Orion Starfall", role: "Vanguard", emblem: "⚔️", power: 28, cost: 80, quote: "Aim for the highest tower." },
  { id: "npc-lux", name: "Lux", role: "Tactician", emblem: "🕯️", power: 30, cost: 95, quote: "Every club has rules. I just rewrite them." },
  { id: "npc-velvette", name: "Velvette", role: "Vanguard", emblem: "🗡️", power: 31, cost: 100, quote: "Why negotiate when we can flip the table?" },
  { id: "npc-pip", name: "Pip the Courier", role: "Archivist", emblem: "✉️", power: 20, cost: 35, quote: "Fresh dispatches and warm tea on the double!" },
];

export const CLUB_RELICS = [
  { id: "rel_standard", name: "Foxfire Standard", icon: "🚩", cost: 120, desc: "+10% War Points on all Club War moves permanently." },
  { id: "rel_sextant", name: "Moonwake Sextant", icon: "🧭", cost: 140, desc: "+1 extra Reading Surge per day (4/day)." },
  { id: "rel_grimoire", name: "Blackwood Grimoire", icon: "📖", cost: 160, desc: "+15% Club Progress from every contribution." },
  { id: "rel_bell", name: "Sovereign Bell", icon: "🔔", cost: 220, desc: "+1 Starting War Energy & +10% War Koban rewards." },
];

export const CLUB_BOSSES = [
  { id: "boss_leviathan", name: "The Ink Leviathan", emblem: "🐙", maxHp: 450, koban: 90, gold: 0, xp: 140, treasury: 60, prog: 40, desc: "A colossal ink serpent coiled beneath Moonwake Harbor." },
  { id: "boss_automaton", name: "Archivist Automaton", emblem: "🤖", maxHp: 680, koban: 140, gold: 0, xp: 210, treasury: 90, prog: 55, desc: "Clockwork guardian of the forbidden stacks." },
  { id: "boss_ninetail", name: "Astral Nine-Tail", emblem: "🦊", maxHp: 950, koban: 220, gold: 1, xp: 320, treasury: 140, prog: 80, desc: "Apex star-fox spirit. Grants 1 Gold Koban on defeat!" },
];

export const STARTER_CLUBS = [
  {
    id: "club-archivists",
    name: "Lantern Archivists",
    tag: "ARCH",
    emblem: "🏮",
    color: "#f4c44e",
    motto: "Every page turned lights another lantern.",
    specialty: "surge",
    specialtyLabel: "+20% Reading Surge Power",
    level: 3,
    xp: 120,
    rating: 1120,
    wins: 14,
    losses: 5,
    treasury: 180,
    facilities: { hall: 2, banner: 1, bastion: 1, vault: 1 },
    members: [
      { id: "m-rowan", name: "Archivist Rowan", role: "Captain", emblem: "📜", power: 26, active: true },
      { id: "m-satsuki", name: "Satsuki", role: "Archivist", emblem: "📖", power: 22, active: true },
      { id: "m-kenji", name: "Kenji", role: "Guardian", emblem: "🏮", power: 21, active: true },
    ],
  },
  {
    id: "club-corsairs",
    name: "Moonwake Corsairs",
    tag: "WAKE",
    emblem: "⚓",
    color: "#4fe0b5",
    motto: "Ride the midnight tide, claim the harbor.",
    specialty: "attack",
    specialtyLabel: "+20% Raid Attack Points",
    level: 3,
    xp: 90,
    rating: 1150,
    wins: 16,
    losses: 6,
    treasury: 210,
    facilities: { hall: 1, banner: 2, bastion: 1, vault: 1 },
    members: [
      { id: "m-mira", name: "Captain Mira", role: "Captain", emblem: "⚓", power: 28, active: true },
      { id: "m-reef", name: "Reef", role: "Vanguard", emblem: "🌊", power: 24, active: true },
      { id: "m-juno", name: "Juno", role: "Tactician", emblem: "🧭", power: 22, active: true },
    ],
  },
  {
    id: "club-blackwood",
    name: "Blackwood Night Owls",
    tag: "OWL",
    emblem: "🦉",
    color: "#a970ff",
    motto: "After curfew, the east stairwell belongs to us.",
    specialty: "ambush",
    specialtyLabel: "+20% Ink Ambush & Pierce",
    level: 4,
    xp: 140,
    rating: 1210,
    wins: 19,
    losses: 5,
    treasury: 260,
    facilities: { hall: 2, banner: 2, bastion: 1, vault: 2 },
    members: [
      { id: "m-sasha", name: "Sasha Vance", role: "Captain", emblem: "🦉", power: 29, active: true },
      { id: "m-marlowe", name: "Marlowe", role: "Tactician", emblem: "🕯️", power: 25, active: true },
      { id: "m-velvette", name: "Velvette", role: "Vanguard", emblem: "🗡️", power: 27, active: true },
    ],
  },
  {
    id: "club-foxhold",
    name: "Foxhold Hearthkeepers",
    tag: "FOX",
    emblem: "🦊",
    color: "#ff7a59",
    motto: "Warm tea, sharp claws, unbroken gates.",
    specialty: "defense",
    specialtyLabel: "+20% Territory Shield & Defense",
    level: 2,
    xp: 75,
    rating: 1060,
    wins: 10,
    losses: 4,
    treasury: 140,
    facilities: { hall: 1, banner: 1, bastion: 2, vault: 1 },
    members: [
      { id: "m-hina", name: "Hina Kitsune", role: "Captain", emblem: "🦊", power: 25, active: true },
      { id: "m-taro", name: "Taro", role: "Guardian", emblem: "🍵", power: 22, active: true },
      { id: "m-maple", name: "Maple", role: "Archivist", emblem: "🍂", power: 20, active: true },
    ],
  },
  {
    id: "club-starfall",
    name: "Starfall Vanguard",
    tag: "STAR",
    emblem: "⚔️",
    color: "#638cff",
    motto: "Strike first under the astral dome.",
    specialty: "rewards",
    specialtyLabel: "+20% War Koban & XP",
    level: 4,
    xp: 180,
    rating: 1245,
    wins: 22,
    losses: 7,
    treasury: 310,
    facilities: { hall: 2, banner: 2, bastion: 2, vault: 2 },
    members: [
      { id: "m-orion", name: "Orion Starfall", role: "Captain", emblem: "⚔️", power: 30, active: true },
      { id: "m-astra", name: "Astra", role: "Tactician", emblem: "✨", power: 26, active: true },
      { id: "m-lyra", name: "Lyra", role: "Vanguard", emblem: "🌠", power: 25, active: true },
    ],
  },
];

const DEFAULT_STATE = () => ({
  myClubId: null,
  clubs: structuredClone(STARTER_CLUBS),
  activeWar: null,
  warHistory: [],
  trophies: [],
  feed: [
    { id: "f1", author: "Club Herald", text: "Season 1 of Kitsune Club Wars is live! Join a club or found your own to battle for territories.", at: Date.now() - 3600_000 },
  ],
  lastCheckinDay: "",
  readingGoal: { targetPages: 50, claimedDay: "" },
  lastSurgeDay: "",
  surgeUsesToday: 0,
  playerPower: 25,
  lastSyncedReadingScore: 0,
  lastLibraryContribDay: "",
  importedReceipts: [],
  missions: { day: "", progress: {}, claimed: {} },
  bossRaid: null,
  bossesCleared: 0,
  streak: 0,
  lastStreakDay: "",
  lastDividendWeek: "",
  achievementsClaimed: [],
  seasonCup: null,
});

function goalTargetForMilestone(cleared = 0, level = 1) {
  return 100 + cleared * 75 + Math.max(0, level - 1) * 25;
}

function normalizeClub(c) {
  const prog = c.progress || {};
  const cleared = Math.max(0, Number(prog.milestonesCleared) || 0);
  return {
    ...c,
    facilities: { hall: 1, banner: 1, bastion: 1, vault: 1, ...(c.facilities || {}) },
    relics: Array.isArray(c.relics) ? c.relics : [],
    members: Array.isArray(c.members) ? c.members.map((m) => ({ contrib: 0, ...m })) : [],
    progress: {
      current: Math.max(0, Number(prog.current) || 0),
      target: Math.max(50, Number(prog.target) || goalTargetForMilestone(cleared, c.level || 1)),
      milestonesCleared: cleared,
      totalContributed: Math.max(0, Number(prog.totalContributed) || 0),
    },
  };
}

function normalizeState(raw) {
  const base = DEFAULT_STATE();
  if (!raw || typeof raw !== "object") {
    return { ...base, clubs: base.clubs.map(normalizeClub) };
  }
  const clubs = (Array.isArray(raw.clubs) && raw.clubs.length ? raw.clubs : base.clubs).map(normalizeClub);
  const d = today();
  const rawM = raw.missions || {};
  const missions = rawM.day === d
    ? { day: d, progress: rawM.progress || {}, claimed: rawM.claimed || {} }
    : { day: d, progress: {}, claimed: {} };
  return {
    ...base,
    ...raw,
    clubs,
    missions,
    warHistory: Array.isArray(raw.warHistory) ? raw.warHistory : [],
    trophies: Array.isArray(raw.trophies) ? raw.trophies : [],
    feed: Array.isArray(raw.feed) ? raw.feed : base.feed,
    importedReceipts: Array.isArray(raw.importedReceipts) ? raw.importedReceipts : [],
    achievementsClaimed: Array.isArray(raw.achievementsClaimed) ? raw.achievementsClaimed : [],
    readingGoal: { ...base.readingGoal, ...(raw.readingGoal || {}) },
  };
}

function trackMission(st, id, amount = 1) {
  const d = today();
  if (!st.missions || st.missions.day !== d) st.missions = { day: d, progress: {}, claimed: {} };
  st.missions.progress[id] = (st.missions.progress[id] || 0) + amount;
}

export async function loadClubsState() {
  const raw = await kvGet(KV_KEY, null);
  const st = normalizeState(raw);
  if (!raw) await kvSet(KV_KEY, st);
  return st;
}

const clubSyncChan = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel("kitsune.clubs.sync") : null;

export async function saveClubsState(next) {
  const st = normalizeState(next);
  await kvSet(KV_KEY, st);
  try { clubSyncChan?.postMessage({ at: Date.now() }); } catch {}
  return st;
}

export function onClubsSync(fn) {
  if (!clubSyncChan) return () => {};
  const h = () => fn();
  clubSyncChan.addEventListener("message", h);
  return () => clubSyncChan.removeEventListener("message", h);
}

function bumpClubStreak(st) {
  const d = today();
  if (st.lastStreakDay === d) return st.streak || 1;
  const y = new Date();
  y.setDate(y.getDate() - 1);
  const yesterday = today(y);
  st.streak = st.lastStreakDay === yesterday ? (st.streak || 0) + 1 : 1;
  st.lastStreakDay = d;
  return st.streak;
}

export function xpNeededForLevel(lvl) {
  return 100 + Math.max(0, (lvl || 1) - 1) * 75;
}

export function getClub(st, id = st.myClubId) {
  return st.clubs.find((c) => c.id === id) || null;
}

export function getClubPower(club) {
  if (!club) return 0;
  const memberSum = (club.members || [])
    .filter((m) => m.active !== false)
    .reduce((s, m) => s + (Number(m.power) || 15), 0);
  const facSum = Object.values(club.facilities || {}).reduce((s, v) => s + (Number(v) || 0) * 12, 0);
  return memberSum + facSum + (club.level || 1) * 15;
}

function addClubXp(club, amount) {
  club.xp = (club.xp || 0) + Math.max(0, Math.round(amount));
  while (club.xp >= xpNeededForLevel(club.level || 1)) {
    club.xp -= xpNeededForLevel(club.level || 1);
    club.level = (club.level || 1) + 1;
    for (const m of club.members || []) m.power = (m.power || 20) + 2;
  }
}

export async function joinClub(clubId) {
  const st = await loadClubsState();
  if (st.activeWar) return { ok: false, error: "Finish or forfeit your active Club War before switching clubs." };
  const club = getClub(st, clubId);
  if (!club) return { ok: false, error: "Club not found." };

  // Remove player entry from any previous club
  for (const c of st.clubs) {
    c.members = (c.members || []).filter((m) => !m.isPlayer);
  }
  club.members.unshift({
    id: "player-you",
    name: "You (Reader)",
    role: club.custom ? "Leader" : "Vanguard",
    emblem: "🦊",
    power: st.playerPower || 25,
    active: true,
    isPlayer: true,
  });
  st.myClubId = club.id;
  st.feed.unshift({ id: uid("cf_"), author: club.name, text: `You joined [${club.tag}] ${club.name}!`, at: Date.now() });
  st.feed = st.feed.slice(0, 30);
  await saveClubsState(st);
  toast(`Joined ${club.emblem} ${club.name}!`);
  return { ok: true, state: st };
}

export async function createCustomClub({ name, tag, emblem, color, motto, specialty }) {
  const cleanName = String(name || "").trim().slice(0, 32);
  const cleanTag = String(tag || "CLUB").trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4) || "CLUB";
  if (cleanName.length < 3) return { ok: false, error: "Club name must be at least 3 characters." };
  const st = await loadClubsState();
  if (st.activeWar) return { ok: false, error: "Finish your active Club War first." };

  const specMap = {
    surge: "+20% Reading Surge Power",
    attack: "+20% Raid Attack Points",
    ambush: "+20% Ink Ambush & Pierce",
    defense: "+20% Territory Shield & Defense",
    rewards: "+20% War Koban & XP",
  };

  for (const c of st.clubs) {
    c.members = (c.members || []).filter((m) => !m.isPlayer);
  }

  const newClub = {
    id: uid("club_"),
    name: cleanName,
    tag: cleanTag,
    emblem: emblem || "🦊",
    color: color || "#ff7a59",
    motto: String(motto || "Read hard, fight fair.").trim().slice(0, 80),
    specialty: specialty || "attack",
    specialtyLabel: specMap[specialty] || specMap.attack,
    level: 1,
    xp: 0,
    rating: 1000,
    wins: 0,
    losses: 0,
    treasury: 50,
    custom: true,
    facilities: { hall: 1, banner: 1, bastion: 1, vault: 1 },
    members: [
      { id: "player-you", name: "You (Founder)", role: "Captain", emblem: "🦊", power: st.playerPower || 25, active: true, isPlayer: true },
      { id: "m-kit", name: "Kit", role: "Guardian", emblem: "🏮", power: 20, active: true },
    ],
  };

  st.clubs.unshift(newClub);
  st.myClubId = newClub.id;
  st.feed.unshift({ id: uid("cf_"), author: newClub.name, text: `Founded new club [${newClub.tag}] ${newClub.name}!`, at: Date.now() });
  st.feed = st.feed.slice(0, 30);
  await saveClubsState(st);
  toast(`Founded ${newClub.emblem} ${newClub.name}!`);
  return { ok: true, state: st, club: newClub };
}

export async function leaveClub() {
  const st = await loadClubsState();
  if (st.activeWar) return { ok: false, error: "Finish or forfeit your active Club War first." };
  for (const c of st.clubs) {
    c.members = (c.members || []).filter((m) => !m.isPlayer);
  }
  st.myClubId = null;
  await saveClubsState(st);
  toast("Left your club.");
  return { ok: true, state: st };
}

export async function donateKobanToClub(amount = 25) {
  const n = Math.max(5, Math.floor(Number(amount) || 0));
  const st = await loadClubsState();
  const club = getClub(st);
  if (!club) return { ok: false, error: "Join a club first." };
  const res = await spendCurrency(n, `Club Donation (${club.name})`);
  if (!res.ok) return res;
  club.treasury = (club.treasury || 0) + n;
  addClubXp(club, Math.round(n * 0.8));
  st.playerPower = (st.playerPower || 25) + 1;
  const p = club.members.find((m) => m.isPlayer);
  if (p) p.power = st.playerPower;
  st.feed.unshift({ id: uid("cf_"), author: "You", text: `Donated ${n} Koban to ${club.name}'s Treasury (+${Math.round(n * 0.8)} Club XP).`, at: Date.now() });
  st.feed = st.feed.slice(0, 30);
  trackMission(st, "m_donate", n);
  await saveClubsState(st);
  toast(`Donated ${n} Koban to ${club.name}!`);
  return { ok: true, state: st };
}

export async function upgradeFacility(facId) {
  const st = await loadClubsState();
  const club = getClub(st);
  if (!club) return { ok: false, error: "Join a club first." };
  const fac = CLUB_FACILITIES.find((f) => f.id === facId);
  if (!fac) return { ok: false, error: "Facility not found." };
  const cur = club.facilities?.[facId] || 1;
  if (cur >= fac.maxLevel) return { ok: false, error: `${fac.name} is already max level.` };
  const cost = fac.baseCost * cur;
  if ((club.treasury || 0) < cost) return { ok: false, error: `Club Treasury needs ${cost - (club.treasury || 0)} more Koban.` };
  club.treasury -= cost;
  club.facilities[facId] = cur + 1;
  addClubXp(club, 40 * cur);
  st.feed.unshift({ id: uid("cf_"), author: club.name, text: `Upgraded ${fac.name} to Lv.${cur + 1}!`, at: Date.now() });
  st.feed = st.feed.slice(0, 30);
  await saveClubsState(st);
  toast(`${fac.name} upgraded to Lv.${cur + 1}!`);
  return { ok: true, state: st };
}

export async function recruitMember(npcId) {
  const st = await loadClubsState();
  const club = getClub(st);
  if (!club) return { ok: false, error: "Join a club first." };
  const tpl = RECRUITABLE_MEMBERS.find((m) => m.id === npcId);
  if (!tpl) return { ok: false, error: "Recruit not found." };
  if (club.members.some((m) => m.id === npcId || m.name === tpl.name)) {
    return { ok: false, error: `${tpl.name} is already in your club.` };
  }
  const res = await spendCurrency(tpl.cost, `Recruit ${tpl.name} to ${club.name}`);
  if (!res.ok) return res;
  club.members.push({ ...tpl, active: true });
  st.feed.unshift({ id: uid("cf_"), author: club.name, text: `Recruited ${tpl.emblem} ${tpl.name} (${tpl.role}, ${tpl.power} PWR)!`, at: Date.now() });
  st.feed = st.feed.slice(0, 30);
  await saveClubsState(st);
  toast(`${tpl.name} joined ${club.name}!`);
  return { ok: true, state: st };
}

export async function postClubMessage(text) {
  const clean = String(text || "").trim().slice(0, 160);
  if (!clean) return { ok: false, error: "Write a message first." };
  const st = await loadClubsState();
  const club = getClub(st);
  st.feed.unshift({ id: uid("cf_"), author: club ? `[${club.tag}] You` : "Reader", text: clean, at: Date.now() });
  st.feed = st.feed.slice(0, 30);
  trackMission(st, "m_chat", 1);
  await saveClubsState(st);
  return { ok: true, state: st };
}

export async function claimDailyCheckin() {
  const st = await loadClubsState();
  const club = getClub(st);
  if (!club) return { ok: false, error: "Join a club first." };
  const d = today();
  if (st.lastCheckinDay === d) return { ok: false, error: "Already checked in today." };
  st.lastCheckinDay = d;
  const streak = bumpClubStreak(st);
  addClubXp(club, 35);
  club.treasury = (club.treasury || 0) + 15;
  await earnCurrency(20, "Club Daily Check-In");
  st.feed.unshift({ id: uid("cf_"), author: club.name, text: `Daily check-in complete! +20 Koban, +15 Club Treasury, +35 Club XP.`, at: Date.now() });
  st.feed = st.feed.slice(0, 30);
  await saveClubsState(st);
  return { ok: true, state: st };
}

export async function getReadingStatsSummary() {
  const P = await allProgress();
  let totalPct = 0;
  let activeCount = 0;
  let completedCount = 0;
  for (const it of lib.items) {
    const p = P[it.id];
    const pct = progressPct(p);
    if (it.status === "completed" || pct >= 100) completedCount++;
    else if (pct > 0) activeCount++;
    totalPct += pct;
  }
  return {
    booksInLibrary: lib.items.length,
    activeCount,
    completedCount,
    readingScore: Math.max(10, Math.round(totalPct / 10) + completedCount * 15 + activeCount * 5),
  };
}

export async function startClubWar({ tierId = "ranked", rivalId }) {
  const st = await loadClubsState();
  const club = getClub(st);
  if (!club) return { ok: false, error: "Join or create a club first." };
  if (st.activeWar) return { ok: false, error: "A Club War is already in progress." };
  const tier = WAR_TIERS.find((t) => t.id === tierId) || WAR_TIERS[1];
  const rivals = st.clubs.filter((c) => c.id !== club.id);
  const rival = rivals.find((c) => c.id === rivalId) || rivals[0];
  if (!rival) return { ok: false, error: "No rival club available." };

  const hallLv = club.facilities?.hall || 1;
  const bellBonus = (club.relics || []).includes("rel_bell") ? 1 : 0;
  const maxEnergy = tier.energyMax + Math.max(0, hallLv - 1) + bellBonus;

  st.activeWar = {
    id: uid("war_"),
    tierId: tier.id,
    tierName: tier.name,
    roundsTotal: tier.rounds,
    round: 1,
    energy: maxEnergy,
    maxEnergy,
    myClubId: club.id,
    rivalClubId: rival.id,
    myScore: 0,
    rivalScore: 0,
    bannerBuff: false,
    smokeActive: false,
    usedSmoke: false,
    usedFlare: false,
    mvpPts: {},
    selectedTerritory: "bridge",
    finished: false,
    winner: null,
    rewardClaimed: false,
    territories: WAR_TERRITORIES.map((t) => ({
      id: t.id,
      name: t.name,
      icon: t.icon,
      myPts: 25,
      rivalPts: 25,
      shield: 0,
    })),
    log: [
      `⚔️ ${club.emblem} ${club.name} declared a ${tier.name} against ${rival.emblem} ${rival.name}!`,
    ],
  };

  await saveClubsState(st);
  toast(`Club War started vs ${rival.name}!`);
  return { ok: true, state: st };
}

function resolveRivalTurn(war, club, rival) {
  if (war.smokeActive) {
    war.smokeActive = false;
    war.log.unshift(`💨 Smoke Bomb! ${rival.emblem} ${rival.name}'s counter-attack missed completely!`);
    return;
  }
  const bastionLv = club.facilities?.bastion || 1;
  const harbor = war.territories.find((t) => t.id === "harbor");
  const harborAura = harbor && harbor.myPts > harbor.rivalPts ? 0.85 : 1;
  const defMult = Math.max(0.5, (1 - (bastionLv - 1) * 0.08 - (club.specialty === "defense" ? 0.12 : 0)) * harborAura);
  const rivalPow = getClubPower(rival);
  const target = war.territories[Math.floor(Math.random() * war.territories.length)];
  const rawHit = Math.round((16 + (rivalPow / 8) + Math.random() * 14) * defMult);
  const absorbed = Math.min(target.shield || 0, rawHit);
  target.shield = Math.max(0, (target.shield || 0) - absorbed);
  const finalHit = Math.max(4, rawHit - absorbed);
  target.rivalPts += finalHit;
  war.rivalScore += finalHit;
  war.log.unshift(
    absorbed > 0
      ? `🛡️ ${rival.emblem} ${rival.name} struck ${target.name} for ${finalHit} pts (${absorbed} blocked by Lantern Shield!).`
      : `💥 ${rival.emblem} ${rival.name} raided ${target.name} for +${finalHit} pts!`
  );
}

function finalizeWarIfDone(war, club, rival) {
  if (war.round <= war.roundsTotal) return;
  war.finished = true;
  let myTerritories = 0;
  let rivalTerritories = 0;
  for (const t of war.territories) {
    if (t.myPts >= t.rivalPts) myTerritories++;
    else rivalTerritories++;
  }
  const myTotal = war.myScore + myTerritories * 25;
  const rivalTotal = war.rivalScore + rivalTerritories * 25;
  war.myScore = myTotal;
  war.rivalScore = rivalTotal;
  war.winner = myTotal >= rivalTotal ? "me" : "rival";
  war.log.unshift(
    war.winner === "me"
      ? `🏆 VICTORY! ${club.name} won ${myTerritories}/3 territories (${myTotal} vs ${rivalTotal})!`
      : `💀 DEFEAT! ${rival.name} took the war (${rivalTotal} vs ${myTotal}). Regroup and strike back!`
  );
}

export async function executeWarAction(moveId, territoryId) {
  const st = await loadClubsState();
  const war = st.activeWar;
  if (!war || war.finished) return { ok: false, error: "No active war." };
  const move = WAR_MOVES.find((m) => m.id === moveId);
  if (!move) return { ok: false, error: "Invalid move." };
  if (war.energy < move.cost) return { ok: false, error: `Need ${move.cost} War Energy (use Reading Surge or advance).` };

  const club = getClub(st, war.myClubId);
  const rival = getClub(st, war.rivalClubId);
  const target = war.territories.find((t) => t.id === (territoryId || war.selectedTerritory)) || war.territories[0];
  war.selectedTerritory = target.id;

  const clubPow = getClubPower(club);
  const bannerLv = club.facilities?.banner || 1;
  const bastionLv = club.facilities?.bastion || 1;
  const relicAtk = (club.relics || []).includes("rel_standard") ? 0.1 : 0;
  const atkMult = 1 + (bannerLv - 1) * 0.1 + (club.specialty === "attack" ? 0.2 : 0) + (war.bannerBuff ? 0.25 : 0) + relicAtk;

  const activeSquad = (club.members || []).filter((m) => m.active !== false);
  const striker = activeSquad.length ? activeSquad[Math.floor(Math.random() * activeSquad.length)] : null;
  const prevScore = war.myScore;

  war.energy -= move.cost;

  if (move.id === "blitz") {
    const pts = Math.round((20 + clubPow / 7 + Math.random() * 14) * atkMult);
    target.myPts += pts;
    war.myScore += pts;
    war.log.unshift(`⚔️ All-Out Blitz on ${target.name}: +${pts} War Points!`);
  } else if (move.id === "fortify") {
    const defBonus = 1 + (bastionLv - 1) * 0.12 + (club.specialty === "defense" ? 0.2 : 0);
    const pts = Math.round((14 + clubPow / 10) * atkMult);
    const shield = Math.round(18 * defBonus);
    target.myPts += pts;
    target.shield = (target.shield || 0) + shield;
    war.myScore += pts;
    war.log.unshift(`🛡️ Lantern Shield on ${target.name}: +${pts} pts & +${shield} Shield!`);
  } else if (move.id === "ambush") {
    const ambMult = atkMult * (club.specialty === "ambush" ? 1.2 : 1);
    const pts = Math.round((26 + clubPow / 6 + Math.random() * 12) * ambMult);
    const steal = Math.min(12, Math.max(0, target.rivalPts - 5));
    target.myPts += pts + steal;
    target.rivalPts -= steal;
    war.myScore += pts + steal;
    war.rivalScore = Math.max(0, war.rivalScore - steal);
    war.log.unshift(`🦊 Ink Ambush at ${target.name}: +${pts} pts & siphoned ${steal} rival pts!`);
  } else if (move.id === "rally") {
    const totalPts = Math.round((18 + clubPow / 6) * atkMult);
    for (const t of war.territories) t.myPts += totalPts;
    war.myScore += totalPts * war.territories.length;
    war.log.unshift(`🔥 CLUB RALLY CRY! +${totalPts} pts across ALL 3 territories (+${totalPts * 3} total)!`);
  }

  const gained = Math.max(0, war.myScore - prevScore);
  if (striker && gained > 0) {
    war.mvpPts = war.mvpPts || {};
    war.mvpPts[striker.name] = (war.mvpPts[striker.name] || 0) + gained;
  }

  resolveRivalTurn(war, club, rival);
  war.round += 1;
  const bridge = war.territories.find((t) => t.id === "bridge");
  const bridgeBonus = bridge && bridge.myPts > bridge.rivalPts && war.round % 2 === 0 ? 1 : 0;
  war.energy = Math.min(war.maxEnergy, war.energy + 1 + bridgeBonus);
  if (bridgeBonus) war.log.unshift("🏮 Lantern Crossing Aura: +1 bonus War Energy!");
  finalizeWarIfDone(war, club, rival);
  war.log = war.log.slice(0, 24);

  await saveClubsState(st);
  return { ok: true, state: st };
}

export async function triggerReadingSurge() {
  const st = await loadClubsState();
  const war = st.activeWar;
  if (!war || war.finished) return { ok: false, error: "Start a Club War first to unleash a Reading Surge." };
  const d = today();
  if (st.lastSurgeDay !== d) {
    st.lastSurgeDay = d;
    st.surgeUsesToday = 0;
  }
  const club = getClub(st, war.myClubId);
  const maxSurges = (club?.relics || []).includes("rel_sextant") ? 4 : 3;
  if (st.surgeUsesToday >= maxSurges) return { ok: false, error: `You've used all ${maxSurges} Reading Surges for today!` };
  const summary = await getReadingStatsSummary();
  const hallLv = club.facilities?.hall || 1;
  const mult = 1 + (hallLv - 1) * 0.15 + (club.specialty === "surge" ? 0.2 : 0);
  const target = war.territories.find((t) => t.id === war.selectedTerritory) || war.territories[0];
  const archive = war.territories.find((t) => t.id === "archive");
  const archiveAura = archive && archive.myPts > archive.rivalPts ? 1.25 : 1;
  const bonus = Math.round((18 + Math.min(40, summary.readingScore / 4)) * mult * archiveAura * (target.id === "archive" ? 1.15 : 1));

  target.myPts += bonus;
  war.myScore += bonus;
  war.energy = Math.min(war.maxEnergy, war.energy + 2);
  st.surgeUsesToday += 1;
  trackMission(st, "m_surge", 1);
  war.log.unshift(`📚 Reading Surge (${summary.booksInLibrary} books)! +${bonus} pts to ${target.name} & +2 War Energy!`);
  war.log = war.log.slice(0, 24);

  await saveClubsState(st);
  toast(`Reading Surge! +${bonus} War Points & +2 Energy`);
  return { ok: true, state: st };
}

export async function activateWarBannerBuff() {
  const st = await loadClubsState();
  const war = st.activeWar;
  if (!war || war.finished) return { ok: false, error: "No active war." };
  if (war.bannerBuff) return { ok: false, error: "War Banner Boost is already active." };
  const res = await spendCurrency(35, "Club War Banner Boost");
  if (!res.ok) return res;
  war.bannerBuff = true;
  war.log.unshift("🚩 War Banner raised! +25% War Points for the rest of this war.");
  await saveClubsState(st);
  toast("War Banner active (+25% points)!");
  return { ok: true, state: st };
}

export async function claimWarRewards() {
  const st = await loadClubsState();
  const war = st.activeWar;
  if (!war || !war.finished || war.rewardClaimed) return { ok: false, error: "No unclaimed war rewards." };

  const club = getClub(st, war.myClubId);
  const rival = getClub(st, war.rivalClubId);
  const tier = WAR_TIERS.find((t) => t.id === war.tierId) || WAR_TIERS[1];
  const vaultLv = club.facilities?.vault || 1;
  const bellRew = (club.relics || []).includes("rel_bell") ? 0.1 : 0;
  const rewMult = 1 + (vaultLv - 1) * 0.15 + (club.specialty === "rewards" ? 0.2 : 0) + bellRew;
  const won = war.winner === "me";

  const koban = Math.round((won ? tier.kobanWin : tier.kobanLoss) * rewMult);
  const xp = Math.round((won ? tier.xpWin : tier.xpLoss) * rewMult);
  const gold = won ? tier.goldWin : 0;

  if (won) {
    club.wins = (club.wins || 0) + 1;
    club.rating = (club.rating || 1000) + tier.ratingWin;
    if (rival) {
      rival.losses = (rival.losses || 0) + 1;
      rival.rating = Math.max(800, (rival.rating || 1000) - Math.round(tier.ratingWin * 0.5));
    }
    st.trophies.unshift({
      id: uid("tr_"),
      name: `${tier.name} Victor`,
      emblem: tier.id === "championship" ? "👑" : tier.id === "ranked" ? "🏆" : "🎖️",
      vs: rival?.name || "Rival Club",
      score: `${war.myScore} – ${war.rivalScore}`,
      at: Date.now(),
    });
    st.trophies = st.trophies.slice(0, 20);
  } else {
    club.losses = (club.losses || 0) + 1;
    club.rating = Math.max(800, (club.rating || 1000) - Math.round(tier.ratingWin * 0.4));
    if (rival) {
      rival.wins = (rival.wins || 0) + 1;
      rival.rating = (rival.rating || 1000) + Math.round(tier.ratingWin * 0.5);
    }
  }

  addClubXp(club, xp);
  club.treasury = (club.treasury || 0) + Math.round(koban * 0.35);
  const warProgPts = won ? 35 : 15;
  await applyClubProgress(st, club, warProgPts, "Club War", "You (Reader)");
  trackMission(st, "m_war", 1);

  await earnCurrency(koban, `Club War ${won ? "Victory" : "Participation"} (${tier.name})`);
  if (gold > 0) await earnGoldKoban(gold, `Grand Championship Victory (${club.name})`);

  const mvp = getWarMvp(war, club);
  st.warHistory.unshift({
    id: war.id,
    tierName: tier.name,
    myClub: club.name,
    myEmblem: club.emblem,
    rivalClub: rival?.name || "Rival",
    rivalEmblem: rival?.emblem || "⚔️",
    myScore: war.myScore,
    rivalScore: war.rivalScore,
    won,
    koban,
    gold,
    xp,
    mvp: mvp ? `${mvp.name} (${mvp.pts} pts)` : "",
    at: Date.now(),
  });
  st.warHistory = st.warHistory.slice(0, 25);
  st.feed.unshift({
    id: uid("cf_"),
    author: club.name,
    text: `${won ? "🏆 Won" : "⚔️ Fought"} ${tier.name} vs ${rival?.name || "Rival"} (${war.myScore}–${war.rivalScore})! Earned +${koban} Koban & +${xp} Club XP.`,
    at: Date.now(),
  });
  st.feed = st.feed.slice(0, 30);
  st.activeWar = null;
  simulateLeagueRound(st, club.id, rival?.id);

  await saveClubsState(st);
  return { ok: true, state: st, rewards: { won, koban, gold, xp } };
}

function simulateLeagueRound(st, myClubId, rivalId) {
  const others = st.clubs.filter((c) => c.id !== myClubId && c.id !== rivalId);
  if (others.length < 2) return;
  const a = others[Math.floor(Math.random() * others.length)];
  const bPool = others.filter((c) => c.id !== a.id);
  const b = bPool[Math.floor(Math.random() * bPool.length)];
  if (!a || !b) return;
  const rollA = getClubPower(a) * (0.85 + Math.random() * 0.3);
  const rollB = getClubPower(b) * (0.85 + Math.random() * 0.3);
  const [win, lose] = rollA >= rollB ? [a, b] : [b, a];
  win.wins = (win.wins || 0) + 1;
  win.rating = (win.rating || 1000) + 14;
  lose.losses = (lose.losses || 0) + 1;
  lose.rating = Math.max(800, (lose.rating || 1000) - 10);
  st.feed.unshift({
    id: uid("cf_"),
    author: "League Wire",
    text: `${win.emblem} [${win.tag}] defeated ${lose.emblem} [${lose.tag}] in a League Skirmish!`,
    at: Date.now(),
  });
  st.feed = st.feed.slice(0, 30);
}

export async function applyP2pWarSupport(fromName = "Clubmate") {
  const st = await loadClubsState();
  const war = st.activeWar;
  if (!war || war.finished) return { ok: false, error: "No active Club War to support." };
  const target = war.territories.find((t) => t.id === war.selectedTerritory) || war.territories[0];
  target.myPts += 15;
  war.myScore += 15;
  war.energy = Math.min(war.maxEnergy + 2, war.energy + 1);
  war.log.unshift(`🤝 P2P Support from ${fromName}: +15 pts to ${target.name} & +1 Energy!`);
  war.log = war.log.slice(0, 24);
  await saveClubsState(st);
  toast(`P2P War Support from ${fromName}: +15 pts & +1 Energy!`);
  return { ok: true, state: st };
}

export async function forfeitWar() {
  const st = await loadClubsState();
  if (!st.activeWar) return { ok: false, error: "No active war." };
  st.activeWar = null;
  await saveClubsState(st);
  toast("Club War forfeited.");
  return { ok: true, state: st };
}

// ---------- Invite Links & Club Progress Contributions ----------

const b64url = {
  enc(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = "";
    for (const b of bytes) bin += String.fromCharCode(b);
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  },
  dec(tok) {
    let s = String(tok || "").trim().replace(/-/g, "+").replace(/_/g, "/");
    s += "=".repeat((4 - (s.length % 4)) % 4);
    const bin = atob(s);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  },
};

export function encodeClubInvite(club, inviter = "A Kitsune Reader") {
  if (!club) return "";
  const payload = {
    v: 1,
    id: club.id,
    name: club.name,
    tag: club.tag,
    emblem: club.emblem,
    color: club.color,
    motto: club.motto,
    specialty: club.specialty,
    specialtyLabel: club.specialtyLabel,
    level: club.level || 1,
    xp: club.xp || 0,
    rating: club.rating || 1000,
    wins: club.wins || 0,
    losses: club.losses || 0,
    treasury: club.treasury || 0,
    custom: !!club.custom,
    facilities: club.facilities || { hall: 1, banner: 1, bastion: 1, vault: 1 },
    progress: club.progress || { current: 0, target: 100, milestonesCleared: 0, totalContributed: 0 },
    members: (club.members || []).filter((m) => !m.isPlayer).slice(0, 12),
    inviter: String(inviter || "A Kitsune Reader").slice(0, 28),
  };
  return b64url.enc(JSON.stringify(payload));
}

export function clubInviteUrl(club, inviter) {
  const token = encodeClubInvite(club, inviter);
  return `${location.origin}/#clubs/join/${token}`;
}

export function decodeClubInvite(rawInput) {
  let s = String(rawInput || "").trim();
  if (!s) return null;
  const hashIdx = s.indexOf("#clubs/join/");
  if (hashIdx >= 0) s = s.slice(hashIdx + "#clubs/join/".length).split(/[?#]/)[0];
  else if (s.startsWith("clubs/join/")) s = s.slice("clubs/join/".length).split(/[?#]/)[0];

  const starter = STARTER_CLUBS.find((c) => c.id === s || c.tag.toLowerCase() === s.toLowerCase());
  if (starter) return { ...structuredClone(starter), inviter: "Club Directory" };

  try {
    const obj = JSON.parse(b64url.dec(s));
    if (!obj || !obj.id || !obj.name) return null;
    return normalizeClub(obj);
  } catch {
    return null;
  }
}

export function encodeProgressReceipt({ clubId, clubName, memberName, amount, note }) {
  const payload = {
    v: 1,
    rid: uid("pr_"),
    clubId,
    clubName,
    memberName: String(memberName || "Clubmate").slice(0, 28),
    amount: Math.max(1, Math.round(Number(amount) || 0)),
    note: String(note || "").slice(0, 80),
    at: Date.now(),
  };
  return b64url.enc(JSON.stringify(payload));
}

export function progressReceiptUrl(data) {
  return `${location.origin}/#clubs/sync/${encodeProgressReceipt(data)}`;
}

export function decodeProgressReceipt(rawInput) {
  let s = String(rawInput || "").trim();
  if (!s) return null;
  const idx = s.indexOf("#clubs/sync/");
  if (idx >= 0) s = s.slice(idx + "#clubs/sync/".length).split(/[?#]/)[0];
  try {
    const obj = JSON.parse(b64url.dec(s));
    if (!obj || !obj.rid || !obj.clubId || !(obj.amount > 0)) return null;
    return obj;
  } catch {
    return null;
  }
}

export async function joinClubFromInvite(inviteData, playerName = "You (Reader)") {
  if (!inviteData || !inviteData.id) return { ok: false, error: "Invalid club invite link." };
  const st = await loadClubsState();
  if (st.activeWar) return { ok: false, error: "Finish or forfeit your active Club War before joining via invite." };

  for (const c of st.clubs) {
    c.members = (c.members || []).filter((m) => !m.isPlayer);
  }

  let target = st.clubs.find((c) => c.id === inviteData.id);
  if (!target) {
    target = normalizeClub({
      ...inviteData,
      members: (inviteData.members || []).filter((m) => !m.isPlayer),
    });
    st.clubs.unshift(target);
  } else {
    target.level = Math.max(target.level || 1, inviteData.level || 1);
    target.rating = Math.max(target.rating || 1000, inviteData.rating || 1000);
    if ((inviteData.progress?.totalContributed || 0) > (target.progress?.totalContributed || 0)) {
      target.progress = { ...target.progress, ...inviteData.progress };
    }
  }

  target.members.unshift({
    id: "player-you",
    name: String(playerName || "You (Reader)").trim().slice(0, 28) || "You (Reader)",
    role: "Vanguard",
    emblem: "🦊",
    power: st.playerPower || 25,
    active: true,
    isPlayer: true,
    contrib: 0,
  });

  st.myClubId = target.id;
  st.feed.unshift({
    id: uid("cf_"),
    author: target.name,
    text: `Joined [${target.tag}] ${target.name} via invite link${inviteData.inviter ? ` from ${inviteData.inviter}` : ""}!`,
    at: Date.now(),
  });
  st.feed = st.feed.slice(0, 30);
  await saveClubsState(st);
  toast(`Joined ${target.emblem} ${target.name} via invite link!`);
  return { ok: true, state: st, club: target };
}

async function applyClubProgress(st, club, amount, sourceLabel, contributorName = "You") {
  bumpClubStreak(st);
  const grimBonus = (club.relics || []).includes("rel_grimoire") ? 1.15 : 1;
  const streakBonus = 1 + Math.min(0.5, Math.max(0, (st.streak || 1) - 1) * 0.05);
  const pts = Math.max(1, Math.round((Number(amount) || 0) * grimBonus * streakBonus));
  if (!club.progress) club.progress = { current: 0, target: goalTargetForMilestone(0, club.level || 1), milestonesCleared: 0, totalContributed: 0 };
  club.progress.current += pts;
  club.progress.totalContributed = (club.progress.totalContributed || 0) + pts;

  const member = club.members.find((m) => m.isPlayer) || club.members.find((m) => m.name === contributorName);
  if (member) member.contrib = (member.contrib || 0) + pts;

  let clearedNow = 0;
  while (club.progress.current >= club.progress.target) {
    club.progress.current -= club.progress.target;
    club.progress.milestonesCleared = (club.progress.milestonesCleared || 0) + 1;
    club.progress.target = goalTargetForMilestone(club.progress.milestonesCleared, club.level || 1);
    club.treasury = (club.treasury || 0) + 40;
    addClubXp(club, 60);
    clearedNow += 1;
  }

  addClubXp(club, Math.max(5, Math.round(pts * 0.4)));
  trackMission(st, "m_progress", pts);

  if (clearedNow > 0) {
    const kobanBonus = clearedNow * 50;
    await earnCurrency(kobanBonus, `Club Progress Milestone (${club.name})`);
    st.feed.unshift({
      id: uid("cf_"),
      author: club.name,
      text: `🎉 Club Milestone #${club.progress.milestonesCleared} cleared! +${kobanBonus} Koban, +${clearedNow * 40} Treasury & +${clearedNow * 60} Club XP!`,
      at: Date.now(),
    });
  } else {
    st.feed.unshift({
      id: uid("cf_"),
      author: contributorName,
      text: `Contributed +${pts} Progress (${sourceLabel}) → ${club.progress.current}/${club.progress.target}`,
      at: Date.now(),
    });
  }
  st.feed = st.feed.slice(0, 30);
  return { pts, clearedNow };
}

export async function contributeClubProgress({ amount = 15, source = "Reading Log", note = "" } = {}) {
  const st = await loadClubsState();
  const club = getClub(st);
  if (!club) return { ok: false, error: "Join a club first to contribute progress." };
  const pts = Math.max(1, Math.min(500, Math.round(Number(amount) || 0)));
  const me = club.members.find((m) => m.isPlayer);
  const label = note ? `${source}: ${note}` : source;
  const { clearedNow } = await applyClubProgress(st, club, pts, label, me?.name || "You");

  const receiptToken = encodeProgressReceipt({
    clubId: club.id,
    clubName: club.name,
    memberName: me?.name || "Clubmate",
    amount: pts,
    note: label,
  });

  await saveClubsState(st);
  toast(`+${pts} Club Progress contributed!${clearedNow ? ` (${clearedNow} Milestone cleared!)` : ""}`);
  return { ok: true, state: st, pts, clearedNow, receiptToken };
}

export async function syncLibraryProgressToClub() {
  const st = await loadClubsState();
  const club = getClub(st);
  if (!club) return { ok: false, error: "Join a club first." };
  const summary = await getReadingStatsSummary();
  const delta = Math.max(0, summary.readingScore - (st.lastSyncedReadingScore || 0));
  const d = today();
  let pts = delta;
  if (pts <= 0) {
    if (st.lastLibraryContribDay === d) {
      return { ok: false, error: "No new library reading progress since your last sync today. Read a few pages or log pages manually!" };
    }
    pts = Math.max(8, Math.min(25, Math.round(summary.readingScore * 0.25)));
  }
  st.lastSyncedReadingScore = Math.max(st.lastSyncedReadingScore || 0, summary.readingScore);
  st.lastLibraryContribDay = d;

  const me = club.members.find((m) => m.isPlayer);
  const { clearedNow } = await applyClubProgress(st, club, pts, `Library Sync (${summary.booksInLibrary} books)`, me?.name || "You");
  const receiptToken = encodeProgressReceipt({
    clubId: club.id,
    clubName: club.name,
    memberName: me?.name || "Clubmate",
    amount: pts,
    note: "Library Reading Sync",
  });
  await saveClubsState(st);
  toast(`Synced +${pts} reading progress to ${club.name}!`);
  return { ok: true, state: st, pts, clearedNow, receiptToken };
}

export async function importProgressReceipt(receipt) {
  if (!receipt || !receipt.rid) return { ok: false, error: "Invalid progress link." };
  const st = await loadClubsState();
  if (st.importedReceipts.includes(receipt.rid)) {
    return { ok: false, error: "This progress contribution link was already applied." };
  }
  const club = getClub(st, receipt.clubId) || getClub(st);
  if (!club) return { ok: false, error: "Join that club first to apply a clubmate's progress." };

  st.importedReceipts = [receipt.rid, ...st.importedReceipts].slice(0, 100);
  let mate = club.members.find((m) => m.name === receipt.memberName && !m.isPlayer);
  if (!mate) {
    mate = { id: uid("mate_"), name: receipt.memberName || "Clubmate", role: "Ally", emblem: "📖", power: 22, active: true, contrib: 0 };
    club.members.push(mate);
  }
  const { clearedNow } = await applyClubProgress(st, club, receipt.amount, receipt.note || "Clubmate Link", mate.name);
  await saveClubsState(st);
  toast(`Applied +${receipt.amount} progress from ${mate.name}!`);
  return { ok: true, state: st, clearedNow };
}

export async function claimClubMission(missionId) {
  const st = await loadClubsState();
  const club = getClub(st);
  if (!club) return { ok: false, error: "Join a club first." };
  const m = CLUB_MISSIONS.find((x) => x.id === missionId);
  if (!m) return { ok: false, error: "Mission not found." };
  const prog = st.missions?.progress?.[missionId] || 0;
  if (prog < m.target) return { ok: false, error: `Progress ${prog}/${m.target} — not complete yet.` };
  if (st.missions?.claimed?.[missionId]) return { ok: false, error: "Mission already claimed today." };

  st.missions.claimed[missionId] = true;
  if (m.treasury) club.treasury = (club.treasury || 0) + m.treasury;
  if (m.xp) addClubXp(club, m.xp);
  await earnCurrency(m.koban, `Club Mission: ${m.name}`);
  st.feed.unshift({
    id: uid("cf_"),
    author: club.name,
    text: `✅ Mission Complete (${m.name}): +${m.koban} Koban${m.treasury ? `, +${m.treasury} Treasury` : ""}, +${m.xp} Club XP!`,
    at: Date.now(),
  });
  st.feed = st.feed.slice(0, 30);
  await saveClubsState(st);
  return { ok: true, state: st };
}

export async function toggleMemberActive(memberId) {
  const st = await loadClubsState();
  const club = getClub(st);
  if (!club) return { ok: false, error: "Join a club first." };
  const mem = club.members.find((m) => m.id === memberId);
  if (!mem) return { ok: false, error: "Member not found." };
  const activeCount = club.members.filter((m) => m.active !== false).length;
  if (mem.active !== false) {
    if (activeCount <= 1) return { ok: false, error: "Keep at least 1 active fighter in your War Squad." };
    mem.active = false;
  } else {
    if (activeCount >= 4) return { ok: false, error: "War Squad max is 4 active fighters. Bench someone first." };
    mem.active = true;
  }
  await saveClubsState(st);
  return { ok: true, state: st };
}

export function getLeagueTier(rating = 1000) {
  if (rating >= 1250) return { name: "Astral Sovereign", icon: "👑", color: "#a970ff" };
  if (rating >= 1150) return { name: "Gold Kitsune", icon: "🦊", color: "#f4c44e" };
  if (rating >= 1050) return { name: "Silver Lantern", icon: "🏮", color: "#9db4ff" };
  return { name: "Bronze Fox", icon: "🛡️", color: "#d48b5c" };
}

export function getWarMvp(war, club) {
  const entries = Object.entries(war?.mvpPts || {});
  if (!entries.length) {
    const first = club?.members?.find((m) => m.active !== false);
    return first ? { name: first.name, pts: war?.myScore || 0 } : null;
  }
  entries.sort((a, b) => b[1] - a[1]);
  return { name: entries[0][0], pts: entries[0][1] };
}

export async function useWarSmokeBomb() {
  const st = await loadClubsState();
  const war = st.activeWar;
  if (!war || war.finished) return { ok: false, error: "No active war." };
  if (war.usedSmoke) return { ok: false, error: "Smoke Bomb already used in this war (1/war)." };
  const res = await spendCurrency(25, "Club War Smoke Bomb");
  if (!res.ok) return res;
  war.usedSmoke = true;
  war.smokeActive = true;
  war.log.unshift("💨 Smoke Bomb armed! The rival's next counter-attack will miss.");
  await saveClubsState(st);
  toast("Smoke Bomb armed!");
  return { ok: true, state: st };
}

export async function useWarLanternFlare() {
  const st = await loadClubsState();
  const war = st.activeWar;
  if (!war || war.finished) return { ok: false, error: "No active war." };
  if (war.usedFlare) return { ok: false, error: "Lantern Flare already used in this war (1/war)." };
  const res = await spendCurrency(30, "Club War Lantern Flare");
  if (!res.ok) return res;
  war.usedFlare = true;
  war.energy = Math.min(war.maxEnergy + 2, war.energy + 3);
  war.log.unshift("🔥 Lantern Flare! +3 War Energy restored.");
  await saveClubsState(st);
  toast("+3 War Energy restored!");
  return { ok: true, state: st };
}

let clubsStarted = false;
export function startClubs() {
  if (clubsStarted) return;
  clubsStarted = true;
  document.addEventListener("kitsune:finished", async () => {
    try {
      const st = await loadClubsState();
      const club = getClub(st);
      if (!club) return;
      await contributeClubProgress({ amount: 25, source: "Book Finished" });
    } catch {}
  });
}

// ---------- Club Relics & Boss Raids ----------

export async function unlockClubRelic(relicId) {
  const st = await loadClubsState();
  const club = getClub(st);
  if (!club) return { ok: false, error: "Join a club first." };
  const rel = CLUB_RELICS.find((r) => r.id === relicId);
  if (!rel) return { ok: false, error: "Relic not found." };
  if ((club.relics || []).includes(relicId)) return { ok: false, error: `${rel.name} is already unlocked.` };
  if ((club.treasury || 0) < rel.cost) return { ok: false, error: `Club Treasury needs ${rel.cost - (club.treasury || 0)} more Koban.` };

  club.treasury -= rel.cost;
  club.relics = [...(club.relics || []), relicId];
  addClubXp(club, 55);
  st.feed.unshift({ id: uid("cf_"), author: club.name, text: `Unlocked Club Relic: ${rel.icon} ${rel.name}!`, at: Date.now() });
  st.feed = st.feed.slice(0, 30);
  await saveClubsState(st);
  toast(`Unlocked ${rel.icon} ${rel.name}!`);
  return { ok: true, state: st };
}

export async function startBossRaid(bossId) {
  const st = await loadClubsState();
  const club = getClub(st);
  if (!club) return { ok: false, error: "Join a club first." };
  if (st.bossRaid && !st.bossRaid.defeated) return { ok: false, error: "A Boss Raid is already active." };
  const boss = CLUB_BOSSES.find((b) => b.id === bossId) || CLUB_BOSSES[Math.min(CLUB_BOSSES.length - 1, st.bossesCleared || 0)];
  st.bossRaid = {
    bossId: boss.id,
    name: boss.name,
    emblem: boss.emblem,
    hp: boss.maxHp,
    maxHp: boss.maxHp,
    strikesLeft: 4,
    defeated: false,
    claimed: false,
    log: [`${boss.emblem} ${boss.name} appeared (${boss.maxHp} HP)!`],
  };
  await saveClubsState(st);
  toast(`Boss Raid started: ${boss.name}!`);
  return { ok: true, state: st };
}

export async function attackBossRaid(mode = "squad") {
  const st = await loadClubsState();
  const raid = st.bossRaid;
  const club = getClub(st);
  if (!club || !raid || raid.defeated) return { ok: false, error: "No active Boss Raid." };

  const pow = getClubPower(club);
  let dmg = 0;

  if (mode === "squad") {
    if (raid.strikesLeft <= 0) return { ok: false, error: "No free Squad Strikes left! Use Reading Strike or Koban Heavy Strike, or restock." };
    raid.strikesLeft -= 1;
    dmg = Math.round(pow * 0.9 + 25 + Math.random() * 25);
    raid.log.unshift(`⚔️ War Squad Strike dealt ${dmg} DMG!`);
  } else if (mode === "reading") {
    const sum = await getReadingStatsSummary();
    dmg = Math.round(45 + Math.min(90, sum.readingScore * 0.7));
    raid.strikesLeft = Math.min(5, raid.strikesLeft + 1);
    raid.log.unshift(`📚 Reading Strike dealt ${dmg} DMG & restored +1 Squad Strike!`);
  } else if (mode === "koban") {
    const res = await spendCurrency(20, `Boss Raid Heavy Strike (${raid.name})`);
    if (!res.ok) return res;
    dmg = Math.round(pow * 1.4 + 60);
    raid.log.unshift(`🪙 Heavy Koban Strike dealt ${dmg} DMG!`);
  }

  raid.hp = Math.max(0, raid.hp - dmg);
  if (raid.hp <= 0) {
    raid.defeated = true;
    raid.log.unshift(`🏆 ${raid.emblem} ${raid.name} DEFEATED!`);
  }
  raid.log = raid.log.slice(0, 14);
  await saveClubsState(st);
  return { ok: true, state: st, dmg };
}

export async function claimBossReward() {
  const st = await loadClubsState();
  const raid = st.bossRaid;
  const club = getClub(st);
  if (!club || !raid || !raid.defeated || raid.claimed) return { ok: false, error: "Boss not defeated yet." };
  const boss = CLUB_BOSSES.find((b) => b.id === raid.bossId) || CLUB_BOSSES[0];

  club.treasury = (club.treasury || 0) + boss.treasury;
  addClubXp(club, boss.xp);
  await applyClubProgress(st, club, boss.prog, `Boss Raid: ${boss.name}`, "You (Reader)");
  await earnCurrency(boss.koban, `Club Boss Defeated (${boss.name})`);
  if (boss.gold > 0) await earnGoldKoban(boss.gold, `Club Boss Victory (${boss.name})`);

  st.bossesCleared = (st.bossesCleared || 0) + 1;
  st.trophies.unshift({
    id: uid("tr_"),
    name: `${boss.name} Slayer`,
    emblem: boss.emblem,
    vs: "Club Boss Raid",
    score: `${boss.maxHp} HP`,
    at: Date.now(),
  });
  st.trophies = st.trophies.slice(0, 20);
  st.bossRaid = null;
  await saveClubsState(st);
  return { ok: true, state: st };
}

// ---------- Member Training & Season Cup Tournament ----------

export async function trainClubMember(memberId) {
  const st = await loadClubsState();
  const club = getClub(st);
  if (!club) return { ok: false, error: "Join a club first." };
  const mem = club.members.find((m) => m.id === memberId);
  if (!mem) return { ok: false, error: "Member not found." };
  const cost = 30;
  if ((club.treasury || 0) < cost) return { ok: false, error: `Club Treasury needs ${cost - (club.treasury || 0)} more Koban.` };
  club.treasury -= cost;
  mem.power = (mem.power || 20) + 2;
  if (mem.isPlayer) st.playerPower = mem.power;
  addClubXp(club, 20);
  st.feed.unshift({ id: uid("cf_"), author: club.name, text: `Trained ${mem.emblem} ${mem.name} (+2 PWR → ⚡ ${mem.power})!`, at: Date.now() });
  st.feed = st.feed.slice(0, 30);
  await saveClubsState(st);
  toast(`${mem.name} trained to ⚡ ${mem.power} PWR!`);
  return { ok: true, state: st };
}

export async function startSeasonCup() {
  const st = await loadClubsState();
  const club = getClub(st);
  if (!club) return { ok: false, error: "Join a club first." };
  const rivals = st.clubs.filter((c) => c.id !== club.id).slice(0, 3);
  if (rivals.length < 3) return { ok: false, error: "Need at least 3 rival clubs for a Season Cup." };
  st.seasonCup = {
    stage: 0,
    stages: ["Quarterfinal", "Semifinal", "Grand Final"],
    rivals: rivals.map((r, i) => ({
      id: r.id,
      name: r.name,
      tag: r.tag,
      emblem: r.emblem,
      power: Math.round(getClubPower(r) * (0.9 + i * 0.12)),
    })),
    finished: false,
    wonCup: false,
    log: [`🏆 ${club.emblem} ${club.name} entered the 3-Round Season Cup!`],
  };
  await saveClubsState(st);
  toast("Entered the Season Cup!");
  return { ok: true, state: st };
}

export async function fightSeasonCupMatch() {
  const st = await loadClubsState();
  const cup = st.seasonCup;
  const club = getClub(st);
  if (!club || !cup || cup.finished) return { ok: false, error: "No active Season Cup match." };

  const rival = cup.rivals[cup.stage];
  const stageName = cup.stages[cup.stage] || "Match";
  const myPow = getClubPower(club) + (st.streak || 0) * 3;
  const myRoll = Math.round(myPow * (0.88 + Math.random() * 0.28));
  const rivRoll = Math.round(rival.power * (0.85 + Math.random() * 0.26));
  const won = myRoll >= rivRoll;

  if (won) {
    cup.log.unshift(`✅ ${stageName}: ${club.emblem} ${club.name} (${myRoll}) defeated ${rival.emblem} ${rival.name} (${rivRoll})!`);
    cup.stage += 1;
    if (cup.stage >= cup.rivals.length) {
      cup.finished = true;
      cup.wonCup = true;
      club.treasury = (club.treasury || 0) + 150;
      addClubXp(club, 200);
      await applyClubProgress(st, club, 75, "Season Cup Champion", "You (Reader)");
      await earnCurrency(250, `Season Cup Champion (${club.name})`);
      await earnGoldKoban(1, `Season Cup Champion (${club.name})`);
      st.trophies.unshift({
        id: uid("tr_"),
        name: "Season Cup Champion",
        emblem: "🏆",
        vs: "3-Round Knockout",
        score: "3–0",
        at: Date.now(),
      });
      st.trophies = st.trophies.slice(0, 20);
      cup.log.unshift(`👑 CHAMPION! +250 Koban, +1 Gold Koban, +150 Treasury & +200 Club XP!`);
    } else {
      await earnCurrency(35, `Season Cup ${stageName} Win`);
    }
  } else {
    cup.finished = true;
    cup.wonCup = false;
    await earnCurrency(25, `Season Cup ${stageName} Participation`);
    cup.log.unshift(`💀 Eliminated in ${stageName} by ${rival.emblem} ${rival.name} (${rivRoll} vs ${myRoll}).`);
  }

  cup.log = cup.log.slice(0, 10);
  await saveClubsState(st);
  return { ok: true, state: st, won };
}

// ---------- Club Achievements, Weekly Dividend & Profile Customization ----------

export const CLUB_ACHIEVEMENTS = [
  { id: "ach_join", name: "Banner Raised", icon: "🚩", koban: 25, check: (st, c) => !!c, desc: "Join or found a Kitsune Club." },
  { id: "ach_win1", name: "First Blood", icon: "⚔️", koban: 40, check: (st, c) => (c?.wins || 0) >= 1, desc: "Win your first Club War." },
  { id: "ach_prog", name: "Archive Builder", icon: "📚", koban: 50, check: (st, c) => (c?.progress?.milestonesCleared || 0) >= 1, desc: "Clear 1 Club Progress Milestone." },
  { id: "ach_gold", name: "Gold Kitsune League", icon: "🦊", koban: 75, check: (st, c) => (c?.rating || 0) >= 1150, desc: "Reach 1,150+ Club Rating." },
  { id: "ach_boss", name: "Leviathan Slayer", icon: "🐉", koban: 60, check: (st) => (st.bossesCleared || 0) >= 1, desc: "Defeat a Club Boss Raid." },
  { id: "ach_relic", name: "Relic Keeper", icon: "🏺", koban: 45, check: (st, c) => (c?.relics?.length || 0) >= 1, desc: "Unlock a Club Relic in the Armory." },
];

function currentWeekKey() {
  const d = new Date();
  const jan1 = new Date(d.getFullYear(), 0, 1);
  const week = Math.ceil((((d - jan1) / 86400000) + jan1.getDay() + 1) / 7);
  return `${d.getFullYear()}-W${String(week).padStart(2, "0")}`;
}

export async function claimWeeklyDividend() {
  const st = await loadClubsState();
  const club = getClub(st);
  if (!club) return { ok: false, error: "Join a club first." };
  const wk = currentWeekKey();
  if (st.lastDividendWeek === wk) return { ok: false, error: "Weekly Club Dividend already claimed this week." };
  const tier = getLeagueTier(club.rating);
  const base = tier.name === "Astral Sovereign" ? 120 : tier.name === "Gold Kitsune" ? 85 : tier.name === "Silver Lantern" ? 55 : 35;
  const payout = base + (club.level || 1) * 10;
  st.lastDividendWeek = wk;
  await earnCurrency(payout, `Weekly Club Dividend (${club.name})`);
  st.feed.unshift({ id: uid("cf_"), author: club.name, text: `Claimed Weekly Club Dividend: +${payout} Koban (${tier.name})!`, at: Date.now() });
  st.feed = st.feed.slice(0, 30);
  await saveClubsState(st);
  return { ok: true, state: st, payout, week: wk };
}

export async function claimClubAchievement(achId) {
  const st = await loadClubsState();
  const club = getClub(st);
  const ach = CLUB_ACHIEVEMENTS.find((a) => a.id === achId);
  if (!ach) return { ok: false, error: "Achievement not found." };
  if (st.achievementsClaimed.includes(achId)) return { ok: false, error: "Already claimed." };
  if (!ach.check(st, club)) return { ok: false, error: "Requirements not met yet." };
  st.achievementsClaimed = [...st.achievementsClaimed, achId];
  await earnCurrency(ach.koban, `Club Achievement: ${ach.name}`);
  await saveClubsState(st);
  return { ok: true, state: st };
}

export async function updateClubProfile({ emblem, color, motto }) {
  const st = await loadClubsState();
  const club = getClub(st);
  if (!club) return { ok: false, error: "Join a club first." };
  if (emblem) club.emblem = emblem;
  if (color) club.color = color;
  if (typeof motto === "string" && motto.trim()) club.motto = motto.trim().slice(0, 80);
  st.feed.unshift({ id: uid("cf_"), author: club.name, text: `Updated club banner & motto!`, at: Date.now() });
  st.feed = st.feed.slice(0, 30);
  await saveClubsState(st);
  toast("Club profile updated!");
  return { ok: true, state: st };
}

// ---------- Club War Challenge Links ----------

export function clubChallengeUrl(club, challenger = "A Rival Club") {
  const token = encodeClubInvite(club, challenger);
  return `${location.origin}/#clubs/challenge/${token}`;
}

export function decodeClubChallenge(rawInput) {
  let s = String(rawInput || "").trim();
  if (!s) return null;
  const idx = s.indexOf("#clubs/challenge/");
  if (idx >= 0) s = s.slice(idx + "#clubs/challenge/".length).split(/[?#]/)[0];
  else if (s.startsWith("clubs/challenge/")) s = s.slice("clubs/challenge/".length).split(/[?#]/)[0];
  else return null;
  return decodeClubInvite(s);
}

export async function acceptClubChallenge(challengerClub) {
  if (!challengerClub || !challengerClub.id) return { ok: false, error: "Invalid challenge link." };
  const st = await loadClubsState();
  const myClub = getClub(st);
  if (!myClub) return { ok: false, error: "Join or found a club first to accept a War Challenge." };
  if (st.activeWar) return { ok: false, error: "Finish or forfeit your active Club War first." };
  if (challengerClub.id === myClub.id) return { ok: false, error: "You cannot challenge your own club!" };

  let rival = st.clubs.find((c) => c.id === challengerClub.id);
  if (!rival) {
    rival = normalizeClub({ ...challengerClub, members: (challengerClub.members || []).filter((m) => !m.isPlayer) });
    st.clubs.push(rival);
    await saveClubsState(st);
  }
  return startClubWar({ tierId: "ranked", rivalId: rival.id });
}
