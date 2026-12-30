import test from 'node:test';
import assert from 'node:assert/strict';

import { collisionReason, shieldEscape } from '../src/rules.js';

const DIR = { right: { x: 1, y: 0 }, up: { x: 0, y: -1 }, down: { x: 0, y: 1 } };

test('щит у стены уводит кота в свободную сторону', () => {
  const segments = [
    { x: 9, y: 5 },
    { x: 8, y: 5 },
    { x: 7, y: 5 },
    { x: 6, y: 5 },
  ];
  const escape = shieldEscape({ segments, direction: DIR.right, cols: 10, rows: 10 });
  assert.ok(escape);
  assert.equal(escape.remove, null);
  assert.notDeepEqual(escape.direction, DIR.right);
  assert.equal(
    collisionReason({ segments, direction: escape.direction, cols: 10, rows: 10, grows: false }),
    null,
  );
});

test('щит уважает буферный поворот', () => {
  const segments = [
    { x: 9, y: 5 },
    { x: 8, y: 5 },
    { x: 7, y: 5 },
  ];
  const escape = shieldEscape({
    segments,
    direction: DIR.right,
    queue: [DIR.up],
    cols: 10,
    rows: 10,
  });
  assert.deepEqual(escape.direction, DIR.up);
  assert.deepEqual(escape.queue, []);
});

test('щит ломает вещь, если свободного пути нет', () => {
  const segments = [
    { x: 9, y: 9 },
    { x: 8, y: 9 },
    { x: 7, y: 9 },
    { x: 6, y: 9 },
  ];
  const obstacles = [{ x: 9, y: 8, kind: 'box', seed: 0 }];
  const escape = shieldEscape({ segments, direction: DIR.right, cols: 10, rows: 10, obstacles });
  assert.ok(escape);
  assert.deepEqual(escape.direction, DIR.up);
  assert.deepEqual(escape.remove, { x: 9, y: 8 });
});

test('щит сначала ищет свободный поворот, а не ломает вещь', () => {
  const segments = [
    { x: 9, y: 5 },
    { x: 8, y: 5 },
    { x: 7, y: 5 },
  ];
  const obstacles = [{ x: 9, y: 6, kind: 'box', seed: 0 }];
  const escape = shieldEscape({ segments, direction: DIR.right, cols: 10, rows: 10, obstacles });
  assert.ok(escape);
  assert.equal(escape.remove, null);
  assert.deepEqual(escape.direction, DIR.up);
});

test('щит понимает, когда выхода нет совсем', () => {
  const segments = [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 1, y: 1 },
    { x: 0, y: 1 },
    { x: 0, y: 2 },
  ];
  const escape = shieldEscape({ segments, direction: DIR.up, cols: 2, rows: 3 });
  assert.equal(escape, null);
});
