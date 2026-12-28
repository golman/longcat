import test from 'node:test';
import assert from 'node:assert/strict';

import { BOSS_NEAR_DISTANCE, BOSS_SQUEAK_FAR_MS, BOSS_SQUEAK_NEAR_MS } from '../src/config.js';
import { bossDistance, bossSqueakDelay, sanitizeSavedRun, spawnBoss, stepBoss } from '../src/rules.js';

const board = { cols: 20, rows: 20 };

function makeBoss(over = {}) {
  const seg = (x, y) => ({ x, y, px: x, py: y });
  return {
    kind: 'gray',
    segments: [seg(8, 8), seg(7, 8), seg(6, 8)],
    dx: 1,
    dy: 0,
    stepMs: 800,
    acc: 0,
    seed: 0.5,
    ...over,
  };
}

test('босс появляется из трёх клеток в линию и смотрит по ходу движения', () => {
  for (let i = 0; i < 20; i++) {
    const boss = spawnBoss({ ...board, segments: [{ x: 1, y: 1 }], random: () => (i + 0.5) / 20 });
    assert.ok(boss);
    assert.equal(boss.segments.length, 3);
    const [head, body, tail] = boss.segments;
    assert.equal(head.x - body.x, body.x - tail.x);
    assert.equal(head.y - body.y, body.y - tail.y);
    assert.equal(Math.abs(head.x - body.x) + Math.abs(head.y - body.y), 1);
    assert.equal(boss.dx, head.x - body.x);
    assert.equal(boss.dy, head.y - body.y);
  }
});

test('босс ползёт как кот: части идут след в след', () => {
  const boss = makeBoss();
  const old = boss.segments;
  const next = stepBoss(boss, { ...board, segments: [{ x: 12, y: 11 }] });
  assert.deepEqual(
    next.segments.map((s) => [s.x, s.y]),
    [
      [old[0].x + 1, old[0].y],
      [old[0].x, old[0].y],
      [old[1].x, old[1].y],
    ],
  );
  // Плавный ход: каждая часть помнит свою прошлую клетку.
  assert.deepEqual(
    next.segments.map((s) => [s.px, s.py]),
    old.map((s) => [s.x, s.y]),
  );
});

test('босс не въезжает в своё туловище и хвост', () => {
  const boss = makeBoss();
  // Кот слева: прямой путь ведёт в клетку туловища.
  const next = stepBoss(boss, { ...board, segments: [{ x: 2, y: 8 }] });
  assert.notEqual(next.dy, 0, 'босс должен обойти своё тело сбоку');
  assert.equal(new Set(next.segments.map((s) => `${s.x},${s.y}`)).size, 3);
  assert.ok(!(next.segments[0].x === boss.segments[1].x && next.segments[0].y === boss.segments[1].y));
});

test('босс едет по прямой, а не петляет на каждом шаге', () => {
  let boss = makeBoss();
  const cat = [{ x: 12, y: 11 }];
  for (let i = 0; i < 3; i++) {
    boss = stepBoss(boss, { ...board, segments: cat });
    assert.equal(boss.dx, 1);
    assert.equal(boss.dy, 0);
  }
  assert.deepEqual(
    boss.segments.map((s) => [s.x, s.y]),
    [
      [11, 8],
      [10, 8],
      [9, 8],
    ],
  );
});

test('босс плавно поворачивает: на повороте голова ведёт, части тянутся следом', () => {
  let boss = makeBoss();
  const cat = [{ x: 1, y: 9 }];
  boss = stepBoss(boss, { ...board, segments: cat });
  assert.equal(boss.dx, 0);
  assert.equal(boss.dy, 1);
  assert.deepEqual(
    boss.segments.map((s) => [s.x, s.y]),
    [
      [8, 9],
      [8, 8],
      [7, 8],
    ],
  );
  const next = stepBoss(boss, { ...board, segments: cat });
  assert.equal(next.dx, -1);
  assert.equal(next.dy, 0);
  assert.deepEqual(
    next.segments.map((s) => [s.x, s.y]),
    [
      [7, 9],
      [8, 9],
      [8, 8],
    ],
  );
});

test('босс пищит чаще, когда он близко к коту', () => {
  const boss = makeBoss();
  assert.equal(bossDistance(boss, [{ x: 8, y: 8 }]), 0);
  assert.equal(bossDistance(boss, [{ x: 5, y: 6 }]), 5);
  assert.equal(bossDistance(boss, []), Infinity);
  assert.equal(bossDistance(null, [{ x: 1, y: 1 }]), Infinity);
  assert.equal(bossSqueakDelay(0), BOSS_SQUEAK_NEAR_MS);
  assert.equal(bossSqueakDelay(BOSS_NEAR_DISTANCE), BOSS_SQUEAK_NEAR_MS);
  assert.equal(bossSqueakDelay(BOSS_NEAR_DISTANCE + 1), BOSS_SQUEAK_FAR_MS);
  assert.equal(bossSqueakDelay(Infinity), BOSS_SQUEAK_FAR_MS);
  assert.equal(bossSqueakDelay(2, { near: 100, far: 500, nearDistance: 1 }), 500);
});

test('старое сохранение босса из двух клеток превращается в три', () => {
  const saved = {
    mode: 'boss',
    field: 'normal',
    segments: [{ x: 3, y: 3 }],
    direction: { x: 1, y: 0 },
    turnQueue: [],
    food: { x: 10, y: 10 },
    obstacles: [],
    movers: [],
    boss: {
      kind: 'king',
      head: { x: 8, y: 8 },
      tail: { x: 7, y: 8 },
      dx: 1,
      dy: 0,
      stepMs: 800,
      acc: 0,
      seed: 0.5,
    },
    level: 1,
    levelFish: 0,
    levelGolden: 0,
    levelSpecial: 0,
    maze: null,
    mazePassed: false,
    goldenFish: null,
    specialFood: null,
    specialRemaining: 0,
    specialStreak: 0,
    slowRemaining: 0,
    goldenRemaining: 0,
    goldenStreak: 0,
    score: 0,
    eaten: 0,
    bestAtStart: 0,
    interval: 155,
    timeRemaining: 0,
    runTime: 0,
    goldenEaten: 0,
    specialEaten: 0,
    goldenCombo: 0,
    fishCombo: 0,
    shield: false,
  };
  const restored = sanitizeSavedRun(saved);
  assert.equal(restored.boss.kind, 'king');
  assert.deepEqual(
    restored.boss.segments.map((s) => [s.x, s.y]),
    [
      [8, 8],
      [7, 8],
      [6, 8],
    ],
  );
});
