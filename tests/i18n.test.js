import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as config from '../src/config.js';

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

const { t, setLang, getLang, loc, formatSeconds, cellUnit, medalLevelName } =
  await import('../src/i18n.js');
const { TIPS, tipText } = await import('../src/tips.js');
const { helpHTML, localizedHelpGroups } = await import('../src/help.js');
const { overlayTemplate, popupTemplate } = await import('../src/overlay.js');

const CYRILLIC = /[А-Яа-яЁё]/;

function assertNoCyrillic(value, label) {
  assert.ok(!CYRILLIC.test(String(value)), `${label}: остался русский текст: ${value}`);
}

function uiFixture() {
  return {
    state: 'ready',
    mode: 'classic',
    field: 'normal',
    controlMode: 'joystick',
    themeMode: 'auto',
    bossDifficulty: 'normal',
    bossDailyPref: false,
    reduceMotionPref: false,
    lessFlashPref: false,
    coins: 100,
    owned: [],
    activeCosmetic: null,
    activeFrame: null,
    character: 'cat',
    shopTab: 'characters',
    season: 'winter',
    score: 120,
    eaten: 12,
    level: 3,
    segments: [1, 2, 3, 4],
    boss: null,
    bossWon: true,
    bossBestKind: 'king',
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
    bossBestNew: true,
    savedRun: { mode: 'classic', score: 40 },
  };
}

test('i18n: все ключи разметки есть в обоих словарях, английский без кириллицы', () => {
  const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const keys = new Set();
  const re = /data-i18n(?:-html|-aria|-title|-content)?="([^"]+)"/g;
  let match;
  while ((match = re.exec(html))) keys.add(match[1]);
  assert.ok(keys.size > 30);
  for (const key of keys) {
    setLang('ru');
    assert.notEqual(t(key), key, `нет русского текста для ${key}`);
    setLang('en');
    const en = t(key);
    assert.notEqual(en, key, `нет английского текста для ${key}`);
    assertNoCyrillic(en, key);
  }
  setLang('ru');
  assert.equal(getLang(), 'ru');
});

test('i18n: интерполяция параметров и выбор поля объекта', () => {
  setLang('en');
  assert.equal(t('levelTitle', { n: 4 }), 'Level 4');
  assert.equal(loc({ name: 'Кот', nameEn: 'Cat' }, 'name'), 'Cat');
  assert.equal(loc({ name: 'Кот' }, 'name'), 'Кот');
  assert.equal(formatSeconds(5400), '5.4');
  assert.equal(cellUnit(1), 'cell');
  assert.equal(cellUnit(2), 'cells');
  assert.equal(medalLevelName('gold'), 'gold');
  setLang('ru');
  assert.equal(t('levelTitle', { n: 4 }), 'Уровень 4');
  assert.equal(formatSeconds(5400), '5,4');
  assert.equal(cellUnit(1), 'кл');
  assert.equal(medalLevelName('silver'), 'серебро');
});

test('i18n: все английские значения словаря без кириллицы', () => {
  const source = fs.readFileSync(new URL('../src/i18n.js', import.meta.url), 'utf8');
  const ruBlock = source.slice(source.indexOf('ru: {'), source.indexOf('  en: {'));
  const keys = [...ruBlock.matchAll(/^\s{4}(\w+):/gm)].map((match) => match[1]);
  assert.ok(keys.length > 100);
  setLang('en');
  for (const key of keys) {
    assert.notEqual(t(key), key, `нет английского перевода для ${key}`);
    assertNoCyrillic(t(key), key);
  }
  setLang('ru');
});

test('i18n: подсказки, справка и контент магазина переведены полностью', () => {
  setLang('en');
  for (const tip of TIPS) assertNoCyrillic(tipText(tip), tip.id);
  for (const group of localizedHelpGroups()) {
    assertNoCyrillic(group.title, `группа ${group.id}`);
    for (const item of group.items) {
      assertNoCyrillic(item.title, item.title);
      assertNoCyrillic(item.text, item.title);
    }
  }
  for (const [label, collection] of [
    ['ACHIEVEMENTS', config.ACHIEVEMENTS],
    ['DAILY_TASKS', config.DAILY_TASKS],
    ['SHOP_ITEMS', config.SHOP_ITEMS],
    ['CHARACTERS', Object.values(config.CHARACTERS)],
    ['FIELDS', Object.values(config.FIELDS)],
    ['MODES', Object.values(config.MODES)],
    ['BOSS_KINDS', Object.values(config.BOSS_KINDS)],
    ['BOSS_VOICES', Object.values(config.BOSS_VOICES)],
    ['BOSS_DIFFICULTIES', Object.values(config.BOSS_DIFFICULTIES)],
    ['BOSS_MEDALS', Object.values(config.BOSS_MEDALS)],
    ['SEASONS', Object.values(config.SEASONS)],
    ['FIELD_THEMES', Object.values(config.FIELD_THEMES)],
    ['FIELD_FRAMES', Object.values(config.FIELD_FRAMES)],
  ]) {
    for (const entry of collection) {
      for (const [field, value] of Object.entries(entry)) {
        if (typeof value !== 'string' || !CYRILLIC.test(value)) continue;
        const en = entry[`${field}En`];
        assert.equal(typeof en, 'string', `${label}.${field}: нет английского поля`);
        assert.ok(en.trim().length > 0, `${label}.${field}En: пустая строка`);
        assertNoCyrillic(en, `${label}.${field}En`);
      }
    }
  }
  for (const item of config.SHOP_ITEMS) {
    assertNoCyrillic(loc(item, 'name'), item.id);
    assertNoCyrillic(loc(item, 'desc'), item.id);
  }
  for (const achievement of config.ACHIEVEMENTS) {
    assertNoCyrillic(loc(achievement, 'name'), achievement.id);
    assertNoCyrillic(loc(achievement, 'desc'), achievement.id);
  }
  setLang('ru');
});

