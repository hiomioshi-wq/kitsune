import { esc, today } from "../util.js";
import { species } from "../xmas/data.js";
import { petSvg } from "../xmas/art.js";
import { feed, petLevel, petStage } from "../xmas/core.js";
import { petVariantName } from "../xmas/variants.js";
import { createConservatory, HABITATS } from "./petrow-conservatory.js";
import { createGreenhouse } from "./petrow-greenhouse.js";

export const HALL_W = 1180, HALL_H = 760;
const STATIONS = [
  { x: 286, y: 194, room: [30, 30, 488, 290] },
  { x: 894, y: 194, room: [662, 30, 488, 290] },
  { x: 286, y: 551, room: [30, 440, 488, 290] },
  { x: 894, y: 551, room: [662, 440, 488, 290] },
];
export const HALL_EXIT = { x: 590, y: 700, label: "Return to Pet Row", id: "exit" };
export const HALL_WALLS = [
  [30, 320, 166, 10], [370, 320, 148, 10], [662, 320, 148, 10], [984, 320, 166, 10],
  [30, 430, 166, 10], [370, 430, 148, 10], [662, 430, 148, 10], [984, 430, 166, 10],
];
export const PET_HALLS = [
  { id: "archive", name: "Variant Archive", icon: "💎", color: "#c5a7ff", front: "#594880", rooms: [
    ["catalog", "Coat Library", "🔍"], ["commissions", "Research Desk", "📜"], ["exhibits", "Exhibition Workshop", "🖼️"], ["gallery", "Permanent Collection", "🏛️"],
  ] },
  { id: "lodge", name: "Expedition Lodge", icon: "🧭", color: "#9ee1bd", front: "#355e52", rooms: [
    ["routes", "Route Planning", "🗺️"], ["dispatch", "Dispatch Office", "🎒"], ["returns", "Returns Desk", "🏕️"], ["log", "Field Records", "📚"],
  ] },
  { id: "academy", name: "Agility Academy", icon: "🏅", color: "#ffd397", front: "#784f47", rooms: [
    ["practice", "Practice Court", "🥏"], ["trials", "Trial Arena", "🏁"], ["care", "Recovery Lounge", "🍵"], ["records", "Medal Hall", "🏆"],
  ] },
  { id: "greenhouse", name: "Lantern Greenhouse", icon: "🌱", color: "#c9ee9e", front: "#3b6158", rooms: [
    ["beds", "Growing Beds", "🌱"], ["kitchen", "Treat Kitchen", "🍪"], ["orders", "Delivery Counter", "📦"], ["almanac", "Seed Almanac", "📖"],
  ] },
  { id: "conservatory", name: "Pet Conservatory", icon: "🦋", color: "#f0bdaf", front: "#475c58", rooms: [
    ["woodland", HABITATS.woodland.name, "🌳"], ["lagoon", HABITATS.lagoon.name, "🪸"],
    ["canopy", HABITATS.canopy.name, "🪶"], ["steward", "Stewardship Desk", "📋"],
  ] },
].map((hall) => ({ ...hall, rooms: hall.rooms.map(([id, label, icon], i) => ({ ...STATIONS[i], id, label, icon })) }));

const ROUTES = [
  { name: "Orchard Survey", minutes: 2, cost: 15, rank: 0, level: 1, mon: 40, bells: 12, xp: 24 },
  { name: "Lantern Marsh", minutes: 8, cost: 35, rank: 2, level: 3, mon: 100, bells: 28, xp: 60 },
  { name: "Prism Ridge", minutes: 20, cost: 75, rank: 5, level: 5, mon: 220, bells: 65, xp: 125 },
];
const COURSES = [
  { name: "Copper Circuit", length: 4, mon: 35, bells: 10, xp: 20 },
  { name: "Silver Switchbacks", length: 6, mon: 65, bells: 18, xp: 40 },
  { name: "Gold Gauntlet", length: 8, mon: 110, bells: 28, xp: 70 },
];
const OBSTACLES = ["🟠 Hoop", "🔵 Tunnel", "🟢 Weave", "🟣 Ramp"];
const card = (html) => `<article style="border:1px solid #ffffff40;border-radius:10px;padding:10px;margin:6px 0;background:#ffffff0c">${html}</article>`;
const button = (action, label, value = "", disabled = false) => `<button type="button" class="btn btn-sm btn-accent" data-hall-action="${action}" value="${esc(value)}" ${disabled ? "disabled" : ""}>${label}</button>`;
const money = ({ mon, bells, xp }) => `+${mon} mon · +${bells} Snowbells${xp ? ` · +${xp} XP` : ""}`;

