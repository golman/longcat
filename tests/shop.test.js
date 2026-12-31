import test from 'node:test';
import assert from 'node:assert/strict';

import { FIELD_FRAMES, SHOP_ITEMS } from '../src/config.js';
import { MUSIC_TRACK_IDS, getMusicTrack, setMusicTrack } from '../src/audio.js';

test('в магазине уникальные предметы с ценными ценами', () => {
  const ids = SHOP_ITEMS.map((item) => item.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const item of SHOP_ITEMS) {
    assert.ok(item.name && item.desc, `${item.id}: нет названия или описания`);
    assert.ok(item.cost >= 600, `${item.id}: слишком низкая цена`);
  }
  const total = SHOP_ITEMS.reduce((sum, item) => sum + item.cost, 0);
  assert.ok(total >= 10000, 'все предметы не должны покупаться после одного забега');
});

test('в магазине есть постоянные бонусы, а не только косметика', () => {
  const perks = SHOP_ITEMS.filter((item) => item.perk);
  assert.ok(perks.length >= 2);
  assert.ok(perks.some((item) => item.id === 'start_shield'));
  assert.ok(perks.some((item) => item.id === 'golden_lure'));
  assert.ok(perks.some((item) => item.id === 'double_points'));
});

test('в магазине есть рамки поля с отдельным выбором', () => {
  const frames = SHOP_ITEMS.filter((item) => item.frame);
  assert.ok(frames.length >= 3, 'нужно несколько рамок поля');
  for (const item of frames) {
    assert.ok(item.preview, `у ${item.id} нет preview`);
    assert.ok(FIELD_FRAMES[item.id], `нет описания рамки ${item.id}`);
    assert.equal(FIELD_FRAMES[item.id].preview, item.preview);
    assert.match(FIELD_FRAMES[item.id].className, /^frame-/);
  }
  assert.ok(frames.some((item) => item.id === 'frame_fir'));
  assert.ok(frames.some((item) => item.id === 'frame_leaves'));
});

test('в магазине есть новые персонажи, шляпы и следы', () => {
  const chars = SHOP_ITEMS.filter((item) => item.character).map((item) => item.id);
  for (const id of ['fox', 'rabbit', 'ghost', 'robot']) {
    assert.ok(chars.includes(id), `нет персонажа ${id}`);
  }
  const cosmetics = SHOP_ITEMS.filter(
    (item) => !item.character && !item.perk && !item.frame && !item.music,
  );
  for (const id of [
    'hat_pirate',
    'hat_bowler',
    'hat_halo',
    'hat_glasses',
    'hat_hood',
    'trail_stars',
    'trail_bubbles',
    'trail_rainbow',
    'trail_hearts',
    'trail_snow',
  ]) {
    const item = cosmetics.find((entry) => entry.id === id);
    assert.ok(item, `нет косметики ${id}`);
    assert.ok(item.preview, `у ${id} нет preview`);
  }
});

test('в магазине есть музыка: восьмибитные и новогодние мелодии', () => {
  const tracks = SHOP_ITEMS.filter((item) => item.music);
  assert.ok(tracks.length >= 3, 'нужно несколько мелодий');
  assert.ok(
    tracks.some((item) => item.id.includes('chip')),
    'нужна восьмибитная мелодия',
  );
  assert.ok(
    tracks.some((item) => item.id.includes('new_year')),
    'нужна новогодняя мелодия',
  );
  for (const item of tracks) {
    assert.ok(MUSIC_TRACK_IDS.includes(item.id), `у ${item.id} нет мелодии`);
  }
});

test('звук: выбор мелодии переключает трек и сбрасывает неизвестный на классику', () => {
  setMusicTrack('music_chip_chase');
  assert.equal(getMusicTrack(), 'music_chip_chase');
  setMusicTrack('нет-такой');
  assert.equal(getMusicTrack(), 'default');
});
