import test from 'node:test';
import assert from 'node:assert/strict';

import {
  claimStreakRewards,
  currentStreak,
  daysWord,
  nextStreak,
  nextStreakReward,
  previousDayKey,
} from '../src/rules.js';

test('предыдущий день считается через месяцы, годы и високосный февраль', () => {
  assert.equal(previousDayKey('2026-03-01'), '2026-02-28');
  assert.equal(previousDayKey('2024-03-01'), '2024-02-29');
  assert.equal(previousDayKey('2026-01-01'), '2025-12-31');
  assert.equal(previousDayKey('2026-12-31'), '2026-12-30');
  assert.equal(previousDayKey('2026-05-15'), '2026-05-14');
});

test('первое выполнение задачи дня начинает серию', () => {
  const after = nextStreak({ lastDoneDate: null, streak: 0 }, '2026-12-25');
  assert.deepEqual(after, { lastDoneDate: '2026-12-25', streak: 1 });
});

test('выполнение вчера и сегодня продолжает серию', () => {
  let s = nextStreak({ lastDoneDate: null, streak: 0 }, '2026-12-23');
  s = nextStreak(s, '2026-12-24');
  s = nextStreak(s, '2026-12-25');
  assert.deepEqual(s, { lastDoneDate: '2026-12-25', streak: 3 });
});

test('повторное выполнение в тот же день серию не увеличивает', () => {
  const s = { lastDoneDate: '2026-12-25', streak: 4 };
  assert.deepEqual(nextStreak(s, '2026-12-25'), s);
});

test('пропуск дня сбрасывает серию', () => {
  const s = nextStreak({ lastDoneDate: '2026-12-22', streak: 5 }, '2026-12-25');
  assert.deepEqual(s, { lastDoneDate: '2026-12-25', streak: 1 });
});

test('серия не рвётся через границу месяца', () => {
  const s = nextStreak({ lastDoneDate: '2026-01-31', streak: 7 }, '2026-02-01');
  assert.deepEqual(s, { lastDoneDate: '2026-02-01', streak: 8 });
});

test('текущая серия видна, если задача выполнена сегодня или вчера', () => {
  assert.equal(currentStreak({ lastDoneDate: '2026-12-25', streak: 3 }, '2026-12-25'), 3);
  assert.equal(currentStreak({ lastDoneDate: '2026-12-24', streak: 3 }, '2026-12-25'), 3);
  assert.equal(currentStreak({ lastDoneDate: '2026-12-23', streak: 3 }, '2026-12-25'), 0);
  assert.equal(currentStreak({ lastDoneDate: null, streak: 0 }, '2026-12-25'), 0);
});

test('серия растёт по дням, потом рвётся и начинается заново', () => {
  let s = { lastDoneDate: null, streak: 0 };
  for (const d of ['2026-02-27', '2026-02-28', '2026-03-01']) s = nextStreak(s, d);

  assert.equal(currentStreak(s, '2026-03-01'), 3);
  // Сегодня задача ещё не выполнена, но серия жива до конца дня.
  assert.equal(currentStreak(s, '2026-03-02'), 3);
  // День пропущен — серия сброшена.
  assert.equal(currentStreak(s, '2026-03-03'), 0);

  s = nextStreak(s, '2026-03-03');
  assert.deepEqual(s, { lastDoneDate: '2026-03-03', streak: 1 });
});

test('награды за серию выдаются один раз за рубеж', () => {
  assert.deepEqual(claimStreakRewards(2, []), { coins: 0, claimed: [], days: [] });
  assert.deepEqual(claimStreakRewards(3, []), { coins: 150, claimed: [3], days: [3] });
  // Повторно за тот же рубеж монеты не дают.
  assert.deepEqual(claimStreakRewards(3, [3]), { coins: 0, claimed: [3], days: [] });
  // На 7-й день выдаётся только новая награда.
  assert.deepEqual(claimStreakRewards(7, [3]), { coins: 400, claimed: [3, 7], days: [7] });
  // На 14-й день — награда за две недели.
  assert.deepEqual(claimStreakRewards(14, [3, 7]), { coins: 900, claimed: [3, 7, 14], days: [14] });
});

test('следующая награда серии подсказывает ближайший рубеж', () => {
  assert.deepEqual(nextStreakReward(2, []), { days: 3, coins: 150 });
  assert.deepEqual(nextStreakReward(3, [3]), { days: 7, coins: 400 });
  assert.deepEqual(nextStreakReward(7, [3, 7]), { days: 14, coins: 900 });
  assert.equal(nextStreakReward(14, [3, 7, 14]), null);
});

test('слово «день» согласуется с числом', () => {
  assert.equal(daysWord(1), 'день');
  assert.equal(daysWord(2), 'дня');
  assert.equal(daysWord(3), 'дня');
  assert.equal(daysWord(4), 'дня');
  assert.equal(daysWord(5), 'дней');
  assert.equal(daysWord(11), 'дней');
  assert.equal(daysWord(12), 'дней');
  assert.equal(daysWord(14), 'дней');
  assert.equal(daysWord(21), 'день');
  assert.equal(daysWord(22), 'дня');
  assert.equal(daysWord(25), 'дней');
  assert.equal(daysWord(101), 'день');
  assert.equal(daysWord(111), 'дней');
});
