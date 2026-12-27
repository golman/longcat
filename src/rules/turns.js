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
import { collisionReason } from './collisions.js';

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

/**
 * Куда повернуть коту, если щит принял удар.
 * Сначала ищет свободный путь: буферный поворот, повороты на 90°, разворот.
 * Если все пути заняты вещами или пылесосами, щит ломает ближайшую помеху.
 * Возвращает { direction, queue, remove } или null, если выхода нет.
 */
export function shieldEscape({ segments, direction, queue = [], cols, rows, obstacles = [], movers = [] }) {
  const head = segments[0];
  const collides = (dir) =>
    collisionReason({ segments, direction: dir, cols, rows, obstacles, movers, grows: false });
  const queued = takeQueuedTurn(queue, direction);
  const turns = [
    { x: -direction.y, y: direction.x },
    { x: direction.y, y: -direction.x },
    { x: -direction.x, y: -direction.y },
  ];
  const seen = new Set();
  const candidates = [];
  for (const dir of [queued.direction, ...turns]) {
    const key = `${dir.x},${dir.y}`;
    if (seen.has(key)) continue;
    seen.add(key);
    candidates.push(dir);
  }

  for (const dir of candidates) {
    if (!collides(dir)) return { direction: dir, queue: queued.queue, remove: null };
  }
  for (const dir of candidates) {
    if (collides(dir) !== 'obstacle') continue;
    const x = head.x + dir.x;
    const y = head.y + dir.y;
    const blocked = obstacles.some((o) => o.x === x && o.y === y) || movers.some((m) => m.x === x && m.y === y);
    if (blocked) return { direction: dir, queue: queued.queue, remove: { x, y } };
  }
  return null;
}
