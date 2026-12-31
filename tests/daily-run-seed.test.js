import test from 'node:test';
import assert from 'node:assert/strict';

import { dailyRunSeed } from '../src/rules.js';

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
const { resetRound, refreshDailyDay } = await import('../src/game-run.js');
const { pickDailyTask } = await import('../src/rules.js');

test('seed забега дня одинаков для одной даты и разный для разных дат', () => {
  assert.equal(dailyRunSeed('2026-12-30'), dailyRunSeed('2026-12-30'));
  assert.notEqual(dailyRunSeed('2026-12-30'), dailyRunSeed('2026-12-31'));
  assert.ok(dailyRunSeed('2026-12-30') > 0);
});

test('при смене даты задача дня и отметка выполнения обновляются', () => {
  game.dayKey = '2026-12-30';
  game.dailyTask = pickDailyTask('2026-12-30');
  game.dailyDone = true;

  assert.equal(refreshDailyDay('2026-12-30'), false);
  assert.equal(game.dailyDone, true);

  assert.equal(refreshDailyDay('2026-12-31'), true);
  assert.equal(game.dayKey, '2026-12-31');
  assert.deepEqual(game.dailyTask, pickDailyTask('2026-12-31'));
  assert.equal(game.dailyDone, false);
});

test('в «Забеге дня» новый забег всегда даёт ту же раскладку', () => {
  applyFieldSpec(game, 'small');
  game.mode = 'daily';
  game.level = 1;
  game.eaten = 0;

  resetRound();
  const firstFood = { ...game.food };
  const firstSeed = game.patternSeed;
  const firstObstacles = game.obstacles.map((o) => ({ x: o.x, y: o.y, kind: o.kind }));

  // Имитируем расход случайных чисел во время забега.
  for (let i = 0; i < 25; i++) game.rng();
  game.eaten = 17;
  game.level = 3;

  resetRound();
  assert.deepEqual({ ...game.food }, firstFood);
  assert.equal(game.patternSeed, firstSeed);
  assert.deepEqual(
    game.obstacles.map((o) => ({ x: o.x, y: o.y, kind: o.kind })),
    firstObstacles,
  );
});
