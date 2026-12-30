import test from 'node:test';
import assert from 'node:assert/strict';

import { GATE_KIND, MOVER_STEP_MS, OBSTACLE_TYPES } from '../src/config.js';
import {
  collisionReason,
  freeCells,
  openGate,
  passedGate,
  placeMaze,
  removeMazeWalls,
  spawnMover,
  spawnObstacle,
  stepMover,
} from '../src/rules.js';

function snake(x = 10, y = 10, len = 4) {
  const cells = [];
  for (let i = 0; i < len; i++) cells.push({ x: x - i, y });
  return cells;
}

/* ---------- Вещи по ходу забега ---------- */

test('новая вещь встаёт на свободную клетку далеко от головы', () => {
  const state = {
    cols: 20,
    rows: 20,
    segments: snake(),
    obstacles: [{ x: 2, y: 2, kind: 'box', seed: 0 }],
    movers: [{ x: 0, y: 0 }],
    food: { x: 12, y: 3 },
    goldenFish: { x: 12, y: 4 },
    specialFood: { x: 12, y: 5, kind: 'milk' },
  };
  const occupied = new Set();
  const mark = (p) => occupied.add(`${p.x},${p.y}`);
  state.segments.forEach(mark);
  state.obstacles.forEach(mark);
  state.movers.forEach(mark);
  mark(state.food);
  mark(state.goldenFish);
  mark(state.specialFood);

  for (let i = 0; i < 100; i++) {
    const item = spawnObstacle(state);
    assert.ok(item, 'вещь должна найтись');
    assert.ok(OBSTACLE_TYPES.includes(item.kind));
    assert.ok(!occupied.has(`${item.x},${item.y}`), 'клетка занята');
    assert.ok(
      Math.max(Math.abs(item.x - 10), Math.abs(item.y - 10)) > 2,
      'вещь встала рядом с головой',
    );
    assert.ok(item.seed >= 0 && item.seed < 1);
  }
});

test('новая вещь не заваливает проход и ворота лабиринта', () => {
  const maze = { passage: { x: 4, y: 4 }, gate: { x: 10, y: 4 }, opened: false };
  const state = {
    cols: 14,
    rows: 14,
    segments: snake(8, 8),
    obstacles: [{ x: 4, y: 4, kind: 'box', seed: 0, maze: true }],
    maze,
  };
  // Проход и ворота не считаются занятыми: проверим, что вещь туда не встанет.
  const reserved = new Set(['4,4', '10,4']);
  for (let i = 0; i < 200; i++) {
    const item = spawnObstacle(state);
    assert.ok(item);
    assert.ok(!reserved.has(`${item.x},${item.y}`), 'вещь встала на проход или ворота');
  }
});

test('новая вещь не встаёт рядом с головой', () => {
  // Поле 5×5, голова в центре: все клетки ближе двух шагов — вещи нет.
  const item = spawnObstacle({ cols: 5, rows: 5, segments: [{ x: 2, y: 2 }] });
  assert.equal(item, null);
});

test('свободные клетки не включают пылесосы', () => {
  const cells = freeCells({ cols: 3, rows: 1, movers: [{ x: 1, y: 0 }] });
  assert.deepEqual(
    cells.map((c) => `${c.x},${c.y}`),
    ['0,0', '2,0'],
  );
});

test('в пылесос нельзя врезаться', () => {
  const segments = snake(5, 4);
  segments[0] = { x: 5, y: 4 };
  const movers = [{ x: 6, y: 4 }];
  assert.equal(
    collisionReason({ segments, direction: { x: 1, y: 0 }, cols: 10, rows: 10, movers }),
    'obstacle',
  );
});

/* ---------- Лабиринт из коробок ---------- */

