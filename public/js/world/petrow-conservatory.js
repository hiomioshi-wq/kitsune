import { esc, today } from "../util.js";
import { species, TREATS } from "../xmas/data.js";
import { petSvg } from "../xmas/art.js";

export const HABITATS = {
  woodland: { name: "Lantern Woodland", matches: ["furry", "mythic"], group: "Furry and mythic", color: "#406c48", item: "Hollow logs" },
  lagoon: { name: "Tideglass Lagoon", matches: ["aquatic", "reptile"], group: "Aquatic and reptile", color: "#2d6d7a", item: "Warm tide pools" },
  canopy: { name: "Cloud Canopy", matches: ["avian"], group: "Avian", color: "#586e90", item: "High perches" },
};
const CERTIFICATES = [
  { name: "Bronze", residents: 1, score: 4, mon: 45, bells: 14 },
  { name: "Silver", residents: 2, score: 8, mon: 95, bells: 32 },
  { name: "Gold", residents: 3, score: 12, mon: 170, bells: 60 },
];
const WING_IDS = Object.keys(HABITATS);
const capacity = (wing) => Math.min(4, 2 + wing.rank);
const ENRICHMENT_COST = 55;
const TOUR_REWARD = { mon: 75, bells: 24 };

export function createConservatory({ show, card, button, s, commit, reward, feed, habitatGroup }) {
  function open(station, d, filter = "", page = 0, matching = true) {
    const state = (d.pr.district.conservatory ||= {
      wings: Object.fromEntries(WING_IDS.map((id) => [id, { residents: [], rank: 0, enriched: false }])),
      lastTour: "", tours: 0,
    });
    const { x } = d;
    const wing = state.wings[station.id];
    const habitat = HABITATS[station.id];
    const reopen = () => open(station, d, filter, page, matching);
    const residents = (id) => state.wings[id].residents.filter((petId) => !!x.pets[petId]);
    const fits = (id, petId) => HABITATS[id].matches.includes(habitatGroup(petId));
    const scoreForPet = (id, petId) => {
      const p = x.pets[petId];
      const traits = [
        [fits(id, petId) ? 2 : 0, "habitat match"],
        [p.hunger >= 60 ? 1 : 0, "fed"],
        [p.joy >= 60 ? 1 : 0, "happy"],
        [p.variant ? 1 : 0, "variant coat"],
      ];
      return { score: traits.reduce((n, [points]) => n + points, 0), traits: traits.filter(([points]) => points).map(([, label]) => label) };
    };
    const score = (id) => residents(id).reduce((n, petId) => n + scoreForPet(id, petId).score, state.wings[id].enriched ? 2 : 0);

    if (!habitat) {
      const ready = () => WING_IDS.every((id) => state.wings[id].rank > 0 && residents(id).length && score(id) >= 4);
      show(station, `${state.tours} completed public tours`, `
        <p>Earn Bronze in every habitat and keep each wing occupied with at least 4 habitat points to host a tour.</p>
        ${WING_IDS.map((id) => card(`<strong>${HABITATS[id].name}</strong> · ${residents(id).length}/${capacity(state.wings[id])} residents · ${score(id)} points · ${CERTIFICATES[state.wings[id].rank - 1]?.name || "Awaiting Bronze"}`)).join("")}
        ${button("tour", state.lastTour === today() ? "Tour hosted today" : "Host tour · +75 mon · +24 Snowbells", "", state.lastTour === today() || !ready())}`, {
        tour: () => {
          const date = today();
          if (state.lastTour === date || !ready()) return;
          state.lastTour = date;
          state.tours++;
          reward(x, TOUR_REWARD);
          reopen();
        },
      });
      return;
    }

    const here = residents(station.id);
    const certificate = CERTIFICATES[wing.rank];
    const canCertify = () => certificate && residents(station.id).length >= certificate.residents && score(station.id) >= certificate.score;
    const occupiedElsewhere = new Set(WING_IDS.flatMap((id) => state.wings[id].residents));
    const query = filter.trim().toLowerCase();
    const candidates = Object.entries(x.pets).filter(([id, p]) =>
      !occupiedElsewhere.has(id) && (!matching || fits(station.id, id)) &&
      `${p.name || ""} ${species(id)?.[1] || ""}`.toLowerCase().includes(query));
    const pages = Math.max(1, Math.ceil(candidates.length / 8));
    page = Math.max(0, Math.min(page, pages - 1));
    const availableTreats = Object.entries(TREATS).filter(([id]) => x.treats?.[id] > 0);
    show(station, `${here.length}/${capacity(wing)} residents · ${score(station.id)} points · ${habitat.group} pets match this habitat`, `
      <p>Matching pets add 2 points. Residents earn 1 point each for being at least 60% fed, being at least 60% happy, and wearing a variant coat.</p>
      ${here.map((id) => {
        const p = x.pets[id], rating = scoreForPet(station.id, id);
        return card(`<div style="display:flex;align-items:center;gap:8px">
          ${petSvg(id, 1, "happy", { size: 48, variant: p.variant })}
          <div style="flex:1"><strong>${esc(p.name)}</strong> · ${rating.score} points<br>
          <small>${Math.round(p.hunger || 0)}% fed · ${Math.round(p.joy || 0)}% happy${rating.traits.length ? ` · ${rating.traits.join(", ")}` : ""}</small></div>
          ${button("remove", "Remove", id)}</div>
          ${availableTreats.map(([treat, data]) => button("feed", `${data[0]} ×${x.treats[treat]}`, `${id}:${treat}`, p.hunger >= 100 && p.joy >= 100)).join(" ")}`);
      }).join("") || "<p>This habitat has room for your pets.</p>"}
      ${card(certificate
        ? `<strong>${certificate.name} inspection</strong> · ${certificate.residents} residents · ${certificate.score} points · +${certificate.mon} mon · +${certificate.bells} Snowbells
          ${button("certify", "Pass inspection", "", !canCertify())}`
        : "<strong>Gold certified</strong>")}
      ${card(wing.enriched ? `<strong>${habitat.item} installed</strong> · +2 habitat points`
        : `<strong>${habitat.item}</strong> · +2 habitat points · requires Bronze ${button("enrich", `Install · ${ENRICHMENT_COST} mon`, "", !wing.rank || s.mon < ENRICHMENT_COST)}`)}
      ${here.length < capacity(wing) ? `
        <label>Find a pet <input class="field" type="search" data-habitat-search value="${esc(filter)}"></label>
        ${button("filter", matching ? "Show all pets" : "Show matching pets")}
        ${candidates.slice(page * 8, page * 8 + 8).map(([id, p]) =>
          card(`<strong>${esc(p.name)}</strong> · ${esc(species(id)?.[1] || id)}${fits(station.id, id) ? " · Habitat match" : ""}
            ${button("assign", "Place here", id)}`)).join("") || "<p>No available pets match this view.</p>"}
        ${pages > 1 ? `<div class="chips">${button("page", "Previous", page - 1, page === 0)} Page ${page + 1} of ${pages} ${button("page", "Next", page + 1, page + 1 >= pages)}</div>` : ""}`
        : `<p>The habitat is full. ${wing.rank < 2 ? "Remove a resident or earn the next certificate to make room." : "Remove a resident to make room."}</p>`}`, {
      page: (value) => open(station, d, filter, +value, matching),
      filter: () => open(station, d, filter, 0, !matching),
      assign: (id) => {
        if (!x.pets[id] || residents(station.id).length >= capacity(wing) ||
          WING_IDS.some((key) => state.wings[key].residents.includes(id))) return;
        wing.residents.push(id);
        commit();
        reopen();
      },
      remove: (id) => {
        const index = wing.residents.indexOf(id);
        if (index < 0) return;
        wing.residents.splice(index, 1);
        commit();
        reopen();
      },
      feed: (value) => {
        const [id, treat] = value.split(":");
        if (!wing.residents.includes(id) || !Object.hasOwn(TREATS, treat) || !feed(id, treat)) return;
        reopen();
      },
      enrich: () => {
        if (!wing.rank || wing.enriched || s.mon < ENRICHMENT_COST) return;
        s.mon -= ENRICHMENT_COST;
        wing.enriched = true;
        commit();
        reopen();
      },
      certify: () => {
        if (!canCertify() || CERTIFICATES[wing.rank] !== certificate) return;
        wing.rank++;
        reward(x, certificate);
        reopen();
      },
    }, (el) => {
      const input = el.querySelector("[data-habitat-search]");
      if (!input) return;
      input.oninput = () => {
        open(station, d, input.value, 0, matching);
        el.querySelector("[data-habitat-search]")?.focus();
      };
    });
  }

  return { open };
}
