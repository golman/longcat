import test from 'node:test';
import assert from 'node:assert/strict';

import { spawnBoss, stepBoss } from '../src/rules.js';

const board = { cols: 20, rows: 20 };

function makeBoss(over = {}) {
  return {
    kind: 'gray',
    head: { x: 8, y: 8, px: 7, py: 8 },
    tail: { x: 7, y: 8, px: 6, py: 8 },
    dx: 1,
    dy: 0,
    face: 1,
    prevFace: 1,
    stepMs: 800,
    acc: 0,
    seed: 0.5,
    ...over,
  };
}

test('босс появляется и смотрит от хвоста к голове', () => {
  for (let i = 0; i < 20; i++) {
    const boss = spawnBoss({ ...board, segments: [{ x: 1, y: 1 }], random: () => (i + 0.5) / 20 });
    assert.ok(boss);
    assert.equal(boss.dx, Math.sign(boss.head.x - boss.tail.x));
    assert.equal(boss.dy, Math.sign(boss.head.y - boss.tail.y));
    if (boss.dx !== 0) assert.equal(boss.face, boss.dx);
  }
});

test('босс не разворачивается на собственном хвосте', () => {
  const boss = makeBoss();
  // Кот слева: прямой путь ведёт в клетку хвоста.
  const next = stepBoss(boss, { ...board, segments: [{ x: 2, y: 8 }] });
  assert.notEqual(next.dy, 0, 'босс должен обойти хвост сбоку, а не встать на него');
  assert.ok(!(next.head.x === boss.tail.x && next.head.y === boss.tail.y));
});

test('босс едет по прямой, а не петляет на каждом шаге', () => {
  let boss = makeBoss();
  const cat = [{ x: 12, y: 11 }];
  for (let i = 0; i < 3; i++) {
    boss = stepBoss(boss, { ...board, segments: cat });
    assert.equal(boss.dx, 1);
    assert.equal(boss.dy, 0);
  }
  assert.equal(boss.head.x, 11);
  assert.equal(boss.head.y, 8);
});

test('босс меняет зеркало плавно и помнит прошлый поворот', () => {
  const boss = makeBoss();
  // Кот снизу-слева: босс идёт вниз и смотрит влево.
  const next = stepBoss(boss, { ...board, segments: [{ x: 4, y: 14 }] });
  assert.equal(next.dy, 1);
  assert.equal(next.face, -1);
  assert.equal(next.prevFace, 1);
});
