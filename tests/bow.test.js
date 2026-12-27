import test from 'node:test';
import assert from 'node:assert/strict';
import { hasBow } from '../src/rules.js';

test('по умолчанию бантика нет', () => {
  assert.equal(hasBow('cat', false), false);
  assert.equal(hasBow('cat', undefined), false);
  assert.equal(hasBow('cat', null), false);
});

test('бантик включается только у кота', () => {
  assert.equal(hasBow('cat', true), true);
  assert.equal(hasBow('dog', true), false);
  assert.equal(hasBow('panda', true), false);
  assert.equal(hasBow('unknown', true), false);
});

