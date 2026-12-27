/* ============================================================
   Longcat Snake — шаблоны окон (старт, пауза, итоги)
   ============================================================ */

import { CHARACTERS, FIELDS, MODES, SHOP_ITEMS } from './config.js';
import { getSummary } from './telemetry.js';
import { dailyValueFor, currentStreak, daysWord } from './rules.js';
import { todayKey } from './storage.js';
import {
  getMasterVolume,
  getMusicVolume,
  getSfxVolume,
  isSoundOn,
  isMusicOn,
  isVibrationOn,
} from './audio.js';
import { t, getLang } from './i18n.js';

const PAW_SVG = `<svg class="paw-icon" viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="15.6" rx="5.3" ry="4.4"/><ellipse cx="5.1" cy="10.2" rx="2.2" ry="2.9" transform="rotate(-22 5.1 10.2)"/><ellipse cx="9.3" cy="5.9" rx="2.2" ry="3" transform="rotate(-7 9.3 5.9)"/><ellipse cx="14.7" cy="5.9" rx="2.2" ry="3" transform="rotate(7 14.7 5.9)"/><ellipse cx="18.9" cy="10.2" rx="2.2" ry="2.9" transform="rotate(22 18.9 10.2)"/></svg>`;

function volumeHTML() {
  const master = Math.round(getMasterVolume() * 100);
  const music = Math.round(getMusicVolume() * 100);
  const sfx = Math.round(getSfxVolume() * 100);
  return `
    <div class="volume-panel">
      <span class="picker-label">Громкость</span>
      <label class="volume-row">Общая <input type="range" min="0" max="100" value="${master}" data-volume="master" class="volume-slider"></label>
      <label class="volume-row">Музыка <input type="range" min="0" max="100" value="${music}" data-volume="music" class="volume-slider"></label>
      <label class="volume-row">Звуки <input type="range" min="0" max="100" value="${sfx}" data-volume="sfx" class="volume-slider"></label>
    </div>`;
}

function settingsHTML(g) {
  const contrast = document.body.classList.contains('theme-contrast');
  const dailyProgressValue = g.dailyDone
    ? g.dailyTask.target
    : (g.state === 'running' || g.state === 'paused')
      ? Math.min(g.dailyTask.target, dailyValueFor(g.dailyTask, {
          score: g.score,
          eaten: g.eaten,
          length: g.segments.length,
          goldenEaten: g.goldenEaten,
          specialEaten: g.specialEaten,
          runTime: g.runTime,
        }))
      : 0;
  const dailyStreakValue = currentStreak(g.streak, todayKey());
  const lang = getLang();
  const summary = getSummary();
  return `
    <div class="overlay-kicker">Настройки</div>
    <h2 class="overlay-title" id="popupTitle">Настройки</h2>
    ${g.state === 'paused' ? '<p class="overlay-hint">Идёт забег: режим, поле и управление можно сменить после него.</p>' : ''}
    <div class="settings-body">
      ${modePickerHTML(g)}
      <div class="settings-section">
        <span class="picker-label">Звук и вибрация</span>
        <div class="toggle-grid">
          <label class="toggle-row"><input type="checkbox" data-toggle="sound" ${isSoundOn() ? 'checked' : ''}> Звук</label>
          <label class="toggle-row"><input type="checkbox" data-toggle="music" ${isMusicOn() ? 'checked' : ''}> Музыка</label>
          <label class="toggle-row"><input type="checkbox" data-toggle="vibration" ${isVibrationOn() ? 'checked' : ''}> Вибрация</label>
        </div>
        ${volumeHTML()}
      </div>
      <div class="settings-section">
        <span class="picker-label">Экран и язык</span>
        <div class="toggle-grid">
          <label class="toggle-row"><input type="checkbox" data-reduce-motion ${g.reduceMotionPref ? 'checked' : ''}> Меньше движения</label>
          <label class="toggle-row"><input type="checkbox" data-toggle="contrast" ${contrast ? 'checked' : ''}> Контрастная тема</label>
        </div>
        <div class="mode-row" role="group" aria-label="Язык">
          <button class="mode-btn${lang === 'ru' ? ' is-active' : ''}" type="button" data-lang-choice="ru" aria-pressed="${lang === 'ru'}">RU</button>
          <button class="mode-btn${lang === 'en' ? ' is-active' : ''}" type="button" data-lang-choice="en" aria-pressed="${lang === 'en'}">EN</button>
        </div>
      </div>
      <div class="settings-section">
        <span class="picker-label">Задача дня</span>
        <p class="mode-hint">${g.dailyTask.text}</p>
        <p class="mode-hint">Прогресс: ${dailyProgressValue} / ${g.dailyTask.target}${g.dailyDone ? ' ✓' : ''}</p>
        <p class="mode-hint">Серия: ${dailyStreakValue} ${daysWord(dailyStreakValue)}</p>
      </div>
      <div class="settings-section">
        <span class="picker-label">Данные</span>
        <p class="mode-hint">Телеметрия: ${summary.runs} забегов, средний счёт ${summary.avgScore}.</p>
        <button class="btn btn--ghost btn--compact" type="button" data-action="export-telemetry">Экспорт телеметрии</button>
      </div>
    </div>
    <button class="btn btn--ghost" type="button" data-action="close-popup">Готово</button>
    <p class="overlay-hint">Esc — закрыть</p>`;
}

