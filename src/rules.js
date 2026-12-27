/* ============================================================
   Правила игры: чистые функции без DOM и без побочных эффектов.
   Их проверяют тесты в папке tests/.
   ============================================================ */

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
} from './config.js';

/* ---------- Монеты ---------- */

/** Сколько монет приносит забег с таким счётом. */
export function coinsForRun(score = 0) {
  const safe = Number.isFinite(score) ? Math.max(0, score) : 0;
  return Math.max(1, Math.floor(COINS_RUN_BASE + safe * COINS_PER_POINT));
}

/* ---------- Золотая приманка ---------- */

/** Есть ли у игрока постоянный бонус «Золотая приманка». */
export function hasGoldenLure(owned = []) {
  return owned.includes('golden_lure');
}

/** Сколько миллисекунд живёт золотая рыбка с учётом приманки. */
export function goldenLifetime(owned = []) {
  return hasGoldenLure(owned) ? Math.round(GOLD_LIFETIME * GOLD_LURE_LIFETIME_MULT) : GOLD_LIFETIME;
}

/** Шанс, гарантия и порог появления золотой рыбки с учётом приманки. */
export function goldenSpawnRules(owned = []) {
  if (hasGoldenLure(owned)) {
    return {
      minEaten: GOLD_LURE_MIN_EATEN,
      chance: GOLD_LURE_CHANCE,
      guarantee: GOLD_LURE_GUARANTEE,
    };
  }
  return { minEaten: GOLD_MIN_EATEN, chance: GOLD_CHANCE, guarantee: GOLD_GUARANTEE };
}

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

/* ---------- Спавн предметов и вещей ---------- */

