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

const { game, applyFieldSpec } = await import('../src/state.js');
const { createRng } = await import('../src/rng.js');
const { resetRound, continueRun, persistRun } = await import('../src/game-flow.js');
const { dailyRunSeed, snapshotRun, sanitizeSavedRun } = await import('../src/rules.js');
const { todayKey } = await import('../src/storage.js');

test('continueRun в «Забеге дня» сохраняет раскладку, сид и состояние генератора', () => {
  store.clear();
  applyFieldSpec(game, 'small');
  game.mode = 'daily';
  game.level = 1;
  game.eaten = 0;

  resetRound();
  // Имитируем ход забега: часть случайных чисел уже израсходована.
  for (let i = 0; i < 7; i++) game.rng();
  game.eaten = 12;
  game.score = 130;

  const layoutBefore = {
    food: { ...game.food },
    obstacles: game.obstacles.map((o) => ({ x: o.x, y: o.y, kind: o.kind, seed: o.seed })),
  };
  const patternBefore = game.patternSeed;

  // Сохраняем забег так же, как при паузе/закрытии страницы.
  game.state = 'running';
  persistRun();
  const saved = JSON.parse(JSON.stringify(snapshotRun(game)));
  assert.equal(saved.mode, 'daily');
  assert.ok(Number.isFinite(saved.rngState), 'в снимке должен быть rngState');
  assert.ok(Number.isFinite(saved.patternSeed), 'в снимке должен быть patternSeed');
  const expectedNext = [game.rng(), game.rng(), game.rng()];

  // Имитируем перезагрузку страницы: новый генератор с seed дня.
  game.rng = createRng(dailyRunSeed(todayKey()));
  game.patternSeed = 0;
  game.food = null;
  game.obstacles = [];
  game.state = 'ready';
  game.savedRun = sanitizeSavedRun(saved);
  assert.ok(game.savedRun, 'сохранение должно пройти проверку');

  continueRun();

  assert.deepEqual({ ...game.food }, layoutBefore.food);
  assert.deepEqual(
    game.obstacles.map((o) => ({ x: o.x, y: o.y, kind: o.kind, seed: o.seed })),
    layoutBefore.obstacles,
  );
  assert.equal(game.patternSeed, patternBefore);
  assert.deepEqual([game.rng(), game.rng(), game.rng()], expectedNext);
});

test('старое сохранение без rngState продолжает забег и не ломает раскладку', () => {
  applyFieldSpec(game, 'small');
  game.mode = 'daily';
  game.level = 1;
  game.eaten = 0;
  resetRound();
  game.state = 'running';
  persistRun();
  const saved = JSON.parse(JSON.stringify(snapshotRun(game)));
  delete saved.rngState;
  delete saved.patternSeed;

  game.rng = createRng(dailyRunSeed(todayKey()));
  game.state = 'ready';
  game.savedRun = sanitizeSavedRun(saved);
  assert.ok(game.savedRun);

  continueRun();
  assert.deepEqual({ ...game.food }, { ...saved.food });
  assert.ok(Number.isInteger(game.patternSeed));
  assert.equal(typeof game.rng, 'function');
});
