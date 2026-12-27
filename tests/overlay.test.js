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

const { popupTemplate } = await import('../src/overlay.js');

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