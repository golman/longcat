import test from 'node:test';
import assert from 'node:assert/strict';

import { pickFreeCell, pickSpawnCell } from '../src/rules.js';

test('рыбка появляется на достижимой клетке', () => {
  const state = {
    cols: 4,
    rows: 4,
    segments: [
      { x: 1, y: 1 },
      { x: 0, y: 1 },
    ],
  };
  const cell = pickSpawnCell(state, () => 0.99);
  assert.ok(cell);
  assert.ok(!state.segments.some((s) => s.x === cell.x && s.y === cell.y));
});

test('если достижимых клеток нет, рыбка всё равно появляется на свободной', () => {
  // Голова в (2,2) окружена телом, но на поле есть свободные клетки.
  const segments = [
    { x: 2, y: 2 },
    { x: 1, y: 2 },
    { x: 3, y: 2 },
    { x: 2, y: 1 },
    { x: 2, y: 3 },
  ];
  const state = { cols: 5, rows: 5, segments };
  assert.equal(
    pickFreeCell(state, () => 0),
    null,
  );
  const cell = pickSpawnCell(state, () => 0);
  assert.ok(cell);
  assert.ok(!segments.some((s) => s.x === cell.x && s.y === cell.y));
  assert.ok(cell.x >= 0 && cell.x < 5 && cell.y >= 0 && cell.y < 5);
});

test('на полностью занятом поле рыбке негде встать', () => {
  const segments = [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
  ];
  assert.equal(pickSpawnCell({ cols: 2, rows: 1, segments }), null);
});
