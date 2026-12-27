import test from 'node:test';
import assert from 'node:assert/strict';

import { spawnMover, spawnObstacle, pickSpawnCell } from '../src/rules.js';

function inside(cell, cols, rows, margin) {
  return cell.x >= margin && cell.y >= margin && cell.x < cols - margin && cell.y < rows - margin;
}

test('рыбка появляется не у края поля', () => {
  const state = { cols: 10, rows: 10, segments: [{ x: 5, y: 5 }] };
  assert.deepEqual(pickSpawnCell(state, () => 0), { x: 2, y: 2 });
  assert.deepEqual(pickSpawnCell(state, () => 0.999999), { x: 7, y: 7 });
});

test('если внутри занято, рыбка берёт клетку на шаг от края', () => {
  // На поле 5×5 внутренняя зона 2 — только (2,2), займём её.
  const state = { cols: 5, rows: 5, segments: [{ x: 2, y: 2 }] };
  const cell = pickSpawnCell(state, () => 0);
  assert.ok(inside(cell, 5, 5, 1));
  assert.notDeepEqual(cell, { x: 2, y: 2 });
});

test('на тесном поле рыбка может встать и у края, если больше негде', () => {
  // Поле 3×3: свободны только углы у самого края.
  const segments = [
    { x: 1, y: 1 },
    { x: 0, y: 1 },
    { x: 2, y: 1 },
    { x: 1, y: 0 },
    { x: 1, y: 2 },
  ];
  const state = { cols: 3, rows: 3, segments };
  const cell = pickSpawnCell(state, () => 0);
  assert.ok(cell);
  assert.ok(!segments.some((s) => s.x === cell.x && s.y === cell.y));
});

test('вещь и пылесос тоже появляются не у края поля', () => {
  const base = { cols: 12, rows: 12, segments: [{ x: 6, y: 6 }] };
  for (const roll of [0, 0.25, 0.5, 0.75, 0.999]) {
    const obstacle = spawnObstacle({ ...base, random: () => roll });
    assert.ok(obstacle);
    assert.ok(inside(obstacle, 12, 12, 2), `вещь у края: ${obstacle.x},${obstacle.y}`);
    const mover = spawnMover({ ...base, random: () => roll });
    assert.ok(mover);
    assert.ok(inside(mover, 12, 12, 2), `пылесос у края: ${mover.x},${mover.y}`);
  }
});
