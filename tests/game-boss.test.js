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
const { startBossFight, winBossFight } = await import('../src/game-boss.js');
const { FIELDS } = await import('../src/config.js');

function resetField() {
  applyFieldSpec(FIELDS.small);
  game.rng = createRng(3);
  game.segments = [
    { x: 4, y: 4 },
    { x: 3, y: 4 },
    { x: 2, y: 4 },
    { x: 1, y: 4 },
  ];
  game.obstacles = [];
  game.movers = [];
  game.food = { x: game.cols - 1, y: game.rows - 1 };
  game.goldenFish = null;
  game.specialFood = null;
  game.boss = null;
  game.bossMedals = {};
  game.bossBests = {};
  game.bossDifficulty = 'normal';
  game.bossDailyPref = false;
  game.bossFights = 0;
  game.bossFoughtKinds = [];
  game.level = 5;
  game.reduceMotion = false;
}

test('game-boss: startBossFight creates a boss', () => {
  resetField();
  const started = startBossFight();
  assert.equal(started, true);
  assert.ok(game.boss);
  assert.equal(game.bossEaten, 0);
});

test('game-boss: winBossFight clears the boss and marks the win', () => {
  resetField();
  startBossFight();
  winBossFight();
  assert.equal(game.boss, null);
  assert.equal(game.bossWon, true);
  assert.equal(game.bossWins, 1);
});
