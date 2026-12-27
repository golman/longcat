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
export function collisionReason({ segments, direction, cols, rows, obstacles = [], movers = [], grows = false }) {
  const head = segments[0];
  const nx = head.x + direction.x;
  const ny = head.y + direction.y;

  if (nx < 0 || nx >= cols || ny < 0 || ny >= rows) return 'wall';

  for (const o of obstacles) {
    if (o.x === nx && o.y === ny) return 'obstacle';
  }
  for (const m of movers) {
    if (m.x === nx && m.y === ny) return 'obstacle';
  }

  // Если кот не растёт, клетка хвоста освобождается на этом шаге.
  const limit = grows ? segments.length : segments.length - 1;
  for (let i = 0; i < limit; i++) {
    if (segments[i].x === nx && segments[i].y === ny) return 'self';
  }

  return null;
}
