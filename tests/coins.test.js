import test from 'node:test';
import assert from 'node:assert/strict';

import {
  BOSS_EFFORT_AT,
  BOSS_EFFORT_COINS,
  BOSS_NO_HIT_COINS,
  BOSS_RECORD_COINS,
  BOSS_TIME_COIN_PER_SEC,
  BOSS_TIME_MAX_COINS,
  BOSS_TIME_PAR_MS,
  BOSS_WIN_COINS,
  COINS_PER_POINT,
  COINS_RUN_BASE,
  SHOP_ITEMS,
} from '../src/config.js';
import {
  bossEffortBonus,
  bossMedalLevel,
  bossNoHitBonus,
  bossRecordBonus,
  bossRewardParts,
  bossRewards,
  bossTimeBonus,
  bossWinBonus,
  coinsForRun,
  isMedalUpgrade,
} from '../src/rules.js';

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

test('за победу над боссом дают бонус монет', () => {
  assert.equal(BOSS_WIN_COINS, 150);
  assert.equal(bossWinBonus(true), BOSS_WIN_COINS);
  assert.equal(bossWinBonus(false), 0);
  assert.equal(bossWinBonus(), 0);
});

test('награды за босса: чистая победа, время до нормы и итог', () => {
  assert.equal(BOSS_NO_HIT_COINS, 100);
  assert.equal(BOSS_TIME_PAR_MS, 35000);
  assert.equal(BOSS_TIME_COIN_PER_SEC, 4);
  // Без касаний босса — отдельный бонус, с касанием — ноль.
  assert.equal(bossNoHitBonus(true, false), BOSS_NO_HIT_COINS);
  assert.equal(bossNoHitBonus(true, true), 0);
  assert.equal(bossNoHitBonus(false, false), 0);
  // За оставшееся время: 4 монеты за полную секунду до 35 с, не больше 120.
  assert.equal(bossTimeBonus(0), BOSS_TIME_MAX_COINS);
  assert.equal(bossTimeBonus(35000), 0);
  assert.equal(bossTimeBonus(60000), 0);
  assert.equal(bossTimeBonus(20000), Math.floor(15000 / 1000) * BOSS_TIME_COIN_PER_SEC);
  assert.equal(bossTimeBonus(34999), 0);
  assert.equal(bossTimeBonus(NaN), BOSS_TIME_MAX_COINS);
  assert.equal(bossTimeBonus(10000, { parMs: 45000, coinPerSec: 10, max: 50 }), 50);
  // Итог наград: победа + чистая победа + время.
  const clean = bossRewards({ won: true, touched: false, runTimeMs: 20000 });
  assert.deepEqual(clean, { win: BOSS_WIN_COINS, noHit: BOSS_NO_HIT_COINS, time: 60, total: 310 });
  const touched = bossRewards({ won: true, touched: true, runTimeMs: 50000 });
  assert.deepEqual(touched, { win: BOSS_WIN_COINS, noHit: 0, time: 0, total: BOSS_WIN_COINS });
  assert.deepEqual(bossRewards({ won: false, touched: false, runTimeMs: 0 }), {
    win: 0,
    noHit: 0,
    time: 0,
    total: 0,
  });
  // Рекорд вида и утешительный приз за 10+ рыбок.
  assert.equal(bossRecordBonus(true), BOSS_RECORD_COINS);
  assert.equal(bossRecordBonus(false), 0);
  assert.equal(bossEffortBonus({ won: false, eaten: BOSS_EFFORT_AT }), BOSS_EFFORT_COINS);
  assert.equal(bossEffortBonus({ won: false, eaten: BOSS_EFFORT_AT - 1 }), 0);
  assert.equal(bossEffortBonus({ won: true, eaten: 13 }), 0);
  // Значок: золото за чистую победу, серебро с касанием; уровень только растёт.
  assert.equal(bossMedalLevel(false), 'gold');
  assert.equal(bossMedalLevel(true), 'silver');
  assert.equal(isMedalUpgrade(null, 'silver'), true);
  assert.equal(isMedalUpgrade('silver', 'silver'), false);
  assert.equal(isMedalUpgrade('silver', 'gold'), true);
  assert.equal(isMedalUpgrade('gold', 'silver'), false);
});

test('разбор наград за бой перечисляет только ненулевые статьи', () => {
  assert.deepEqual(bossRewards({ won: true, touched: false, runTimeMs: 20000 }), {
    win: 150,
    noHit: 100,
    time: 60,
    total: 310,
  });
  assert.deepEqual(bossRewardParts({ win: 150, noHit: 100, time: 60, record: 50, effort: 0 }), [
    'победа +150',
    'без касаний +100',
    'за время боя +60',
    'рекорд вида +50',
  ]);
  assert.deepEqual(bossRewardParts({ win: 0, noHit: 0, time: 0, record: 0, effort: 40 }), [
    'за старание +40',
  ]);
  assert.deepEqual(bossRewardParts({}), []);
  assert.deepEqual(bossRewardParts(null), []);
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
  assert.ok(
    runsForCheapest >= 1 && runsForCheapest <= 2,
    `дешёвый товар: ${runsForCheapest} забегов`,
  );
  assert.ok(
    runsForPriciest >= 5 && runsForPriciest <= 8,
    `дорогой товар: ${runsForPriciest} забегов`,
  );
});
