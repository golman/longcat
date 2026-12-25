/* ============================================================
   Правила игры: чистые функции без DOM и без побочных эффектов.
   Их проверяют тесты в папке tests/.
   ============================================================ */

import {
  BASE_INTERVAL,
  DAILY_TASKS,
  GOLD_POINTS,
  MIN_INTERVAL,
  POINTS,
  SLOW_FACTOR,
  SPECIAL_POINTS,
  SPEED_STEP,
} from './config.js';

/* ---------- Столкновения ---------- */

/** Что лежит в клетке (x, y): обычная рыбка, золотая или лакомство. */
export function eatsAt(x, y, { food = null, goldenFish = null, specialFood = null } = {}) {
  const foodEaten = Boolean(food && food.x === x && food.y === y);
  const golden = Boolean(goldenFish && goldenFish.x === x && goldenFish.y === y);
  const special = Boolean(specialFood && specialFood.x === x && specialFood.y === y);
  return { food: foodEaten, golden, special, any: foodEaten || golden || special };
}

/**
 * Проверяет следующий шаг головы.
 * Возвращает 'wall', 'obstacle', 'self' или null, если шаг безопасен.
 * Если кот в этом шаге растёт (grows), хвост ещё не освобождается.
 */
export function collisionReason({ segments, direction, cols, rows, obstacles = [], grows = false }) {
  const head = segments[0];
  const nx = head.x + direction.x;
  const ny = head.y + direction.y;

  if (nx < 0 || nx >= cols || ny < 0 || ny >= rows) return 'wall';

  for (const o of obstacles) {
    if (o.x === nx && o.y === ny) return 'obstacle';
  }

  // Если кот не растёт, клетка хвоста освобождается на этом шаге.
  const limit = grows ? segments.length : segments.length - 1;
  for (let i = 0; i < limit; i++) {
    if (segments[i].x === nx && segments[i].y === ny) return 'self';
  }

  return null;
}

/* ---------- Буфер поворотов ---------- */

/** Добавляет направление в буфер поворотов. Возвращает новый буфер. */
export function queueDirection(queue, direction, dir) {
  // Направление, в котором кот пойдёт после всех буферных поворотов.
  const last = queue.length > 0 ? queue[queue.length - 1] : direction;
  if (dir.x === last.x && dir.y === last.y) return queue;

  // Разворот назад заменяет последний буферный поворот (передумал).
  if (dir.x === -last.x && dir.y === -last.y) {
    if (queue.length > 0) {
      const next = queue.slice();
      next[next.length - 1] = { x: dir.x, y: dir.y };
      return next;
    }
    return queue;
  }

  // Возврат к прежнему курсу отменяет последний буферный поворот.
  if (queue.length > 0) {
    const before = queue.length > 1 ? queue[queue.length - 2] : direction;
    if (dir.x === before.x && dir.y === before.y) return queue.slice(0, -1);
  }

  if (queue.length < 2) return [...queue, { x: dir.x, y: dir.y }];
  return queue;
}

/** Берёт один поворот из буфера для следующего шага. */
export function takeQueuedTurn(queue, direction) {
  if (queue.length === 0) return { queue, direction };
  const [next, ...rest] = queue;
  if (next.x === -direction.x && next.y === -direction.y) {
    return { queue: rest, direction };
  }
  return { queue: rest, direction: next };
}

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

/* ---------- Задача дня ---------- */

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