/** Свободные клетки поля: без кота, вещей, рыбок и лакомств. */
export function freeCells({
  cols,
  rows,
  segments = [],
  obstacles = [],
  movers = [],
  food = null,
  goldenFish = null,
  specialFood = null,
} = {}) {
  const occupied = new Set();
  const mark = (p) => {
    if (p) occupied.add(p.y * cols + p.x);
  };
  segments.forEach(mark);
  obstacles.forEach(mark);
  movers.forEach(mark);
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

/**
 * Свободные клетки, достижимые от головы кота обходом по свободным клеткам.
 * Нужно, чтобы еда и предметы не появлялись в зонах, отрезанных хвостом или вещами.
 */
export function reachableCells({
  cols,
  rows,
  segments = [],
  obstacles = [],
  movers = [],
  food = null,
  goldenFish = null,
  specialFood = null,
} = {}) {
  const blocked = new Set();
  const mark = (p) => {
    if (p) blocked.add(p.y * cols + p.x);
  };
  segments.forEach(mark);
  obstacles.forEach(mark);
  movers.forEach(mark);
  mark(food);
  mark(goldenFish);
  mark(specialFood);

  const head = segments[0];
  if (!head) return freeCells({ cols, rows, segments, obstacles, movers, food, goldenFish, specialFood });

  const visited = new Set();
  const queue = [head];
  visited.add(head.y * cols + head.x);
  const dirs = [{ x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }];
  while (queue.length) {
    const cur = queue.shift();
    for (const d of dirs) {
      const nx = cur.x + d.x;
      const ny = cur.y + d.y;
      if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
      const key = ny * cols + nx;
      if (blocked.has(key) || visited.has(key)) continue;
      visited.add(key);
      queue.push({ x: nx, y: ny });
    }
  }
  return freeCells({ cols, rows, segments, obstacles, movers, food, goldenFish, specialFood }).filter((c) =>
    visited.has(c.y * cols + c.x),
  );
}

/** Проверка, достижима ли клетка от головы кота. */
export function isReachable(state, cell) {
  if (!cell) return false;
  return reachableCells(state).some((c) => c.x === cell.x && c.y === cell.y);
}

function pickFrom(cells, random) {
  if (cells.length === 0) return null;
  const index = Math.min(cells.length - 1, Math.max(0, Math.floor(random() * cells.length)));
  return { ...cells[index] };
}

// Предметы стараемся ставить не у самых краёв поля, а ближе к центру.
const SPAWN_EDGE_MARGIN = 2;

/** Выбирает клетку подальше от краёв, а если таких нет — любую из списка. */
function pickNotAtEdge(cells, cols, rows, random) {
  for (let margin = SPAWN_EDGE_MARGIN; margin >= 1; margin--) {
    const inner = cells.filter(
      (c) => c.x >= margin && c.y >= margin && c.x < cols - margin && c.y < rows - margin,
    );
    if (inner.length > 0) return pickFrom(inner, random);
  }
  return pickFrom(cells, random);
}

/** Случайная свободная клетка или null, если поле заполнено. */
export function pickFreeCell(state, random = Math.random) {
  return pickFrom(reachableCells(state), random);
}

/**
 * Клетка для рыбки или лакомства: сначала достижимая от головы,
 * а если такой нет — любая свободная, чтобы на поле всегда была еда.
 * Среди подходящих клеток выбирается не у края поля.
 */
export function pickSpawnCell(state, random = Math.random) {
  const reachable = reachableCells(state);
  const cells = reachable.length > 0 ? reachable : freeCells(state);
  return pickNotAtEdge(cells, state.cols, state.rows, random);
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

/* ---------- Вещи появляются по ходу забега ---------- */

/** Сколько вещей должно быть на поле при таком числе съеденного. */
export function obstacleTarget(
  eaten,
  maxItems,
  every = OBSTACLE_GROW_EVERY,
  minEaten = OBSTACLE_MIN_EATEN,
) {
  const max = Math.max(0, Math.floor(Number(maxItems) || 0));
  if (max === 0) return 0;
  const step = Math.max(1, Math.floor(Number(every) || 1));
  const min = Math.max(0, Math.floor(Number(minEaten) || 0));
  const count = Math.max(0, Math.floor(Number(eaten) || 0));
  if (count < min) return 0;
  return Math.min(max, 1 + Math.floor((count - min) / step));
}

/**
 * Новая вещь на поле. Клетка должна быть свободна и далеко от головы,
 * чтобы вещь не появилась прямо перед носом кота.
 */
export function spawnObstacle({
  cols,
  rows,
  segments = [],
  obstacles = [],
  movers = [],
  food = null,
  goldenFish = null,
  specialFood = null,
  maze = null,
  kinds = OBSTACLE_TYPES,
  random = Math.random,
} = {}) {
  const head = segments[0];
  // Проход лабиринта и ворота не заваливаем: иначе стену не обойти.
  const isMazeWay = (c) =>
    Boolean(
      maze &&
        ((c.x === maze.passage.x && c.y === maze.passage.y) || (c.x === maze.gate.x && c.y === maze.gate.y)),
    );
  const cells = reachableCells({ cols, rows, segments, obstacles, movers, food, goldenFish, specialFood }).filter(
    (c) => (!head || Math.max(Math.abs(c.x - head.x), Math.abs(c.y - head.y)) > 2) && !isMazeWay(c),
  );
  const cell = pickNotAtEdge(cells, cols, rows, random);
  if (!cell) return null;
  const kind = kinds[Math.min(kinds.length - 1, Math.floor(random() * kinds.length))];
  return { x: cell.x, y: cell.y, kind, seed: random() };
}

/* ---------- Лабиринт из коробок ---------- */

/**
 * Стена из коробок поперёк поля. В стене два прохода: обычный и закрытые ворота.
 * Линия стены не проходит через кота. Возвращает { orient, index, passage, gate, obstacles }
 * или null, если свободной линии нет. Сами ворота кладёт на поле вызывающий код.
 */
export function placeMaze({
  cols,
  rows,
  segments = [],
  obstacles = [],
  movers = [],
  food = null,
  goldenFish = null,
  specialFood = null,
  random = Math.random,
} = {}) {
  const blocked = new Set();
  const mark = (p) => {
    if (p) blocked.add(p.y * cols + p.x);
  };
  segments.forEach(mark);
  movers.forEach(mark);
  mark(food);
  mark(goldenFish);
  mark(specialFood);
  const taken = new Set(obstacles.map((o) => o.y * cols + o.x));

  const snakeRows = new Set(segments.map((s) => s.y));
  const snakeCols = new Set(segments.map((s) => s.x));
  const lines = [];
  for (let y = 1; y < rows - 1; y++) if (!snakeRows.has(y)) lines.push({ orient: 'h', index: y });
  for (let x = 1; x < cols - 1; x++) if (!snakeCols.has(x)) lines.push({ orient: 'v', index: x });
  for (let i = lines.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [lines[i], lines[j]] = [lines[j], lines[i]];
  }
  // Стена не встаёт вплотную к голове кота, если есть другая линия.
  const head = segments[0];
  const nearHead = (line) => {
    if (!head) return 0;
    const at = line.orient === 'h' ? head.y : head.x;
    return Math.abs(at - line.index) <= 1 ? 1 : 0;
  };
  lines.sort((a, b) => nearHead(a) - nearHead(b));

  for (const line of lines) {
    const len = line.orient === 'h' ? cols : rows;
    const pointAt = (i) => (line.orient === 'h' ? { x: i, y: line.index } : { x: line.index, y: i });
    const free = [];
    for (let i = 1; i < len - 1; i++) {
      const p = pointAt(i);
      const key = p.y * cols + p.x;
      if (!blocked.has(key) && !taken.has(key)) free.push(i);
    }
    // Два прохода на расстоянии хотя бы три клетки.
    const pairs = [];
    for (let a = 0; a < free.length; a++) {
      for (let b = a + 1; b < free.length; b++) {
        if (free[b] - free[a] >= 3) pairs.push([free[a], free[b]]);
      }
    }
    if (pairs.length === 0) continue;
    const [passageIndex, gateIndex] = pairs[Math.min(pairs.length - 1, Math.floor(random() * pairs.length))];
    const passage = pointAt(passageIndex);
    const gate = pointAt(gateIndex);
    const boxes = [];
    for (let i = 0; i < len; i++) {
      if (i === passageIndex || i === gateIndex) continue;
      const p = pointAt(i);
      const key = p.y * cols + p.x;
      if (blocked.has(key) || taken.has(key)) continue;
      boxes.push({ x: p.x, y: p.y, kind: 'box', seed: random(), maze: true });
    }
    return { orient: line.orient, index: line.index, passage, gate, obstacles: boxes };
  }
  return null;
}

/** Убирает ворота с поля: возвращает вещи без клетки ворот. */
export function openGate(obstacles, gate) {
  if (!gate) return obstacles;
  return obstacles.filter((o) => !(o.x === gate.x && o.y === gate.y));
}

/** Прошёл ли кот сквозь открытые ворота лабиринта. */
export function passedGate(maze, cell) {
  return Boolean(maze && maze.opened && cell && cell.x === maze.gate.x && cell.y === maze.gate.y);
}

/** Убирает коробки лабиринта с поля. */
export function removeMazeWalls(obstacles) {
  return obstacles.filter((o) => !o.maze);
}

/* ---------- Робот-пылесос: движущаяся помеха ---------- */

/** Сколько пылесосов должно ездить по полю при таком числе съеденного. */
export function moverCountTarget(eaten, maxMovers, mode = null) {
  let allowMovers = true;
  if (typeof mode === 'boolean') {
    allowMovers = mode;
    mode = null;
  } else if (typeof mode === 'string') {
    if (mode === 'calm' || mode === 'peaceful') allowMovers = false;
    else if (MODES[mode] && MODES[mode].movers === false) allowMovers = false;
  }
  if (!allowMovers) return 0;
  const max = Math.max(0, Math.floor(Number(maxMovers) || 0));
  if (max === 0) return 0;
  const count = Math.max(0, Math.floor(Number(eaten) || 0));
  if (count < MOVER_MIN_EATEN) return 0;
  return Math.min(max, 1 + Math.floor((count - MOVER_MIN_EATEN) / MOVER_SPAWN_GAP));
}

const MOVER_DIRS = [
  { x: 1, y: 0 },
  { x: -1, y: 0 },
  { x: 0, y: 1 },
  { x: 0, y: -1 },
];

/** Новый пылесос на поле: свободная клетка подальше от головы кота. */
export function spawnMover({
  cols,
  rows,
  segments = [],
  obstacles = [],
  movers = [],
  food = null,
  goldenFish = null,
  specialFood = null,
  stepMs = MOVER_STEP_MS,
  random = Math.random,
} = {}) {
  const head = segments[0];
  const cells = reachableCells({ cols, rows, segments, obstacles, movers, food, goldenFish, specialFood }).filter(
    (c) => !head || Math.abs(c.x - head.x) + Math.abs(c.y - head.y) >= 5,
  );
  const cell = pickNotAtEdge(cells, cols, rows, random);
  if (!cell) return null;
  const dir = MOVER_DIRS[Math.min(MOVER_DIRS.length - 1, Math.floor(random() * MOVER_DIRS.length))];
  return {
    x: cell.x,
    y: cell.y,
    px: cell.x,
    py: cell.y,
    dx: dir.x,
    dy: dir.y,
    kind: 'vacuum',
    stepMs,
    acc: 0,
    seed: random(),
  };
}

/**
 * Один шаг пылесоса. Он ездит по полю, поворачивает на свободных перекрёстках
 * и у препятствий, а если все пути заняты — разворачивается или ждёт.
 * В кота, вещи, предметы и других пылесосов не въезжает. Возвращает новый объект.
 */
export function stepMover(
  mover,
  { cols, rows, segments = [], obstacles = [], movers = [], food = null, goldenFish = null, specialFood = null, random = Math.random } = {},
) {
  const blocked = new Set();
  const mark = (p) => {
    if (p) blocked.add(p.y * cols + p.x);
  };
  segments.forEach(mark);
  obstacles.forEach(mark);
  movers.forEach((m) => {
    if (m !== mover) mark(m);
  });
  mark(food);
  mark(goldenFish);
  mark(specialFood);
  const can = (x, y) => x >= 0 && x < cols && y >= 0 && y < rows && !blocked.has(y * cols + x);
  const free = (dir) => can(mover.x + dir.x, mover.y + dir.y);

  const forward = { x: mover.dx, y: mover.dy };
  const turns = [
    { x: -mover.dy || 0, y: mover.dx || 0 },
    { x: mover.dy || 0, y: -mover.dx || 0 },
  ].filter(free);
  const pickTurn = () => turns[Math.min(turns.length - 1, Math.floor(random() * turns.length))];
  const reverse = { x: -mover.dx || 0, y: -mover.dy || 0 };

  let next = null;
  if (free(forward)) {
    next = turns.length > 0 && random() < MOVER_TURN_CHANCE ? pickTurn() : forward;
  } else if (turns.length > 0) {
    next = pickTurn();
  } else if (free(reverse)) {
    next = reverse;
  }
  if (!next) return { ...mover, px: mover.x, py: mover.y, acc: 0 };
  return {
    ...mover,
    px: mover.x,
    py: mover.y,
    x: mover.x + next.x,
    y: mover.y + next.y,
    dx: next.x,
    dy: next.y,
    acc: 0,
  };
}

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
  if ((character === 'cat' && bowOn || base.bow) && base.bowPalette) return { ...base, ...base.bowPalette };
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
  return character === 'cat_bow' || (character === 'cat' && Boolean(bowOn));
}

/** Начальное состояние бантика при загрузке сохранения. */
export function initialBow(character, savedBow) {
  if (character === 'cat_bow') return true;
  if (character === 'cat') return Boolean(savedBow);
  return false;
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
    obstacles: g.obstacles.map((o) => ({
      x: o.x,
      y: o.y,
      kind: o.kind,
      seed: o.seed,
      ...(o.maze ? { maze: true } : {}),
    })),
    movers: (g.movers || []).map((m) => ({
      x: m.x,
      y: m.y,
      px: m.px,
      py: m.py,
      dx: m.dx,
      dy: m.dy,
      kind: 'vacuum',
      stepMs: m.stepMs,
      acc: m.acc,
      seed: cleanNumber(m.seed, 0, 1),
    })),
    level: g.level,
    levelFish: g.levelFish,
    levelGolden: g.levelGolden,
    levelSpecial: g.levelSpecial,
    maze: g.maze
      ? { gate: { ...g.maze.gate }, passage: { ...g.maze.passage }, opened: Boolean(g.maze.opened) }
      : null,
    mazePassed: Boolean(g.mazePassed),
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
    shield: Boolean(g.shield),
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
        .filter((o) => inBoard(o) && (OBSTACLE_TYPES.includes(o.kind) || o.kind === GATE_KIND))
        .map((o) => ({
          x: o.x,
          y: o.y,
          kind: o.kind,
          seed: cleanNumber(o.seed, 0, 1),
          ...(o.maze ? { maze: true } : {}),
        }))
    : [];

  const moveDir = (m) => isUnitDir({ x: m.dx, y: m.dy });
  const movers = Array.isArray(saved.movers)
    ? saved.movers
        .filter((m) => inBoard(m) && inBoard({ x: m.px, y: m.py }) && moveDir(m))
        .slice(0, 4)
        .map((m) => ({
          x: m.x,
          y: m.y,
          px: m.px,
          py: m.py,
          dx: m.dx,
          dy: m.dy,
          kind: 'vacuum',
          stepMs: Math.min(3000, Math.max(100, cleanNumber(m.stepMs, MOVER_STEP_MS))),
          acc: cleanNumber(m.acc, 0, 3000),
          seed: cleanNumber(m.seed, 0, 1),
        }))
    : [];

  const maze =
    saved.maze && typeof saved.maze === 'object' && inBoard(saved.maze.gate) && inBoard(saved.maze.passage)
      ? {
          gate: { x: saved.maze.gate.x, y: saved.maze.gate.y },
          passage: { x: saved.maze.passage.x, y: saved.maze.passage.y },
          opened: Boolean(saved.maze.opened),
        }
      : null;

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
    movers,
    level: Math.max(1, Math.floor(cleanNumber(saved.level, 1, 1000)) || 1),
    levelFish: Math.floor(cleanNumber(saved.levelFish)),
    levelGolden: Math.floor(cleanNumber(saved.levelGolden)),
    levelSpecial: Math.floor(cleanNumber(saved.levelSpecial)),
    maze,
    mazePassed: Boolean(saved.mazePassed),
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
    shield: Boolean(saved.shield),
  };
}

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
