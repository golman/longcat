import test from 'node:test';
import assert from 'node:assert/strict';

import { TIPS, markTipSeen, tipFor } from '../src/tips.js';

test('есть пять коротких подсказок на первые события забега', () => {
  const ids = TIPS.map((tip) => tip.id);
  assert.deepEqual(ids.sort(), [
    'combo',
    'first-run',
    'golden',
    'maze',
    'maze_open',
    'mover',
    'shield',
  ]);
  for (const tip of TIPS) {
    assert.ok(tip.text.trim().length > 0, `${tip.id}: пустой текст`);
    assert.ok(tip.text.length <= 90, `${tip.id}: подсказка слишком длинная`);
  }
});

test('подсказки объясняют главное: щит, монеты, ворота и пылесос', () => {
  assert.match(tipFor('golden').text, /монет/);
  assert.match(tipFor('shield').text, /один удар|одного удара/);
  assert.match(tipFor('maze').text, /ворота/);
  assert.match(tipFor('maze_open').text, /уже открыты/);
  assert.doesNotMatch(tipFor('maze_open').text, /Съешь рыбку/);
  assert.match(tipFor('mover').text, /пылесос/);
  assert.match(tipFor('mover').text, /обходить/);
  assert.match(tipFor('combo').text, /подряд/);
});

test('каждая подсказка показывается один раз', () => {
  assert.equal(tipFor('golden', []).id, 'golden');
  assert.equal(tipFor('golden', ['golden']), null);
  assert.equal(tipFor('unknown', []), null);
  assert.equal(tipFor('golden', null).id, 'golden');
});

test('отметка о показе не меняет старый список и не копит мусор', () => {
  const before = ['golden'];
  const next = markTipSeen(before, 'shield');
  assert.deepEqual(before, ['golden']);
  assert.deepEqual(next, ['golden', 'shield']);
  assert.deepEqual(markTipSeen(next, 'shield'), next);
  assert.deepEqual(markTipSeen(next, 'unknown'), next);
  assert.deepEqual(markTipSeen(undefined, 'maze'), ['maze']);
});
