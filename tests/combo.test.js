import test from 'node:test';
import assert from 'node:assert/strict';

import {
  comboAfterFish,
  comboAfterFishMiss,
  comboAfterGolden,
  comboAfterGoldenMiss,
  eatReward,
  fishComboMultiplier,
  goldenComboMultiplier,
} from '../src/rules.js';

test('множитель комбо растёт до трёх и дальше не растёт', () => {
  for (const mult of [goldenComboMultiplier, fishComboMultiplier]) {
    assert.equal(mult(0), 1);
    assert.equal(mult(1), 2);
    assert.equal(mult(2), 3);
    assert.equal(mult(3), 3);
    assert.equal(mult(10), 3);
  }
});

test('обычная рыбка без серии даёт 10 очков', () => {
  assert.deepEqual(eatReward({ food: true }), { points: 10, goldenMult: 1, fishMult: 1 });
});

test('серия обычных рыбок даёт 10, 20 и 30 очков', () => {
  assert.deepEqual(eatReward({ food: true, fishCombo: 0 }), {
    points: 10,
    goldenMult: 1,
    fishMult: 1,
  });
  assert.deepEqual(eatReward({ food: true, fishCombo: 1 }), {
    points: 20,
    goldenMult: 1,
    fishMult: 2,
  });
  assert.deepEqual(eatReward({ food: true, fishCombo: 2 }), {
    points: 30,
    goldenMult: 1,
    fishMult: 3,
  });
  assert.deepEqual(eatReward({ food: true, fishCombo: 5 }), {
    points: 30,
    goldenMult: 1,
    fishMult: 3,
  });
});

test('серия обычных рыбок растёт после каждой рыбки', () => {
  let combo = 0;
  assert.equal(eatReward({ food: true, fishCombo: combo }).points, 10);
  combo = comboAfterFish(combo);
  assert.equal(combo, 1);

  assert.equal(eatReward({ food: true, fishCombo: combo }).points, 20);
  combo = comboAfterFish(combo);
  assert.equal(combo, 2);

  assert.equal(eatReward({ food: true, fishCombo: combo }).points, 30);
  combo = comboAfterFish(combo);
  assert.equal(combo, 3);
  assert.equal(eatReward({ food: true, fishCombo: combo }).points, 30);
});

test('серия обычных рыбок сбрасывается после пропуска', () => {
  let combo = comboAfterFish(comboAfterFish(0)); // две рыбки подряд
  assert.equal(combo, 2);
  assert.equal(eatReward({ food: true, fishCombo: combo }).points, 30);

  combo = comboAfterFishMiss();
  assert.equal(combo, 0);
  assert.equal(eatReward({ food: true, fishCombo: combo }).points, 10);
});

test('золотая рыбка и лакомство не меняют серию обычных рыбок', () => {
  const combo = 2; // серия из двух обычных рыбок уже набрана
  assert.equal(eatReward({ golden: true, goldenCombo: 0, fishCombo: combo }).points, 50);
  assert.equal(eatReward({ specialKind: 'mouse', fishCombo: combo }).points, 25);
  // Следующая обычная рыбка всё ещё даёт ×3.
  assert.deepEqual(eatReward({ food: true, fishCombo: combo }), {
    points: 30,
    goldenMult: 1,
    fishMult: 3,
  });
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
  assert.deepEqual(eatReward({ golden: true, goldenCombo: combo }), {
    points: 50,
    goldenMult: 1,
    fishMult: 1,
  });
  combo = comboAfterGolden(combo);
  assert.equal(combo, 1);

  // Вторая золотая: комбо 1, множитель 2.
  assert.deepEqual(eatReward({ golden: true, goldenCombo: combo }), {
    points: 100,
    goldenMult: 2,
    fishMult: 1,
  });
  combo = comboAfterGolden(combo);
  assert.equal(combo, 2);

  // Третья золотая: комбо 2, множитель 3.
  assert.deepEqual(eatReward({ golden: true, goldenCombo: combo }), {
    points: 150,
    goldenMult: 3,
    fishMult: 1,
  });
  combo = comboAfterGolden(combo);
  assert.equal(combo, 3);

  // Четвёртая золотая: комбо не помогает больше, всё равно 150.
  assert.deepEqual(eatReward({ golden: true, goldenCombo: combo }), {
    points: 150,
    goldenMult: 3,
    fishMult: 1,
  });

  // Золотая уплыла — комбо сбрасывается.
  combo = comboAfterGoldenMiss();
  assert.equal(combo, 0);
  assert.deepEqual(eatReward({ golden: true, goldenCombo: combo }), {
    points: 50,
    goldenMult: 1,
    fishMult: 1,
  });
});

test('обычная рыбка не сбрасывает комбо золотых', () => {
  let combo = comboAfterGolden(0); // съели первую золотую
  combo = comboAfterGolden(combo); // и вторую
  assert.equal(combo, 2);

  // Обычная рыбка между золотыми не меняет комбо золотых.
  const regular = eatReward({ food: true, goldenCombo: combo });
  assert.equal(regular.points, 10);
  assert.equal(combo, 2);

  // Следующая золотая всё ещё даёт множитель 3.
  assert.deepEqual(eatReward({ golden: true, goldenCombo: combo }), {
    points: 150,
    goldenMult: 3,
    fishMult: 1,
  });
});