function shopHTML(g) {
  const items = SHOP_ITEMS.map((item) => {
    const owned = g.owned.includes(item.id);
    const active = g.activeCosmetic === item.id;
    const selectedCharacter = item.character && g.character === item.id;
    let action;
    if (!owned) {
      action = `<button class="btn btn--primary" type="button" data-buy="${item.id}" ${g.coins < item.cost ? 'disabled' : ''}>${item.cost} монет</button>`;
    } else if (item.character) {
      action = selectedCharacter
        ? '<span class="shop-owned">Выбран ✓</span>'
        : `<button class="btn btn--primary" type="button" data-select-character="${item.id}">Выбрать</button>`;
    } else if (item.perk) {
      action = '<span class="shop-owned">Куплено ✓</span>';
    } else if (active) {
      action = `<button class="btn btn--ghost" type="button" data-equip="${item.id}">Активно ✓</button>`;
    } else {
      action = `<button class="btn btn--primary" type="button" data-equip="${item.id}">Надеть</button>`;
    }
    const preview = item.character
      ? '<span class="shop-preview shop-preview--perk">герой</span>'
      : item.perk
        ? '<span class="shop-preview shop-preview--perk">бонус</span>'
        : `<span class="shop-preview shop-preview--${item.preview || 'default'}" aria-hidden="true"></span>`;
    return `
      <div class="shop-item${active ? ' is-active' : ''}">
        <div class="shop-item__info">
          <div class="shop-item__head"><strong>${item.name}</strong>${preview}</div>
          <span>${item.desc}</span>
        </div>
        ${action}
      </div>`;
  }).join('');
  return `
    <div class="overlay-kicker">Магазин</div>
    <h2 class="overlay-title" id="popupTitle">Магазин</h2>
    <p class="overlay-text">Монет: ${g.coins}. Покупай украшения для кота.</p>
    <div class="shop-list">${items}</div>
    <button class="btn btn--ghost" type="button" data-action="close-popup">Закрыть</button>
    <p class="overlay-hint">Esc — закрыть</p>`;
}

export function popupTemplate(g, type) {
  return type === 'settings' ? settingsHTML(g) : shopHTML(g);
}

export function modePickerHTML(g) {
  const charPills = Object.entries(CHARACTERS)
    .filter(([key]) => key === 'cat' || g.owned.includes(key))
    .map(
      ([key, c]) =>
        `<button class="mode-btn${key === g.character ? ' is-active' : ''}" type="button" data-character="${key}" aria-pressed="${key === g.character}">${c.name}</button>`,
    )
    .join('');
  const pills = Object.entries(MODES)
    .map(
      ([key, m]) =>
        `<button class="mode-btn${key === g.mode ? ' is-active' : ''}" type="button" data-mode="${key}" aria-pressed="${key === g.mode}">${m.name}</button>`,
    )
    .join('');
  const fieldPills = Object.entries(FIELDS)
    .map(
      ([key, f]) =>
        `<button class="mode-btn${key === g.field ? ' is-active' : ''}" type="button" data-field="${key}" aria-pressed="${key === g.field}">${f.name}</button>`,
    )
    .join('');
  return `
    <div class="mode-picker">
      <span class="picker-label">Режим</span>
      <div class="mode-row" role="group" aria-label="Режим игры">${pills}</div>
      <p class="mode-hint">${MODES[g.mode].hint}</p>
      <span class="picker-label picker-label--field">Поле</span>
      <div class="mode-row" role="group" aria-label="Размер поля">${fieldPills}</div>
      <p class="mode-hint field-hint">${FIELDS[g.field].hint}</p>
      <span class="picker-label picker-label--char">Персонаж</span>
      <div class="mode-row" role="group" aria-label="Персонаж">${charPills}</div>
      <p class="mode-hint char-hint">${CHARACTERS[g.character].hint}</p>
      <div class="bow-picker"${g.character === 'cat' ? '' : ' hidden'}>
        <span class="picker-label picker-label--bow">Бантик</span>
        <div class="mode-row" role="group" aria-label="Бантик">
          <button class="mode-btn${g.bow ? '' : ' is-active'}" type="button" data-bow="off" aria-pressed="${!g.bow}">Без бантика</button>
          <button class="mode-btn${g.bow ? ' is-active' : ''}" type="button" data-bow="on" aria-pressed="${g.bow}">С бантиком</button>
        </div>
      </div>
      <span class="picker-label picker-label--control">Управление</span>
      <div class="mode-row" role="group" aria-label="Управление">
        <button class="mode-btn${g.controlMode === 'joystick' ? ' is-active' : ''}" type="button" data-control="joystick" aria-pressed="${g.controlMode === 'joystick'}">Джойстик</button>
        <button class="mode-btn${g.controlMode === 'swipe' ? ' is-active' : ''}" type="button" data-control="swipe" aria-pressed="${g.controlMode === 'swipe'}">Свайпы</button>
        <button class="mode-btn${g.controlMode === 'buttons' ? ' is-active' : ''}" type="button" data-control="buttons" aria-pressed="${g.controlMode === 'buttons'}">Кнопки</button>
      </div>
    </div>`;
}

