import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

globalThis.localStorage = {
  getItem() {
    return null;
  },
  setItem() {},
  removeItem() {},
};

if (!globalThis.document) {
  globalThis.document = {
    body: {
      classList: {
        contains() {
          return false;
        },
      },
    },
  };
}

const { overlayTemplate, popupTemplate, modePickerHTML } = await import('../src/overlay.js');

test('overlay: магазин содержит табы категорий', () => {
  const g = {
    coins: 10,
    owned: [],
    activeCosmetic: null,
    activeFrame: null,
    character: 'cat',
    bow: false,
    shopTab: 'characters',
  };
  const html = popupTemplate(g, 'shop');
  assert.match(html, /data-shop-tab="characters"/);
  assert.match(html, /data-shop-tab="cosmetics"/);
  assert.match(html, /data-shop-tab="frames"/);
  assert.match(html, /data-shop-tab="music"/);
  assert.match(html, /data-shop-tab="perks"/);
});

test('overlay: во вкладке «Рамки» есть покупка и выбор рамки поля', () => {
  const g = {
    coins: 5000,
    owned: [],
    activeCosmetic: null,
    activeFrame: null,
    character: 'cat',
    bow: false,
    shopTab: 'frames',
  };
  const html = popupTemplate(g, 'shop');
  assert.match(html, /data-buy="frame_fir"/);
  assert.match(html, /data-buy="frame_leaves"/);
  assert.match(html, /shop-preview--fir/);
  assert.match(html, /Еловые ветки/);
  assert.match(html, /Осенние листья/);

  const active = popupTemplate({ ...g, owned: ['frame_fir'], activeFrame: 'frame_fir' }, 'shop');
  assert.match(active, /data-equip="frame_fir"/);
  assert.match(active, /Активно ✓/);
  assert.match(active, /shop-item is-active/);
});

test('overlay: во вкладке «Музыка» есть классика и покупка мелодий', () => {
  const g = {
    coins: 5000,
    owned: [],
    activeCosmetic: null,
    activeFrame: null,
    activeMusic: null,
    character: 'cat',
    bow: false,
    shopTab: 'music',
  };
  const html = popupTemplate(g, 'shop');
  assert.match(html, /data-buy="music_chip_chase"/);
  assert.match(html, /data-buy="music_new_year_bells"/);
  assert.match(html, /data-preview-music="default"/);
  assert.match(html, /data-preview-music="music_chip_chase"/);
  assert.match(html, /data-preview-music="music_new_year_bells"/);
  assert.match(html, /Слушать/);
  assert.match(html, /Классическая/);
  assert.match(html, /8-бит: Погоня/);
  assert.match(html, /Новогодняя: Ёлочка/);
  assert.doesNotMatch(html, /data-buy="hat_crown"/);

  const active = popupTemplate(
    { ...g, owned: ['music_chip_chase'], activeMusic: 'music_chip_chase' },
    'shop',
  );
  assert.match(active, /data-equip="music_chip_chase"/);
  assert.match(active, /data-select-music="default"/);
  assert.match(active, /shop-item is-active/);

  const previewing = popupTemplate({ ...g, musicPreview: 'music_chip_chase' }, 'shop');
  assert.match(
    previewing,
    /data-preview-music="music_chip_chase" aria-label="[^"]*" aria-pressed="true"/,
  );
  assert.match(previewing, /Стоп/);
});

test('overlay: в выборе режимов четыре режима и нет отдельного «Босса»', () => {
  const html = modePickerHTML({ mode: 'classic', field: 'normal', controlMode: 'joystick' });
  for (const mode of ['classic', 'relax', 'timed', 'daily']) {
    assert.match(html, new RegExp(`data-mode="${mode}"`));
  }
  assert.doesNotMatch(html, /data-mode="boss"/);
  assert.equal((html.match(/data-mode=/g) || []).length, 4);
});

test('overlay: при поражении в бою видны утешительный приз, рекорд и статистика босса', () => {
  const g = {
    mode: 'classic',
    boss: { kind: 'king' },
    bossWon: false,
    bossEaten: 10,
    bossScore: 120,
    bossTimeMs: 4000,
    bossRewards: { win: 0, noHit: 0, time: 0, record: 50, effort: 40, total: 90 },
    bossMinDistance: 1,
    bossRageMs: 0,
    bossBests: { king: 120 },
    bossBestNew: true,
    eaten: 40,
    coins: 5,
    score: 80,
    segments: [1, 2, 3, 4],
    level: 6,
  };
  const html = overlayTemplate(g, 'over');
  assert.match(html, /Бой с боссом: поражение/);
  assert.match(html, /Не победил босса «Мыш-король»: съел 10 из 13 рыбок/);
  assert.match(html, /Утешительный приз: \+40 монет за 10 рыбок/);
  assert.match(html, /Рекорд вида: \+50 монет/);
  assert.match(html, /Минимальная дистанция до босса: 1 кл/);
  assert.match(html, /Время ярости: 0,0 с/);
  assert.match(html, /Счёт боя: 120\. Время боя: 4,0 с/);
  assert.match(html, /Лучший результат вида: 120 — новый рекорд вида\./);
  // Бой с боссом больше не заканчивает забег победой.
  const board = overlayTemplate({ ...g, segments: new Array(25).fill(1), boss: null }, 'won');
  assert.match(board, /Кот занял всё поле!/);
  assert.doesNotMatch(board, /Босс побеждён!/);
});

