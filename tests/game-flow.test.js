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
    querySelector() { return null; },
    contains() { return false; },
    querySelectorAll() { return []; },
    getContext() { return { fillRect() {}, clearRect() {} }; },
    getBoundingClientRect() { return { left: 0, top: 0, width: 0, height: 0 }; },
  };
}

globalThis.localStorage = {
  getItem() { return null; },
  setItem() {},
  removeItem() {},
};

globalThis.document = {
  body: { classList: { contains() { return false; }, add() {}, remove() {}, toggle() {} } },
  getElementById() { return makeEl(); },
  querySelectorAll() { return []; },
  addEventListener() {},
  contains() { return false; },
  hidden: false,
};

globalThis.window = {
  devicePixelRatio: 1,
  addEventListener() {},
  removeEventListener() {},
  matchMedia() { return { matches: false, addEventListener() {} }; },
};

globalThis.performance = { now: () => 0 };

const { game, applyFieldSpec } = await import('../src/state.js');
const { createRng } = await import('../src/rng.js');
const { startNewRun, tick, checkLevel, inputDir } = await import('../src/game-flow.js');
const { uiHooks } = await import('../src/ui.js');

uiHooks.checkLevel = checkLevel;

test('game flow: tick moves head one cell in current direction', () => {
  applyFieldSpec(game, 'small');
  game.rng = createRng(2);
  startNewRun();
  game.food = { x: game.cols - 1, y: game.rows - 1 };
  game.goldenFish = null;
  game.specialFood = null;
  game.obstacles = [];
  game.movers = [];
  game.turnQueue = [];
  const before = { x: game.segments[0].x, y: game.segments[0].y };
  const dir = { x: game.direction.x, y: game.direction.y };
  tick();
  assert.equal(game.segments[0].x, before.x + dir.x);
  assert.equal(game.segments[0].y, before.y + dir.y);
  assert.equal(game.state, 'running');
});

test('game flow: collision with wall ends run', () => {
  applyFieldSpec(game, 'small');
  game.rng = createRng(3);
  startNewRun();
  game.segments = [{ x: 0, y: 1 }, { x: 1, y: 1 }];
  game.direction = { x: -1, y: 0 };
  game.turnQueue = [];
  game.food = { x: game.cols - 1, y: game.rows - 1 };
  game.goldenFish = null;
  game.specialFood = null;
  game.obstacles = [];
  game.movers = [];
  game.shield = false;
  tick();
  assert.equal(game.state, 'over');
});

test('game flow: eating food increases score and length', () => {
  applyFieldSpec(game, 'small');
  game.rng = createRng(4);
  startNewRun();
  const head = game.segments[0];
  const dir = game.direction;
  game.food = { x: head.x + dir.x, y: head.y + dir.y };
  game.goldenFish = null;
  game.specialFood = null;
  game.obstacles = [];
  game.movers = [];
  game.turnQueue = [];
  const scoreBefore = game.score;
  const lengthBefore = game.segments.length;
  tick();
  assert.ok(game.score > scoreBefore);
  assert.equal(game.segments.length, lengthBefore + 1);
  assert.equal(game.eaten, 1);
  assert.equal(game.state, 'running');
});

test('game flow: reaching level goal advances level', () => {
  applyFieldSpec(game, 'small');
  game.rng = createRng(5);
  startNewRun();
  game.level = 1;
  game.levelFish = 2;
  const head = game.segments[0];
  const dir = game.direction;
  game.food = { x: head.x + dir.x, y: head.y + dir.y };
  game.goldenFish = null;
  game.specialFood = null;
  game.obstacles = [];
  game.movers = [];
  game.turnQueue = [];
  const levelBefore = game.level;
  tick();
  assert.equal(game.level, levelBefore + 1);
});

test('game flow: inputDir queues a turn', () => {
  applyFieldSpec(game, 'small');
  game.rng = createRng(6);
  startNewRun();
  game.turnQueue = [];
  inputDir({ x: 0, y: 1 });
  assert.equal(game.turnQueue.length, 1);
});
