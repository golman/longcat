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

/* ---------- История забегов ---------- */

/** Добавляет забег в историю: новый сверху, хранятся последние HISTORY_LIMIT штук. */
export function addRunToHistory(history, run, dateKey, limit = HISTORY_LIMIT) {
  const list = Array.isArray(history) ? history : [];
  const entry = {
    mode: run && typeof run.mode === 'string' && run.mode ? run.mode : 'classic',
    score: Math.max(0, Math.floor(Number(run && run.score) || 0)),
    length: Math.max(0, Math.floor(Number(run && run.length) || 0)),
    eaten: Math.max(0, Math.floor(Number(run && run.eaten) || 0)),
    date: typeof dateKey === 'string' ? dateKey : '',
  };
  const max = Math.max(1, Math.floor(Number(limit) || HISTORY_LIMIT));
  return [entry, ...list].slice(0, max);
}
