/* ============================================================
   Правила игры: чистые функции без DOM и без побочных эффектов.
   Их проверяют тесты в папке tests/.
   ============================================================ */

import {
  BASE_INTERVAL,
  CELL,
  CHARACTERS,
  DAILY_TASKS,
  FIELDS,
  GOLD_POINTS,
  HISTORY_LIMIT,
  MIN_INTERVAL,
  MODES,
  OBSTACLE_TYPES,
  POINTS,
  SPECIAL_POINTS,
  SPECIAL_TYPES,
  SLOW_FACTOR,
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

/* ---------- Спавн предметов и вещей ---------- */

/** Свободные клетки поля: без кота, вещей, рыбок и лакомств. */
export function freeCells({ cols, rows, segments = [], obstacles = [], food = null, goldenFish = null, specialFood = null } = {}) {
  const occupied = new Set();
  const mark = (p) => {
    if (p) occupied.add(p.y * cols + p.x);
  };
  segments.forEach(mark);
  obstacles.forEach(mark);
  mark(food);
  mark(goldenFish);
  mark(specialFood);
  const cells = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      if (!occupied.has(y * cols + x)) cells.push({ x, y });
    }
  }
  return cells;
}

/** Случайная свободная клетка или null, если поле заполнено. */
export function pickFreeCell(state, random = Math.random) {
  const cells = freeCells(state);
  if (cells.length === 0) return null;
  const index = Math.min(cells.length - 1, Math.max(0, Math.floor(random() * cells.length)));
  return { ...cells[index] };
}

/**
 * Размещает вещи на поле: не на стартовой строке и с зазором в одну клетку.
 * kinds задаёт вид вещи по порядку, дальше вид выбирается случайно.
 */
export function placeObstacles({ cols, rows, count, kinds = [], random = Math.random }) {
  const taken = new Set();
  const startY = Math.floor(rows / 2);
  // Стартовая строка свободна: коту всегда есть куда идти.
  for (let x = 0; x < cols; x++) taken.add(startY * cols + x);
  const obstacles = [];
  let guard = 0;
  while (obstacles.length < count && guard < 600) {
    guard += 1;
    const x = Math.floor(random() * cols);
    const y = Math.floor(random() * rows);
    let clear = true;
    for (let dy = -1; dy <= 1 && clear; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const cx = x + dx;
        const cy = y + dy;
        if (cx < 0 || cx >= cols || cy < 0 || cy >= rows) continue;
        if (taken.has(cy * cols + cx)) {
          clear = false;
          break;
        }
      }
    }
    if (!clear) continue;
    taken.add(y * cols + x);
    const kind =
      obstacles.length < kinds.length ? kinds[obstacles.length] : kinds[Math.floor(random() * kinds.length)];
    obstacles.push({ x, y, kind, seed: random() });
  }
  return obstacles;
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

/* ---------- Расцветка и узор ---------- */

/** Цвета животного: у кота с бантиком своя, отдельная расцветка. */
export function characterColors(character, bowOn, characters = CHARACTERS) {
  const base = characters[character] || characters.cat;
  if (character === 'cat' && bowOn && base.bowPalette) return { ...base, ...base.bowPalette };
  return base;
}

/** Детерминированное случайное число 0..1: seed — целое число, index — номер метки. */
function seededUnit(seed, index) {
  let h = (Math.imul(Math.floor(seed) | 0, 374761393) + Math.imul(index + 1, 668265263)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  h = (h ^ (h >>> 16)) >>> 0;
  return h / 4294967296;
}

function pathSegments(points) {
  const segs = [];
  let total = 0;
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    if (len > 0.01) segs.push({ a, b, len, start: total });
    total += len;
  }
  return { segs, total };
}

function pointAlong(segs, d) {
  let seg = segs[segs.length - 1];
  for (const s of segs) {
    if (d <= s.start + s.len) {
      seg = s;
      break;
    }
  }
  const k = Math.max(0, Math.min(1, (d - seg.start) / seg.len));
  const tx = (seg.b.x - seg.a.x) / seg.len;
  const ty = (seg.b.y - seg.a.y) / seg.len;
  return {
    x: seg.a.x + (seg.b.x - seg.a.x) * k,
    y: seg.a.y + (seg.b.y - seg.a.y) * k,
    nx: -ty,
    ny: tx,
  };
}

/**
 * Метки узора на спине: полоски или пятна с неравным, случайным шагом.
 * points — путь от головы к хвосту. seed — целое число: при одном seed
 * метки стоят на месте, при другом — лежат по-новому.
 * Шаг измеряется в клетках: от minGap до maxGap.
 */
