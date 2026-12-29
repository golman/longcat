/* ============================================================
   Longcat Snake — шаблоны окон (старт, пауза, итоги)
   ============================================================ */

import { BOSS_DIFFICULTIES, BOSS_KINDS, BOSS_MEDALS, BOSS_MEDAL_LEVELS, BOSS_VOICES, BOSS_WIN_COINS, FIELDS, MODES, SHOP_ITEMS } from './config.js';
import { getSummary } from './telemetry.js';
import {
  getMasterVolume,
  getMusicVolume,
  getSfxVolume,
  isSoundOn,
  isMusicOn,
  isVibrationOn,
} from './audio.js';
import { t, getLang } from './i18n.js';
import { escapeHtml } from './escape.js';

const PAW_SVG = `<svg class="paw-icon" viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="15.6" rx="5.3" ry="4.4"/><ellipse cx="5.1" cy="10.2" rx="2.2" ry="2.9" transform="rotate(-22 5.1 10.2)"/><ellipse cx="9.3" cy="5.9" rx="2.2" ry="3" transform="rotate(-7 9.3 5.9)"/><ellipse cx="14.7" cy="5.9" rx="2.2" ry="3" transform="rotate(7 14.7 5.9)"/><ellipse cx="18.9" cy="10.2" rx="2.2" ry="2.9" transform="rotate(22 18.9 10.2)"/></svg>`;

