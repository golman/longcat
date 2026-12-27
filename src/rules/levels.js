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

/* ---------- Уровни и цели ---------- */

function pluralForm(n, one, few, many) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}

/** Текст цели уровня. */
export function levelGoalText(type, target) {
  const n = Math.max(1, Math.floor(Number(target) || 1));
  if (type === 'fish') return `Съешь ${n} ${pluralForm(n, 'рыбку', 'рыбки', 'рыбок')}.`;
  if (type === 'golden') return `Съешь ${n} ${pluralForm(n, 'золотую рыбку', 'золотые рыбки', 'золотых рыбок')}.`;
  if (type === 'special') return `Съешь ${n} ${pluralForm(n, 'лакомство', 'лакомства', 'лакомств')}.`;
  if (type === 'grow') return `Вырасти на ${n} ${pluralForm(n, 'клетку', 'клетки', 'клеток')}.`;
  if (type === 'maze') return 'Пройди лабиринт: съешь рыбку, открой ворота и пройди сквозь них.';
  return '';
}

/**
 * Цель уровня. Первые восемь уровней идут по кругу из LEVEL_GOALS,
 * дальше круг повторяется с более трудными числами.
 */
export function levelGoal(level) {
  const lvl = Math.max(1, Math.floor(Number(level) || 1));
  const index = (lvl - 1) % LEVEL_GOALS.length;
  const cycle = Math.floor((lvl - 1) / LEVEL_GOALS.length);
  const base = LEVEL_GOALS[index];
  const target = base.target + cycle * (base.step ?? 0);
  return { type: base.type, target, text: levelGoalText(base.type, target) };
}

/** Прогресс цели уровня по счётчикам забега. */
export function levelProgress(goal, state = {}) {
  switch (goal && goal.type) {
    case 'fish':
      return Math.max(0, Math.floor(state.levelFish || 0));
    case 'golden':
      return Math.max(0, Math.floor(state.levelGolden || 0));
    case 'special':
      return Math.max(0, Math.floor(state.levelSpecial || 0));
    case 'grow':
      // Каждая съеденная рыбка или лакомство добавляет ровно одну клетку.
      return (
        Math.max(0, Math.floor(state.levelFish || 0)) +
        Math.max(0, Math.floor(state.levelGolden || 0)) +
        Math.max(0, Math.floor(state.levelSpecial || 0))
      );
    case 'maze':
      return state.mazePassed ? 1 : 0;
    default:
      return 0;
  }
}

/** Выполнена ли цель уровня. */
export function isLevelComplete(goal, progress) {
  return Boolean(goal) && progress >= goal.target;
}
