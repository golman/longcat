/* ============================================================
   Longcat Snake — шаблоны окон (старт, пауза, итоги)
   ============================================================ */

import {
  BOSS_DIFFICULTIES,
  BOSS_KINDS,
  BOSS_MEDALS,
  BOSS_MEDAL_LEVELS,
  BOSS_VOICES,
  BOSS_WIN_AT,
  FIELDS,
  MODES,
  SEASONS,
  SHOP_ITEMS,
} from './config.js';
import { bossRewardParts } from './rules.js';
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

/** Строка статистики боя: дистанция, ярость, счёт и время боя, рекорд вида. */
function bossStatsLine(g, kind) {
  const best = Number((g.bossBests || {})[kind]) || 0;
  const distance =
    g.bossMinDistance === null || g.bossMinDistance === undefined ? '—' : `${g.bossMinDistance} кл`;
  const rage = ((Number(g.bossRageMs) || 0) / 1000).toFixed(1).replace('.', ',');
  const fightScore = Math.max(0, Math.floor(Number(g.bossScore) || 0));
  const fightTime = ((Number(g.bossTimeMs) || 0) / 1000).toFixed(1).replace('.', ',');
  const bestText = g.bossBestNew ? `${best} — новый рекорд вида` : `${best}`;
  return `<p class="overlay-text">Минимальная дистанция до босса: ${distance}. Время ярости: ${rage} с. Счёт боя: ${fightScore}. Время боя: ${fightTime} с. Лучший результат вида: ${bestText}.</p>`;
}

/** Итог последнего боя с боссом: победа или поражение, награды, значок и статистика. */
function bossSummaryHTML(g) {
  const kindId = (g.boss && g.boss.kind) || g.bossBestKind;
  if (!kindId) return '';
  const kind = BOSS_KINDS.find((b) => b.id === kindId) || BOSS_KINDS[0];
  const active = Boolean(g.boss);
  const won = !active && Boolean(g.bossWon);
  const eaten = Math.max(0, Math.floor(Number(g.bossEaten) || 0));
  const rewards = g.bossRewards && typeof g.bossRewards === 'object' ? g.bossRewards : null;
  const lines = [];
  if (won) {
    lines.push(
      `<p class="overlay-text"><strong>Бой с боссом: победа.</strong> Ты победил босса «${escapeHtml(kind.name)}»: съел ${BOSS_WIN_AT} рыбок и ушёл от погони.</p>`,
    );
    if (rewards && rewards.total > 0) {
      lines.push(
        `<p class="overlay-text">Награда: +${rewards.total} монет (${escapeHtml(bossRewardParts(rewards).join(', '))}).</p>`,
      );
    }
    const medal = BOSS_MEDALS[kindId];
    if (medal && g.bossMedalLevel) {
      const levelName = (
        BOSS_MEDAL_LEVELS[g.bossMedalLevel] || BOSS_MEDAL_LEVELS.silver
      ).toLowerCase();
      if (g.bossMedalNew) {
        lines.push(
          `<p class="overlay-text">Значок «${escapeHtml(medal.name)}» (${levelName}) — новый! Он останется в коллекции.</p>`,
        );
      } else if (g.bossMedalUpgrade) {
        lines.push(
          `<p class="overlay-text">Значок «${escapeHtml(medal.name)}» теперь ${levelName}!</p>`,
        );
      } else {
        lines.push(
          `<p class="overlay-text">Значок «${escapeHtml(medal.name)}» (${levelName}) уже в коллекции.</p>`,
        );
      }
    }
    const voice = BOSS_VOICES[kindId];
    if (voice && voice.defeat)
      lines.push(`<p class="overlay-text">${escapeHtml(voice.defeat)}</p>`);
  } else {
    lines.push(
      `<p class="overlay-text"><strong>Бой с боссом: поражение.</strong> Не победил босса «${escapeHtml(kind.name)}»: съел ${eaten} из ${BOSS_WIN_AT} рыбок.</p>`,
    );
    if (rewards && rewards.effort > 0) {
      lines.push(
        `<p class="overlay-text">Утешительный приз: +${rewards.effort} монет за ${eaten} рыбок.</p>`,
      );
    }
    if (rewards && rewards.record > 0) {
      lines.push(`<p class="overlay-text">Рекорд вида: +${rewards.record} монет.</p>`);
    }
  }
  lines.push(bossStatsLine(g, kindId));
  return lines.join('');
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
        <span class="picker-label">Тема</span>
        <div class="mode-row" role="group" aria-label="Тема">
          ${['auto', 'light', 'dark']
            .map(
              (id) =>
                `<button class="mode-btn${g.themeMode === id ? ' is-active' : ''}" type="button" data-theme="${id}" aria-pressed="${g.themeMode === id}">${id === 'auto' ? 'Авто' : id === 'light' ? 'Светлая' : 'Тёмная'}</button>`,
            )
            .join('')}
        </div>
        <span class="picker-label">Боссы</span>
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
    const active = item.frame ? g.activeFrame === item.id : g.activeCosmetic === item.id;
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
    const preview =
      item.character || item.perk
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
    {
      id: 'characters',
      title: 'Персонажи',
      html:
        defaultCharacter +
        SHOP_ITEMS.filter((i) => i.character)
          .map(renderItem)
          .join(''),
    },
    {
      id: 'cosmetics',
      title: 'Украшения',
      html: SHOP_ITEMS.filter((i) => !i.character && !i.perk && !i.frame)
        .map(renderItem)
        .join(''),
    },
    {
      id: 'frames',
      title: 'Рамки',
      html: SHOP_ITEMS.filter((i) => i.frame)
        .map(renderItem)
        .join(''),
    },
    {
      id: 'perks',
      title: 'Бонусы',
      html: SHOP_ITEMS.filter((i) => i.perk)
        .map(renderItem)
        .join(''),
    },
  ];
  const activeTab = tabs.find((t) => t.id === g.shopTab) || tabs[0];
  const tabButtons = tabs
    .map(
      (t) => `
      <button class="shop-tab${t.id === activeTab.id ? ' is-active' : ''}" type="button" role="tab" data-shop-tab="${t.id}" aria-selected="${t.id === activeTab.id}" tabindex="${t.id === activeTab.id ? '0' : '-1'}">${escapeHtml(t.title)}</button>`,
    )
    .join('');
  return `
    <div class="overlay-kicker">Магазин</div>
    <h2 class="overlay-title" id="popupTitle">Магазин</h2>
    <p class="overlay-text">Монет: ${g.coins}. Покупай украшения для кота, темы и рамки поля.${SEASONS[g.season] ? ` Тема поля сейчас: ${escapeHtml(SEASONS[g.season].name)}.` : ''}</p>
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
    return `
      <div class="overlay-kicker">${PAW_SVG}Идеально!</div>
      <h2 class="overlay-title" id="overlayTitle">Кот занял всё поле!</h2>
      <p class="overlay-text">Всё поле в коте. Дальше расти уже некуда — только любоваться.</p>
      ${bossSummaryHTML(g)}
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
      ${bossSummaryHTML(g)}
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
    ${bossSummaryHTML(g)}
    ${chips}
    <div class="overlay-actions">
      <button class="btn btn--primary" type="button" data-action="restart">Ещё раз</button>
      <button class="btn btn--ghost" type="button" data-action="open-shop">Магазин (${g.coins})</button>
      <button class="btn btn--ghost" type="button" data-action="open-settings">Настройки</button>
      <button class="btn btn--ghost" type="button" data-action="share">Поделиться</button>
    </div>
    <p class="overlay-hint">Enter — сыграть снова</p>`;
}
