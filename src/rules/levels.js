import { LEVEL_GOALS } from '../config.js';

/* ---------- Уровни и цели ---------- */

function pluralForm(n, one, few, many) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}

const GOAL_TEXT = {
  ru: {
    fish: (n) => `Съешь ${n} ${pluralForm(n, 'рыбку', 'рыбки', 'рыбок')}.`,
    golden: (n) =>
      `Съешь ${n} ${pluralForm(n, 'золотую рыбку', 'золотые рыбки', 'золотых рыбок')}.`,
    special: (n) => `Съешь ${n} ${pluralForm(n, 'лакомство', 'лакомства', 'лакомств')}.`,
    grow: (n) => `Вырасти на ${n} ${pluralForm(n, 'клетку', 'клетки', 'клеток')}.`,
    maze: () => 'Пройди лабиринт: съешь рыбку, открой ворота и пройди сквозь них.',
  },
  en: {
    fish: (n) => `Eat ${n} fish.`,
    golden: (n) => `Eat ${n} golden fish.`,
    special: (n) => `Eat ${n} ${n === 1 ? 'treat' : 'treats'}.`,
    grow: (n) => `Grow by ${n} ${n === 1 ? 'cell' : 'cells'}.`,
    maze: () => 'Pass the maze: eat a fish, open the gate and go through it.',
  },
};

/** Текст цели уровня. */
export function levelGoalText(type, target, lang = 'ru') {
  const n = Math.max(1, Math.floor(Number(target) || 1));
  const format = GOAL_TEXT[lang]?.[type];
  return format ? format(n) : '';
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
  return {
    type: base.type,
    target,
    text: levelGoalText(base.type, target),
    textEn: levelGoalText(base.type, target, 'en'),
  };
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
