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
    focus() {},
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
const {
  resetRound,
  startNewRun,
  pauseGame,
  resumeGame,
  persistRun,
  continueRun,
  shareText,
  activateGhost,
} = await import('../src/game-run.js');
const { FIELDS } = await import('../src/config.js');

function resetField() {
  applyFieldSpec(FIELDS.small);
  game.rng = createRng(4);
  game.mode = 'classic';
  game.field = 'small';
  game.owned = [];
  game.state = 'ready';
  game.savedRun = null;
  game.reduceMotion = false;
}

test('game-run: resetRound creates a four-cell snake', () => {
  resetField();
  resetRound();
  assert.equal(game.segments.length, 4);
  assert.equal(game.score, 0);
  assert.ok(game.food);
  assert.equal(game.direction.x, 1);
});

test('game-run: startNewRun puts the game into running state', () => {
  resetField();
  startNewRun();
  assert.equal(game.state, 'running');
  assert.equal(game.savedRun, null);
});

test('game-run: pause and resume change the state', () => {
  resetField();
  startNewRun();
  pauseGame();
  assert.equal(game.state, 'paused');
  resumeGame();
  assert.equal(game.state, 'running');
});

test('game-run: shareText includes the score', () => {
  resetField();
  game.score = 42;
  assert.match(shareText(), /42/);
});

test('game-run: persistRun and continueRun restore a saved run', () => {
  resetField();
  startNewRun();
  persistRun();
  assert.ok(game.savedRun);
  game.state = 'over';
  continueRun();
  assert.equal(game.state, 'running');
});

test('game-run: activateGhost enables the ghost when owned', () => {
  resetField();
  game.owned = ['perk_ghost'];
  startNewRun();
  assert.equal(game.ghostReady, true);
  activateGhost();
  assert.equal(game.ghostReady, false);
  assert.ok(game.ghostLeft > 0);
});
