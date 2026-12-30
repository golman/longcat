import test from 'node:test';
import assert from 'node:assert/strict';
import { CHARACTERS } from '../src/config.js';
import { characterColors, hasBow } from '../src/rules.js';

test('девять персонажей: кот, такса, панда, космокот, лис, кролик, призрак, робот и кот с бантом', () => {
  assert.deepEqual(Object.keys(CHARACTERS), [
    'cat',
    'dog',
    'panda',
    'space',
    'fox',
    'rabbit',
    'ghost',
    'robot',
    'cat_bow',
  ]);
});

test('у каждого персонажа есть имя, подсказка, цвета, уши и узор на спине', () => {
  for (const [key, c] of Object.entries(CHARACTERS)) {
    assert.ok(c.name.trim().length > 0, `${key}: нет имени`);
    assert.ok(c.hint.trim().length > 0, `${key}: нет подсказки`);
    for (const field of ['body', 'inner', 'nose', 'tailTip', 'stripe']) {
      assert.match(c[field], /^#[0-9a-f]{6}$/i, `${key}.${field} — не цвет`);
    }
    assert.ok(
      ['stripes', 'spots', 'panda', 'plain'].includes(c.pattern),
      `${key}: неизвестный узор`,
    );
    assert.ok(
      ['cat', 'floppy', 'round', 'fox', 'long', 'robot'].includes(c.ears),
      `${key}: неизвестные уши`,
    );
  }
});

test('особые приметы: бантик у кота, пятно у таксы, чёрные пятна у панды', () => {
  assert.equal(hasBow('cat', true), true);
  assert.equal(hasBow('cat_bow', false), true);
  assert.equal(hasBow('dog', true), false);
  assert.equal(hasBow('panda', true), false);
  assert.equal(Boolean(CHARACTERS.dog.spot), true);
  assert.equal(Boolean(CHARACTERS.cat.spot), false);
  assert.equal(Boolean(CHARACTERS.panda.spot), false);
  assert.equal(hasBow('space', true), false);
  assert.equal(CHARACTERS.panda.patch, true);
  assert.equal(CHARACTERS.dog.patch, false);
});

test('у кота с бантиком своя расцветка, у таксы и панды она не меняется', () => {
  const cat = characterColors('cat', false);
  const bowCat = characterColors('cat', true);
  assert.notEqual(cat.body, bowCat.body);
  assert.notEqual(cat.stripe, bowCat.stripe);
  assert.equal(bowCat.ears, 'cat');
  assert.equal(bowCat.pattern, 'stripes');
  assert.equal(characterColors('dog', true).body, characterColors('dog', false).body);
  assert.equal(characterColors('panda', true).body, characterColors('panda', false).body);
});
