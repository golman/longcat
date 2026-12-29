import test from 'node:test';
import assert from 'node:assert/strict';

import { BASE_INTERVAL, MIN_INTERVAL } from '../src/config.js';
import { sanitizeSavedRun, snapshotRun } from '../src/rules.js';

function sampleGame(overrides = {}) {
  return {
    mode: 'classic',
    field: 'normal',
    segments: [
      { x: 6, y: 10 },
      { x: 5, y: 10 },
      { x: 4, y: 10 },
      { x: 3, y: 10 },
    ],
    direction: { x: 1, y: 0 },
    turnQueue: [{ x: 0, y: -1 }],
    food: { x: 12, y: 4 },
    obstacles: [{ x: 2, y: 2, kind: 'box', seed: 0.5 }],
    movers: [],
    boss: null,
    level: 1,
    levelFish: 0,
    levelGolden: 0,
    levelSpecial: 0,
    maze: null,
    mazePassed: false,
    goldenFish: { x: 8, y: 8 },
    specialFood: { x: 15, y: 15, kind: 'milk' },
    specialRemaining: 4000,
    specialStreak: 1,
    slowRemaining: 2000,
    shield: false,
    bossTouched: false,
    bossMinDistance: 3,
    bossRageMs: 2400,
    goldenRemaining: 3000,
    goldenStreak: 2,
    score: 40,
    eaten: 3,
    bestAtStart: 100,
    interval: 143,
    timeRemaining: 0,
    runTime: 12345,
    goldenEaten: 1,
    specialEaten: 1,
    goldenCombo: 1,
    fishCombo: 2,
    ...overrides,
  };
}

test('снимок забега проходит проверку без потерь', () => {
  const game = sampleGame();
  const saved = JSON.parse(JSON.stringify(snapshotRun(game)));
  const restored = sanitizeSavedRun(saved);
  assert.deepEqual(restored, game);
});

test('снимок не меняет исходное состояние', () => {
  const game = sampleGame();
  const saved = snapshotRun(game);
  saved.segments[0].x = 99;
  saved.direction.x = 0;
  assert.equal(game.segments[0].x, 6);
  assert.equal(game.direction.x, 1);
});

test('битое сохранение отклоняется', () => {
  assert.equal(sanitizeSavedRun(null), null);
  assert.equal(sanitizeSavedRun('строка'), null);
  assert.equal(sanitizeSavedRun(sampleGame({ mode: 'unknown' })), null);
  assert.equal(sanitizeSavedRun(sampleGame({ field: 'huge' })), null);
  assert.equal(sanitizeSavedRun(sampleGame({ segments: [] })), null);
  assert.equal(sanitizeSavedRun(sampleGame({ segments: [{ x: -1, y: 0 }] })), null);
  assert.equal(sanitizeSavedRun(sampleGame({ segments: [{ x: 20, y: 0 }] })), null);
  assert.equal(sanitizeSavedRun(sampleGame({ direction: { x: 1, y: 1 } })), null);
  assert.equal(sanitizeSavedRun(sampleGame({ direction: { x: 0, y: 0 } })), null);
});

test('поле из сохранения задаёт границы', () => {
  // Маленькое поле 14 × 14: клетка x = 15 уже за границей.
  assert.equal(sanitizeSavedRun(sampleGame({ field: 'small', segments: [{ x: 15, y: 0 }] })), null);
  // Обычное поле 20 × 20: клетка x = 15 внутри.
  assert.equal(sanitizeSavedRun(sampleGame({ segments: [{ x: 15, y: 0 }] })).segments.length, 1);
  const small = sampleGame({
    field: 'small',
    segments: [{ x: 4, y: 7 }],
    food: { x: 10, y: 10 },
    obstacles: [],
    goldenFish: null,
    specialFood: null,
  });
  assert.equal(sanitizeSavedRun(small).segments.length, 1);
});

test('мусор в полях и числах чистится', () => {
  const saved = sampleGame({
    turnQueue: [{ x: 0, y: -1 }, { x: 5, y: 5 }, { x: -1, y: 0 }, { x: 0, y: 1 }],
    food: { x: 99, y: 99 },
    goldenFish: 'нет',
    specialFood: { x: 1, y: 1, kind: 'торт' },
    obstacles: [
      { x: 2, y: 2, kind: 'box', seed: 0.5 },
      { x: 3, y: 3, kind: 'стул', seed: 0.5 },
      { x: 99, y: 0, kind: 'box', seed: 0.5 },
    ],
    interval: 5,
    score: -10,
    eaten: 'много',
    goldenCombo: 2.7,
    bestAtStart: -3,
  });
  const restored = sanitizeSavedRun(saved);
  assert.deepEqual(restored.turnQueue, [{ x: 0, y: -1 }, { x: -1, y: 0 }]);
  assert.equal(restored.food, null);
  assert.equal(restored.goldenFish, null);
  assert.equal(restored.specialFood, null);
  assert.equal(restored.obstacles.length, 1);
  assert.equal(restored.interval, MIN_INTERVAL);
  assert.equal(restored.score, 0);
  assert.equal(restored.eaten, 0);
  assert.equal(restored.bestAtStart, 0);
  assert.equal(restored.goldenCombo, 2);
  assert.ok(restored.interval >= MIN_INTERVAL && restored.interval <= BASE_INTERVAL);
});

test('время в режиме «На время» не выходит за рамки', () => {
  const timed = sampleGame({ mode: 'timed', timeRemaining: 20000 });
  assert.equal(sanitizeSavedRun(timed).timeRemaining, 20000);
  assert.equal(sanitizeSavedRun(sampleGame({ mode: 'timed', timeRemaining: 999999 })).timeRemaining, 58000);
  // В «Классике» таймера нет.
  assert.equal(sanitizeSavedRun(sampleGame({ mode: 'classic', timeRemaining: 5000 })).timeRemaining, 0);
});

test('старые режимы «Спокойный» и «Выживание» переносятся в существующие', () => {
  assert.equal(sanitizeSavedRun(sampleGame({ mode: 'calm' })).mode, 'relax');
  const survival = sanitizeSavedRun(sampleGame({ mode: 'survival', timeRemaining: 50000 }));
  assert.equal(survival.mode, 'timed');
  assert.equal(survival.timeRemaining, 50000);
});

test('интервал шага восстанавливается в допустимых границах', () => {
  assert.equal(sanitizeSavedRun(sampleGame({ interval: 999 })).interval, BASE_INTERVAL);
  assert.equal(sanitizeSavedRun(sampleGame({ interval: 143 })).interval, 143);
});