test('overlay: после победы над боссом итоги показывают награду, значок и статистику боя', () => {
  const g = {
    mode: 'classic',
    boss: null,
    bossWon: true,
    bossBestKind: 'king',
    bossBestNew: true,
    bossEaten: 13,
    bossScore: 180,
    bossTimeMs: 20000,
    bossRewards: { win: 150, noHit: 100, time: 60, record: 50, effort: 0, total: 360 },
    bossMedal: 'king',
    bossMedalNew: true,
    bossMedalUpgrade: false,
    bossMedalLevel: 'gold',
    bossMinDistance: 2,
    bossRageMs: 5400,
    bossBests: { king: 180 },
    eaten: 40,
    coins: 300,
    score: 600,
    segments: [1, 2, 3, 4],
    level: 8,
  };
  for (const type of ['over', 'time', 'won']) {
    const html = overlayTemplate(g, type);
    assert.match(html, /Бой с боссом: победа/);
    assert.match(html, /Ты победил босса «Мыш-король»: съел 13 рыбок и ушёл от погони/);
    assert.match(
      html,
      /Награда: \+360 монет \(победа \+150, без касаний \+100, за время боя \+60, рекорд вида \+50\)/,
    );
    assert.match(html, /Значок «Корона короля» \(золото\) — новый!/);
    assert.match(html, /Король потерял корону и сдался/);
    assert.match(html, /Минимальная дистанция до босса: 2 кл/);
    assert.match(html, /Время ярости: 5,4 с/);
    assert.match(html, /Счёт боя: 180\. Время боя: 20,0 с/);
    assert.match(html, /Лучший результат вида: 180 — новый рекорд вида\./);
  }
  // Серебряный значок повышается до золотого.
  const upgrade = overlayTemplate({ ...g, bossMedalNew: false, bossMedalUpgrade: true }, 'over');
  assert.match(upgrade, /Значок «Корона короля» теперь золото!/);
  // Повторный значок уже в коллекции.
  const already = overlayTemplate({ ...g, bossMedalNew: false, bossMedalUpgrade: false }, 'over');
  assert.match(already, /Значок «Корона короля» \(золото\) уже в коллекции\./);
});

test('overlay: недоступная покупка имеет aria-disabled и подсказку о нехватке монет', () => {
  const g = {
    coins: 10,
    owned: [],
    activeCosmetic: null,
    activeFrame: null,
    character: 'cat',
    bow: false,
    shopTab: 'cosmetics',
  };
  const html = popupTemplate(g, 'shop');
  assert.match(
    html,
    /data-buy="trail_gold" aria-label="Купить: Золотой след за 600 монет" aria-disabled="true" aria-describedby="shopHint-trail_gold"/,
  );
  assert.match(
    html,
    /<span class="shop-hint" id="shopHint-trail_gold">Не хватает \d+ монет<\/span>/,
  );

  const affordable = popupTemplate({ ...g, coins: 10000 }, 'shop');
  assert.match(affordable, /data-buy="trail_gold"/);
  assert.doesNotMatch(affordable, /data-buy="trail_gold" aria-disabled="true"/);
});

test('overlay: магазин содержит скрытую область aria-live для объявлений', () => {
  const g = {
    coins: 100,
    owned: [],
    activeCosmetic: null,
    activeFrame: null,
    character: 'cat',
    bow: false,
    shopTab: 'characters',
  };
  const html = popupTemplate(g, 'shop');
  assert.match(
    html,
    /<div class="sr-only" aria-live="polite" aria-atomic="true" id="shopLiveStatus"><\/div>/,
  );
});

test('overlay: кнопки магазина содержат название товара в доступном имени', () => {
  const g = {
    coins: 5000,
    owned: [],
    activeCosmetic: null,
    activeFrame: null,
    character: 'cat',
    bow: false,
    shopTab: 'characters',
  };
  const characters = popupTemplate(g, 'shop');
  assert.match(characters, /data-buy="cat_bow" aria-label="Купить: Кот с бантом за 900 монет"/);

  const chooseHtml = popupTemplate({ ...g, owned: ['cat_bow'] }, 'shop');
  assert.match(chooseHtml, /data-select-character="cat_bow" aria-label="Выбрать: Кот с бантом"/);

  const cosmetics = popupTemplate(
    {
      ...g,
      owned: ['trail_gold', 'hat_crown'],
      activeCosmetic: 'trail_gold',
      shopTab: 'cosmetics',
    },
    'shop',
  );
  assert.match(cosmetics, /data-equip="trail_gold" aria-label="Активно: Золотой след"/);
  assert.match(cosmetics, /data-equip="hat_crown" aria-label="Надеть: Корона"/);

  const music = popupTemplate({ ...g, shopTab: 'music' }, 'shop');
  assert.match(music, /data-preview-music="default" aria-label="Слушать: Классическая"/);
});

test('main.js: объявления aria-live вызываются после действий в магазине', () => {
  const main = fs.readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
  assert.match(main, /announceShopStatus\(t\('boughtCoins', \{ coins: game\.coins \}\)\)/);
  assert.ok(
    (main.match(/announceShopStatus\(t\('chosenNamed', \{ name[^}]*\}\)\)/g) || []).length >= 2,
    'выбор персонажа и мелодии по умолчанию должны объявлять «Выбрано» с названием',
  );
  assert.match(
    main,
    /announceShopStatus\(t\(equipped \? 'equippedNamed' : 'unequippedNamed', \{ name \}\)\)/,
  );
  assert.match(
    main,
    /announceShopStatus\(t\('buyNotEnough', \{ coins: item\.cost - game\.coins \}\)\)/,
  );
});