export function patternMarks(
  points,
  { cell = CELL, seed = 0, minGap = 0.5, maxGap = 1.1, startPad = 0.95, endPad = 0.4 } = {},
) {
  if (!Array.isArray(points) || points.length < 2) return [];
  const { segs, total } = pathSegments(points);
  const marks = [];
  if (segs.length === 0) return marks;
  let d = cell * startPad;
  let index = 0;
  while (d <= total - cell * endPad && index < 200) {
    const p = pointAlong(segs, d);
    marks.push({
      x: p.x,
      y: p.y,
      nx: p.nx,
      ny: p.ny,
      offset: seededUnit(seed, index * 3 + 1) * 2 - 1,
      scale: 0.8 + seededUnit(seed, index * 3 + 2) * 0.35,
    });
    const gap = minGap + seededUnit(seed, index * 3 + 3) * (maxGap - minGap);
    d += cell * gap;
    index += 1;
  }
  return marks;
}

/** Чёрные участки панды на пути: плечи у головы и зад у хвоста. */
export function pandaSections(total, cell = CELL) {
  const front = Math.min(total, cell * 1.3);
  const rear = Math.max(front, total - cell * 1.05);
  return { front, rear };
}

/**
 * Чёрные пятна на белой спине панды. Шаг, размер и боковой сдвиг случайные.
 * Первое пятно всегда заходит за край спины — оно обрезано краем тела.
 */
export function pandaSpots(points, { cell = CELL, seed = 0 } = {}) {
  if (!Array.isArray(points) || points.length < 2) return [];
  const { segs, total } = pathSegments(points);
  if (segs.length === 0) return [];
  const bodyHalf = cell * 0.3;
  const spots = [];
  const end = total - cell * 1.35;
  let d = cell * 1.55;
  let index = 0;
  while (d <= end && index < 24) {
    const p = pointAlong(segs, d);
    const radius = cell * (0.24 + seededUnit(seed, index * 4 + 801) * 0.16);
    const side = seededUnit(seed, index * 4 + 802) < 0.5 ? 1 : -1;
    const spread = seededUnit(seed, index * 4 + 803);
    // Первое пятно всегда обрезано краем, остальные — как выйдет.
    const lateral = index === 0 ? side * (bodyHalf - cell * 0.05) : side * spread * bodyHalf * 0.9;
    spots.push({
      x: p.x + p.nx * lateral,
      y: p.y + p.ny * lateral,
      radius,
      cut: Math.abs(lateral) + radius > bodyHalf,
    });
    // Пятен мало: шаг заметно больше, чем у полосок кота.
    d += cell * (2.4 + seededUnit(seed, index * 4 + 804) * 1.8);
    index += 1;
  }
  return spots;
}

/* ---------- Лапы ---------- */

/**
 * Четыре точки крепления лап: пара у головы и пара у хвоста.
 * points — путь кота от головы к хвосту. У каждой лапы есть положение,
 * касательная (tx, ty) и направление наружу (nx, ny). Лап всегда четыре.
 */
export function legAnchors(points, { spacing = CELL } = {}) {
  if (!Array.isArray(points) || points.length < 2) return [];
  const segs = [];
  let total = 0;
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    segs.push({ a, b, len, start: total });
    total += len;
  }
  // Передняя пара чуть дальше от головы, чтобы её не закрывали уши.
  const front = Math.min(spacing * 0.75, total * 0.35);
  const rear = Math.max(front, total - Math.min(spacing * 0.5, total * 0.35));
  const targets = [front, rear];
  const legs = [];
  for (let k = 0; k < targets.length; k++) {
    const d = targets[k];
    let seg = segs[segs.length - 1];
    for (const s of segs) {
      if (s.len > 0 && d <= s.start + s.len) {
        seg = s;
        break;
      }
    }
    const t = seg.len > 0 ? Math.max(0, Math.min(1, (d - seg.start) / seg.len)) : 1;
    const x = seg.a.x + (seg.b.x - seg.a.x) * t;
    const y = seg.a.y + (seg.b.y - seg.a.y) * t;
    const tx = seg.len > 0 ? (seg.b.x - seg.a.x) / seg.len : 1;
    const ty = seg.len > 0 ? (seg.b.y - seg.a.y) / seg.len : 0;
    for (const side of [-1, 1]) {
      legs.push({ x, y, tx, ty, nx: -ty * side, ny: tx * side, side, front: k === 0 });
    }
  }
  return legs;
}

/* ---------- Бантик кота ---------- */

/** Бантик виден только у кота и только когда его включили в настройках. */
export function hasBow(character, bowOn) {
  return character === 'cat' && Boolean(bowOn);
}

/* ---------- Незавершённый забег ---------- */