/** Строка статистики забега «Босс»: дистанция, время ярости, рекорд вида. */
function bossStatsLine(g) {
  if (g.mode !== 'boss') return '';
  const kind = (g.boss && g.boss.kind) || g.bossBestKind || 'gray';
  const best = Number((g.bossBests || {})[kind]) || 0;
  const distance = g.bossMinDistance === null || g.bossMinDistance === undefined ? '—' : `${g.bossMinDistance} кл`;
  const rage = ((Number(g.bossRageMs) || 0) / 1000).toFixed(1).replace('.', ',');
  const bestText = g.bossBestNew ? `${best} — новый рекорд вида` : `${best}`;
  return `<p class="overlay-text">Минимальная дистанция до босса: ${distance}. Время ярости: ${rage} с. Лучший результат вида: ${bestText}.</p>`;
}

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
          <label class="toggle-row"><input type="checkbox" data-less-flash ${g.lessFlashPref ? 'checked' : ''}> Меньше вспышек</label>
          <label class="toggle-row"><input type="checkbox" data-toggle="contrast" ${contrast ? 'checked' : ''}> Контрастная тема</label>
        </div>
        <span class="picker-label">Режим «Босс»</span>
        <div class="mode-row" role="group" aria-label="Сложность босса">
          ${Object.entries(BOSS_DIFFICULTIES)
            .map(
              ([id, diff]) =>
                `<button class="mode-btn${g.bossDifficulty === id ? ' is-active' : ''}" type="button" data-boss-diff="${id}" aria-pressed="${g.bossDifficulty === id}">${escapeHtml(diff.name)}</button>`,
            )
            .join('')}
        </div>
        <div class="toggle-grid">
          <label class="toggle-row"><input type="checkbox" data-toggle="bossDaily" ${g.bossDailyPref ? 'checked' : ''}> Босс дня — один вид для всех</label>
        </div>
        <div class="mode-row" role="group" aria-label="Язык">
          <button class="mode-btn${lang === 'ru' ? ' is-active' : ''}" type="button" data-lang-choice="ru" aria-pressed="${lang === 'ru'}">RU</button>
          <button class="mode-btn${lang === 'en' ? ' is-active' : ''}" type="button" data-lang-choice="en" aria-pressed="${lang === 'en'}">EN</button>
        </div>
      </div>
      <div class="settings-section">
        <span class="picker-label">Данные</span>
        <p class="mode-hint">Телеметрия: ${summary.runs} забегов, средний счёт ${summary.avgScore}.</p>
        <button class="btn btn--ghost btn--compact" type="button" data-action="export-telemetry">Экспорт телеметрии</button>
        <button class="btn btn--ghost btn--compact" type="button" data-action="reset-progress">Сбросить прогресс</button>
      </div>
    </div>
    <button class="btn btn--ghost" type="button" data-action="close-popup">Готово</button>
    <p class="overlay-hint">Esc — закрыть</p>`;
}

function shopHTML(g) {
  const renderItem = (item) => {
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
    const preview = item.character || item.perk
      ? ''
      : `<span class="shop-preview shop-preview--${item.preview || 'default'}" aria-hidden="true"></span>`;
    return `
      <div class="shop-item${active ? ' is-active' : ''}">
        <div class="shop-item__info">
          <div class="shop-item__head"><strong>${escapeHtml(item.name)}</strong>${preview}</div>
          <span>${escapeHtml(item.desc)}</span>
        </div>
        ${action}
      </div>`;
  };
  const defaultCharacter = `
    <div class="shop-item${g.character === 'cat' ? ' is-active' : ''}">
      <div class="shop-item__info">
        <div class="shop-item__head"><strong>Кот</strong></div>
        <span>Тот самый длинный кот.</span>
      </div>
      ${g.character === 'cat' ? '<span class="shop-owned">Выбран ✓</span>' : '<button class="btn btn--primary" type="button" data-select-character="cat">Выбрать</button>'}
    </div>`;
  const tabs = [
    { id: 'characters', title: 'Персонажи', html: defaultCharacter + SHOP_ITEMS.filter((i) => i.character).map(renderItem).join('') },
    { id: 'cosmetics', title: 'Украшения', html: SHOP_ITEMS.filter((i) => !i.character && !i.perk).map(renderItem).join('') },
    { id: 'perks', title: 'Бонусы', html: SHOP_ITEMS.filter((i) => i.perk).map(renderItem).join('') },
  ];
  const activeTab = tabs.find((t) => t.id === g.shopTab) || tabs[0];
  const tabButtons = tabs
    .map(
      (t) => `
      <button class="shop-tab${t.id === activeTab.id ? ' is-active' : ''}" type="button" role="tab" data-shop-tab="${t.id}" aria-selected="${t.id === activeTab.id}" tabindex="${t.id === activeTab.id ? '0' : '-1'}">${escapeHtml(t.title)}</button>`
    )
    .join('');
  return `
    <div class="overlay-kicker">Магазин</div>
    <h2 class="overlay-title" id="popupTitle">Магазин</h2>
    <p class="overlay-text">Монет: ${g.coins}. Покупай украшения для кота.</p>
    <div class="shop-tabs" role="tablist">${tabButtons}</div>
    <div class="shop-list">${activeTab.html}</div>
    <button class="btn btn--ghost" type="button" data-action="close-popup">Закрыть</button>
    <p class="overlay-hint">Esc — закрыть</p>`;
}

export function popupTemplate(g, type) {
  return type === 'settings' ? settingsHTML(g) : shopHTML(g);
}

export function modePickerHTML(g) {
  const pills = Object.entries(MODES)
    .map(
      ([key, m]) =>
        `        <button class="mode-btn${key === g.mode ? ' is-active' : ''}" type="button" data-mode="${key}" aria-pressed="${key === g.mode}">${escapeHtml(m.name)}</button>`,
    )
    .join('');
  const fieldPills = Object.entries(FIELDS)
    .map(
      ([key, f]) =>
        `        <button class="mode-btn${key === g.field ? ' is-active' : ''}" type="button" data-field="${key}" aria-pressed="${key === g.field}">${escapeHtml(f.name)}</button>`,
    )
    .join('');
  return `
    <div class="mode-picker">
      <span class="picker-label">Режим</span>
      <div class="mode-row" role="group" aria-label="Режим игры">${pills}</div>
      <p class="mode-hint">${escapeHtml(MODES[g.mode].hint)}</p>
      <span class="picker-label picker-label--field">Поле</span>
      <div class="mode-row" role="group" aria-label="Размер поля">${fieldPills}</div>
      <p class="mode-hint field-hint">${escapeHtml(FIELDS[g.field].hint)}</p>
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
        <p class="overlay-text">Незавершённый забег: «${escapeHtml(MODES[g.savedRun.mode].name)}», ${g.savedRun.score} очков. Продолжи с того же места или начни новый.</p>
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
    if (g.mode === 'boss') {
      const boss = BOSS_KINDS.find((b) => b.id === (g.boss && g.boss.kind)) || BOSS_KINDS[0];
      const rewards = g.bossRewards || { win: BOSS_WIN_COINS, noHit: 0, time: 0, record: 0, effort: 0, total: BOSS_WIN_COINS };
      const parts = [`победа +${rewards.win}`];
      if (rewards.noHit > 0) parts.push(`без касаний +${rewards.noHit}`);
      if (rewards.time > 0) parts.push(`за оставшееся время +${rewards.time}`);
      if (rewards.record > 0) parts.push(`рекорд вида +${rewards.record}`);
      if (rewards.effort > 0) parts.push(`за старание +${rewards.effort}`);
      const voice = BOSS_VOICES[boss.id] || BOSS_VOICES.gray;
      const medal = BOSS_MEDALS[boss.id];
      const levelName = BOSS_MEDAL_LEVELS[g.bossMedalLevel] || BOSS_MEDAL_LEVELS.silver;
      let medalLine = '';
      if (medal) {
        if (g.bossMedalNew) medalLine = `<p class="overlay-text">Значок «${escapeHtml(medal.name)}» (${levelName.toLowerCase()}) — новый! Он останется в коллекции.</p>`;
        else if (g.bossMedalUpgrade) medalLine = `<p class="overlay-text">Значок «${escapeHtml(medal.name)}» теперь ${levelName.toLowerCase()}!</p>`;
        else medalLine = `<p class="overlay-text">Значок «${escapeHtml(medal.name)}» (${levelName.toLowerCase()}) уже в коллекции.</p>`;
      }
      return `
      <div class="overlay-kicker">${PAW_SVG}Победа!</div>
      <h2 class="overlay-title" id="overlayTitle">Босс побеждён!</h2>
      <p class="overlay-text">Ты победил босса «${escapeHtml(boss.name)}»: съел 13 рыбок и ушёл от погони.</p>
      <p class="overlay-text">Награда: +${rewards.total} монет (${parts.join(', ')}).</p>
      ${medalLine}
      <p class="overlay-text">${escapeHtml(voice.defeat)}</p>
      ${bossStatsLine(g)}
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

  const effortLine = g.mode === 'boss' && g.bossRewards && g.bossRewards.effort > 0
    ? `<p class="overlay-text">Утешительный приз: +${g.bossRewards.effort} монет за ${g.eaten} рыбок.</p>`
    : '';
  return `
    <div class="overlay-kicker">Забег окончен</div>
    <h2 class="overlay-title" id="overlayTitle">Кот запутался!</h2>
    <p class="overlay-text">${recordText}</p>
    ${effortLine}
    ${bossStatsLine(g)}
    ${chips}
    <div class="overlay-actions">
      <button class="btn btn--primary" type="button" data-action="restart">Ещё раз</button>
      <button class="btn btn--ghost" type="button" data-action="open-shop">Магазин (${g.coins})</button>
      <button class="btn btn--ghost" type="button" data-action="open-settings">Настройки</button>
      <button class="btn btn--ghost" type="button" data-action="share">Поделиться</button>
    </div>
    <p class="overlay-hint">Enter — сыграть снова</p>`;
}
