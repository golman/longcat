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
    bossEaten: 0,
    bossScore: 0,
    bossTimeMs: 0,
    bossWon: false,
    bossWins: 0,
    bossBestKind: null,
    bossBestNew: false,
    bossRewards: null,
    bossMedal: null,
    bossMedalNew: false,
    bossMedalUpgrade: false,
    bossMedalLevel: null,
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
    turnQueue: [
      { x: 0, y: -1 },
      { x: 5, y: 5 },
      { x: -1, y: 0 },
      { x: 0, y: 1 },
    ],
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
  assert.deepEqual(restored.turnQueue, [
    { x: 0, y: -1 },
    { x: -1, y: 0 },
  ]);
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
  assert.equal(
    sanitizeSavedRun(sampleGame({ mode: 'timed', timeRemaining: 999999 })).timeRemaining,
    58000,
  );
  // В «Классике» таймера нет.
  assert.equal(
    sanitizeSavedRun(sampleGame({ mode: 'classic', timeRemaining: 5000 })).timeRemaining,
    0,
  );
});

test('старые режимы «Спокойный» и «Выживание» переносятся в существующие', () => {
  assert.equal(sanitizeSavedRun(sampleGame({ mode: 'calm' })).mode, 'relax');
  const survival = sanitizeSavedRun(sampleGame({ mode: 'survival', timeRemaining: 50000 }));
  assert.equal(survival.mode, 'timed');
  assert.equal(survival.timeRemaining, 50000);
});

test('бой с боссом сохраняется и в обычном режиме', () => {
  const boss = {
    kind: 'gray',
    difficulty: 'normal',
    stage: 1,
    segments: [
      { x: 8, y: 8, px: 8, py: 8 },
      { x: 7, y: 8, px: 7, py: 8 },
      { x: 6, y: 8, px: 6, py: 8 },
    ],
    dx: 1,
    dy: 0,
    stepMs: 520,
    acc: 0,
    windup: 0,
    rest: 0,
    steps: 0,
    dash: null,
    dashLeft: 0,
    rage: 0,
    rageWarn: 0,
    rageT: 0,
    rageFrom: 0,
    seed: 0.5,
  };
  const game = sampleGame({
    mode: 'classic',
    boss,
    bossEaten: 4,
    bossScore: 45,
    bossTimeMs: 1200,
    bossWins: 1,
    bossTouched: true,
    bossBestKind: 'gray',
    bossBestNew: true,
    bossMinDistance: 2,
  });
  const saved = JSON.parse(JSON.stringify(snapshotRun(game)));
  const restored = sanitizeSavedRun(saved);
  assert.equal(restored.mode, 'classic');
  assert.equal(restored.boss.kind, 'gray');
  assert.equal(restored.bossEaten, 4);
  assert.equal(restored.bossScore, 45);
  assert.equal(restored.bossTimeMs, 1200);
  assert.equal(restored.bossWins, 1);
  assert.equal(restored.bossWon, false);
  assert.equal(restored.bossBestKind, 'gray');
  assert.equal(restored.bossBestNew, true);
  assert.equal(restored.bossTouched, true);
  // Победа в бою тоже сохраняется, как и итог боя после ухода босса.
  const won = sanitizeSavedRun(sampleGame({ mode: 'classic', boss, bossWon: true, bossEaten: 13 }));
  assert.equal(won.bossWon, true);
  assert.equal(won.bossEaten, 13);
  const rewards = { win: 150, noHit: 100, time: 60, record: 50, effort: 0, total: 360 };
  const afterWin = sanitizeSavedRun(
    sampleGame({
      mode: 'classic',
      boss: null,
      bossWon: true,
      bossBestKind: 'king',
      bossBestNew: true,
      bossMinDistance: 2,
      bossScore: 180,
      bossTimeMs: 20000,
      bossRewards: rewards,
      bossMedal: 'king',
      bossMedalNew: true,
      bossMedalLevel: 'gold',
      bossWins: 1,
    }),
  );
  assert.equal(afterWin.bossWon, true);
  assert.equal(afterWin.bossBestKind, 'king');
  assert.equal(afterWin.bossBestNew, true);
  assert.equal(afterWin.bossScore, 180);
  assert.deepEqual(afterWin.bossRewards, rewards);
  assert.equal(afterWin.bossMedal, 'king');
  assert.equal(afterWin.bossMedalNew, true);
  assert.equal(afterWin.bossMedalLevel, 'gold');
  // Мусор в наградах и значке чистится.
  const dirty = sanitizeSavedRun(
    sampleGame({
      bossRewards: { win: 'много', total: -5 },
      bossMedal: 'чужой',
      bossMedalLevel: 'платина',
    }),
  );
  assert.deepEqual(dirty.bossRewards, {
    win: 0,
    noHit: 0,
    time: 0,
    record: 0,
    effort: 0,
    total: 0,
  });
  assert.equal(dirty.bossMedal, null);
  assert.equal(dirty.bossMedalLevel, null);
});

test('интервал шага восстанавливается в допустимых границах', () => {
  assert.equal(sanitizeSavedRun(sampleGame({ interval: 999 })).interval, BASE_INTERVAL);
  assert.equal(sanitizeSavedRun(sampleGame({ interval: 143 })).interval, 143);
});
