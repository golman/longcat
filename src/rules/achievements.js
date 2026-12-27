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

/* ---------- Прогресс достижений ---------- */

/** Текущий и целевой прогресс достижения по состоянию игры. */
export function achievementProgress(id, state = {}) {
  const n = (value) => Math.max(0, Math.floor(Number(value) || 0));
  const length = n(state.length);
  const score = n(state.score);
  switch (id) {
    case 'first':
      return { current: state.eaten > 0 ? 1 : 0, target: 1 };
    case 'golden':
      return { current: Math.min(1, n(state.goldenEaten)), target: 1 };
    case 'gourmet':
      return {
        current: Math.min(SPECIAL_TYPES.length, (state.tasted || []).length),
        target: SPECIAL_TYPES.length,
      };
    case 'length15':
      return { current: Math.min(15, length), target: 15 };
    case 'length20':
      return { current: Math.min(20, length), target: 20 };
    case 'relax50':
      return { current: state.mode === 'relax' ? Math.min(50, score) : 0, target: 50 };
    case 'sprint100':
      return { current: state.mode === 'timed' ? Math.min(100, score) : 0, target: 100 };
    case 'daily':
      return { current: state.dailyDone ? 1 : 0, target: 1 };
    case 'streak3':
      return { current: Math.min(3, n(state.streak)), target: 3 };
    case 'record':
      return { current: state.bestAtStart > 0 && score > state.bestAtStart ? 1 : 0, target: 1 };
    case 'combos':
      return {
        current: Math.min(3, n(state.fishCombo)) + Math.min(3, n(state.goldenCombo)),
        target: 6,
      };
    default:
      return { current: 0, target: 1 };
  }
}

/** Дата вида YYYY-MM-DD → ДД.ММ.ГГГГ для показа. */
export function formatRunDate(dateKey) {
  if (typeof dateKey !== 'string') return '';
  const parts = dateKey.split('-');
  if (parts.length !== 3) return dateKey;
  return `${parts[2]}.${parts[1]}.${parts[0]}`;
}
