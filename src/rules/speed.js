import {
  BASE_INTERVAL,
  MIN_INTERVAL,
  SLOW_FACTOR,
  SPEED_STEP,
} from '../config.js';

/* ---------- Скорость ---------- */

/** Интервал шага после съеденной рыбки. */
export function intervalAfterEat({ interval, eaten, speedUp }) {
  if (!speedUp) return interval;
  return Math.max(MIN_INTERVAL, BASE_INTERVAL - eaten * SPEED_STEP);
}

/** Интервал шага с учётом замедления от молока. */
export function stepInterval(interval, slowRemaining) {
  return slowRemaining > 0 ? interval * SLOW_FACTOR : interval;
}

/** Уровень скорости от 1 до 5 для полоски скорости. */
export function speedLevel(interval) {
  const progress = (BASE_INTERVAL - interval) / (BASE_INTERVAL - MIN_INTERVAL);
  return 1 + Math.min(4, Math.floor(progress * 5 + 1e-6));
}