export function createPetHallActivities({ ensurePR, openModal, s, commit, toast, habitatGroup }) {
  function progress() {
    const context = ensurePR();
    if (!context) return null;
    const district = (context.pr.district ||= {});
    district.research ||= { claimed: {}, exhibits: [] };
    district.expeditions ||= { jobs: [], trips: 0, log: [] };
    district.academy ||= { medals: {}, wins: 0, day: "", paid: 0, recovery: "" };
    rollAcademyDay(district.academy);
    return { ...context, ...district };
  }
  function rollAcademyDay(academy) {
    const day = today();
    if (academy.day === day) return;
    academy.day = day;
    academy.paid = 0;
  }
  function show(station, sub, body, actions = {}, bind) {
    openModal(`${station.icon} ${station.label}`, sub, body, (el) => {
      el.querySelectorAll("[data-hall-action]").forEach((btn) => {
        btn.onclick = () => actions[btn.dataset.hallAction]?.(btn.value);
      });
      bind?.(el);
    });
  }
  function reward(x, payout, pet) {
    s.mon += payout.mon;
    x.bells = (x.bells || 0) + payout.bells;
    if (pet) pet.xp = (pet.xp || 0) + payout.xp;
    commit();
  }

  function coats(x) {
    return Object.entries(x.pets || {}).flatMap(([id, pet]) => {
      const name = species(id)?.[1];
      return name ? Object.entries(pet.variants || {}).filter(([mask, count]) => +mask >= 1 && +mask <= 15 && count > 0)
        .map(([mask, count]) => ({ id, name, pet, mask: +mask, count, key: `${id}:${mask}` })) : [];
    }).sort((a, b) => a.name.localeCompare(b.name) || a.mask - b.mask);
  }
  function library(station, d, query = "", page = 0) {
    const catalog = coats(d.x);
    const needle = query.trim().toLowerCase();
    const hits = catalog.filter(({ name, mask }) => `${name} ${petVariantName(mask)}`.toLowerCase().includes(needle));
    const workshop = station.id === "exhibits";
    show(station, `${catalog.length} exact coats discovered${workshop ? ` · ${d.research.exhibits.length}/4 display cases filled` : ""}`, `
      <label>Search species or trait <input class="field" data-coat-search type="search" value="${esc(query)}"></label>
      ${hits.slice(page * 12, page * 12 + 12).map(({ id, name, pet, mask, count, key }) => {
        const displayed = d.research.exhibits.includes(key);
        return card(`<div style="display:flex;gap:10px;align-items:center">${petSvg(id, 1, "happy", { size: 52, variant: mask })}
          <div style="flex:1"><strong>${esc(name)}</strong><br><small>${petVariantName(mask)} · ${count} caught</small></div>
          ${workshop ? button("exhibit", displayed ? "Remove display" : "Display", key, !displayed && d.research.exhibits.length >= 4)
            : button("equip", pet.variant === mask ? "Equipped" : "Equip coat", key, pet.variant === mask)}</div>`);
      }).join("") || (catalog.length ? "<p>No coats match that search.</p>" : "<p>Catch a wild variant to add its coat to the archive.</p>")}
      ${hits.length > 12 ? `<nav class="chips">${button("page", "Previous", page - 1, page === 0)}<span>Page ${page + 1} of ${Math.ceil(hits.length / 12)}</span>${button("page", "Next", page + 1, (page + 1) * 12 >= hits.length)}</nav>` : ""}`, {
      page: (next) => library(station, d, query, +next),
      exhibit: (key) => {
        const exhibits = d.research.exhibits;
        if (exhibits.includes(key)) exhibits.splice(exhibits.indexOf(key), 1);
        else if (exhibits.length < 4 && catalog.some((r) => r.key === key)) exhibits.push(key);
        commit();
        library(station, d, query, page);
      },
      equip: (key) => {
        const record = catalog.find((r) => r.key === key);
        if (!record) return;
        record.pet.variant = record.mask;
        commit();
        library(station, d, query, page);
      },
    }, (el) => {
      const input = el.querySelector("[data-coat-search]");
      input.oninput = () => {
        library(station, d, input.value);
        const replacement = el.querySelector("[data-coat-search]");
        replacement.focus();
      };
    });
  }

  function researchDesk(station, d) {
    const catalog = coats(d.x);
    const projects = [
      ["first", "First specimen", catalog.length, 1, 35, 15],
      ["sets", "Coat survey", catalog.length, 10, 160, 55],
      ["species", "Species atlas", new Set(catalog.map((r) => r.id)).size, 25, 340, 110],
      ["paired", "Mixed traits", catalog.filter(({ mask }) => mask & (mask - 1)).length, 5, 200, 70],
      ["triple", "Triple trait study", catalog.filter(({ mask }) => { const rest = mask & (mask - 1); return rest & (rest - 1); }).length, 1, 280, 110],
    ];
    show(station, "One-time grants for discoveries in your flock", projects.map(([id, name, have, need, mon, bells]) =>
      card(`<strong>${name}</strong> · ${have}/${need}<br><small>${money({ mon, bells })}</small> ${button("claim", d.research.claimed[id] ? "Claimed" : "Claim grant", id, have < need || d.research.claimed[id])}`)).join(""), {
      claim: (key) => {
        const project = projects.find(([id]) => id === key);
        if (!project || d.research.claimed[key] || project[2] < project[3]) return;
        d.research.claimed[key] = true;
        reward(d.x, { mon: project[4], bells: project[5] });
        researchDesk(station, d);
      },
    });
  }

  function lodge(station, d, route = 0, query = "") {
    const { x, expeditions } = d;
    const selected = ROUTES[route];
    if (station.id === "routes") {
      show(station, `${expeditions.trips} completed surveys`, ROUTES.map((r) => card(`<strong>${r.name}</strong> · ${r.minutes} min
        <p>Level ${r.level}+ · ${r.rank} completed surveys · ${r.cost} mon supplies<br>${money(r)}</p>`)).join(""));
      return;
    }
    if (station.id === "log") {
      show(station, `${expeditions.trips} surveys completed`, expeditions.log.map((entry) =>
        card(`<strong>${esc(entry.pet)}</strong> · ${ROUTES[entry.route].name}<br><small>${esc(entry.day)} · ${money(ROUTES[entry.route])}</small>`)).join("") || "<p>Your latest completed surveys will appear here.</p>");
      return;
    }
    if (station.id === "returns") {
      show(station, `${expeditions.jobs.length}/3 crews in the field`, expeditions.jobs.map((job) => {
        const minutes = Math.ceil((job.end - Date.now()) / 60000);
        return card(`<strong>${esc(x.pets[job.id]?.name || species(job.id)?.[1] || job.id)}</strong> · ${ROUTES[job.route].name}<br>
          ${minutes > 0 ? `About ${minutes} min remaining` : button("claim", "Collect survey", job.id)}`);
      }).join("") + button("reload", "Refresh status"), {
        reload: () => lodge(station, d),
        claim: (id) => {
          const index = expeditions.jobs.findIndex((job) => job.id === id && job.end <= Date.now());
          if (index < 0) return;
          const [job] = expeditions.jobs.splice(index, 1);
          const pet = x.pets[id];
          expeditions.trips++;
          expeditions.log.unshift({ pet: pet?.name || species(id)?.[1] || id, route: job.route, day: today() });
          expeditions.log.length = Math.min(expeditions.log.length, 20);
          reward(x, ROUTES[job.route], pet);
          lodge(station, d);
        },
      });
      return;
    }
    const roster = Object.entries(x.pets).filter(([id, pet]) =>
      !expeditions.jobs.some((job) => job.id === id) && petLevel(pet).level >= selected.level &&
      `${pet.name} ${species(id)?.[1] || ""}`.toLowerCase().includes(query.trim().toLowerCase()));
    const blocked = expeditions.jobs.length >= 3 || expeditions.trips < selected.rank || s.mon < selected.cost;
    show(station, `${expeditions.jobs.length}/3 crews out · ${selected.cost} mon per crew`, `
      <div class="chips">${ROUTES.map((r, i) => button("route", r.name, i, i === route)).join("")}</div>
      <p>Requires a level ${selected.level}+ pet and ${selected.rank} prior surveys. Each pet can lead one survey at a time.</p>
      <label>Find a pet <input type="search" class="field" data-dispatch-search value="${esc(query)}"></label>
      ${blocked ? "<p>Check crew capacity, survey rank, and supply funds.</p>" : ""}
      ${roster.slice(0, 24).map(([id, pet]) => card(`<strong>${esc(pet.name)}</strong> · Lv ${petLevel(pet).level} ${button("send", "Send", id, blocked)}`)).join("") || "<p>No eligible pets found.</p>"}
      ${roster.length > 24 ? "<p>Narrow your search to see more pets.</p>" : ""}`, {
      route: (value) => lodge(station, d, +value, query),
      send: (id) => {
        if (!roster.some(([key]) => key === id) || expeditions.jobs.length >= 3 || s.mon < selected.cost ||
          expeditions.trips < selected.rank || expeditions.jobs.some((job) => job.id === id)) return;
        s.mon -= selected.cost;
        expeditions.jobs.push({ id, route, end: Date.now() + selected.minutes * 60000 });
        commit();
        toast?.(`${x.pets[id].name} left for ${selected.name}.`);
        lodge(station, d, route, query);
      },
    }, (el) => {
      const input = el.querySelector("[data-dispatch-search]");
      input.oninput = () => {
        lodge(station, d, route, input.value);
        el.querySelector("[data-dispatch-search]").focus();
      };
    });
  }

  function academy(station, d) {
    const { x, academy: a } = d;
    rollAcademyDay(a);
    const pet = x.pets[x.active];
    if (station.id === "records") {
      show(station, `${a.wins} trial clears · ${a.paid}/3 rewarded clears today`,
        COURSES.map((course, i) => card(`<strong>${course.name}</strong> · ${a.medals[i] ? `${a.medals[i]} clears` : "Medal undiscovered"}`)).join(""));
      return;
    }
    if (station.id === "care") {
      show(station, "One café treatment per day for your active companion", pet ? card(`
        ${petSvg(x.active, petStage(petLevel(pet).level), "happy", { size: 64, variant: pet.variant })}
        <strong>${esc(pet.name)}</strong> · ${Math.round(pet.joy || 0)}% joy · ${Math.round(pet.hunger || 0)}% full<br>
        ${button("care", a.recovery === today() ? "Served today" : "Serve recovery tea · 18 mon", "", a.recovery === today() || s.mon < 18)}`) : "<p>Choose an active pet in My Flock.</p>", {
        care: () => {
          if (!pet || a.recovery === today() || s.mon < 18) return;
          s.mon -= 18;
          pet.joy = Math.min(100, (pet.joy || 0) + 35);
          pet.hunger = Math.min(100, (pet.hunger || 0) + 40);
          pet.at = Date.now();
          a.recovery = today();
          commit();
          academy(station, d);
        },
      });
      return;
    }
    const practice = station.id === "practice";
    show(station, practice ? "Learn any route with unlimited practice" : `Clear each course to unlock the next · ${Math.max(0, 3 - a.paid)} rewarded clears left today`, `
      ${!practice && !pet ? "<p>Choose an active pet in My Flock to enter trials.</p>" : ""}
      ${COURSES.map((course, i) => card(`<strong>${course.name}</strong> · ${course.length} obstacles <small>${practice ? "" : money(course)}</small> ${button("start", "Start", i, !practice && (!pet || (i > 0 && !a.medals[i - 1]))) }`)).join("")}`, {
      start: (value) => {
        const index = +value;
        const course = COURSES[index];
        if (!course || (!practice && (!pet || (index > 0 && !a.medals[index - 1])))) return;
        const sequence = Array.from({ length: course.length }, () => Math.floor(Math.random() * OBSTACLES.length));
        let step = 0;
        const run = () => show(station, course.name, `
          <p aria-live="polite">Obstacle ${step + 1} of ${sequence.length}</p>
          <div class="chips">${OBSTACLES.map((label, i) => button("move", label, i)).join("")}</div>`, {
          move: (move) => {
            if (+move !== sequence[step]) {
              show(station, course.name, `<p>Missed obstacle ${step + 1}. The next obstacle was ${OBSTACLES[sequence[step]]}.</p>${button("back", "Choose a course")}`, { back: () => academy(station, d) });
              return;
            }
            step++;
            if (step < sequence.length) return run();
            let paid = false;
            if (!practice) {
              a.medals[index] = (a.medals[index] || 0) + 1;
              a.wins++;
              rollAcademyDay(a);
              if (a.paid < 3) {
                a.paid++;
                paid = true;
                reward(x, course, pet);
              } else commit();
            }
            show(station, course.name, `<p>Course cleared. ${paid ? money(course) : practice ? "Practice complete." : "Clear recorded in Medal Hall."}</p>${button("back", "Choose a course")}`, { back: () => academy(station, d) });
          },
        }, (el) => el.querySelector("[data-hall-action]")?.focus());
        show(station, course.name, `<p>Memorize this course in order.</p><ol>${sequence.map((i) => `<li>${OBSTACLES[i]}</li>`).join("")}</ol>${button("run", "Run course")}`, { run });
      },
    });
  }

  const conservatory = createConservatory({ show, card, button, s, commit, reward, feed, habitatGroup });
  const greenhouse = createGreenhouse({ show, card, button, s, commit, reward });
  return {
    open(hall, station) {
      const d = progress();
      if (!d) return toast?.("Loading your Pet Row save.");
      if (hall.id === "conservatory") return conservatory.open(station, d);
      if (hall.id === "lodge") return lodge(station, d);
      if (hall.id === "greenhouse") return greenhouse.open(station, d);
      if (hall.id === "academy") return academy(station, d);
      if (station.id === "commissions") return researchDesk(station, d);
      if (station.id !== "gallery") return library(station, d);
      const records = coats(d.x);
      show(station, `${d.research.exhibits.length}/4 cases filled`, d.research.exhibits.map((key) => {
        const r = records.find((entry) => entry.key === key);
        return r ? card(`${petSvg(r.id, 1, "happy", { size: 64, variant: r.mask })}<strong>${esc(r.name)}</strong> · ${petVariantName(r.mask)}`) : "";
      }).join("") || "<p>Choose specimens in the Exhibition Workshop to fill the gallery.</p>");
    },
  };
}
