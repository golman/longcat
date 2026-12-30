import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.localStorage = {
  getItem() {
    return null;
  },
  setItem() {},
  removeItem() {},
};

const { game, applyFieldSpec } = await import('../src/state.js');
const { FIELDS } = await import('../src/config.js');
const { MAX_PARTICLES, spawnBurst, spawnFadeSparkles, updateEffects } =
  await import('../src/render-effects.js');

test('render-effects: MAX_PARTICLES is 240', () => {
  assert.equal(MAX_PARTICLES, 240);
});

test('render-effects: spawnBurst adds nothing when motion is reduced', () => {
  applyFieldSpec(FIELDS.small);
  game.reduceMotion = true;
  game.particles = [];
  spawnBurst(1, 1, false);
  assert.equal(game.particles.length, 0);
});

test('render-effects: spawnFadeSparkles adds nothing when motion is reduced', () => {
  applyFieldSpec(FIELDS.small);
  game.reduceMotion = true;
  game.particles = [];
  spawnFadeSparkles(1, 1);
  assert.equal(game.particles.length, 0);
});

test('render-effects: updateEffects removes expired particles and floaters', () => {
  applyFieldSpec(FIELDS.small);
  game.reduceMotion = false;
  game.particles = [{ x: 0, y: 0, vx: 0, vy: 0, life: 1, max: 0.5, size: 2, color: '#fff' }];
  game.floaters = [{ x: 0, y: 0, life: 1, max: 0.5, text: 'x', big: false }];
  updateEffects(0.1);
  assert.equal(game.particles.length, 0);
  assert.equal(game.floaters.length, 0);
});

test('render-effects: updateEffects does nothing for non-positive time', () => {
  applyFieldSpec(FIELDS.small);
  game.particles = [{ x: 0, y: 0, vx: 1, vy: 1, life: 0.1, max: 1, size: 2, color: '#fff' }];
  const before = game.particles[0].life;
  updateEffects(0);
  assert.equal(game.particles[0].life, before);
});
