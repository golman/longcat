import {
  BASE_INTERVAL,
  BOSS_DASH_STAGE2_BONUS,
  BOSS_DIFFICULTIES,
  BOSS_KINDS,
  BOSS_MIN_STEP_MS,
  BOSS_NIGHT_VISION_CELLS,
  BOSS_NIGHT_VISION_STAGE2_CELLS,
  BOSS_INTERCEPT_CELLS,
  BOSS_NEAR_DISTANCE,
  BOSS_RAGE_MIN_STEP_MS,
  BOSS_RAGE_RAMP_MS,
  BOSS_RAGE_STEP_MULT,
  BOSS_RAGE_WARN_MS,
  BOSS_SPEED_STEP_MS,
  BOSS_SQUEAK_FAR_MS,
  BOSS_SQUEAK_NEAR_MS,
  BOSS_TRAITS,
  BOSS_WINDUP_MS,
  MIN_INTERVAL,
  MOVER_MIN_EATEN,
  MOVER_SPAWN_GAP,
  MOVER_STEP_MS,
  MOVER_TURN_CHANCE,
  OBSTACLE_GROW_EVERY,
  OBSTACLE_MIN_EATEN,
  OBSTACLE_TYPES,
} from '../config.js';

/* ---------- Спавн предметов и вещей ---------- */

