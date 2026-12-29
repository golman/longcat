import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.localStorage = {
  getItem() { return null; },
  setItem() {},
  removeItem() {},
};

if (!globalThis.document) {
  globalThis.document = { body: { classList: { contains() { return false; } } } };
}

const { overlayTemplate, popupTemplate, modePickerHTML } = await import('../src/overlay.js');

test('overlay: магазин содержит табы категорий', () => {
  const g = {
    coins: 10,
    owned: [],
    activeCosmetic: null,
    character: 'cat',
    bow: false,
    shopTab: 'characters',
  };
  const html = popupTemplate(g, 'shop');
  assert.match(html, /data-shop-tab="characters"/);
  assert.match(html, /data-shop-tab="cosmetics"/);
  assert.match(html, /data-shop-tab="perks"/);
});

test('overlay: в выборе режимов четыре режима и нет отдельного «Босса»', () => {
  const html = modePickerHTML({ mode: 'classic', field: 'normal', controlMode: 'joystick' });
  for (const mode of ['classic', 'relax', 'timed', 'daily']) {
    assert.match(html, new RegExp(`data-mode="${mode}"`));
  }
  assert.doesNotMatch(html, /data-mode="boss"/);
  assert.equal((html.match(/data-mode=/g) || []).length, 4);
});

test('overlay: при поражении в бою видны утешительный приз и статистика босса', () => {
  const g = {
    mode: 'classic',
    boss: { kind: 'king' },
    bossWon: false,
    bossEaten: 10,
    bossRewards: { win: 0, noHit: 0, time: 0, record: 0, effort: 40, total: 40 },
    bossMinDistance: 1,
    bossRageMs: 0,
    bossBests: { king: 0 },
    bossBestNew: false,
    eaten: 40,
    coins: 5,
    score: 80,
    segments: [1, 2, 3, 4],
    level: 6,
  };
  const html = overlayTemplate(g, 'over');
  assert.match(html, /Утешительный приз: \+40 монет за 10 рыбок/);
  assert.match(html, /Минимальная дистанция до босса: 1 кл/);
  assert.match(html, /Время ярости: 0,0 с/);
  // Бой с боссом больше не заканчивает забег победой.
  const board = overlayTemplate({ ...g, segments: new Array(25).fill(1), boss: null }, 'won');
  assert.match(board, /Кот занял всё поле!/);
  assert.doesNotMatch(board, /Босс побеждён!/);
});