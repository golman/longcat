import {
  BASE_INTERVAL,
  CELL,
  CHARACTERS,
  COINS_PER_POINT,
  COINS_RUN_BASE,
  DAILY_TASKS,
  FIELDS,
  GATE_KIND,
  GOLD_CHANCE,
  GOLD_GUARANTEE,
  GOLD_LIFETIME,
  GOLD_LURE_CHANCE,
  GOLD_LURE_GUARANTEE,
  GOLD_LURE_LIFETIME_MULT,
  GOLD_LURE_MIN_EATEN,
  GOLD_MIN_EATEN,
  GOLD_POINTS,
  HISTORY_LIMIT,
  LEVEL_GOALS,
  MIN_INTERVAL,
  MODES,
  MOVER_MIN_EATEN,
  MOVER_SPAWN_GAP,
  MOVER_STEP_MS,
  MOVER_TURN_CHANCE,
  OBSTACLE_GROW_EVERY,
  OBSTACLE_MIN_EATEN,
  OBSTACLE_TYPES,
  POINTS,
  SPECIAL_POINTS,
  SPECIAL_TYPES,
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
