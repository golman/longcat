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

const { overlayTemplate, popupTemplate } = await import('../src/overlay.js');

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

test('overlay: победа над боссом показывает награды и значок', () => {
  const g = {
    mode: 'boss',
    boss: { kind: 'king' },
    bossRewards: { win: 150, noHit: 100, time: 108, total: 358 },
    bossMedalNew: true,
    bossMinDistance: 2,
    bossRageMs: 5400,
    bossBests: { king: 300 },
    bossBestNew: true,
    score: 300,
    segments: [1, 2, 3, 4],
    eaten: 13,
    level: 1,
  };
  const html = overlayTemplate(g, 'won');
  assert.match(html, /Босс побеждён!/);
  assert.match(html, /\+358 монет/);
  assert.match(html, /без касаний \+100/);
  assert.match(html, /за оставшееся время \+108/);
  assert.match(html, /Корона короля/);
  assert.match(html, /новый/);
  assert.match(html, /Король потерял корону и сдался/);
  assert.match(html, /Минимальная дистанция до босса: 2 кл/);
  assert.match(html, /Время ярости: 5,4 с/);
  assert.match(html, /Лучший результат вида: 300 — новый рекорд вида\./);
  // Старый вызов без готовых наград показывает хотя бы базовый бонус.
  const plain = overlayTemplate({ ...g, bossRewards: null, bossMedalNew: false }, 'won');
  assert.match(plain, /победа \+150/);
  assert.match(plain, /уже в коллекции/);
});