test('лабиринт ставит стену с проходом и воротами', () => {
  const cols = 14;
  const segments = snake(6, 10);
  const layout = placeMaze({ cols, rows: 14, segments, random: () => 0.37 });
  assert.ok(layout);
  assert.ok(layout.orient === 'h' || layout.orient === 'v');
  const lineCells = (p) => (layout.orient === 'h' ? p.y === layout.index : p.x === layout.index);
  assert.ok(lineCells(layout.gate));
  assert.ok(lineCells(layout.passage));
  assert.notDeepEqual(layout.gate, layout.passage);
  const gap =
    layout.orient === 'h'
      ? Math.abs(layout.gate.x - layout.passage.x)
      : Math.abs(layout.gate.y - layout.passage.y);
  assert.ok(gap >= 3, 'проходы слишком близко');
  // Проходы не на краю поля.
  for (const p of [layout.gate, layout.passage]) {
    const onEdge = p.x === 0 || p.y === 0 || p.x === cols - 1 || p.y === 13;
    assert.equal(onEdge, false);
  }
  // Коробки занимают всю линию, кроме двух проходов.
  const keys = new Set(layout.obstacles.map((o) => `${o.x},${o.y}`));
  const lineLen = layout.orient === 'h' ? cols : 14;
  for (let i = 0; i < lineLen; i++) {
    const p = layout.orient === 'h' ? { x: i, y: layout.index } : { x: layout.index, y: i };
    const key = `${p.x},${p.y}`;
    if (p.x === layout.gate.x && p.y === layout.gate.y) assert.ok(!keys.has(key));
    else if (p.x === layout.passage.x && p.y === layout.passage.y) assert.ok(!keys.has(key));
    else assert.ok(keys.has(key), `нет коробки в ${key}`);
  }
  for (const o of layout.obstacles) {
    assert.equal(o.kind, 'box');
    assert.equal(o.maze, true);
    assert.ok(lineCells(o));
  }
  // Стена не проходит через кота.
  for (const s of segments) {
    assert.ok(!keys.has(`${s.x},${s.y}`));
  }
});

test('лабиринт не ставится, если все линии заняты котом', () => {
  const segments = [];
  for (let i = 1; i < 13; i++) segments.push({ x: i, y: i });
  const layout = placeMaze({ cols: 14, rows: 14, segments });
  assert.equal(layout, null);
});

test('лабиринт обходит чужие вещи и предметы', () => {
  const cols = 14;
  const segments = snake(6, 12);
  const obstacles = [{ x: 3, y: 2, kind: 'pillow', seed: 0 }];
  const layout = placeMaze({ cols, rows: 14, segments, obstacles, random: () => 0.2 });
  assert.ok(layout);
  for (const o of layout.obstacles) {
    assert.ok(!(o.x === 3 && o.y === 2), 'коробка встала на подушку');
  }
});

test('ворота открываются и снимаются с поля', () => {
  const layout = placeMaze({ cols: 14, rows: 14, segments: snake(6, 10), random: () => 0.37 });
  assert.ok(layout);
  const list = [...layout.obstacles, { ...layout.gate, kind: GATE_KIND, seed: 0.1 }];
  assert.equal(list.length, layout.obstacles.length + 1);
  const opened = openGate(list, layout.gate);
  assert.equal(opened.length, list.length - 1);
  assert.ok(!opened.some((o) => o.x === layout.gate.x && o.y === layout.gate.y));
  assert.ok(
    opened.some((o) => o.maze),
    'коробки стены должны остаться',
  );
  // Повторное открытие ничего не ломает.
  assert.equal(openGate(opened, layout.gate).length, opened.length);
});

test('пройти лабиринт можно только через открытые ворота', () => {
  const gate = { x: 4, y: 6 };
  const closed = { gate, opened: false };
  const opened = { gate, opened: true };
  assert.equal(passedGate(closed, { x: 4, y: 6 }), false);
  assert.equal(passedGate(opened, { x: 4, y: 6 }), true);
  assert.equal(passedGate(opened, { x: 5, y: 6 }), false);
  assert.equal(passedGate(null, { x: 4, y: 6 }), false);
});

test('стена лабиринта исчезает после прохождения', () => {
  const layout = placeMaze({ cols: 14, rows: 14, segments: snake(6, 10), random: () => 0.37 });
  assert.ok(layout);
  const list = [
    ...layout.obstacles,
    { x: 1, y: 1, kind: 'yarn', seed: 0.2 },
    { ...layout.gate, kind: GATE_KIND, seed: 0 },
  ];
  const left = removeMazeWalls(list);
  assert.ok(left.every((o) => !o.maze));
  assert.ok(left.some((o) => o.kind === 'yarn'));
});

/* ---------- Робот-пылесос ---------- */

test('пылесос появляется на свободной клетке в стороне от головы', () => {
  const state = {
    cols: 20,
    rows: 20,
    segments: snake(),
    obstacles: [{ x: 3, y: 3, kind: 'box', seed: 0 }],
    food: { x: 2, y: 8 },
  };
  for (let i = 0; i < 100; i++) {
    const mover = spawnMover(state);
    assert.ok(mover);
    assert.equal(mover.kind, 'vacuum');
    assert.equal(mover.stepMs, MOVER_STEP_MS);
    assert.equal(mover.acc, 0);
    assert.equal(mover.px, mover.x);
    assert.equal(mover.py, mover.y);
    assert.equal(Math.abs(mover.dx) + Math.abs(mover.dy), 1);
    assert.ok(Math.abs(mover.x - 10) + Math.abs(mover.y - 10) >= 5);
    for (const s of state.segments) assert.ok(!(mover.x === s.x && mover.y === s.y));
    for (const o of state.obstacles) assert.ok(!(mover.x === o.x && mover.y === o.y));
    assert.ok(!(mover.x === 2 && mover.y === 8));
  }
});

