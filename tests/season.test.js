import test from 'node:test';
import assert from 'node:assert/strict';

import { boardPalette, seasonOf } from '../src/rules.js';
import { FIELD_THEMES, SEASONS, SHOP_ITEMS } from '../src/config.js';

function brightness(hex) {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  assert.ok(m, `цвет не hex: ${hex}`);
  const num = parseInt(m[1], 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return (r * 0.299 + g * 0.587 + b * 0.114) / 255;
}

test('сезон определяется по месяцу даты', () => {
  assert.equal(seasonOf('2026-12-15'), 'winter');
  assert.equal(seasonOf('2026-01-10'), 'winter');
  assert.equal(seasonOf('2026-02-28'), 'winter');
  assert.equal(seasonOf('2026-03-01'), 'spring');
  assert.equal(seasonOf('2026-05-31'), 'spring');
  assert.equal(seasonOf('2026-06-01'), 'summer');
  assert.equal(seasonOf('2026-08-31'), 'summer');
  assert.equal(seasonOf('2026-09-01'), 'autumn');
  assert.equal(seasonOf('2026-11-30'), 'autumn');
});

test('палитра поля: неон важнее сезона, сезон важнее тёмной темы', () => {
  const neon = boardPalette('winter', { neon: true, dark: true });
  assert.equal(neon.board, '#14002b');

  const winter = boardPalette('winter', { dark: false });
  assert.equal(winter.board, SEASONS.winter.board);
  const autumn = boardPalette('autumn', { dark: true });
  assert.equal(autumn.board, SEASONS.autumn.board);

  const plainLight = boardPalette(null, { dark: false });
  const plainDark = boardPalette(null, { dark: true });
  assert.notEqual(plainLight.board, plainDark.board);
});

test('все сезонные поля тёмные, чтобы кота и рыбок было хорошо видно', () => {
  for (const [id, season] of Object.entries(SEASONS)) {
    assert.ok(brightness(season.board) < 0.4, `поле сезона ${id} слишком светлое`);
  }
});

test('темы поля из магазина важнее сезона и все тёмные', () => {
  for (const [id, theme] of Object.entries(FIELD_THEMES)) {
    const palette = boardPalette('winter', { theme: id });
    assert.equal(palette.board, theme.board);
    assert.ok(brightness(theme.board) < 0.4, `поле темы ${id} слишком светлое`);
    assert.ok(
      SHOP_ITEMS.some((item) => item.id === id && item.preview),
      `нет товара для темы ${id}`,
    );
  }
  assert.equal(
    boardPalette('autumn', { theme: 'theme_night' }).board,
    FIELD_THEMES.theme_night.board,
  );
});

test('у каждого сезона есть своя косметика в магазине', () => {
  for (const id of Object.keys(SEASONS)) {
    const items = SHOP_ITEMS.filter((item) => item.season === id);
    assert.ok(items.length >= 1, `нет косметики для сезона ${id}`);
    for (const item of items) {
      assert.ok(item.preview, `у ${item.id} нет preview`);
      assert.ok(item.cost > 0, `у ${item.id} нет цены`);
    }
  }
});
