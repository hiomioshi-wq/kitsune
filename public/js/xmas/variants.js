// A mask records the exact coat found on one encounter.
export const PET_TRAITS = [
  { bit: 1, name: "Golden", color: "#ffc64d", rate: .08 },
  { bit: 2, name: "Rainbow", color: "#c49aff", rate: .012 },
  { bit: 4, name: "Shiny", color: "#eefbff", rate: .045 },
  { bit: 8, name: "Emerald", color: "#49e7a1", rate: .025 },
  { bit: 16, name: "Bestie", color: "#ff6fb0", rate: .022 },
  { bit: 32, name: "Siren-Touched", color: "#b58cff", rate: .02 },
  { bit: 64, name: "Spotlight", color: "#ffe066", rate: .02 },
  { bit: 128, name: "Sakura", color: "#ffb7d5", rate: .035 },
  { bit: 256, name: "Frost", color: "#7ee8ff", rate: .035 },
  { bit: 512, name: "Shadow", color: "#9c7cff", rate: .028 },
];
const CHARM_BIT = { madison: 16, calypso: 32, lux: 64 };
const oddsBySpecies = new Map();

export function petVariantOdds(id) {
  if (!oddsBySpecies.has(id)) {
    const odds = PET_TRAITS.map(({ name, rate }) => {
      let hash = 2166136261;
      for (const char of `${name}:${id}`) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
      return rate * (.65 + (hash >>> 0) / 4294967296 * .7);
    });
    oddsBySpecies.set(id, odds);
  }
  return oddsBySpecies.get(id);
}

export function rollPetVariant(id, random = Math.random, charm = "") {
  const odds = petVariantOdds(id);
  const boostBit = CHARM_BIT[charm] || 0;
  return PET_TRAITS.reduce((mask, { bit }, i) => {
    const p = bit === boostBit ? Math.max(odds[i], .35) : odds[i];
    return random() < p ? mask | bit : mask;
  }, 0);
}

export const petVariantName = (mask) => PET_TRAITS.filter(({ bit }) => mask & bit).map(({ name }) => name).join(" + ");
