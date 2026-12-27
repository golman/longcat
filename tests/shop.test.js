import test from 'node:test';
import assert from 'node:assert/strict';

import { SHOP_ITEMS } from '../src/config.js';

test('в магазине уникальные предметы с ценными ценами', () => {
  const ids = SHOP_ITEMS.map((item) => item.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const item of SHOP_ITEMS) {
    assert.ok(item.name && item.desc, `${item.id}: нет названия или описания`);
    assert.ok(item.cost >= 600, `${item.id}: слишком низкая цена`);
  }
  const total = SHOP_ITEMS.reduce((sum, item) => sum + item.cost, 0);
  assert.ok(total >= 10000, 'все предметы не должны покупаться после одного забега');
});

test('в магазине есть постоянные бонусы, а не только косметика', () => {
  const perks = SHOP_ITEMS.filter((item) => item.perk);
  assert.ok(perks.length >= 2);
  assert.ok(perks.some((item) => item.id === 'start_shield'));
  assert.ok(perks.some((item) => item.id === 'golden_lure'));
  assert.ok(perks.some((item) => item.id === 'double_points'));
});
