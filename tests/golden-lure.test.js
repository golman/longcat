import test from 'node:test';
import assert from 'node:assert/strict';

import {
  GOLD_CHANCE,
  GOLD_GUARANTEE,
  GOLD_LIFETIME,
  GOLD_MIN_EATEN,
  SHOP_ITEMS,
} from '../src/config.js';
import { goldenLifetime, goldenSpawnRules, hasGoldenLure } from '../src/rules.js';

test('без приманки золотая рыбка живёт обычное время', () => {
  assert.equal(hasGoldenLure([]), false);
  assert.equal(hasGoldenLure(['hat_crown', 'start_shield']), false);
  assert.equal(goldenLifetime([]), GOLD_LIFETIME);
  assert.deepEqual(goldenSpawnRules([]), {
    minEaten: GOLD_MIN_EATEN,
    chance: GOLD_CHANCE,
    guarantee: GOLD_GUARANTEE,
  });
});

test('с «Золотой приманкой» рыбка живёт дольше и появляется чаще', () => {
  const owned = ['golden_lure'];
  assert.equal(hasGoldenLure(owned), true);
  assert.equal(goldenLifetime(owned), Math.round(GOLD_LIFETIME * 1.5));
  assert.ok(goldenLifetime(owned) > GOLD_LIFETIME);

  const base = goldenSpawnRules([]);
  const lure = goldenSpawnRules(owned);
  assert.ok(lure.minEaten < base.minEaten);
  assert.ok(lure.chance > base.chance);
  assert.ok(lure.guarantee < base.guarantee);
  assert.ok(lure.chance <= 1);
  assert.ok(lure.minEaten >= 1);
});

test('описание приманки в магазине говорит о видимом кольце', () => {
  const item = SHOP_ITEMS.find((entry) => entry.id === 'golden_lure');
  assert.ok(item);
  assert.match(item.desc, /кольц/);
});
