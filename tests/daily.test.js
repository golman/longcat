import test from 'node:test';
import assert from 'node:assert/strict';

import { dailyValueFor, isDailyComplete, pickDailyTask } from '../src/rules.js';
import { DAILY_TASKS } from '../src/config.js';

test('задача дня для одной даты всегда одна и та же', () => {
  const a = pickDailyTask('2026-12-25');
  const b = pickDailyTask('2026-12-25');
  assert.equal(a, b);
  assert.ok(DAILY_TASKS.includes(a));
});

test('за год встречаются все виды задач дня', () => {
  const seen = new Set();
  const start = new Date(Date.UTC(2026, 0, 1));
  for (let i = 0; i < 365; i++) {
    const d = new Date(start);
    d.setUTCDate(d.getUTCDate() + i);
    const key = d.toISOString().slice(0, 10);
    seen.add(pickDailyTask(key).type);
  }
  assert.equal(seen.size, DAILY_TASKS.length);
});

test('прогресс задачи «очки» и порог выполнения', () => {
  const task = DAILY_TASKS.find((t) => t.type === 'score');
  assert.equal(dailyValueFor(task, { score: 59 }), 59);
  assert.equal(isDailyComplete(task, 59), false);
  assert.equal(isDailyComplete(task, 60), true);
  assert.equal(isDailyComplete(task, 75), true);
});

test('прогресс задачи «съедено» и «длина»', () => {
  const eatenTask = DAILY_TASKS.find((t) => t.type === 'eaten');
  assert.equal(dailyValueFor(eatenTask, { eaten: 6 }), 6);
  assert.equal(isDailyComplete(eatenTask, 5), false);
  assert.equal(isDailyComplete(eatenTask, 6), true);

  const lengthTask = DAILY_TASKS.find((t) => t.type === 'length');
  assert.equal(dailyValueFor(lengthTask, { length: 9 }), 9);
  assert.equal(isDailyComplete(lengthTask, 8), false);
  assert.equal(isDailyComplete(lengthTask, 9), true);
});

test('прогресс задач «золотая» и «лакомства»', () => {
  const goldenTask = DAILY_TASKS.find((t) => t.type === 'golden');
  assert.equal(isDailyComplete(goldenTask, 1), true);
  assert.equal(isDailyComplete(goldenTask, 0), false);

  const specialTask = DAILY_TASKS.find((t) => t.type === 'special');
  assert.equal(isDailyComplete(specialTask, 2), true);
  assert.equal(isDailyComplete(specialTask, 1), false);
});

test('задача «время» считает полные секунды забега', () => {
  const task = DAILY_TASKS.find((t) => t.type === 'time');
  assert.equal(dailyValueFor(task, { runTime: 29999 }), 29);
  assert.equal(isDailyComplete(task, dailyValueFor(task, { runTime: 29999 })), false);

  assert.equal(dailyValueFor(task, { runTime: 30000 }), 30);
  assert.equal(isDailyComplete(task, dailyValueFor(task, { runTime: 30000 })), true);
});

test('неизвестная задача и пустая статистика дают 0', () => {
  assert.equal(dailyValueFor({ type: 'unknown', target: 1 }, { score: 100 }), 0);
  assert.equal(dailyValueFor(null, { score: 100 }), 0);
  assert.equal(dailyValueFor({ type: 'score', target: 60 }), 0);
  assert.equal(isDailyComplete(null, 100), false);
});
