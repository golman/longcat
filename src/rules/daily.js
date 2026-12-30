import {
  DAILY_TASKS,
} from '../config.js';

/* ---------- Задача дня ---------- */

/** Детерминированный seed забега дня: одна дата — одна раскладка у всех игроков. */
export function dailyRunSeed(dateKey) {
  let hash = 0;
  for (let i = 0; i < dateKey.length; i++) hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0;
  return hash || 1;
}

/** Выбирает задачу дня по ключу даты. Одна и та же дата даёт одну и ту же задачу. */
export function pickDailyTask(dateKey) {
  let hash = 0;
  for (let i = 0; i < dateKey.length; i++) hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0;
  return DAILY_TASKS[hash % DAILY_TASKS.length];
}

/** Текущий прогресс задачи дня по статистике забега. */
export function dailyValueFor(task, stats = {}) {
  switch (task && task.type) {
    case 'score':
      return stats.score ?? 0;
    case 'eaten':
      return stats.eaten ?? 0;
    case 'length':
      return stats.length ?? 0;
    case 'golden':
      return stats.goldenEaten ?? 0;
    case 'special':
      return stats.specialEaten ?? 0;
    case 'time':
      return Math.floor((stats.runTime ?? 0) / 1000);
    default:
      return 0;
  }
}

/** Выполнена ли задача дня при таком прогрессе. */
export function isDailyComplete(task, value) {
  return Boolean(task) && value >= task.target;
}
