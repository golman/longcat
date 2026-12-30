import test from 'node:test';
import assert from 'node:assert/strict';

import { fieldFrameEffect } from '../src/rules.js';

test('рамка поля не светится вне забега', () => {
  assert.equal(fieldFrameEffect({ state: 'ready', owned: ['double_points'], shield: true }), null);
  assert.equal(fieldFrameEffect({ state: 'over', owned: ['perk_ghost'], ghostLeft: 100 }), null);
});

test('рамка поля показывает призрака, щит и спокойный старт', () => {
  assert.equal(
    fieldFrameEffect({ state: 'running', owned: ['perk_ghost'], ghostLeft: 100 }),
    'ghost',
  );
  assert.equal(fieldFrameEffect({ state: 'running', owned: [], shield: true }), 'shield');
  assert.equal(
    fieldFrameEffect({ state: 'running', owned: ['perk_steady'], runTime: 1000 }),
    'steady',
  );
  assert.equal(
    fieldFrameEffect({ state: 'running', owned: ['perk_steady'], runTime: 10000 }),
    null,
  );
  assert.equal(fieldFrameEffect({ state: 'running', owned: [], runTime: 1000 }), null);
});

test('рамка поля показывает приманку и лакомый кусочек', () => {
  assert.equal(
    fieldFrameEffect({ state: 'running', owned: ['golden_lure'], goldenFish: { x: 1, y: 2 } }),
    'lure',
  );
  assert.equal(fieldFrameEffect({ state: 'running', owned: [], goldenFish: { x: 1, y: 2 } }), null);
  assert.equal(
    fieldFrameEffect({
      state: 'running',
      owned: ['perk_tasty'],
      specialFood: { x: 1, y: 2, kind: 'milk' },
    }),
    'tasty',
  );
  assert.equal(
    fieldFrameEffect({ state: 'running', owned: [], specialFood: { x: 1, y: 2, kind: 'milk' } }),
    null,
  );
});

test('рамка поля показывает двойной счёт, если нет эффекта важнее', () => {
  assert.equal(fieldFrameEffect({ state: 'running', owned: ['double_points'] }), 'double');
  assert.equal(fieldFrameEffect({ state: 'paused', owned: ['double_points'] }), 'double');
  assert.equal(
    fieldFrameEffect({ state: 'running', owned: ['double_points'], shield: true }),
    'shield',
  );
  assert.equal(
    fieldFrameEffect({ state: 'running', owned: ['double_points'], ghostLeft: 50 }),
    'ghost',
  );
});
