import test from 'node:test';
import assert from 'node:assert/strict';

function makeEl() {
  return {
    width: 0,
    height: 0,
    classList: {
      add() {},
      remove() {},
      toggle() {},
      contains() {
        return false;
      },
    },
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

const store = new Map();
globalThis.localStorage = {
  getItem(key) {
    return store.has(key) ? store.get(key) : null;
  },
  setItem(key, value) {
    store.set(key, String(value));
  },
  removeItem(key) {
    store.delete(key);
  },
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
const { completeDaily } = await import('../src/game-flow.js');
const { previousDayKey } = await import('../src/rules.js');
const { todayKey, loadStreakClaimed } = await import('../src/storage.js');

function setup(streak, claimed, coins = 0) {
  store.clear();
  game.mode = 'classic';
  game.state = 'running';
  game.dailyDone = false;
  game.streak = { lastDoneDate: previousDayKey(todayKey()), streak };
  game.streakClaimed = claimed;
  game.coins = coins;
  game.floaters = [];
  game.segments = [{ x: 5, y: 5 }];
  game.dailyTask = { type: 'score', target: 60, text: 'Набери 60 очков.' };
}

test('completeDaily начисляет награду за 3-дневную серию', () => {
  setup(2, []);
  completeDaily();
  assert.equal(game.streak.streak, 3);
  assert.equal(game.coins, 150);
  assert.deepEqual(game.streakClaimed, [3]);
  assert.deepEqual(loadStreakClaimed(), [3]);
  assert.ok(game.floaters.some((f) => f.text.includes('Награда за серию')));
});

test('completeDaily не платит дважды за один рубеж', () => {
  setup(3, [3], 200);
  completeDaily();
  assert.equal(game.coins, 200);
  assert.deepEqual(game.streakClaimed, [3]);
});

test('пропуск дня сбрасывает серию и полученные награды', () => {
  store.clear();
  game.mode = 'classic';
  game.state = 'running';
  game.dailyDone = false;
  game.streak = { lastDoneDate: '2020-01-01', streak: 10 };
  game.streakClaimed = [3, 7];
  game.coins = 50;
  game.floaters = [];
  game.segments = [{ x: 5, y: 5 }];
  completeDaily();
  assert.equal(game.streak.streak, 1);
  assert.deepEqual(game.streakClaimed, []);
  assert.equal(game.coins, 50);
});
