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

const { game } = await import('../src/state.js');
const { applyFieldSpec } = await import('../src/state.js');
const { createRng } = await import('../src/rng.js');
const { startNewRun } = await import('../src/game-run.js');
const { tick } = await import('../src/game-flow.js');

test('game flow: старт забега переводит состояние в running', () => {
  applyFieldSpec(game, 'small');
  game.rng = createRng(1);
  startNewRun();
  assert.equal(game.state, 'running');
  assert.ok(game.segments.length > 0);
});

test('game flow: tick не падает на первом кадре', () => {
  applyFieldSpec(game, 'small');
  game.rng = createRng(1);
  startNewRun();
  tick();
  assert.ok(['running', 'paused', 'gameover', 'won'].includes(game.state));
});
