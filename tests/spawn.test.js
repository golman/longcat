import test from 'node:test';
import assert from 'node:assert/strict';

import { FIELDS, OBSTACLE_TYPES } from '../src/config.js';
import { freeCells, pickFreeCell, placeObstacles } from '../src/rules.js';

function occupiedKey(p, cols) {
  return p.y * cols + p.x;
}

/** Простой предсказуемый генератор случайных чисел. */
function seeded(seed = 1) {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

test('свободные клетки не заняты котом, вещами, рыбками и лакомствами', () => {
  const cols = 5;
  const rows = 4;
  const segments = [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
  ];
  const obstacles = [{ x: 2, y: 1, kind: 'box', seed: 0.1 }];
  const food = { x: 3, y: 1 };
  const goldenFish = { x: 4, y: 2 };
  const specialFood = { x: 1, y: 3, kind: 'milk' };
  const banned = new Set(
    [...segments, ...obstacles, food, goldenFish, specialFood].map((p) => occupiedKey(p, cols)),
  );

  const cells = freeCells({ cols, rows, segments, obstacles, food, goldenFish, specialFood });

  assert.equal(cells.length, cols * rows - banned.size);
  for (const cell of cells) {
    assert.ok(cell.x >= 0 && cell.x < cols);
    assert.ok(cell.y >= 0 && cell.y < rows);
    assert.ok(!banned.has(occupiedKey(cell, cols)), 'свободная клетка занята');
  }
});

test('на пустом поле свободны все клетки', () => {
  const cells = freeCells({ cols: 14, rows: 14 });
  assert.equal(cells.length, 14 * 14);
});

test('спавн выбирает только свободную клетку', () => {
  const cols = 3;
  const rows = 2;
  const segments = [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
  ];
  const obstacles = [{ x: 2, y: 0, kind: 'box', seed: 0 }];
  const state = { cols, rows, segments, obstacles };
  const free = new Set(freeCells(state).map((p) => `${p.x},${p.y}`));

  for (let i = 0; i < 20; i++) {
    const spot = pickFreeCell(state, seeded(i + 1));
    assert.ok(spot, 'должна найтись свободная клетка');
    assert.ok(free.has(`${spot.x},${spot.y}`), `занятая клетка ${spot.x},${spot.y}`);
  }
});

test('спавн возвращает null, если свободных клеток нет', () => {
  const cols = 2;
  const rows = 1;
  const segments = [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
  ];
  assert.equal(pickFreeCell({ cols, rows, segments }), null);
});

test('случайное число 0 выбирает первую свободную клетку, почти 1 — последнюю', () => {
  const state = { cols: 4, rows: 1, segments: [{ x: 1, y: 0 }] };
  const cells = freeCells(state);
  assert.deepEqual(
    pickFreeCell(state, () => 0),
    cells[0],
  );
  assert.deepEqual(
    pickFreeCell(state, () => 0.999999),
    cells[cells.length - 1],
  );
});

test('спавн не зависит от границ случайного числа', () => {
  const state = { cols: 3, rows: 1, segments: [] };
  assert.deepEqual(
    pickFreeCell(state, () => 1),
    { x: 2, y: 0 },
  );
  assert.deepEqual(
    pickFreeCell(state, () => -0.5),
    { x: 0, y: 0 },
  );
});

test('вещи ставятся по правилам: границы, зазор, свободная стартовая строка', () => {
  const cols = FIELDS.normal.cols;
  const rows = FIELDS.normal.rows;
  const count = FIELDS.normal.obstacles;
  const random = seeded(42);
  const obstacles = placeObstacles({ cols, rows, count, kinds: OBSTACLE_TYPES, random });

  assert.equal(obstacles.length, count);
  const startY = Math.floor(rows / 2);
  const keys = new Set();

  for (const o of obstacles) {
    assert.ok(Number.isInteger(o.x) && Number.isInteger(o.y));
    assert.ok(o.x >= 0 && o.x < cols);
    assert.ok(o.y >= 0 && o.y < rows);
    assert.notEqual(o.y, startY, 'вещь не должна стоять на стартовой строке');
    assert.ok(OBSTACLE_TYPES.includes(o.kind), `неизвестный вид вещи: ${o.kind}`);
    assert.ok(o.seed >= 0 && o.seed < 1, 'seed должен быть в [0, 1)');
    assert.ok(!keys.has(`${o.x},${o.y}`), 'две вещи в одной клетке');
    keys.add(`${o.x},${o.y}`);
  }

  for (let i = 0; i < obstacles.length; i++) {
    for (let j = i + 1; j < obstacles.length; j++) {
      const a = obstacles[i];
      const b = obstacles[j];
      const near = Math.abs(a.x - b.x) <= 1 && Math.abs(a.y - b.y) <= 1;
      assert.ok(!near, `вещи стоят вплотную: ${a.x},${a.y} и ${b.x},${b.y}`);
    }
  }
});

test('виды вещей сначала идут по порядку, потом выбираются из списка', () => {
  const obstacles = placeObstacles({
    cols: 20,
    rows: 20,
    count: 8,
    kinds: OBSTACLE_TYPES,
    random: seeded(7),
  });
  assert.equal(obstacles.length, 8);
  for (let i = 0; i < OBSTACLE_TYPES.length; i++) {
    assert.equal(obstacles[i].kind, OBSTACLE_TYPES[i]);
  }
  for (const o of obstacles) assert.ok(OBSTACLE_TYPES.includes(o.kind));
});

test('при неудачном случайном числе спавн вещей всё равно завершается', () => {
  const obstacles = placeObstacles({
    cols: 20,
    rows: 20,
    count: 8,
    kinds: OBSTACLE_TYPES,
    random: () => 0,
  });
  assert.ok(Array.isArray(obstacles));
  assert.ok(obstacles.length <= 8);
  for (const o of obstacles) assert.deepEqual({ x: o.x, y: o.y }, { x: 0, y: 0 });
});

test('вещи не ставятся на стартовую строку даже на маленьком поле', () => {
  const cols = FIELDS.small.cols;
  const rows = FIELDS.small.rows;
  const obstacles = placeObstacles({
    cols,
    rows,
    count: FIELDS.small.obstacles,
    kinds: OBSTACLE_TYPES,
    random: seeded(3),
  });
  const startY = Math.floor(rows / 2);
  assert.ok(obstacles.length > 0);
  for (const o of obstacles) assert.notEqual(o.y, startY);
});