/** Снимок незавершённого забега для localStorage. */
export function snapshotRun(g) {
  return {
    mode: g.mode,
    field: g.field,
    segments: g.segments.map((s) => ({ x: s.x, y: s.y })),
    direction: { x: g.direction.x, y: g.direction.y },
    turnQueue: g.turnQueue.map((d) => ({ x: d.x, y: d.y })),
    food: g.food ? { x: g.food.x, y: g.food.y } : null,
    obstacles: g.obstacles.map((o) => ({ x: o.x, y: o.y, kind: o.kind, seed: o.seed })),
    goldenFish: g.goldenFish ? { x: g.goldenFish.x, y: g.goldenFish.y } : null,
    specialFood: g.specialFood ? { x: g.specialFood.x, y: g.specialFood.y, kind: g.specialFood.kind } : null,
    specialRemaining: g.specialRemaining,
    specialStreak: g.specialStreak,
    slowRemaining: g.slowRemaining,
    goldenRemaining: g.goldenRemaining,
    goldenStreak: g.goldenStreak,
    score: g.score,
    eaten: g.eaten,
    bestAtStart: g.bestAtStart,
    interval: g.interval,
    timeRemaining: g.timeRemaining,
    runTime: g.runTime,
    goldenEaten: g.goldenEaten,
    specialEaten: g.specialEaten,
    goldenCombo: g.goldenCombo,
    fishCombo: g.fishCombo,
  };
}

function cleanNumber(value, fallback = 0, max = Infinity) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(0, num));
}

function isCell(point) {
  return Boolean(point) && Number.isInteger(point.x) && Number.isInteger(point.y) && point.x >= 0 && point.y >= 0;
}

function isUnitDir(dir) {
  return Boolean(dir) && Math.abs(dir.x) + Math.abs(dir.y) === 1 && Number.isInteger(dir.x) && Number.isInteger(dir.y);
}

/**
 * Проверяет и чистит сохранённый забег.
 * Возвращает готовый к игре объект или null, если сохранение битое.
 */
export function sanitizeSavedRun(saved, { modes = MODES, fields = FIELDS } = {}) {
  if (!saved || typeof saved !== 'object') return null;
  if (!modes[saved.mode] || !fields[saved.field]) return null;

  const { cols, rows } = fields[saved.field];
  const inBoard = (p) => isCell(p) && p.x < cols && p.y < rows;

  if (!Array.isArray(saved.segments) || saved.segments.length === 0) return null;
  if (!saved.segments.every(inBoard)) return null;
  if (!isUnitDir(saved.direction)) return null;

  const segments = saved.segments.map((s) => ({ x: s.x, y: s.y }));
  const direction = { x: saved.direction.x, y: saved.direction.y };
  const turnQueue = Array.isArray(saved.turnQueue)
    ? saved.turnQueue.filter(isUnitDir).slice(0, 2).map((d) => ({ x: d.x, y: d.y }))
    : [];

  const food = inBoard(saved.food) ? { x: saved.food.x, y: saved.food.y } : null;
  const goldenFish = inBoard(saved.goldenFish) ? { x: saved.goldenFish.x, y: saved.goldenFish.y } : null;
  const specialFood =
    inBoard(saved.specialFood) && SPECIAL_TYPES.includes(saved.specialFood.kind)
      ? { x: saved.specialFood.x, y: saved.specialFood.y, kind: saved.specialFood.kind }
      : null;
  const obstacles = Array.isArray(saved.obstacles)
    ? saved.obstacles
        .filter((o) => inBoard(o) && OBSTACLE_TYPES.includes(o.kind))
        .map((o) => ({ x: o.x, y: o.y, kind: o.kind, seed: cleanNumber(o.seed, 0, 1) }))
    : [];

  const timeMax = modes[saved.mode].time || 0;
  const interval = Math.min(BASE_INTERVAL, Math.max(MIN_INTERVAL, cleanNumber(saved.interval, BASE_INTERVAL)));

  return {
    mode: saved.mode,
    field: saved.field,
    segments,
    direction,
    turnQueue,
    food,
    obstacles,
    goldenFish,
    specialFood,
    specialRemaining: cleanNumber(saved.specialRemaining),
    specialStreak: cleanNumber(saved.specialStreak),
    slowRemaining: cleanNumber(saved.slowRemaining),
    goldenRemaining: cleanNumber(saved.goldenRemaining),
    goldenStreak: cleanNumber(saved.goldenStreak),
    score: Math.floor(cleanNumber(saved.score)),
    eaten: Math.floor(cleanNumber(saved.eaten)),
    bestAtStart: Math.floor(cleanNumber(saved.bestAtStart)),
    interval,
    timeRemaining: timeMax > 0 ? Math.min(timeMax, cleanNumber(saved.timeRemaining)) : 0,
    runTime: cleanNumber(saved.runTime),
    goldenEaten: Math.floor(cleanNumber(saved.goldenEaten)),
    specialEaten: Math.floor(cleanNumber(saved.specialEaten)),
    goldenCombo: Math.floor(cleanNumber(saved.goldenCombo)),
    fishCombo: Math.floor(cleanNumber(saved.fishCombo)),
  };
}

/** Дата вида YYYY-MM-DD → ДД.ММ.ГГГГ для показа. */
export function formatRunDate(dateKey) {
  if (typeof dateKey !== 'string') return '';
  const parts = dateKey.split('-');
  if (parts.length !== 3) return dateKey;
  return `${parts[2]}.${parts[1]}.${parts[0]}`;
}