export function syncModePicker(root, g) {
  root.querySelectorAll('[data-mode]').forEach((btn) => {
    const on = btn.dataset.mode === g.mode;
    btn.classList.toggle('is-active', on);
    btn.setAttribute('aria-pressed', String(on));
  });
  root.querySelectorAll('[data-field]').forEach((btn) => {
    const on = btn.dataset.field === g.field;
    btn.classList.toggle('is-active', on);
    btn.setAttribute('aria-pressed', String(on));
  });
  const hint = root.querySelector('.mode-hint:not(.field-hint)');
  if (hint) hint.textContent = MODES[g.mode].hint;
  const fieldHint = root.querySelector('.field-hint');
  if (fieldHint) fieldHint.textContent = FIELDS[g.field].hint;
  root.querySelectorAll('[data-character]').forEach((btn) => {
    const on = btn.dataset.character === g.character;
    btn.classList.toggle('is-active', on);
    btn.setAttribute('aria-pressed', String(on));
  });
  const charHint = root.querySelector('.char-hint');
  if (charHint) charHint.textContent = CHARACTERS[g.character].hint;
  const bowPicker = root.querySelector('.bow-picker');
  if (bowPicker) {
    bowPicker.hidden = g.character !== 'cat';
    bowPicker.querySelectorAll('[data-bow]').forEach((btn) => {
      const on = (btn.dataset.bow === 'on') === Boolean(g.bow);
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', String(on));
    });
  }
  root.querySelectorAll('[data-control]').forEach((btn) => {
    const on = btn.dataset.control === g.controlMode;
    btn.classList.toggle('is-active', on);
    btn.setAttribute('aria-pressed', String(on));
  });
}

