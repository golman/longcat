import test from 'node:test';
import assert from 'node:assert/strict';

import { HELP_GROUPS, HELP_ICONS, helpHTML } from '../src/help.js';

test('каждая группа справки заполнена и имеет картинку', () => {
  assert.ok(HELP_GROUPS.length >= 5);
  const ids = new Set();
  for (const group of HELP_GROUPS) {
    assert.ok(group.id && !ids.has(group.id), `id группы должен быть уникальным: ${group.id}`);
    ids.add(group.id);
    assert.ok(group.title.trim().length > 0);
    assert.ok(HELP_ICONS[group.icon], `нет картинки ${group.icon} для группы ${group.id}`);
    assert.ok(Array.isArray(group.items) && group.items.length > 0);
  }
  assert.equal(HELP_GROUPS.at(-1).id, 'controls');
});

test('каждое правило справки имеет заголовок, текст и картинку', () => {
  for (const group of HELP_GROUPS) {
    for (const item of group.items) {
      assert.ok(item.title.trim().length > 0);
      assert.ok(item.text.trim().length > 0);
      assert.ok(HELP_ICONS[item.icon], `нет картинки ${item.icon} для правила «${item.title}»`);
    }
  }
});

test('справка сохраняет все правила игры', () => {
  const titles = new Set(HELP_GROUPS.flatMap((group) => group.items.map((item) => item.title)));
  for (const title of [
    'Собирай рыбок',
    'Не врезайся',
    'Скорость',
    'Золотая рыбка',
    'Комбо за золотых',
    'Лакомства',
    'Комбо за рыбок',
    'Четыре режима',
    'Размер поля',
    'Персонажи',
    'Задача дня',
    'Серия дней',
    'История забегов',
    'Достижения',
    'Незавершённый забег',
    'Клавиши',
    'Телефон',
    'Музыка и вибрация',
  ]) {
    assert.ok(titles.has(title), `потеряно правило «${title}»`);
  }
});

test('все картинки — это SVG', () => {
  for (const [name, svg] of Object.entries(HELP_ICONS)) {
    assert.match(svg, /^<svg /, `картинка ${name} должна быть SVG`);
    assert.match(svg, /viewBox="0 0 32 32"/);
    assert.match(svg, /aria-hidden="true"/);
  }
});

test('разметка справки сворачивает все группы', () => {
  const html = helpHTML();
  assert.equal((html.match(/<details class="help-group"/g) || []).length, HELP_GROUPS.length);
  assert.equal((html.match(/ open>/g) || []).length, 0);
  assert.match(html, /^<details class="help-group">/);
  assert.equal((html.match(/<summary class="help-summary">/g) || []).length, HELP_GROUPS.length);

  for (const group of HELP_GROUPS) {
    assert.ok(html.includes(group.title), `нет заголовка группы «${group.title}»`);
    for (const item of group.items) {
      assert.ok(html.includes(item.title), `нет правила «${item.title}»`);
      assert.ok(html.includes(item.text), `нет текста правила «${item.title}»`);
    }
  }
  for (const svg of Object.values(HELP_ICONS)) {
    assert.ok(html.includes(svg), 'в разметке не хватает картинки');
  }
});

test('помощник разметки работает со своими группами', () => {
  const html = helpHTML(
    [
      {
        id: 'test',
        title: 'Тест',
        icon: 'fish',
        items: [{ icon: 'fish', title: 'Шаг', text: 'Текст шага' }],
      },
    ],
    { fish: '<svg></svg>' },
  );
  assert.equal(
    html,
    '<details class="help-group"><summary class="help-summary"><span class="help-icon help-icon--group" aria-hidden="true"><svg></svg></span><span class="help-title">Тест</span></summary><ul class="help-items"><li class="help-item"><span class="help-icon" aria-hidden="true"><svg></svg></span><div><strong>Шаг</strong><span>Текст шага</span></div></li></ul></details>',
  );
});
