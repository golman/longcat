import test from 'node:test';
import assert from 'node:assert/strict';

import { DIRS } from '../src/config.js';
import { queueDirection, takeQueuedTurn } from '../src/rules.js';

test('поворот в текущую сторону не попадает в буфер', () => {
  const queue = queueDirection([], DIRS.right, DIRS.right);
  assert.deepEqual(queue, []);
});

test('разворот назад без буфера не записывается', () => {
  const queue = queueDirection([], DIRS.right, DIRS.left);
  assert.deepEqual(queue, []);
});

test('обычный поворот попадает в буфер и применяется на шаге', () => {
  const queue = queueDirection([], DIRS.right, DIRS.up);
  assert.deepEqual(queue, [DIRS.up]);
  const turn = takeQueuedTurn(queue, DIRS.right);
  assert.deepEqual(turn.direction, DIRS.up);
  assert.deepEqual(turn.queue, []);
});

test('разворот назад заменяет последний буферный поворот', () => {
  // Едем вправо, нажали вверх, потом передумали и нажали вниз.
  const first = queueDirection([], DIRS.right, DIRS.up);
  const second = queueDirection(first, DIRS.right, DIRS.down);
  assert.deepEqual(second, [DIRS.down]);
  const turn = takeQueuedTurn(second, DIRS.right);
  assert.deepEqual(turn.direction, DIRS.down);
  assert.deepEqual(turn.queue, []);
});

test('два быстрых поворота подряд дают цепочку из двух шагов', () => {
  // Едем вправо, нажали вверх, потом влево: это поворот налево от «вверх».
  const first = queueDirection([], DIRS.right, DIRS.up);
  const second = queueDirection(first, DIRS.right, DIRS.left);
  assert.deepEqual(second, [DIRS.up, DIRS.left]);
  const step1 = takeQueuedTurn(second, DIRS.right);
  assert.deepEqual(step1.direction, DIRS.up);
  const step2 = takeQueuedTurn(step1.queue, step1.direction);
  assert.deepEqual(step2.direction, DIRS.left);
});

test('возврат к прежнему курсу отменяет последний поворот', () => {
  // Едем вправо, нажали вверх, потом снова вправо — поворот отменён.
  const first = queueDirection([], DIRS.right, DIRS.up);
  const second = queueDirection(first, DIRS.right, DIRS.right);
  assert.deepEqual(second, []);
});

test('буфер не хранит больше двух поворотов', () => {
  let queue = [];
  // Едем вправо: вверх, затем влево не даёт двух шагов, поэтому строим цепочку вручную.
  queue = queueDirection(queue, DIRS.right, DIRS.up); // [up]
  queue = queueDirection(queue, DIRS.right, DIRS.down); // разворот от up → [down]
  queue = queueDirection(queue, DIRS.right, DIRS.up); // разворот от down → [up]
  assert.deepEqual(queue, [DIRS.up]);
  // Прямой вызов с готовым буфером из двух поворотов: третий не добавляется.
  const two = [{ ...DIRS.up }, { ...DIRS.left }];
  const result = queueDirection(two, DIRS.right, DIRS.down);
  assert.equal(result.length, 2);
});

test('пустой буфер не меняет направление', () => {
  const result = takeQueuedTurn([], DIRS.right);
  assert.deepEqual(result.direction, DIRS.right);
  assert.deepEqual(result.queue, []);
});

test('takeQueuedTurn не меняет исходный буфер', () => {
  const queue = [{ ...DIRS.up }];
  const result = takeQueuedTurn(queue, DIRS.right);
  assert.equal(queue.length, 1);
  assert.deepEqual(queue, [DIRS.up]);
  assert.deepEqual(result.direction, DIRS.up);
});

test('буферные повороты применяются по очереди', () => {
  const queue = [{ ...DIRS.up }, { ...DIRS.left }];
  const first = takeQueuedTurn(queue, DIRS.right);
  assert.deepEqual(first.direction, DIRS.up);
  assert.deepEqual(first.queue, [DIRS.left]);
  const second = takeQueuedTurn(first.queue, first.direction);
  assert.deepEqual(second.direction, DIRS.left);
  assert.deepEqual(second.queue, []);
});

test('направление-разворот в буфере пропускается', () => {
  const result = takeQueuedTurn([{ ...DIRS.left }], DIRS.right);
  assert.deepEqual(result.direction, DIRS.right);
  assert.deepEqual(result.queue, []);
});
