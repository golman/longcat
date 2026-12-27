import {
  GOLD_POINTS,
  POINTS,
  SPECIAL_POINTS,
} from '../config.js';

/* ---------- Очки и комбо ---------- */

/** Множитель за золотую рыбку: 1, 2 или 3 (не больше трёх). */
export function goldenComboMultiplier(combo) {
  return Math.min(combo + 1, 3);
}

/** Золотая рыбка съедена — комбо растёт. */
export function comboAfterGolden(combo) {
  return combo + 1;
}

/** Золотая рыбка уплыла — комбо сбрасывается. */
export function comboAfterGoldenMiss() {
  return 0;
}

/** Множитель за серию обычных рыбок: 1, 2 или 3 (не больше трёх). */
export function fishComboMultiplier(combo) {
  return Math.min(combo + 1, 3);
}

/** Обычная рыбка съедена — серия растёт. */
export function comboAfterFish(combo) {
  return combo + 1;
}

/** Золотая рыбка или лакомство уплыли — серия обычных сбрасывается. */
export function comboAfterFishMiss() {
  return 0;
}

/** Очки за один шаг с едой. */
export function eatReward({
  food = false,
  golden = false,
  specialKind = null,
  goldenCombo = 0,
  fishCombo = 0,
} = {}) {
  const goldenMult = goldenComboMultiplier(goldenCombo);
  const fishMult = fishComboMultiplier(fishCombo);
  const points =
    (food ? POINTS * fishMult : 0) +
    (golden ? GOLD_POINTS * goldenMult : 0) +
    (specialKind ? SPECIAL_POINTS[specialKind] : 0);
  return { points, goldenMult, fishMult };
}