test('пылесосу негде встать на тесном поле', () => {
  const mover = spawnMover({ cols: 5, rows: 5, segments: [{ x: 2, y: 2 }] });
  assert.equal(mover, null);
});

test('пылесос едет вперёд по свободной клетке', () => {
  const mover = {
    x: 5,
    y: 5,
    px: 5,
    py: 5,
    dx: 1,
    dy: 0,
    kind: 'vacuum',
    stepMs: 600,
    acc: 0,
    seed: 0,
  };
  const next = stepMover(mover, { cols: 10, rows: 10, random: () => 0.99 });
  assert.equal(next.x, 6);
  assert.equal(next.y, 5);
  assert.equal(next.px, 5);
  assert.equal(next.py, 5);
  assert.equal(next.dx, 1);
  assert.equal(next.acc, 0);
});

test('пылесос поворачивает на перекрёстке', () => {
  const mover = {
    x: 5,
    y: 5,
    px: 5,
    py: 5,
    dx: 1,
    dy: 0,
    kind: 'vacuum',
    stepMs: 600,
    acc: 0,
    seed: 0,
  };
  const next = stepMover(mover, { cols: 10, rows: 10, random: () => 0 });
  assert.equal(next.x, 5);
  assert.equal(next.y, 6);
  assert.equal(next.dx, 0);
  assert.equal(next.dy, 1);
});

test('пылесос поворачивает у стены, а не едет назад по той же линии', () => {
  const mover = {
    x: 9,
    y: 5,
    px: 8,
    py: 5,
    dx: 1,
    dy: 0,
    kind: 'vacuum',
    stepMs: 600,
    acc: 0,
    seed: 0,
  };
  const next = stepMover(mover, { cols: 10, rows: 10, random: () => 0 });
  assert.equal(next.x, 9);
  assert.equal(next.y, 6);
  assert.equal(next.dx, 0);
  assert.equal(Math.abs(next.dy), 1);
});

test('пылесос не въезжает в кота, вещи и предметы', () => {
  const base = {
    x: 5,
    y: 5,
    px: 5,
    py: 5,
    dx: 1,
    dy: 0,
    kind: 'vacuum',
    stepMs: 600,
    acc: 0,
    seed: 0,
  };
  // Кот впереди — пылесос поворачивает.
  const snakeAhead = stepMover(base, {
    cols: 10,
    rows: 10,
    segments: [{ x: 6, y: 5 }],
    random: () => 0,
  });
  assert.equal(snakeAhead.x, 5);
  assert.equal(snakeAhead.y, 6);
  assert.notDeepEqual({ x: snakeAhead.x, y: snakeAhead.y }, { x: 6, y: 5 });

  // Вещь впереди — тоже поворот.
  const obstacleAhead = stepMover(base, {
    cols: 10,
    rows: 10,
    obstacles: [{ x: 6, y: 5 }],
    random: () => 0,
  });
  assert.equal(obstacleAhead.x, 5);
  assert.equal(obstacleAhead.y, 6);

  // Предмет впереди — тоже поворот.
  const foodAhead = stepMover(base, { cols: 10, rows: 10, food: { x: 6, y: 5 }, random: () => 0 });
  assert.equal(foodAhead.x, 5);
  assert.equal(foodAhead.y, 6);

  // Впереди и по бокам занято — разворачивается.
  const boxed = [
    { x: 6, y: 5 },
    { x: 5, y: 4 },
    { x: 5, y: 6 },
  ];
  const reverse = stepMover(base, { cols: 10, rows: 10, obstacles: boxed, random: () => 0 });
  assert.equal(reverse.x, 4);
  assert.equal(reverse.dx, -1);
});

test('зажатый пылесос ждёт на месте', () => {
  const mover = {
    x: 1,
    y: 0,
    px: 1,
    py: 0,
    dx: 1,
    dy: 0,
    kind: 'vacuum',
    stepMs: 600,
    acc: 0,
    seed: 0,
  };
  const walls = [
    { x: 2, y: 0 },
    { x: 0, y: 0 },
  ];
  const next = stepMover(mover, { cols: 5, rows: 1, obstacles: walls, random: () => 0 });
  assert.equal(next.x, 1);
  assert.equal(next.y, 0);
  assert.equal(next.px, 1);
  assert.equal(next.acc, 0);
});
