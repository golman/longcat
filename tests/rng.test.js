import test from 'node:test';
import assert from 'node:assert/strict';

import { createRng } from '../src/rng.js';

test('одинаковый seed даёт одинаковую последовательность', () => {
  const a = createRng(42);
  const b = createRng(42);
  for (let i = 0; i < 10; i++) assert.equal(a(), b());
});

test('разные seed дают разные значения', () => {
  const a = createRng(1);
  const b = createRng(2);
  assert.notEqual(a(), b());
});

test('значения в диапазоне [0, 1)', () => {
  const r = createRng(7);
  for (let i = 0; i < 100; i++) {
    const v = r();
    assert.ok(v >= 0 && v < 1);
  }
});
