import test from 'node:test';
import assert from 'node:assert/strict';

import { addRunToHistory, formatRunDate } from '../src/rules.js';
import { HISTORY_LIMIT } from '../src/config.js';

const run = (over = {}) => ({ mode: 'classic', score: 40, length: 8, eaten: 4, ...over });

test('новый забег встаёт в начало истории', () => {
  const first = addRunToHistory([], run({ score: 10 }), '2026-12-24');
  const second = addRunToHistory(first, run({ mode: 'timed', score: 80 }), '2026-12-25');
  assert.equal(second.length, 2);
  assert.deepEqual(second[0], {
    mode: 'timed',
    score: 80,
    length: 8,
    eaten: 4,
    date: '2026-12-25',
  });
  assert.deepEqual(second[1], {
    mode: 'classic',
    score: 10,
    length: 8,
    eaten: 4,
    date: '2026-12-24',
  });
});

test('история хранит только последние 7 забегов', () => {
  let history = [];
  for (let i = 1; i <= 10; i++) {
    history = addRunToHistory(history, run({ score: i * 10 }), '2026-12-25');
  }
  assert.equal(HISTORY_LIMIT, 7);
  assert.equal(history.length, 7);
  assert.equal(history[0].score, 100);
  assert.equal(history[6].score, 40);
  assert.equal(
    history.some((r) => r.score <= 30),
    false,
  );
});

test('забеги разных режимов хранятся вместе со своим режимом', () => {
  let history = [];
  history = addRunToHistory(history, run({ mode: 'classic', score: 30 }), '2026-12-23');
  history = addRunToHistory(history, run({ mode: 'relax', score: 20 }), '2026-12-24');
  history = addRunToHistory(history, run({ mode: 'timed', score: 110 }), '2026-12-25');
  assert.deepEqual(
    history.map((r) => r.mode),
    ['timed', 'relax', 'classic'],
  );
  assert.deepEqual(
    history.map((r) => r.score),
    [110, 20, 30],
  );
});

test('пустая или битая история не мешает добавить забег', () => {
  assert.equal(addRunToHistory(null, run(), '2026-12-25').length, 1);
  assert.equal(addRunToHistory(undefined, run(), '2026-12-25').length, 1);
  assert.equal(addRunToHistory('не массив', run(), '2026-12-25').length, 1);
});

test('числа в записи приводятся к целым неотрицательным значениям', () => {
  const history = addRunToHistory(
    [],
    { mode: '', score: -15, length: 7.9, eaten: 'abc' },
    '2026-12-25',
  );
  assert.deepEqual(history[0], {
    mode: 'classic',
    score: 0,
    length: 7,
    eaten: 0,
    date: '2026-12-25',
  });
});

test('дата забега показывается в формате ДД.ММ.ГГГГ', () => {
  assert.equal(formatRunDate('2026-12-25'), '25.12.2026');
  assert.equal(formatRunDate('2026-01-05'), '05.01.2026');
  assert.equal(formatRunDate('без даты'), 'без даты');
  assert.equal(formatRunDate(null), '');
});
