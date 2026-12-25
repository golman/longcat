import test from 'node:test';
import assert from 'node:assert/strict';

import {
  comboAfterGolden,
  comboAfterGoldenMiss,
  eatReward,
  goldenComboMultiplier,
} from '../src/rules.js';

test('множитель комбо растёт до трёх и дальше не растёт', () => {
  assert.equal(goldenComboMultiplier(0), 1);
  assert.equal(goldenComboMultiplier(1), 2);
  assert.equal(goldenComboMultiplier(2), 3);
  assert.equal(goldenComboMultiplier(3), 3);
  assert.equal(goldenComboMultiplier(10), 3);
});

test('обычная рыбка даёт 10 очков', () => {
  assert.deepEqual(eatReward({ food: true }), { points: 10, goldenMult: 1 });
});

test('золотые рыбки подряд дают 50, 100 и 150 очков', () => {
  assert.equal(eatReward({ golden: true, goldenCombo: 0 }).points, 50);
  assert.equal(eatReward({ golden: true, goldenCombo: 1 }).points, 100);
  assert.equal(eatReward({ golden: true, goldenCombo: 2 }).points, 150);
  assert.equal(eatReward({ golden: true, goldenCombo: 3 }).points, 150);
});

test('лакомства дают свои очки', () => {
  assert.equal(eatReward({ specialKind: 'mouse' }).points, 25);
  assert.equal(eatReward({ specialKind: 'milk' }).points, 15);
  assert.equal(eatReward({ specialKind: 'catnip' }).points, 15);
});

test('комбо растёт после золотой и сбрасывается после промаха', () => {
  let combo = 0;

  // Первая золотая: комбо 0, множитель 1.
  assert.deepEqual(eatReward({ golden: true, goldenCombo: combo }), { points: 50, goldenMult: 1 });
  combo = comboAfterGolden(combo);
  assert.equal(combo, 1);

  // Вторая золотая: комбо 1, множитель 2.
  assert.deepEqual(eatReward({ golden: true, goldenCombo: combo }), { points: 100, goldenMult: 2 });
  combo = comboAfterGolden(combo);
  assert.equal(combo, 2);

  // Третья золотая: комбо 2, множитель 3.
  assert.deepEqual(eatReward({ golden: true, goldenCombo: combo }), { points: 150, goldenMult: 3 });
  combo = comboAfterGolden(combo);
  assert.equal(combo, 3);

  // Четвёртая золотая: комбо не помогает больше, всё равно 150.
  assert.deepEqual(eatReward({ golden: true, goldenCombo: combo }), { points: 150, goldenMult: 3 });

  // Золотая уплыла — комбо сбрасывается.
  combo = comboAfterGoldenMiss();
  assert.equal(combo, 0);
  assert.deepEqual(eatReward({ golden: true, goldenCombo: combo }), { points: 50, goldenMult: 1 });
});

test('обычная рыбка не сбрасывает комбо золотых', () => {
  let combo = comboAfterGolden(0); // съели первую золотую
  combo = comboAfterGolden(combo); // и вторую
  assert.equal(combo, 2);

  // Обычная рыбка между золотыми не меняет комбо.
  const regular = eatReward({ food: true, goldenCombo: combo });
  assert.equal(regular.points, 10);
  assert.equal(combo, 2);

  // Следующая золотая всё ещё даёт множитель 3.
  assert.deepEqual(eatReward({ golden: true, goldenCombo: combo }), { points: 150, goldenMult: 3 });
});
