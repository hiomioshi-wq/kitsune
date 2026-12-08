// Winterfest data: pets, shop stock, quests, goals, advent gifts, well odds and the daily snowfall forecast.
import { REPTILE_ARRIVALS } from "./petrow-species.js";
import { BIRD_SPECIES } from "./birdspecies.js";
import { HOUSE_SPECIES } from "./houses/index.js";
import { RARITY, BASE_SPECIES, TREATS, CATALOG, item, ORNAMENTS, TREE_SLOTS, DAILY, GOALS, ADVENT, WISH_COST, PITY, ODDS, WELL_ONLY, FORECAST, forecast } from "./base-data.js";
export { RARITY, TREATS, CATALOG, item, ORNAMENTS, TREE_SLOTS, DAILY, GOALS, ADVENT, WISH_COST, PITY, ODDS, WELL_ONLY, FORECAST, forecast };

export const SPECIES = [
  ...BASE_SPECIES,
  ...BIRD_SPECIES,
  ...REPTILE_ARRIVALS.map(({ row }) => row),
  ...HOUSE_SPECIES,
];
const speciesById = new Map(SPECIES.map((row) => [row[0], row]));
export const species = (id) => speciesById.get(id);
