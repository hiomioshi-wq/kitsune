// Shared bonus roll used by every egg and pod hatch path.
export const EGG_ULTRA_CHASE_ID = "egg_ultra_wishstar";
export const EGG_ULTRA_CHASE_ODDS = 500_000;

export function rollUltraChase(random = Math.random) {
  return random() < 1 / EGG_ULTRA_CHASE_ODDS ? EGG_ULTRA_CHASE_ID : null;
}

export const ULTRA_CHASE_CHANCE = `0.0002% (1 in ${EGG_ULTRA_CHASE_ODDS.toLocaleString("en-US")})`;
