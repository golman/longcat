import test from 'node:test';
import assert from 'node:assert/strict';

import { FIELDS } from '../src/config.js';
import { moverCountTarget, obstacleTarget } from '../src/rules.js';

test('в начале забега нет ни вещей, ни пылесосов на всех полях', () => {
  for (const field of Object.values(FIELDS)) {
    for (let eaten = 0; eaten <= 3; eaten++) {
      assert.equal(
        obstacleTarget(eaten, field.obstacles),
        0,
        `${field.name}: вещь уже на ${eaten} рыбках`,
      );
      assert.equal(
        moverCountTarget(eaten, field.movers),
        0,
        `${field.name}: пылесос уже на ${eaten} рыбках`,
      );
    }
    for (let eaten = 0; eaten <= 7; eaten++) {
      assert.equal(
        moverCountTarget(eaten, field.movers),
        0,
        `${field.name}: пылесос уже на ${eaten} рыбках`,
      );
    }
  }
});

test('сложность растёт плавно: после первой вещи и пылесоса', () => {
  const field = FIELDS.small;
  assert.equal(obstacleTarget(4, field.obstacles), 1);
  assert.equal(obstacleTarget(7, field.obstacles), 2);
  assert.equal(obstacleTarget(10, field.obstacles), 3);
  assert.equal(moverCountTarget(8, field.movers), 1);
  assert.equal(moverCountTarget(16, FIELDS.large.movers), 2);
});

test('малое поле не забивается в начале забега', () => {
  const field = FIELDS.small;
  const cells = field.cols * field.rows;
  let prev = -1;
  for (let eaten = 0; eaten <= 30; eaten++) {
    const obstacles = obstacleTarget(eaten, field.obstacles);
    const movers = moverCountTarget(eaten, field.movers);
    const total = obstacles + movers;
    assert.ok(total >= prev, `на ${eaten} рыбках помех стало меньше`);
    prev = total;
    assert.ok(obstacles <= field.obstacles, 'вещей больше предела поля');
    assert.ok(movers <= field.movers, 'пылесосов больше предела поля');
    assert.ok(
      total / cells < 0.05,
      `на ${eaten} рыбках помехи занимают ${((total / cells) * 100).toFixed(1)}% поля`,
    );
    if (eaten <= 10) {
      assert.ok(total <= 4, `на ${eaten} рыбках уже ${total} помех`);
    }
  }
});
