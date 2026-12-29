import test from 'node:test';
import assert from 'node:assert/strict';

const store = new Map();
globalThis.localStorage = {
  getItem(key) { return store.has(key) ? store.get(key) : null; },
  setItem(key, value) { store.set(key, String(value)); },
  removeItem(key) { store.delete(key); },
};

const {
  saveHistory,
  loadHistory,
  saveStreak,
  loadStreak,
  saveAch,
  loadAch,
  saveOwned,
  loadOwned,
  saveBossMedals,
  loadBossMedals,
  saveBossBests,
  loadBossBests,
  loadMode,
  clearAllProgress,
} = await import('../src/storage.js');

test('storage: история сохраняется и загружается', () => {
  store.clear();
  saveHistory([{ mode: 'classic', score: 10, length: 5, eaten: 2, date: '2026-01-01' }]);
  const loaded = loadHistory();
  assert.equal(loaded.length, 1);
  assert.equal(loaded[0].score, 10);
});

test('storage: старые режимы переносятся в существующие', () => {
  store.clear();
  store.set('longcat-snake-mode', 'calm');
  assert.equal(loadMode(), 'relax');
  store.set('longcat-snake-mode', 'survival');
  assert.equal(loadMode(), 'timed');
  saveHistory([
    { mode: 'calm', score: 10, length: 5, eaten: 2, date: '2026-01-01' },
    { mode: 'survival', score: 20, length: 6, eaten: 3, date: '2026-01-02' },
  ]);
  assert.deepEqual(loadHistory().map((r) => r.mode), ['relax', 'timed']);
});

test('storage: серия дней валидируется', () => {
  store.clear();
  saveStreak({ lastDoneDate: '2026-01-01', streak: 3 });
  assert.deepEqual(loadStreak(), { lastDoneDate: '2026-01-01', streak: 3 });
  store.set('longcat-snake-streak', '{bad json');
  assert.deepEqual(loadStreak(), { lastDoneDate: null, streak: 0 });
});

test('storage: достижения фильтруют неизвестные id', () => {
  store.clear();
  saveAch({ unlocked: ['first', 'nope'], tasted: ['mouse', 'bad'] });
  const loaded = loadAch();
  assert.deepEqual(loaded.unlocked, ['first']);
  assert.deepEqual(loaded.tasted, ['mouse']);
});

test('storage: купленные предметы сохраняются списком', () => {
  store.clear();
  saveOwned(['trail_gold', 'hat_crown']);
  assert.deepEqual(loadOwned(), ['trail_gold', 'hat_crown']);
});
test('storage: значки боссов сохраняются без повторов и мусора', () => {
  store.clear();
  assert.deepEqual(loadBossMedals(), []);
  saveBossMedals(['king', 'night', 'king', 'чужой']);
  assert.deepEqual(loadBossMedals(), ['king', 'night']);
  store.set('longcat-snake-boss-medals', '{bad json');
  assert.deepEqual(loadBossMedals(), []);
});

test('storage: лучшие результаты по видам босса сохраняются без мусора', () => {
  store.clear();
  assert.deepEqual(loadBossBests(), {});
  saveBossBests({ king: 350, gray: 120.7, bully: -5, night: 'abc', чужой: 999 });
  assert.deepEqual(loadBossBests(), { king: 350, gray: 120 });
  store.set('longcat-snake-boss-bests', '{bad json');
  assert.deepEqual(loadBossBests(), {});
});

test('storage: clearAllProgress removes saved data', () => {
  store.clear();
  saveHistory([{ mode: 'classic', score: 10, length: 5, eaten: 2, date: '2026-01-01' }]);
  saveStreak({ lastDoneDate: '2026-01-01', streak: 3 });
  saveBossMedals(['gray']);
  clearAllProgress();
  assert.equal(store.size, 0);
  assert.deepEqual(loadHistory(), []);
});
