import test from 'node:test';
import assert from 'node:assert/strict';

import { ACHIEVEMENTS, SPECIAL_TYPES } from '../src/config.js';
import { achievementProgress } from '../src/rules.js';

test('у каждого достижения есть разумный прогресс', () => {
  for (const a of ACHIEVEMENTS) {
    const empty = achievementProgress(a.id);
    assert.ok(empty.target > 0, `${a.id}: цель должна быть положительной`);
    assert.equal(empty.current, 0, `${a.id}: без прогресса текущее значение 0`);
    const full = achievementProgress(a.id, {
      eaten: 50,
      bossEaten: 13,
      goldenEaten: 5,
      tasted: [...SPECIAL_TYPES],
      length: 30,
      level: 5,
      runTime: 60000,
      mazePassed: true,
      bossMedals: { gray: 'gold', king: 'silver', bully: 'silver', night: 'silver' },
      mode: a.id === 'sprint100' ? 'timed' : 'relax',
      score: 200,
      dailyDone: true,
      streak: 7,
      bestAtStart: 10,
      fishCombo: 4,
      goldenCombo: 4,
    });
    assert.ok(full.current <= full.target, `${a.id}: прогресс не больше цели`);
    assert.equal(full.current, full.target, `${a.id}: при полных данных прогресс достигает цели`);
  }
});

test('гурман считает все типы лакомств', () => {
  assert.deepEqual(achievementProgress('gourmet', { tasted: ['berry', 'mouse'] }), {
    current: 2,
    target: SPECIAL_TYPES.length,
  });
});

test('прогресс длины и комбо растёт по шагам', () => {
  assert.deepEqual(achievementProgress('length15', { length: 9 }), { current: 9, target: 15 });
  assert.deepEqual(achievementProgress('length20', { length: 25 }), { current: 20, target: 20 });
  assert.deepEqual(achievementProgress('combos', { fishCombo: 2, goldenCombo: 1 }), {
    current: 3,
    target: 6,
  });
});

test('рекорд и серия дней учитывают старт забега', () => {
  assert.deepEqual(achievementProgress('record', { bestAtStart: 0, score: 50 }), {
    current: 0,
    target: 1,
  });
  assert.deepEqual(achievementProgress('record', { bestAtStart: 10, score: 50 }), {
    current: 1,
    target: 1,
  });
  assert.deepEqual(achievementProgress('streak3', { streak: 2 }), { current: 2, target: 3 });
});

test('победитель босса считает рыбок боя в любом режиме', () => {
  assert.deepEqual(achievementProgress('boss', { mode: 'classic', eaten: 40, bossEaten: 5 }), { current: 5, target: 13 });
  assert.deepEqual(achievementProgress('boss', { mode: 'classic', bossEaten: 20 }), { current: 13, target: 13 });
  assert.deepEqual(achievementProgress('boss', { mode: 'classic', eaten: 13 }), { current: 0, target: 13 });
});

test('новые достижения считают забег, уровни, лабиринт и серию', () => {
  assert.deepEqual(achievementProgress('eaten50', { eaten: 30 }), { current: 30, target: 50 });
  assert.deepEqual(achievementProgress('score200', { score: 250 }), { current: 200, target: 200 });
  assert.deepEqual(achievementProgress('level3', { level: 2 }), { current: 2, target: 3 });
  assert.deepEqual(achievementProgress('level5', { level: 4 }), { current: 4, target: 5 });
  assert.deepEqual(achievementProgress('maze', { mazePassed: true }), { current: 1, target: 1 });
  assert.deepEqual(achievementProgress('streak7', { streak: 6 }), { current: 6, target: 7 });
});

test('значки боссов считают виды и золото', () => {
  assert.deepEqual(achievementProgress('bossmedals', { bossMedals: { gray: 'silver', king: 'silver' } }), {
    current: 2,
    target: 4,
  });
  assert.deepEqual(achievementProgress('bossmedals', { bossMedals: { gray: 'silver', king: 'gold', bully: 'silver', night: 'silver' } }), {
    current: 4,
    target: 4,
  });
  assert.deepEqual(achievementProgress('bossgold', { bossMedals: { gray: 'silver' } }), { current: 0, target: 1 });
  assert.deepEqual(achievementProgress('bossgold', { bossMedals: { gray: 'silver', king: 'gold' } }), { current: 1, target: 1 });
});

test('очки в режимах считаются только в своём режиме', () => {
  assert.deepEqual(achievementProgress('relax50', { mode: 'classic', score: 80 }), {
    current: 0,
    target: 50,
  });
  assert.deepEqual(achievementProgress('relax50', { mode: 'relax', score: 80 }), {
    current: 50,
    target: 50,
  });
  assert.deepEqual(achievementProgress('sprint100', { mode: 'timed', score: 40 }), {
    current: 40,
    target: 100,
  });
});
