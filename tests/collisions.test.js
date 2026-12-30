import test from 'node:test';
import assert from 'node:assert/strict';

import { collisionReason, eatsAt } from '../src/rules.js';
import { DIRS } from '../src/config.js';

const COLS = 10;
const ROWS = 10;
const cell = (x, y) => ({ x, y });

// Змейка длиной 4, голова в (5, 5), тело тянется влево.
const snake = () => [cell(5, 5), cell(4, 5), cell(3, 5), cell(2, 5)];

test('столкновение со стеной на всех четырёх краях', () => {
  const cases = [
    { segments: [cell(0, 5), cell(1, 5)], direction: DIRS.left },
    { segments: [cell(9, 5), cell(8, 5)], direction: DIRS.right },
    { segments: [cell(5, 0), cell(5, 1)], direction: DIRS.up },
    { segments: [cell(5, 9), cell(5, 8)], direction: DIRS.down },
  ];
  for (const c of cases) {
    assert.equal(
      collisionReason({ segments: c.segments, direction: c.direction, cols: COLS, rows: ROWS }),
      'wall',
    );
  }
});

test('свободная клетка — столкновения нет', () => {
  assert.equal(
    collisionReason({ segments: snake(), direction: DIRS.up, cols: COLS, rows: ROWS }),
    null,
  );
});

test('столкновение с вещью на поле', () => {
  const obstacles = [cell(5, 4)];
  assert.equal(
    collisionReason({ segments: snake(), direction: DIRS.up, cols: COLS, rows: ROWS, obstacles }),
    'obstacle',
  );
});

test('вещь в другой клетке не мешает', () => {
  const obstacles = [cell(7, 7), cell(2, 5) /* хвост: он и так свободен */];
  assert.equal(
    collisionReason({ segments: snake(), direction: DIRS.up, cols: COLS, rows: ROWS, obstacles }),
    null,
  );
});

test('столкновение с собственным телом', () => {
  // Голова идёт влево — прямо в шею.
  assert.equal(
    collisionReason({ segments: snake(), direction: DIRS.left, cols: COLS, rows: ROWS }),
    'self',
  );
});

test('без роста клетка хвоста свободна', () => {
  // Голова в (1, 5), хвост в (2, 5); курс вправо ведёт голову в хвост.
  const segments = [cell(1, 5), cell(1, 6), cell(2, 6), cell(2, 5)];
  assert.equal(
    collisionReason({ segments, direction: DIRS.right, cols: COLS, rows: ROWS, grows: false }),
    null,
  );
});

test('при росте клетка хвоста занята', () => {
  const segments = [cell(1, 5), cell(1, 6), cell(2, 6), cell(2, 5)];
  assert.equal(
    collisionReason({ segments, direction: DIRS.right, cols: COLS, rows: ROWS, grows: true }),
    'self',
  );
});

test('стена важнее вещи и хвоста', () => {
  const segments = [cell(0, 0), cell(0, 1)];
  const obstacles = [cell(-1, 0)];
  assert.equal(
    collisionReason({ segments, direction: DIRS.left, cols: COLS, rows: ROWS, obstacles }),
    'wall',
  );
});

test('eatsAt находит рыбку, золотую и лакомство', () => {
  const items = {
    food: cell(6, 5),
    goldenFish: cell(5, 4),
    specialFood: { ...cell(5, 6), kind: 'milk' },
  };
  assert.deepEqual(eatsAt(6, 5, items), { food: true, golden: false, special: false, any: true });
  assert.deepEqual(eatsAt(5, 4, items), { food: false, golden: true, special: false, any: true });
  assert.deepEqual(eatsAt(5, 6, items), { food: false, golden: false, special: true, any: true });
  assert.deepEqual(eatsAt(0, 0, items), { food: false, golden: false, special: false, any: false });
});
