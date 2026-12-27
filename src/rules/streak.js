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

/* ---------- Серия дней ---------- */

/** Ключ предыдущего дня для даты вида YYYY-MM-DD. */
export function previousDayKey(dateKey) {
  const [year, month, day] = dateKey.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCDate(date.getUTCDate() - 1);
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Серия после выполнения задачи дня.
 * Если вчера задача тоже была выполнена, серия растёт на 1, иначе начинается с 1.
 * Повторное выполнение в тот же день серию не меняет.
 */
export function nextStreak(progress, today) {
  const last = progress && progress.lastDoneDate ? progress.lastDoneDate : null;
  const streak = progress && Number.isFinite(progress.streak) ? Math.max(0, progress.streak) : 0;
  if (last === today) return { lastDoneDate: today, streak };
  if (last === previousDayKey(today)) return { lastDoneDate: today, streak: streak + 1 };
  return { lastDoneDate: today, streak: 1 };
}

/**
 * Текущая серия на сегодня.
 * Серия жива, пока сегодняшний день не кончился: если вчера задача выполнена,
 * счётчик показывается до конца сегодняшнего дня.
 */
export function currentStreak(progress, today) {
  if (!progress || !progress.lastDoneDate) return 0;
  if (progress.lastDoneDate === today || progress.lastDoneDate === previousDayKey(today)) {
    return Math.max(0, progress.streak || 0);
  }
  return 0;
}

/** Слово «день» в правильной форме для числа. */
export function daysWord(count) {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return 'день';
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'дня';
  return 'дней';
}