/** Клетки босса: голова, туловище и хвост. */
export function bossCells(boss) {
  if (!boss) return [];
  if (Array.isArray(boss.segments)) return boss.segments;
  return [boss.head, boss.tail].filter(Boolean);
}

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
  boss = null,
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
  if (boss) bossCells(boss).forEach(mark);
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
  boss = null,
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
  if (boss) bossCells(boss).forEach(mark);

  const head = segments[0];
  if (!head)
    return freeCells({ cols, rows, segments, obstacles, movers, food, goldenFish, specialFood });

  const visited = new Set();
  const queue = [head];
  visited.add(head.y * cols + head.x);
  const dirs = [
    { x: 1, y: 0 },
    { x: -1, y: 0 },
    { x: 0, y: 1 },
    { x: 0, y: -1 },
  ];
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
  return freeCells({
    cols,
    rows,
    segments,
    obstacles,
    movers,
    food,
    goldenFish,
    specialFood,
  }).filter((c) => visited.has(c.y * cols + c.x));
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
      obstacles.length < kinds.length
        ? kinds[obstacles.length]
        : kinds[Math.floor(random() * kinds.length)];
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
  boss = null,
  kinds = OBSTACLE_TYPES,
  random = Math.random,
} = {}) {
  const head = segments[0];
  // Проход лабиринта и ворота не заваливаем: иначе стену не обойти.
  const isMazeWay = (c) =>
    Boolean(
      maze &&
      ((c.x === maze.passage.x && c.y === maze.passage.y) ||
        (c.x === maze.gate.x && c.y === maze.gate.y)),
    );
  const cells = reachableCells({
    cols,
    rows,
    segments,
    obstacles,
    movers,
    food,
    goldenFish,
    specialFood,
    boss,
  }).filter(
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
  boss = null,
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
  if (boss) bossCells(boss).forEach(mark);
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
    const pointAt = (i) =>
      line.orient === 'h' ? { x: i, y: line.index } : { x: line.index, y: i };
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
    const [passageIndex, gateIndex] =
      pairs[Math.min(pairs.length - 1, Math.floor(random() * pairs.length))];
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
export function moverCountTarget(eaten, maxMovers) {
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
  boss = null,
  stepMs = MOVER_STEP_MS,
  random = Math.random,
} = {}) {
  const head = segments[0];
  const cells = reachableCells({
    cols,
    rows,
    segments,
    obstacles,
    movers,
    food,
    goldenFish,
    specialFood,
    boss,
  }).filter((c) => !head || Math.abs(c.x - head.x) + Math.abs(c.y - head.y) >= 5);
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
  {
    cols,
    rows,
    segments = [],
    obstacles = [],
    movers = [],
    food = null,
    goldenFish = null,
    specialFood = null,
    random = Math.random,
  } = {},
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

/* ---------- Босс: крупная движущаяся помеха из трёх клеток, как кот ---------- */

const BOSS_DIRS = [
  { x: 1, y: 0 },
  { x: -1, y: 0 },
  { x: 0, y: 1 },
  { x: 0, y: -1 },
];

/** Расстояние от головы босса до головы кота в клетках. */
export function bossDistance(boss, segments = []) {
  const head = Array.isArray(boss?.segments) ? boss.segments[0] : boss?.head;
  const cat = segments[0];
  if (!head || !cat) return Infinity;
  return Math.abs(head.x - cat.x) + Math.abs(head.y - cat.y);
}

/** Пауза между писками босса: рядом с котом он пищит чаще. */
export function bossSqueakDelay(
  distance,
  { near = BOSS_SQUEAK_NEAR_MS, far = BOSS_SQUEAK_FAR_MS, nearDistance = BOSS_NEAR_DISTANCE } = {},
) {
  if (!Number.isFinite(distance)) return far;
  return distance <= nearDistance ? near : far;
}

/**
 * «Замах» перед ускорением: босс замирает и злится, потом делает рывок.
 * Возвращает тот же объект, если ждать уже начал или быстрее ехать некуда.
 */
function bossTrait(kind) {
  return BOSS_TRAITS[kind] || BOSS_TRAITS.gray;
}

export function startBossWindup(boss, windupMs = BOSS_WINDUP_MS) {
  // Во время ярости обычный замах не нужен: босс не должен замирать.
  if (!boss || boss.windup > 0 || boss.rage > 0 || boss.stepMs <= bossTrait(boss.kind).minStepMs)
    return boss;
  // Телеграф рывка: босс показывает направление, куда рванёт после замаха.
  return { ...boss, windup: windupMs, acc: 0, dash: { x: boss.dx, y: boss.dy }, dashLeft: 0 };
}

/**
 * Ярость в конце: когда до победы осталось мало рыбок, босс сначала злится
 * 0,5 с (мигает и подаёт сигнал), а затем плавно разгоняется. Замах при этом
 * отменяется, чтобы босс не стоял на месте.
 */
export function startBossRage(
  boss,
  {
    warnMs = BOSS_RAGE_WARN_MS,
    rageMult = BOSS_RAGE_STEP_MULT,
    rageMinStepMs = BOSS_RAGE_MIN_STEP_MS,
    rampMs = BOSS_RAGE_RAMP_MS,
  } = {},
) {
  if (!boss || boss.rage > 0) return boss;
  const from = boss.stepMs;
  if (!(warnMs > 0)) {
    // Без предупреждения ярость включается сразу и сразу на полной скорости.
    const stepMs = Math.max(rageMinStepMs, Math.round(from * rageMult));
    return {
      ...boss,
      stepMs,
      windup: 0,
      dash: null,
      dashLeft: 0,
      rage: 2,
      acc: 0,
      rageWarn: 0,
      rageT: rampMs,
      rageFrom: from,
    };
  }
  return {
    ...boss,
    windup: 0,
    dash: null,
    dashLeft: 0,
    acc: 0,
    rage: 1,
    rageWarn: warnMs,
    rageT: 0,
    rageFrom: from,
  };
}

/** Шаг босса в ярости: плавно идёт от rageFrom к цели за rampMs. */
export function bossRageStepMs(
  boss,
  {
    rageMult = BOSS_RAGE_STEP_MULT,
    rageMinStepMs = BOSS_RAGE_MIN_STEP_MS,
    rampMs = BOSS_RAGE_RAMP_MS,
  } = {},
) {
  const from = Number.isFinite(boss?.rageFrom) && boss.rageFrom > 0 ? boss.rageFrom : boss.stepMs;
  const target = Math.max(rageMinStepMs, Math.round(from * rageMult));
  const span = Math.max(1, rampMs);
  const t = Math.max(0, Math.min(1, (Number(boss?.rageT) || 0) / span));
  return Math.max(rageMinStepMs, Math.round(from + (target - from) * t));
}

/**
 * Отсчитывает ярость по часам: сначала предупреждение (rage 1), потом
 * плавный разгон (rage 2). Скорость меняется по времени, а не скачком.
 */
export function advanceBossRage(
  boss,
  dtMs,
  {
    warnMs = BOSS_RAGE_WARN_MS,
    rampMs = BOSS_RAGE_RAMP_MS,
    rageMult = BOSS_RAGE_STEP_MULT,
    rageMinStepMs = BOSS_RAGE_MIN_STEP_MS,
  } = {},
) {
  if (!boss || !(boss.rage > 0)) return boss;
  const dt = Math.max(0, dtMs);
  if (boss.rage === 1) {
    const warnLeft = Number.isFinite(boss.rageWarn) && boss.rageWarn > 0 ? boss.rageWarn : warnMs;
    if (dt < warnLeft) return { ...boss, rageWarn: warnLeft - dt };
    const carried = dt - warnLeft;
    const from = Number.isFinite(boss.rageFrom) && boss.rageFrom > 0 ? boss.rageFrom : boss.stepMs;
    const next = { ...boss, rage: 2, rageWarn: 0, rageFrom: from, rageT: carried };
    return { ...next, stepMs: bossRageStepMs(next, { rageMult, rageMinStepMs, rampMs }) };
  }
  const next = { ...boss, rageT: (Number(boss.rageT) || 0) + dt };
  const stepMs = bossRageStepMs(next, { rageMult, rageMinStepMs, rampMs });
  return stepMs === boss.stepMs ? next : { ...next, stepMs };
}

/**
 * Отсчитывает замах, а по его окончании ускоряет босса.
 * Обычный рывок ускоряет на один шаг до минимума вида.
 * Ветка rage === 1 здесь осталась для старых сохранений: тогда ярость
 * включалась сразу после замаха. Новая ярость идёт через advanceBossRage.
 */
export function advanceBossWindup(
  boss,
  dtMs,
  {
    speedStepMs = BOSS_SPEED_STEP_MS,
    rageMult = BOSS_RAGE_STEP_MULT,
    rageMinStepMs = BOSS_RAGE_MIN_STEP_MS,
  } = {},
) {
  if (!boss || !(boss.windup > 0)) return boss;
  const left = Math.max(0, boss.windup - Math.max(0, dtMs));
  if (left > 0) return { ...boss, windup: left };
  const raging = boss.rage === 1;
  const stepMs = raging
    ? Math.max(rageMinStepMs, Math.round(boss.stepMs * rageMult))
    : Math.max(bossTrait(boss.kind).minStepMs, boss.stepMs - speedStepMs);
  // Ярость отменяет рывок. Иначе рывок идёт туда, куда босс замахнулся
  // (старое сохранение без поля dash — в текущую сторону босса).
  // Король бежит две клетки, остальные виды — одну.
  const dash = raging
    ? null
    : boss.dash && (boss.dash.x || boss.dash.y)
      ? boss.dash
      : { x: boss.dx, y: boss.dy };
  const stageBonus = boss.stage >= 2 ? BOSS_DASH_STAGE2_BONUS : 0;
  const dashLeft = raging
    ? 0
    : Math.max(1, Math.floor(Number(bossTrait(boss.kind).dashCells) || 1) + stageBonus);
  return { ...boss, windup: 0, dash, dashLeft, stepMs, acc: 0, rage: raging ? 2 : boss.rage };
}

/** Отсчитывает передышку босса между рывками. */
export function advanceBossRest(boss, dtMs) {
  if (!boss || !(boss.rest > 0)) return boss;
  return { ...boss, rest: Math.max(0, boss.rest - Math.max(0, dtMs)) };
}

/** Круг света ночного мыши: на второй стадии он меньше. */
export function bossNightVision(boss) {
  if (!boss) return BOSS_NIGHT_VISION_CELLS;
  return boss.stage >= 2 ? BOSS_NIGHT_VISION_STAGE2_CELLS : BOSS_NIGHT_VISION_CELLS;
}

/** Все четыре обычных вида побеждены (серебро или золото) — открыт финальный босс. */
export function bossFinalUnlocked(medals = {}) {
  return BOSS_KINDS.filter((kind) => !kind.final).every(
    (kind) => medals && (medals[kind.id] === 'silver' || medals[kind.id] === 'gold'),
  );
}

/** Вид босса дня: один и тот же для всех в эту дату. */
export function bossOfDay(dateKey = '') {
  const kinds = BOSS_KINDS.filter((kind) => !kind.final);
  let hash = 0;
  for (const char of String(dateKey)) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return kinds[hash % kinds.length].id;
}

/**
 * Хулиган на второй стадии роняет коробку позади хвоста, если клетка свободна.
 * Возвращает новую помеху или null.
 */
export function dropBossBox(
  boss,
  {
    cols,
    rows,
    segments = [],
    obstacles = [],
    movers = [],
    food = null,
    goldenFish = null,
    specialFood = null,
    random = Math.random,
  } = {},
) {
  if (!boss || !Array.isArray(boss.segments) || boss.segments.length === 0) return null;
  const tail = boss.segments[boss.segments.length - 1];
  const x = tail.x - (boss.dx || 0);
  const y = tail.y - (boss.dy || 0);
  if (x < 0 || y < 0 || x >= cols || y >= rows) return null;
  const busy = new Set();
  const mark = (p) => {
    if (p) busy.add(p.y * cols + p.x);
  };
  segments.forEach(mark);
  boss.segments.forEach(mark);
  obstacles.forEach(mark);
  movers.forEach(mark);
  mark(food);
  mark(goldenFish);
  mark(specialFood);
  if (busy.has(y * cols + x)) return null;
  return { x, y, kind: 'box', seed: random() };
}

/**
 * Шаг босса на старте боя в обычном забеге. Привязан к текущему шагу кота:
 * чем быстрее кот, тем быстрее босс. Сложность и повадки вида сохраняются.
 * Шаг кота зажимается в пределы скорости забега, чтобы босс не был слишком
 * быстрым или слишком медленным.
 */
export function bossStepMsForCat(kind, catInterval = BASE_INTERVAL, difficulty = 'normal') {
  const trait = bossTrait(kind);
  const diff = BOSS_DIFFICULTIES[difficulty] || BOSS_DIFFICULTIES.normal;
  const interval = Math.min(
    BASE_INTERVAL,
    Math.max(MIN_INTERVAL, Number.isFinite(catInterval) ? catInterval : BASE_INTERVAL),
  );
  const speedScale = interval / BASE_INTERVAL;
  return Math.max(BOSS_MIN_STEP_MS, Math.round(trait.stepMs * speedScale * diff.stepMult));
}

export function spawnBoss({
  cols,
  rows,
  segments = [],
  obstacles = [],
  movers = [],
  food = null,
  goldenFish = null,
  specialFood = null,
  boss = null,
  direction = null,
  forcedKind = null,
  difficulty = 'normal',
  catInterval = BASE_INTERVAL,
  random = Math.random,
} = {}) {
  const catHead = segments[0];
  const cells = reachableCells({
    cols,
    rows,
    segments,
    obstacles,
    movers,
    food,
    goldenFish,
    specialFood,
    boss,
  }).filter((c) => !catHead || Math.abs(c.x - catHead.x) + Math.abs(c.y - catHead.y) >= 6);
  // Честный старт: босс не появляется прямо на курсе кота.
  const straightAhead = (c) => {
    if (!catHead || !direction || !(direction.x || direction.y)) return false;
    const dx = c.x - catHead.x;
    const dy = c.y - catHead.y;
    const ahead = dx * direction.x + dy * direction.y;
    return ahead > 0 && Math.abs(dx * direction.y - dy * direction.x) === 0;
  };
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
  const free = (x, y) => x >= 0 && x < cols && y >= 0 && y < rows && !occupied.has(y * cols + x);
  // Голова, туловище и хвост встают в линию по ходу движения.
  const pairs = [];
  for (const headCell of cells) {
    if (!free(headCell.x, headCell.y)) continue;
    for (const dir of BOSS_DIRS) {
      const bx = headCell.x - dir.x;
      const by = headCell.y - dir.y;
      if (free(bx, by) && free(headCell.x - 2 * dir.x, headCell.y - 2 * dir.y)) {
        pairs.push({ headCell, dir });
      }
    }
  }
  if (pairs.length === 0) return null;
  const honest = pairs.filter(({ headCell }) => !straightAhead(headCell));
  const pool = honest.length > 0 ? honest : pairs;
  const inner = pool.filter(
    ({ headCell }) =>
      headCell.x >= SPAWN_EDGE_MARGIN &&
      headCell.y >= SPAWN_EDGE_MARGIN &&
      headCell.x < cols - SPAWN_EDGE_MARGIN &&
      headCell.y < rows - SPAWN_EDGE_MARGIN,
  );
  const { headCell, dir } = pickFrom(inner.length > 0 ? inner : pool, random);
  const cell = (x, y) => ({ x, y, px: x, py: y });
  const normalKinds = BOSS_KINDS.filter((b) => !b.final);
  const kind = BOSS_KINDS.some((b) => b.id === forcedKind)
    ? forcedKind
    : normalKinds[
        Math.min(normalKinds.length - 1, Math.max(0, Math.floor(random() * normalKinds.length)))
      ].id;
  return {
    kind,
    difficulty: BOSS_DIFFICULTIES[difficulty] ? difficulty : 'normal',
    stage: 1,
    segments: [
      cell(headCell.x, headCell.y),
      cell(headCell.x - dir.x, headCell.y - dir.y),
      cell(headCell.x - 2 * dir.x, headCell.y - 2 * dir.y),
    ],
    dx: dir.x,
    dy: dir.y,
    stepMs: bossStepMsForCat(kind, catInterval, difficulty),
    acc: 0,
    windup: 0,
    rest: 0,
    steps: 0,
    dash: null,
    dashLeft: 0,
    rage: 0,
    rageWarn: 0,
    rageT: 0,
    rageFrom: 0,
    seed: random(),
  };
}

/**
 * Куда метит босс: не в голову кота, а вперёд по его ходу, чтобы встать на пути.
 * Если направления нет, метит в голову кота. Точка не выходит за края поля.
 */
/**
 * Сколько клеток вперёд метит босс на этом шаге. Серый мыш чередует дальность,
 * поэтому его маршрут перехвата меняется от шага к шагу.
 */
export function bossInterceptCells(boss) {
  if (!boss || !boss.kind) return BOSS_INTERCEPT_CELLS;
  const trait = bossTrait(boss.kind);
  const alt =
    boss.stage >= 2 && Array.isArray(trait.interceptAlt2)
      ? trait.interceptAlt2
      : trait.interceptAlt;
  if (Array.isArray(alt) && alt.length > 0) {
    const step = Math.max(0, Math.floor(Number(boss?.steps) || 0));
    const cells = Number(alt[step % alt.length]);
    if (cells > 0) return cells;
  }
  return BOSS_INTERCEPT_CELLS;
}

export function bossTarget(
  segments = [],
  direction = null,
  { cols = Infinity, rows = Infinity, cells = BOSS_INTERCEPT_CELLS } = {},
) {
  const head = segments[0];
  if (!head) return null;
  if (!direction || (!direction.x && !direction.y)) return head;
  const x = head.x + direction.x * cells;
  const y = head.y + direction.y * cells;
  return {
    x: Math.max(0, Math.min(cols - 1, x)),
    y: Math.max(0, Math.min(rows - 1, y)),
  };
}

export function stepBoss(
  boss,
  {
    cols,
    rows,
    segments = [],
    direction = null,
    obstacles = [],
    movers = [],
    food = null,
    goldenFish = null,
    specialFood = null,
  } = {},
) {
  if (!boss || !Array.isArray(boss.segments) || boss.segments.length < 2) return boss;
  const head = boss.segments[0];
  const body = boss.segments[1];
  const tail = boss.segments[boss.segments.length - 1];
  const target = bossTarget(segments, direction, { cols, rows, cells: bossInterceptCells(boss) });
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
  // В клетки своего туловища и хвоста не въезжаем: голова ведёт,
  // а части тянутся за ней след в след.
  const own = new Set();
  for (const s of boss.segments.slice(1)) own.add(s.y * cols + s.x);
  const can = (x, y) =>
    x >= 0 &&
    x < cols &&
    y >= 0 &&
    y < rows &&
    !blocked.has(y * cols + x) &&
    !own.has(y * cols + x);
  const dx = target ? target.x - head.x : 0;
  const dy = target ? target.y - head.y : 0;
  const dirs = [];
  if (Math.abs(dx) >= Math.abs(dy)) {
    if (dx !== 0) dirs.push({ x: Math.sign(dx), y: 0 });
    if (dy !== 0) dirs.push({ x: 0, y: Math.sign(dy) });
  } else {
    if (dy !== 0) dirs.push({ x: 0, y: Math.sign(dy) });
    if (dx !== 0) dirs.push({ x: Math.sign(dx), y: 0 });
  }
  for (const d of BOSS_DIRS) {
    if (!dirs.some((dd) => dd.x === d.x && dd.y === d.y)) dirs.push(d);
  }
  // Честность: босс не встаёт прямо перед головой кота — в клетку, куда кот
  // шагнёт следующим ходом. Иначе у игрока нет хода, чтобы увернуться.
  const catHead = segments[0] || null;
  const catFront =
    catHead && direction && (direction.x || direction.y)
      ? { x: catHead.x + direction.x, y: catHead.y + direction.y }
      : null;
  const unfair = (x, y) => Boolean(catFront && x === catFront.x && y === catFront.y);
  const moveTo = (d, { nextDash = null, nextDashLeft = 0, afterDash = false } = {}) => {
    // Считаем шаги: после рывка по повадкам вида босс может передохнуть.
    const steps = (boss.steps || 0) + 1;
    const trait = bossTrait(boss.kind);
    let rest = trait.restEvery > 0 && steps % trait.restEvery === 0 ? trait.restMs : 0;
    // Хулиган после короткого рывка берёт паузу подольше.
    if (afterDash && trait.dashRestMs > 0) rest = Math.max(rest, trait.dashRestMs);
    return {
      ...boss,
      segments: [
        { x: head.x + d.x, y: head.y + d.y, px: head.x, py: head.y },
        { x: head.x, y: head.y, px: body.x, py: body.y },
        { x: body.x, y: body.y, px: tail.x, py: tail.y },
      ],
      dx: d.x,
      dy: d.y,
      steps,
      rest,
      acc: 0,
      dash: nextDash,
      dashLeft: nextDashLeft,
    };
  };
  // Телеграф рывка: после замаха босс шагает строго туда, куда замахнулся.
  // Король бежит две клетки подряд. Если путь закрыт или там клетка перед
  // головой кота — босс ждёт, и рывок заканчивается.
  if (boss.dash && (boss.dash.x || boss.dash.y)) {
    const d = { x: boss.dash.x, y: boss.dash.y };
    if (!can(head.x + d.x, head.y + d.y) || unfair(head.x + d.x, head.y + d.y)) {
      return { ...boss, acc: 0, dash: null, dashLeft: 0 };
    }
    const left = Math.max(1, Number(boss.dashLeft) || 1) - 1;
    if (left > 0) return moveTo(d, { nextDash: { x: d.x, y: d.y }, nextDashLeft: left });
    return moveTo(d, { afterDash: true });
  }
  const valid = dirs.filter(
    (d) => can(head.x + d.x, head.y + d.y) && !unfair(head.x + d.x, head.y + d.y),
  );
  if (valid.length === 0) return { ...boss, acc: 0, dash: null, dashLeft: 0 };
  const distAfter = (d) =>
    target ? Math.abs(target.x - head.x - d.x) + Math.abs(target.y - head.y - d.y) : 0;
  const distNow = target ? Math.abs(dx) + Math.abs(dy) : 0;
  // Босс идёт к цели кратчайшим путём, а при равных вариантах держит курс
  // по прямой, если только это не отводит его от цели.
  let chosen = null;
  let bestDist = Infinity;
  let bestRank = -Infinity;
  for (const d of valid) {
    const dist = distAfter(d);
    const straight = d.x === boss.dx && d.y === boss.dy && dist <= distNow ? 1 : 0;
    const rank = straight * 10000 + dx * d.x + dy * d.y;
    if (dist < bestDist || (dist === bestDist && rank > bestRank)) {
      bestDist = dist;
      bestRank = rank;
      chosen = d;
    }
  }
  return moveTo(chosen);
}
