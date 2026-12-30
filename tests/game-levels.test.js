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
const { currentGoal, levelState, beginLevel, bumpBest, checkLevel, openMazeGate, growWorld } =
  await import('../src/game-levels.js');
const { GATE_KIND, FIELDS } = await import('../src/config.js');

function resetField() {
  applyFieldSpec(FIELDS.small);
  game.rng = createRng(2);
  game.segments = [
    { x: 3, y: 3 },
    { x: 2, y: 3 },
    { x: 1, y: 3 },
  ];
  game.obstacles = [];
  game.movers = [];
  game.food = { x: game.cols - 1, y: game.rows - 1 };
  game.goldenFish = null;
  game.specialFood = null;
  game.boss = null;
  game.mode = 'classic';
  game.score = 0;
  game.best = 0;
  game.bests = {};
  game.level = 1;
  game.levelFish = 0;
  game.levelGolden = 0;
  game.levelSpecial = 0;
  game.maze = null;
  game.mazePassed = false;
  game.state = 'ready';
  game.reduceMotion = false;
}

test('game-levels: currentGoal returns a goal with a type', () => {
  resetField();
  const goal = currentGoal();
  assert.ok(goal);
  assert.equal(typeof goal.type, 'string');
});

test('game-levels: levelState returns the current counters', () => {
  resetField();
  game.levelFish = 2;
  game.levelGolden = 1;
  game.mazePassed = true;
  const state = levelState();
  assert.equal(state.levelFish, 2);
  assert.equal(state.levelGolden, 1);
  assert.equal(state.mazePassed, true);
});

test('game-levels: beginLevel clears a maze for a non-maze goal', () => {
  resetField();
  game.maze = { gate: { x: 1, y: 1 }, passage: { x: 2, y: 1 }, opened: false };
  game.mazePassed = true;
  beginLevel();
  assert.equal(game.maze, null);
  assert.equal(game.mazePassed, false);
});

test('game-levels: bumpBest updates the best score', () => {
  resetField();
  game.score = 10;
  game.best = 4;
  bumpBest();
  assert.equal(game.best, 10);
  assert.equal(game.bests.classic, 10);
});

test('game-levels: checkLevel completes a finished level', () => {
  resetField();
  game.state = 'running';
  game.levelFish = 10;
  checkLevel();
  assert.equal(game.level, 2);
});

test('game-levels: openMazeGate marks the maze as opened', () => {
  resetField();
  game.maze = { gate: { x: 2, y: 2 }, passage: { x: 3, y: 2 }, opened: false };
  game.obstacles = [{ x: 2, y: 2, kind: GATE_KIND, seed: 1 }];
  openMazeGate();
  assert.equal(game.maze.opened, true);
});

test('game-levels: growWorld adds obstacles when the target grows', () => {
  resetField();
  game.eaten = 20;
  const before = game.obstacles.length;
  growWorld();
  assert.ok(game.obstacles.length > before);
});
