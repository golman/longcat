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
    focus() {},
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
const { startNewRun, tick, checkLevel, inputDir, endRun } = await import('../src/game-flow.js');
const { uiHooks } = await import('../src/ui.js');
const { coinsForRun } = await import('../src/rules.js');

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

test('game flow: щит спасает от босса, но забег становится с касанием', () => {
  applyFieldSpec(game, 'small');
  game.rng = createRng(7);
  game.mode = 'boss';
  startNewRun();
  game.segments = [{ x: 2, y: 2 }, { x: 1, y: 2 }, { x: 0, y: 2 }];
  game.direction = { x: 1, y: 0 };
  game.turnQueue = [];
  game.food = { x: game.cols - 1, y: game.rows - 1 };
  game.goldenFish = null;
  game.specialFood = null;
  game.obstacles = [];
  game.movers = [];
  game.boss.segments = [
    { x: 3, y: 2, px: 3, py: 2 },
    { x: 4, y: 2, px: 4, py: 2 },
    { x: 5, y: 2, px: 5, py: 2 },
  ];
  game.shield = true;
  game.bossTouched = false;
  tick();
  assert.equal(game.state, 'running');
  assert.equal(game.shield, false);
  assert.equal(game.bossTouched, true);
  game.mode = 'classic';
});

test('game flow: победа над боссом даёт монеты, бонус за время и значок', () => {
  applyFieldSpec(game, 'small');
  game.rng = createRng(8);
  game.mode = 'boss';
  game.bossMedals = [];
  game.bossBests = {};
  startNewRun();
  const head = game.segments[0];
  const dir = game.direction;
  game.food = { x: head.x + dir.x, y: head.y + dir.y };
  game.goldenFish = null;
  game.specialFood = null;
  game.obstacles = [];
  game.movers = [];
  game.turnQueue = [];
  game.bossTouched = false;
  game.runTime = 0;
  game.eaten = 12;
  game.score = 100;
  const coinsBefore = game.coins;
  tick();
  assert.equal(game.eaten, 13);
  assert.equal(game.state, 'won');
  // Победа 150 + без касаний 100 + за время 120 (45 с по 4 монеты, но не больше 120).
  assert.deepEqual(game.bossRewards, { win: 150, noHit: 100, time: 120, total: 370 });
  assert.equal(game.coins, coinsBefore + coinsForRun(game.score) + 370);
  assert.equal(game.bossMedal, game.boss.kind);
  assert.equal(game.bossMedalNew, true);
  assert.deepEqual(game.bossMedals, [game.boss.kind]);
  // Лучший результат вида обновлён победой.
  assert.equal(game.bossBestKind, game.boss.kind);
  assert.equal(game.bossBestNew, true);
  assert.equal(game.bossBests[game.boss.kind], game.score);
  clearTimeout(game.overlayTimer);
  game.mode = 'classic';
});

test('game flow: статистика босса считает минимальную дистанцию до босса', () => {
  applyFieldSpec(game, 'small');
  game.rng = createRng(9);
  game.mode = 'boss';
  game.bossBests = {};
  startNewRun();
  game.obstacles = [];
  game.movers = [];
  game.goldenFish = null;
  game.specialFood = null;
  game.segments = [{ x: 2, y: 2 }, { x: 1, y: 2 }, { x: 0, y: 2 }];
  game.direction = { x: 1, y: 0 };
  game.turnQueue = [];
  game.food = { x: game.cols - 1, y: game.rows - 1 };
  game.boss.segments = [
    { x: 5, y: 2, px: 5, py: 2 },
    { x: 6, y: 2, px: 6, py: 2 },
    { x: 7, y: 2, px: 7, py: 2 },
  ];
  game.bossMinDistance = null;
  tick();
  // Кот шагнул на (3,2), голова босса на (5,2): дистанция 2 клетки.
  assert.equal(game.bossMinDistance, 2);
  game.mode = 'classic';
});

test('game flow: рекорд вида босса не уменьшается от слабого забега', () => {
  applyFieldSpec(game, 'small');
  game.rng = createRng(10);
  game.mode = 'boss';
  game.bossBests = {};
  startNewRun();
  const kind = game.boss.kind;
  game.bossBests = { [kind]: 500 };
  game.score = 60;
  game.bossMinDistance = 4;
  game.bossRageMs = 3200;
  endRun('over');
  assert.equal(game.bossBestKind, kind);
  assert.equal(game.bossBestNew, false);
  assert.equal(game.bossBests[kind], 500);
  assert.equal(game.bossMinDistance, 4);
  assert.equal(game.bossRageMs, 3200);
  clearTimeout(game.overlayTimer);
  game.mode = 'classic';
});
