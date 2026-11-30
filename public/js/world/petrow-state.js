import { today } from "../util.js";

export function petRowState(x, day = today()) {
  const pr = (x.petRow ||= {});
  if (pr.day !== day) {
    pr.day = day;
    pr.visited = {};
    pr.stampDone = 0;
    pr.paws = {};
    pr.pawBonus = 0;
  }
  if (pr.showsDay !== day) {
    pr.showsDay = day;
    pr.shows = 0;
  }
  pr.visited ||= {};
  pr.paws ||= {};
  pr.milestones ||= {};
  return pr;
}

export function recordPetRowVisit(x, slug) {
  const pr = petRowState(x);
  if (pr.visited[slug]) return false;
  pr.visited[slug] = 1;
  return true;
}

export function dailyRescue(pr, pool, pets, day = today()) {
  if (pr.rescueDay === day && Array.isArray(pr.rescuePicks)) return pr.rescuePicks;

  let seed = Array.from(day).reduce((value, char) => (Math.imul(value, 31) + char.charCodeAt(0)) >>> 0, 7);
  const available = [...new Set(pool)];
  const missing = available.filter((id) => !pets[id]);
  const owned = available.filter((id) => !!pets[id]);
  const picks = [];

  for (const candidates of [missing, owned]) {
    while (picks.length < 3 && candidates.length) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const [id] = candidates.splice(seed % candidates.length, 1);
      picks.push(id);
    }
  }

  pr.rescueDay = day;
  pr.rescuePicks = picks;
  pr.rescued = {};
  return picks;
}

export function petAcquiredAt(pet) {
  return typeof pet.born === "number" ? pet.born : Date.parse(pet.born) || 0;
}
