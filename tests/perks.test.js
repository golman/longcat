import test from 'node:test';
import assert from 'node:assert/strict';

import {
  BASE_INTERVAL,
  SHOP_ITEMS,
  SPECIAL_CHANCE,
  SPECIAL_GUARANTEE,
  SPECIAL_LIFETIME,
  SPECIAL_MIN_EATEN,
  SPECIAL_TASTY_CHANCE,
  SPECIAL_TASTY_GUARANTEE,
  SPECIAL_TASTY_LIFETIME_MULT,
  SPECIAL_TASTY_MIN_EATEN,
} from '../src/config.js';
import { hasTasty, tastyLifetime, tastySpawnRules } from '../src/rules.js';

function makeEl() {
  return {
    width: 0,
    height: 0,
    classList: { add() {}, remove() {}, toggle() {} },
    style: {},
    hidden: false,
    disabled: false,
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
const { coachTip } = await import('../src/dom.js');
const { startNewRun, activateGhost } = await import('../src/game-run.js');
const { beginLevel } = await import('../src/game-levels.js');
const { maybeSpawnSpecialFood } = await import('../src/game-food.js');
const { tick } = await import('../src/game-flow.js');

function freshRun(owned = []) {
  game.field = 'small';
  applyFieldSpec({ cols: 14, rows: 14, obstacles: 5, movers: 1 });
  game.rng = createRng(7);
  game.owned = [...owned];
  startNewRun();
  game.segments = [
    { x: 4, y: 7 },
    { x: 3, y: 7 },
    { x: 2, y: 7 },
    { x: 1, y: 7 },
  ];
  game.direction = { x: 1, y: 0 };
  game.turnQueue = [];
  game.obstacles = [];
  game.movers = [];
  game.boss = null;
  game.goldenFish = null;
  game.specialFood = null;
  game.food = { x: 5, y: 7 };
  game.eaten = 0;
  game.levelFish = 0;
  game.score = 0;
  game.interval = BASE_INTERVAL;
  game.runTime = 0;
  game.shield = false;
}

test('в магазине пять новых бонусов', () => {
  for (const id of [
    'perk_steady',
    'perk_second_wind',
    'perk_magic_gates',
    'perk_tasty',
    'perk_ghost',
  ]) {
    const item = SHOP_ITEMS.find((entry) => entry.id === id);
    assert.ok(item && item.perk, `нет бонуса ${id}`);
  }
});

test('лакомый кусочек: лакомства чаще и живут дольше', () => {
  assert.equal(hasTasty([]), false);
  assert.equal(hasTasty(['perk_tasty']), true);
  assert.equal(tastyLifetime([]), SPECIAL_LIFETIME);
  assert.equal(
    tastyLifetime(['perk_tasty']),
    Math.round(SPECIAL_LIFETIME * SPECIAL_TASTY_LIFETIME_MULT),
  );
  assert.deepEqual(tastySpawnRules([]), {
    minEaten: SPECIAL_MIN_EATEN,
    chance: SPECIAL_CHANCE,
    guarantee: SPECIAL_GUARANTEE,
  });
  assert.deepEqual(tastySpawnRules(['perk_tasty']), {
    minEaten: SPECIAL_TASTY_MIN_EATEN,
    chance: SPECIAL_TASTY_CHANCE,
    guarantee: SPECIAL_TASTY_GUARANTEE,
  });
});

test('спокойный старт держит скорость первые 10 секунд', () => {
  freshRun(['perk_steady']);
  assert.ok(game.floaters.some((f) => f.text === 'Спокойный старт'));
  tick();
  assert.equal(game.interval, BASE_INTERVAL);
  game.runTime = 10000;
  tick();
  assert.ok(game.achState.unlocked.includes('perksteady'));

  freshRun([]);
  tick();
  assert.ok(game.interval < BASE_INTERVAL);
});

test('второе дыхание даёт щит на 20-й рыбке', () => {
  freshRun(['perk_second_wind']);
  game.eaten = 19;
  tick();
  assert.equal(game.eaten, 20);
  assert.equal(game.shield, true);
  assert.ok(game.achState.unlocked.includes('perkwind'));
});

test('волшебные ворота открываются сразу при постройке лабиринта', () => {
  game.field = 'normal';
  applyFieldSpec({ cols: 20, rows: 20, obstacles: 8, movers: 1 });
  game.rng = createRng(5);
  game.owned = ['perk_magic_gates'];
  startNewRun();
  game.level = 4;
  beginLevel();
  assert.ok(game.maze, 'лабиринт должен появиться');
  assert.equal(game.maze.opened, true);

  game.owned = [];
  beginLevel();
  assert.ok(game.maze);
  assert.equal(game.maze.opened, false);
});

test('подсказка лабиринта с волшебными воротами не говорит, что они закрыты', () => {
  game.field = 'normal';
  applyFieldSpec({ cols: 20, rows: 20, obstacles: 8, movers: 1 });
  game.rng = createRng(5);
  game.owned = ['perk_magic_gates'];
  game.tipsSeen = [];
  startNewRun();
  game.level = 4;
  beginLevel();
  assert.ok(game.maze && game.maze.opened);
  assert.ok(game.tipsSeen.includes('maze_open'));
  assert.ok(!game.tipsSeen.includes('maze'));
  assert.match(coachTip.textContent, /уже открыты/);
  assert.doesNotMatch(coachTip.textContent, /Съешь рыбку/);

  game.tipsSeen = [];
  game.owned = [];
  beginLevel();
  assert.ok(game.maze && !game.maze.opened);
  assert.ok(game.tipsSeen.includes('maze'));
  assert.match(coachTip.textContent, /Съешь рыбку/);
});

test('лакомый кусочек показывает подпись при появлении лакомства', () => {
  freshRun(['perk_tasty']);
  game.eaten = 1;
  game.food = { x: 5, y: 2 };
  game.specialFood = null;
  game.goldenFish = null;
  game.specialStreak = 0;
  for (let i = 0; i < SPECIAL_TASTY_GUARANTEE && !game.specialFood; i++) maybeSpawnSpecialFood();
  assert.ok(game.specialFood);
  assert.equal(game.specialRemaining, tastyLifetime(['perk_tasty']));
  assert.ok(game.floaters.some((f) => f.text === 'Лакомый кусочек!'));

  freshRun([]);
  game.eaten = 2;
  game.food = { x: 5, y: 2 };
  game.specialFood = null;
  game.goldenFish = null;
  game.specialStreak = 0;
  for (let i = 0; i < 8 && !game.specialFood; i++) maybeSpawnSpecialFood();
  assert.ok(game.specialFood);
  assert.ok(!game.floaters.some((f) => f.text === 'Лакомый кусочек!'));
});

test('лакомство с бонусом открывает достижение «Лакомка»', () => {
  freshRun(['perk_tasty']);
  game.specialFood = { x: 5, y: 7, kind: 'milk' };
  game.food = { x: 5, y: 2 };
  tick();
  assert.equal(game.specialEaten, 1);
  assert.ok(game.achState.unlocked.includes('perktasty'));
});

test('двойной счёт показывает в подписи удвоенные очки', () => {
  freshRun(['double_points']);
  tick();
  assert.equal(game.score, 20);
  assert.ok(game.floaters.some((f) => f.text === '+20'));

  freshRun([]);
  tick();
  assert.equal(game.score, 10);
  assert.ok(game.floaters.some((f) => f.text === '+10'));
});

test('кот-невидимка проходит сквозь стену с другой стороны поля', () => {
  freshRun(['perk_ghost']);
  game.segments = [
    { x: 13, y: 7 },
    { x: 12, y: 7 },
    { x: 11, y: 7 },
    { x: 10, y: 7 },
  ];
  game.food = { x: 5, y: 2 };
  assert.equal(game.ghostReady, true);
  activateGhost();
  assert.equal(game.ghostReady, false);
  assert.ok(game.ghostLeft > 0);
  assert.ok(game.achState.unlocked.includes('perkghost'));
  tick();
  assert.equal(game.state, 'running');
  assert.equal(game.segments[0].x, 0);
  assert.equal(game.segments[0].y, 7);
});