test('i18n: меню, настройки, магазин и справка переключаются на английский', () => {
  const g = uiFixture();
  setLang('en');
  const waiting = overlayTemplate(g, 'ready');
  assert.match(waiting, /The cat did not finish/);
  assert.match(waiting, /Unfinished run: "Classic", 40 points/);
  assertNoCyrillic(waiting, 'ready waiting');

  const ready = overlayTemplate({ ...g, savedRun: null }, 'ready');
  assert.match(ready, /The cat is hungry/);
  assert.match(ready, /Shop \(100\)/);
  assertNoCyrillic(ready, 'ready');

  const over = overlayTemplate(g, 'over');
  assert.match(over, /Boss fight: victory/);
  assert.match(over, /You beat the boss "Mouse king"/);
  assert.match(
    over,
    /Reward: \+360 coins \(win \+150, no touches \+100, fight time \+60, kind record \+50\)/,
  );
  assertNoCyrillic(over, 'over');

  const settings = popupTemplate(g, 'settings');
  assert.match(settings, /Settings/);
  assert.match(settings, /Sound and vibration/);
  assert.match(settings, /Screen and language/);
  assert.match(settings, /Bosses/);
  assert.match(settings, /Reduce motion/);
  assert.match(settings, /Reset progress/);
  assertNoCyrillic(settings.replace(/RU|EN/g, ''), 'settings');

  const shop = popupTemplate({ ...g, shopTab: 'characters' }, 'shop');
  assert.match(shop, /Coins: 100/);
  assert.match(shop, /Characters/);
  assert.match(shop, /Cat with a bow/);
  assert.match(shop, /Selected ✓/);
  assert.match(shop, /900 coins/);
  assertNoCyrillic(shop, 'shop');

  const helpHtml = helpHTML();
  assert.match(helpHtml, /How to play|Basics/);
  assert.match(helpHtml, /Collect fish/);
  assertNoCyrillic(helpHtml, 'help');

  for (const type of ['ready', 'paused', 'won', 'time', 'over']) {
    assertNoCyrillic(overlayTemplate(g, type), `overlay ${type}`);
  }
  for (const tab of ['characters', 'cosmetics', 'frames', 'music', 'perks']) {
    assertNoCyrillic(popupTemplate({ ...g, shopTab: tab }, 'shop'), `shop ${tab}`);
  }

  setLang('ru');
  const readyRu = overlayTemplate(g, 'ready');
  assert.match(readyRu, /Кот не доиграл/);
  assert.match(overlayTemplate({ ...g, savedRun: null }, 'ready'), /Кот голоден/);
});

test('i18n: чистые правила отдают английский текст при выбранном языке', async () => {
  const { levelGoalText, levelGoal } = await import('../src/rules.js');
  const { daysWord } = await import('../src/rules.js');
  const { bossRewardParts } = await import('../src/rules.js');
  assert.equal(levelGoalText('fish', 5, 'en'), 'Eat 5 fish.');
  assert.equal(levelGoalText('golden', 1, 'en'), 'Eat 1 golden fish.');
  assert.equal(levelGoalText('special', 1, 'en'), 'Eat 1 treat.');
  assert.equal(levelGoalText('grow', 4, 'en'), 'Grow by 4 cells.');
  assert.match(levelGoalText('maze', 1, 'en'), /Pass the maze/);
  assert.equal(levelGoal(1).textEn, 'Eat 3 fish.');
  assert.equal(levelGoal(1).text, 'Съешь 3 рыбки.');
  assert.equal(daysWord(1, 'en'), 'day');
  assert.equal(daysWord(2, 'en'), 'days');
  assert.deepEqual(bossRewardParts({ win: 150, noHit: 100, time: 60 }, 'en'), [
    'win +150',
    'no touches +100',
    'fight time +60',
  ]);
});

test('i18n: ключи из index.html не содержат пустых строк', () => {
  const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.doesNotMatch(html, /data-i18n=""/);
  assert.doesNotMatch(html, /data-i18n-html=""/);
});
