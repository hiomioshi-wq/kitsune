import { today } from "../util.js";

const isRecord = (value) => !!value && typeof value === "object" && !Array.isArray(value);

function weekStart(day) {
  const date = new Date(`${day}T12:00:00`);
  if (!Number.isFinite(date.getTime())) return String(day);
  date.setDate(date.getDate() - ((date.getDay() + 6) % 7));
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function petRowState(x, day = today()) {
  if (!isRecord(x.petRow)) x.petRow = {};
  const pr = x.petRow;
  if (pr.day !== day) {
    pr.day = day;
    pr.visited = {};
    pr.stampDone = 0;
    pr.paws = {};
    pr.pawBonus = 0;
  }
  const week = weekStart(day);
  if (pr.week !== week) {
    pr.week = week;
    pr.weeklyVisited = {};
    pr.weeklyRouteClaimed = 0;
    pr.weeklyRouteClaims = {};
  }
  if (pr.showsDay !== day) {
    pr.showsDay = day;
    pr.shows = 0;
  }
  for (const key of ["visited", "weeklyVisited", "weeklyRouteClaims", "paws", "milestones", "rescued", "badges"]) {
    if (!isRecord(pr[key])) pr[key] = {};
  }
  for (const key of ["shows", "raffleSpins"]) {
    if (!Number.isInteger(pr[key]) || pr[key] < 0) pr[key] = 0;
  }
  for (const key of ["stampDone", "pawBonus", "weeklyRouteClaimed"]) pr[key] = pr[key] ? 1 : 0;
  return pr;
}

const normalizeSearch = (value) => String(value ?? "").normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().trim();

export function petRowSearch(query) {
  const terms = normalizeSearch(query).split(/\s+/);
  return (value) => {
    const normalized = normalizeSearch(value);
    return terms.every((term) => normalized.includes(term));
  };
}

export function countPetRowVisits(shops, visited) {
  const slugs = new Set(shops.map((shop) => shop.slug));
  return [...slugs].filter((slug) => Object.hasOwn(visited, slug) && !!visited[slug]).length;
}

export function recordPetRowVisit(x, slug, day = today()) {
  const pr = petRowState(x, day);
  if (!slug) return false;
  let changed = false;
  if (!Object.hasOwn(pr.visited, slug)) {
    pr.visited[slug] = 1;
    changed = true;
  }
  if (!Object.hasOwn(pr.weeklyVisited, slug)) {
    pr.weeklyVisited[slug] = 1;
    changed = true;
  }
  return changed;
}

export function dailyRescue(pr, pool, pets, day = today()) {
  let seed = Array.from(day).reduce((value, char) => (Math.imul(value, 31) + char.charCodeAt(0)) >>> 0, 7);
  const available = [...new Set(pool)];
  const sameDay = pr.rescueDay === day && Array.isArray(pr.rescuePicks);
  const picks = [], rescued = {}, used = new Set();
  const eligible = new Set(available);
  if (sameDay) {
    for (const [index, id] of pr.rescuePicks.entries()) {
      if (!eligible.has(id)) continue;
      if (!used.has(id) && picks.length < 3) {
        used.add(id);
        picks.push(id);
      }
      const slot = picks.indexOf(id);
      if (slot >= 0 && pr.rescued?.[index]) rescued[slot] = 1;
    }
    if (picks.length === Math.min(3, available.length) && picks.length === pr.rescuePicks.length) return pr.rescuePicks;
  }
  const remaining = available.filter((id) => !used.has(id));
  const missing = remaining.filter((id) => !pets?.[id]);
  const owned = remaining.filter((id) => !!pets?.[id]);

  for (const candidates of [missing, owned]) {
    while (picks.length < 3 && candidates.length) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const [id] = candidates.splice(seed % candidates.length, 1);
      picks.push(id);
    }
  }

  pr.rescueDay = day;
  pr.rescuePicks = picks;
  pr.rescued = rescued;
  return picks;
}

export function petAcquiredAt(pet) {
  const timestamp = typeof pet?.born === "number" ? pet.born : Date.parse(pet?.born);
  return Number.isFinite(timestamp) ? timestamp : 0;
}


export function expeditionCompanion(state, id) {
  return state.pets?.[id] || state.pets?.[state.active] || null;
}

export function awardCompanionXp(state, id, xp) {
  const pet = expeditionCompanion(state, id);
  if (!pet) return null;
  const previousXp = typeof pet.xp === "string" ? Number(pet.xp) : pet.xp;
  pet.xp = (Number.isFinite(previousXp) && previousXp >= 0 ? previousXp : 0) + xp;
  if (pet === state.pets?.[id]) pet.joy = 100;
  return pet;
}


export function expeditionPercent(durationSeconds, remainingMs) {
  const duration = durationSeconds * 1000;
  return Math.max(0, Math.min(100, Math.round((1 - remainingMs / duration) * 100)));
}
