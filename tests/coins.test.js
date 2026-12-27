import test from 'node:test';
import assert from 'node:assert/strict';

import { COINS_PER_POINT, COINS_RUN_BASE, SHOP_ITEMS } from '../src/config.js';
import { coinsForRun } from '../src/rules.js';

test('монеты за забег растут вместе со счётом', () => {
  assert.equal(coinsForRun(0), COINS_RUN_BASE);
  assert.equal(coinsForRun(10), COINS_RUN_BASE + 10 * COINS_PER_POINT);
  assert.equal(coinsForRun(500), 550);
  assert.ok(coinsForRun(300) > coinsForRun(100));
  assert.ok(coinsForRun(1000) > coinsForRun(500));
});

test('плохой счёт и мусор дают хотя бы одну монету', () => {
  assert.ok(coinsForRun(-50) >= 1);
  assert.ok(coinsForRun(NaN) >= 1);
  assert.ok(coinsForRun(undefined) >= 1);
  assert.equal(Number.isInteger(coinsForRun(123.7)), true);
});

test('баланс: первый товар после 1–2 средних забегов, дорогой — после 5–8', () => {
  const prices = SHOP_ITEMS.map((item) => item.cost);
  const cheapest = Math.min(...prices);
  const priciest = Math.max(...prices);
  assert.equal(cheapest, 600);
  assert.equal(priciest, 4200);

  // Средний забег — около 500 очков.
  const coins = coinsForRun(500);
  const runsForCheapest = Math.ceil(cheapest / coins);
  const runsForPriciest = Math.ceil(priciest / coins);
  assert.ok(runsForCheapest >= 1 && runsForCheapest <= 2, `дешёвый товар: ${runsForCheapest} забегов`);
  assert.ok(runsForPriciest >= 5 && runsForPriciest <= 8, `дорогой товар: ${runsForPriciest} забегов`);
});