export function overlayTemplate(g, type, data = {}) {
  const chips = `
    <div class="result-row">
      <div class="result-chip"><span>Счёт</span><strong>${g.score}</strong></div>
      <div class="result-chip"><span>Длина</span><strong>${g.segments.length}</strong></div>
      <div class="result-chip"><span>Рыбок</span><strong>${g.eaten}</strong></div>
      <div class="result-chip"><span>Уровень</span><strong>${g.level}</strong></div>
    </div>`;

  if (type === 'ready') {
    if (g.savedRun) {
      return `
        <div class="overlay-kicker">${PAW_SVG}Забег ждёт</div>
        <h2 class="overlay-title" id="overlayTitle">Кот не доиграл</h2>
        <p class="overlay-text">Незавершённый забег: «${MODES[g.savedRun.mode].name}», ${g.savedRun.score} очков. Продолжи с того же места или начни новый.</p>
        <div class="overlay-motivation">
          <p class="overlay-text overlay-motivation__record">Лучший счёт: ${g.best} очков. Рекорды: классика ${g.bests.classic}, без спешки ${g.bests.relax}, на время ${g.bests.timed}; самая длинная кошка ${g.records.longest}; рыбок за забег ${g.records.mostEaten}.</p>
          <p class="overlay-text overlay-motivation__daily">Задача дня: ${g.dailyTask.text} — ${g.dailyDone ? 'выполнено' : `0 / ${g.dailyTask.target}`}. Серия: ${currentStreak(g.streak, todayKey())} ${daysWord(currentStreak(g.streak, todayKey()))}.</p>
        </div>
        <button class="btn btn--primary" type="button" data-action="continue">Продолжить</button>
        <div class="overlay-actions">
          <button class="btn btn--ghost" type="button" data-action="open-settings">Настройки</button>
          <button class="btn btn--ghost" type="button" data-action="open-shop">Магазин (${g.coins})</button>
          <button class="btn btn--ghost" type="button" data-action="start">${t('newGame')}</button>
        </div>
        <p class="overlay-hint">Enter — продолжить</p>`;
    }
    return `
      <div class="overlay-kicker">${PAW_SVG}Мяу! Пора перекусить</div>
      <h2 class="overlay-title" id="overlayTitle">Кот голоден</h2>
      <p class="overlay-text">Собирай рыбок, расти и не врезайся в стены, вещи или хвост. На каждом уровне — новая цель. Подробности — в разделе «Как играть».</p>
      <div class="overlay-motivation">
        <p class="overlay-text overlay-motivation__record">Лучший счёт: ${g.best} очков. Рекорды: классика ${g.bests.classic}, без спешки ${g.bests.relax}, на время ${g.bests.timed}; самая длинная кошка ${g.records.longest}; рыбок за забег ${g.records.mostEaten}.</p>
        <p class="overlay-text overlay-motivation__daily">Задача дня: ${g.dailyTask.text} — ${g.dailyDone ? 'выполнено' : `0 / ${g.dailyTask.target}`}. Серия: ${currentStreak(g.streak, todayKey())} ${daysWord(currentStreak(g.streak, todayKey()))}.</p>
      </div>
      <button class="btn btn--primary" type="button" data-action="start">${t('play')} <span aria-hidden="true">→</span></button>
      <div class="overlay-actions">
        <button class="btn btn--ghost" type="button" data-action="open-settings">Настройки</button>
        <button class="btn btn--ghost" type="button" data-action="open-shop">Магазин (${g.coins})</button>
      </div>
      <p class="overlay-hint">или нажми Enter</p>`;
  }

  if (type === 'paused') {
    return `
      <div class="overlay-kicker">Перерыв</div>
      <h2 class="overlay-title" id="overlayTitle">Кот отдыхает</h2>
      <p class="overlay-text">Длинный кот решил прилечь. Рыбки подождут.</p>
      <div class="overlay-actions">
        <button class="btn btn--primary" type="button" data-action="resume">Продолжить</button>
        <button class="btn btn--ghost" type="button" data-action="open-shop">Магазин (${g.coins})</button>
        <button class="btn btn--ghost" type="button" data-action="open-settings">Настройки</button>
        <button class="btn btn--ghost" type="button" data-action="restart">Начать заново</button>
      </div>
      <p class="overlay-hint">Пробел или P — продолжить</p>`;
  }

  if (type === 'won') {
    return `
      <div class="overlay-kicker">${PAW_SVG}Идеально!</div>
      <h2 class="overlay-title" id="overlayTitle">Кот занял всё поле!</h2>
      <p class="overlay-text">Всё поле в коте. Дальше расти уже некуда — только любоваться.</p>
      ${chips}
      <div class="overlay-actions">
        <button class="btn btn--primary" type="button" data-action="restart">Ещё раз</button>
        <button class="btn btn--ghost" type="button" data-action="open-shop">Магазин (${g.coins})</button>
        <button class="btn btn--ghost" type="button" data-action="open-settings">Настройки</button>
        <button class="btn btn--ghost" type="button" data-action="share">Поделиться</button>
      </div>
      <p class="overlay-hint">Enter — сыграть снова</p>`;
  }

  const recordText = data.isRecord
    ? 'Новый рекорд! Длинный кот гордится тобой.'
    : 'Ничего страшного — длинный кот всегда готов к новому забегу.';

  if (type === 'time') {
    return `
      <div class="overlay-kicker">Забег на время</div>
      <h2 class="overlay-title" id="overlayTitle">Время вышло!</h2>
      <p class="overlay-text">${recordText}</p>
      ${chips}
      <div class="overlay-actions">
        <button class="btn btn--primary" type="button" data-action="restart">Ещё раз</button>
        <button class="btn btn--ghost" type="button" data-action="open-shop">Магазин (${g.coins})</button>
        <button class="btn btn--ghost" type="button" data-action="open-settings">Настройки</button>
        <button class="btn btn--ghost" type="button" data-action="share">Поделиться</button>
      </div>
      <p class="overlay-hint">Enter — сыграть снова</p>`;
  }

  return `
    <div class="overlay-kicker">Забег окончен</div>
    <h2 class="overlay-title" id="overlayTitle">Кот запутался!</h2>
    <p class="overlay-text">${recordText}</p>
    ${chips}
    <div class="overlay-actions">
      <button class="btn btn--primary" type="button" data-action="restart">Ещё раз</button>
      <button class="btn btn--ghost" type="button" data-action="open-shop">Магазин (${g.coins})</button>
      <button class="btn btn--ghost" type="button" data-action="open-settings">Настройки</button>
      <button class="btn btn--ghost" type="button" data-action="share">Поделиться</button>
    </div>
    <p class="overlay-hint">Enter — сыграть снова</p>`;
}
