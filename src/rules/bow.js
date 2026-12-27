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

/* ---------- Бантик кота ---------- */

/** Бантик виден только у кота и только когда его включили в настройках. */
export function hasBow(character, bowOn) {
  return character === 'cat_bow' || (character === 'cat' && Boolean(bowOn));
}

/** Начальное состояние бантика при загрузке сохранения. */
export function initialBow(character, savedBow) {
  if (character === 'cat_bow') return true;
  if (character === 'cat') return Boolean(savedBow);
  return false;
}
