import test from 'node:test';
import assert from 'node:assert/strict';

function makeEl() {
  return {
    width: 0,
    height: 0,
    classList: { add() {}, remove() {}, toggle() {} },
    style: {},
    hidden: false,
    innerHTML: '',
    textContent: '',
    setAttribute() {},
    removeAttribute() {},
    addEventListener() {},
    querySelector() {
      return null;
    },
    contains() {
      return false;
    },
    querySelectorAll() {
      return [];
    },
    getContext() {
      return { fillRect() {}, clearRect() {} };
    },
    getBoundingClientRect() {
      return { left: 0, top: 0, width: 0, height: 0 };
    },
  };
}

globalThis.localStorage = {
  getItem() {
    return null;
  },
  setItem() {},
  removeItem() {},
};

globalThis.document = {
  body: {
    classList: {
      contains() {
        return false;
      },
      add() {},
      remove() {},
      toggle() {},
    },
  },
  getElementById() {
    return makeEl();
  },
  querySelectorAll() {
    return [];
  },
  addEventListener() {},
  contains() {
    return false;
  },
  hidden: false,
};

globalThis.window = {
  devicePixelRatio: 1,
  addEventListener() {},
  removeEventListener() {},
  matchMedia() {
    return { matches: false, addEventListener() {} };
  },
};

globalThis.performance = { now: () => 0 };

const { game, applyFieldSpec } = await import('../src/state.js');
const { createRng } = await import('../src/rng.js');
const { spawnBurst, spawnFadeSparkles, MAX_PARTICLES } = await import('../src/render-effects.js');

test('render: spawnBurst respects particle cap', () => {
  applyFieldSpec(game, 'small');
  game.rng = createRng(1);
  game.reduceMotion = false;
  game.particles = new Array(MAX_PARTICLES - 5).fill({ life: 0, max: 1 });
  spawnBurst(1, 1, false);
  assert.ok(game.particles.length <= MAX_PARTICLES);
});

test('render: spawnFadeSparkles respects particle cap', () => {
  applyFieldSpec(game, 'small');
  game.rng = createRng(2);
  game.reduceMotion = false;
  game.particles = new Array(MAX_PARTICLES - 3).fill({ life: 0, max: 1 });
  spawnFadeSparkles(1, 1);
  assert.ok(game.particles.length <= MAX_PARTICLES);
});
