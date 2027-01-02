/* ============================================================
   Longcat Snake — шаблоны окон (старт, пауза, итоги)
   ============================================================ */

import {
  BOSS_DIFFICULTIES,
  BOSS_KINDS,
  BOSS_MEDALS,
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
import { t, getLang, loc, formatSeconds, cellUnit, medalLevelName } from './i18n.js';
import { escapeHtml } from './escape.js';

const PAW_SVG = `<svg class="paw-icon" viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="15.6" rx="5.3" ry="4.4"/><ellipse cx="5.1" cy="10.2" rx="2.2" ry="2.9" transform="rotate(-22 5.1 10.2)"/><ellipse cx="9.3" cy="5.9" rx="2.2" ry="3" transform="rotate(-7 9.3 5.9)"/><ellipse cx="14.7" cy="5.9" rx="2.2" ry="3" transform="rotate(7 14.7 5.9)"/><ellipse cx="18.9" cy="10.2" rx="2.2" ry="2.9" transform="rotate(22 18.9 10.2)"/></svg>`;

/** Строка статистики боя: дистанция, ярость, счёт и время боя, рекорд вида. */
function bossStatsLine(g, kind) {
  const best = Number((g.bossBests || {})[kind]) || 0;
  const distance =
    g.bossMinDistance === null || g.bossMinDistance === undefined
      ? '—'
      : `${g.bossMinDistance} ${cellUnit(g.bossMinDistance)}`;
  const rage = formatSeconds(g.bossRageMs);
  const fightScore = Math.max(0, Math.floor(Number(g.bossScore) || 0));
  const fightTime = formatSeconds(g.bossTimeMs);
  const bestText = g.bossBestNew ? `${best}${t('bossNewBestSuffix')}` : `${best}`;
  return `<p class="overlay-text">${escapeHtml(
    t('bossDistanceStats', {
      distance,
      rage,
      score: fightScore,
      time: fightTime,
      best: bestText,
    }),
  )}</p>`;
}

/** Итог последнего боя с боссом: победа или поражение, награды, значок и статистика. */
function bossSummaryHTML(g) {
  const kindId = (g.boss && g.boss.kind) || g.bossBestKind;
  if (!kindId) return '';
  const kind = BOSS_KINDS.find((b) => b.id === kindId) || BOSS_KINDS[0];
  const kindName = escapeHtml(loc(kind, 'name'));
  const active = Boolean(g.boss);
  const won = !active && Boolean(g.bossWon);
  const eaten = Math.max(0, Math.floor(Number(g.bossEaten) || 0));
  const rewards = g.bossRewards && typeof g.bossRewards === 'object' ? g.bossRewards : null;
  const lines = [];
  if (won) {
    lines.push(
      `<p class="overlay-text"><strong>${escapeHtml(t('bossWinStrong'))}</strong> ${t('bossWinText', { name: kindName, n: BOSS_WIN_AT })}</p>`,
    );
    if (rewards && rewards.total > 0) {
      const parts = escapeHtml(bossRewardParts(rewards, getLang()).join(', '));
      lines.push(`<p class="overlay-text">${t('bossReward', { total: rewards.total, parts })}</p>`);
    }
    const medal = BOSS_MEDALS[kindId];
    if (medal && g.bossMedalLevel) {
      const levelName = medalLevelName(g.bossMedalLevel);
      const name = escapeHtml(loc(medal, 'name'));
      if (g.bossMedalNew) {
        lines.push(`<p class="overlay-text">${t('medalNew', { name, level: levelName })}</p>`);
      } else if (g.bossMedalUpgrade) {
        lines.push(`<p class="overlay-text">${t('medalUpgrade', { name, level: levelName })}</p>`);
      } else {
        lines.push(`<p class="overlay-text">${t('medalKept', { name, level: levelName })}</p>`);
      }
    }
    const voice = BOSS_VOICES[kindId];
    if (voice && voice.defeat)
      lines.push(`<p class="overlay-text">${escapeHtml(loc(voice, 'defeat'))}</p>`);
  } else {
    lines.push(
      `<p class="overlay-text"><strong>${escapeHtml(t('bossLoseStrong'))}</strong> ${t('bossLoseText', { name: kindName, eaten, n: BOSS_WIN_AT })}</p>`,
    );
    if (rewards && rewards.effort > 0) {
      lines.push(
        `<p class="overlay-text">${t('bossEffort', { coins: rewards.effort, eaten })}</p>`,
      );
    }
    if (rewards && rewards.record > 0) {
      lines.push(`<p class="overlay-text">${t('bossRecordBonus', { coins: rewards.record })}</p>`);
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
      <span class="picker-label">${escapeHtml(t('volume'))}</span>
      <label class="volume-row">${escapeHtml(t('volumeMaster'))} <input type="range" min="0" max="100" value="${master}" data-volume="master" class="volume-slider"></label>
      <label class="volume-row">${escapeHtml(t('music'))} <input type="range" min="0" max="100" value="${music}" data-volume="music" class="volume-slider"></label>
      <label class="volume-row">${escapeHtml(t('volumeSfx'))} <input type="range" min="0" max="100" value="${sfx}" data-volume="sfx" class="volume-slider"></label>
    </div>`;
}

function settingsHTML(g) {
  const contrast = document.body.classList.contains('theme-contrast');
  const lang = getLang();
  const summary = getSummary();
  return `
    <div class="overlay-kicker">${escapeHtml(t('settings'))}</div>
    <h2 class="overlay-title" id="popupTitle">${escapeHtml(t('settings'))}</h2>
    ${g.state === 'paused' ? `<p class="overlay-hint">${escapeHtml(t('settingsPausedHint'))}</p>` : ''}
    <div class="settings-body">
      ${modePickerHTML(g)}
      <div class="settings-section">
        <span class="picker-label">${escapeHtml(t('sectionSound'))}</span>
        <div class="toggle-grid">
          <label class="toggle-row"><input type="checkbox" data-toggle="sound" ${isSoundOn() ? 'checked' : ''}> ${escapeHtml(t('sound'))}</label>
          <label class="toggle-row"><input type="checkbox" data-toggle="music" ${isMusicOn() ? 'checked' : ''}> ${escapeHtml(t('music'))}</label>
          <label class="toggle-row"><input type="checkbox" data-toggle="vibration" ${isVibrationOn() ? 'checked' : ''}> ${escapeHtml(t('vibrate'))}</label>
        </div>
        ${volumeHTML()}
      </div>
      <div class="settings-section">
        <span class="picker-label">${escapeHtml(t('sectionScreen'))}</span>
        <div class="toggle-grid">
          <label class="toggle-row"><input type="checkbox" data-reduce-motion ${g.reduceMotionPref ? 'checked' : ''}> ${escapeHtml(t('reduceMotion'))}</label>
          <label class="toggle-row"><input type="checkbox" data-less-flash ${g.lessFlashPref ? 'checked' : ''}> ${escapeHtml(t('lessFlash'))}</label>
          <label class="toggle-row"><input type="checkbox" data-toggle="contrast" ${contrast ? 'checked' : ''}> ${escapeHtml(t('contrast'))}</label>
        </div>
        <span class="picker-label">${escapeHtml(t('theme'))}</span>
        <div class="mode-row" role="group" aria-label="${escapeHtml(t('themeGroup'))}">
          ${['auto', 'light', 'dark']
            .map(
              (id) =>
                `<button class="mode-btn${g.themeMode === id ? ' is-active' : ''}" type="button" data-theme="${id}" aria-pressed="${g.themeMode === id}">${escapeHtml(t(id === 'auto' ? 'themeAuto' : id === 'light' ? 'themeLight' : 'themeDark'))}</button>`,
            )
            .join('')}
        </div>
        <span class="picker-label">${escapeHtml(t('bosses'))}</span>
        <div class="mode-row" role="group" aria-label="${escapeHtml(t('bossDifficultyGroup'))}">
          ${Object.entries(BOSS_DIFFICULTIES)
            .map(
              ([id, diff]) =>
                `<button class="mode-btn${g.bossDifficulty === id ? ' is-active' : ''}" type="button" data-boss-diff="${id}" aria-pressed="${g.bossDifficulty === id}">${escapeHtml(loc(diff, 'name'))}</button>`,
            )
            .join('')}
        </div>
        <div class="toggle-grid">
          <label class="toggle-row"><input type="checkbox" data-toggle="bossDaily" ${g.bossDailyPref ? 'checked' : ''}> ${escapeHtml(t('bossDaily'))}</label>
        </div>
        <div class="mode-row" role="group" aria-label="${escapeHtml(t('languageGroup'))}">
          <button class="mode-btn${lang === 'ru' ? ' is-active' : ''}" type="button" data-lang-choice="ru" aria-pressed="${lang === 'ru'}">RU</button>
          <button class="mode-btn${lang === 'en' ? ' is-active' : ''}" type="button" data-lang-choice="en" aria-pressed="${lang === 'en'}">EN</button>
        </div>
      </div>
      <div class="settings-section">
        <span class="picker-label">${escapeHtml(t('data'))}</span>
        <p class="mode-hint">${escapeHtml(t('telemetrySummary', { runs: summary.runs, avg: summary.avgScore }))}</p>
        <button class="btn btn--ghost btn--compact" type="button" data-action="export-telemetry">${escapeHtml(t('exportTelemetry'))}</button>
        <button class="btn btn--ghost btn--compact" type="button" data-action="reset-progress">${escapeHtml(t('resetProgress'))}</button>
      </div>
    </div>
    <button class="btn btn--ghost" type="button" data-action="close-popup">${escapeHtml(t('doneButton'))}</button>
    <p class="overlay-hint">${escapeHtml(t('escClose'))}</p>`;
}

function isItemActive(g, item) {
  if (item.frame) return g.activeFrame === item.id;
  if (item.music) return g.activeMusic === item.id;
  return g.activeCosmetic === item.id;
}

function shopHTML(g) {
  const listenButton = (id, name) => {
    const playing = g.musicPreview === id;
    const label = t(playing ? 'stopNamed' : 'listenNamed', { name });
    return `<button class="btn btn--ghost btn--compact" type="button" data-preview-music="${id}" aria-label="${escapeHtml(label)}" aria-pressed="${playing}">${escapeHtml(t(playing ? 'musicStop' : 'musicListen'))}</button>`;
  };
  const renderItem = (item) => {
    const name = loc(item, 'name');
    const owned = g.owned.includes(item.id);
    const active = isItemActive(g, item);
    const selectedCharacter = item.character && g.character === item.id;
    const missing = owned ? 0 : Math.max(0, item.cost - g.coins);
    const hint = missing
      ? `<span class="shop-hint" id="shopHint-${item.id}">${escapeHtml(t('buyNotEnough', { coins: missing }))}</span>`
      : '';
    let action;
    if (!owned) {
      action = `<button class="btn btn--primary" type="button" data-buy="${item.id}" aria-label="${escapeHtml(t('buyNamed', { name, cost: item.cost }))}" ${missing ? `aria-disabled="true" aria-describedby="shopHint-${item.id}"` : ''}>${escapeHtml(t('buyFor', { cost: item.cost }))}</button>`;
    } else if (item.character) {
      action = selectedCharacter
        ? `<span class="shop-owned" tabindex="-1">${escapeHtml(t('selected'))}</span>`
        : `<button class="btn btn--primary" type="button" data-select-character="${item.id}" aria-label="${escapeHtml(t('chooseNamed', { name }))}">${escapeHtml(t('choose'))}</button>`;
    } else if (item.perk) {
      action = `<span class="shop-owned" tabindex="-1">${escapeHtml(t('owned'))}</span>`;
    } else if (active) {
      action = `<button class="btn btn--ghost" type="button" data-equip="${item.id}" aria-label="${escapeHtml(t('activeNamed', { name }))}">${escapeHtml(t('active'))}</button>`;
    } else {
      action = `<button class="btn btn--primary" type="button" data-equip="${item.id}" aria-label="${escapeHtml(t('equipNamed', { name }))}">${escapeHtml(t('equip'))}</button>`;
    }
    const preview =
      item.character || item.perk || item.music
        ? ''
        : `<span class="shop-preview shop-preview--${item.preview || 'default'}" aria-hidden="true"></span>`;
    const controls = item.music
      ? `<div class="shop-item__actions">${listenButton(item.id, name)}${action}</div>`
      : action;
    return `
      <div class="shop-item${active ? ' is-active' : ''}" data-shop-item="${item.id}">
        <div class="shop-item__info">
          <div class="shop-item__head"><strong>${escapeHtml(loc(item, 'name'))}</strong>${preview}</div>
          <span>${escapeHtml(loc(item, 'desc'))}</span>
          ${hint}
        </div>
        ${controls}
      </div>`;
  };
  const defaultCharacter = `
    <div class="shop-item${g.character === 'cat' ? ' is-active' : ''}" data-shop-item="cat">
      <div class="shop-item__info">
        <div class="shop-item__head"><strong>${escapeHtml(t('defaultCatName'))}</strong></div>
        <span>${escapeHtml(t('defaultCatDesc'))}</span>
      </div>
      ${g.character === 'cat' ? `<span class="shop-owned" tabindex="-1">${escapeHtml(t('selected'))}</span>` : `<button class="btn btn--primary" type="button" data-select-character="cat" aria-label="${escapeHtml(t('chooseNamed', { name: t('defaultCatName') }))}">${escapeHtml(t('choose'))}</button>`}
    </div>`;
  const defaultMusic = `
    <div class="shop-item${g.activeMusic ? '' : ' is-active'}" data-shop-item="default">
      <div class="shop-item__info">
        <div class="shop-item__head"><strong>${escapeHtml(t('defaultMusicName'))}</strong></div>
        <span>${escapeHtml(t('defaultMusicDesc'))}</span>
      </div>
      <div class="shop-item__actions">
        ${listenButton('default', t('defaultMusicName'))}
        ${g.activeMusic ? `<button class="btn btn--primary" type="button" data-select-music="default" aria-label="${escapeHtml(t('chooseNamed', { name: t('defaultMusicName') }))}">${escapeHtml(t('choose'))}</button>` : `<span class="shop-owned" tabindex="-1">${escapeHtml(t('selected'))}</span>`}
      </div>
    </div>`;
  const tabs = [
    {
      id: 'characters',
      title: t('tabCharacters'),
      html:
        defaultCharacter +
        SHOP_ITEMS.filter((i) => i.character)
          .map(renderItem)
          .join(''),
    },
    {
      id: 'cosmetics',
      title: t('tabCosmetics'),
      html: SHOP_ITEMS.filter((i) => !i.character && !i.perk && !i.frame && !i.music)
        .map(renderItem)
        .join(''),
    },
    {
      id: 'frames',
      title: t('tabFrames'),
      html: SHOP_ITEMS.filter((i) => i.frame)
        .map(renderItem)
        .join(''),
    },
    {
      id: 'music',
      title: t('tabMusic'),
      html:
        defaultMusic +
        SHOP_ITEMS.filter((i) => i.music)
          .map(renderItem)
          .join(''),
    },
    {
      id: 'perks',
      title: t('tabPerks'),
      html: SHOP_ITEMS.filter((i) => i.perk)
        .map(renderItem)
        .join(''),
    },
  ];
  const activeTab = tabs.find((tab) => tab.id === g.shopTab) || tabs[0];
  const tabButtons = tabs
    .map(
      (tab) => `
      <button class="shop-tab${tab.id === activeTab.id ? ' is-active' : ''}" type="button" role="tab" id="shopTab-${tab.id}" data-shop-tab="${tab.id}" aria-selected="${tab.id === activeTab.id}" aria-controls="shopPanel" tabindex="${tab.id === activeTab.id ? '0' : '-1'}">${escapeHtml(tab.title)}</button>`,
    )
    .join('');
  const seasonText = SEASONS[g.season]
    ? t('shopSeason', { season: escapeHtml(loc(SEASONS[g.season], 'name')) })
    : '';
  return `
    <div class="overlay-kicker">${escapeHtml(t('shop'))}</div>
    <h2 class="overlay-title" id="popupTitle">${escapeHtml(t('shop'))}</h2>
    <p class="overlay-text">${t('shopIntro', { coins: g.coins, season: seasonText })}</p>
    <div class="shop-tabs" role="tablist" aria-label="${escapeHtml(t('shopTabs'))}">${tabButtons}</div>
    <div class="shop-list" role="tabpanel" id="shopPanel" aria-labelledby="shopTab-${activeTab.id}">${activeTab.html}</div>
    <div class="sr-only" aria-live="polite" aria-atomic="true" id="shopLiveStatus"></div>
    <button class="btn btn--ghost" type="button" data-action="close-popup">${escapeHtml(t('close'))}</button>
    <p class="overlay-hint">${escapeHtml(t('escClose'))}</p>`;
}

export function popupTemplate(g, type) {
  return type === 'settings' ? settingsHTML(g) : shopHTML(g);
}

export function modePickerHTML(g) {
  const pills = Object.entries(MODES)
    .map(
      ([key, m]) =>
        `        <button class="mode-btn${key === g.mode ? ' is-active' : ''}" type="button" data-mode="${key}" aria-pressed="${key === g.mode}">${escapeHtml(loc(m, 'name'))}</button>`,
    )
    .join('');
  const fieldPills = Object.entries(FIELDS)
    .map(
      ([key, f]) =>
        `        <button class="mode-btn${key === g.field ? ' is-active' : ''}" type="button" data-field="${key}" aria-pressed="${key === g.field}">${escapeHtml(loc(f, 'name'))}</button>`,
    )
    .join('');
  return `
    <div class="mode-picker">
      <span class="picker-label">${escapeHtml(t('mode'))}</span>
      <div class="mode-row" role="group" aria-label="${escapeHtml(t('modeGroup'))}">${pills}</div>
      <p class="mode-hint">${escapeHtml(loc(MODES[g.mode], 'hint'))}</p>
      <span class="picker-label picker-label--field">${escapeHtml(t('field'))}</span>
      <div class="mode-row" role="group" aria-label="${escapeHtml(t('fieldGroup'))}">${fieldPills}</div>
      <p class="mode-hint field-hint">${escapeHtml(loc(FIELDS[g.field], 'hint'))}</p>
      <span class="picker-label picker-label--control">${escapeHtml(t('control'))}</span>
      <div class="mode-row" role="group" aria-label="${escapeHtml(t('controlGroup'))}">
        <button class="mode-btn${g.controlMode === 'joystick' ? ' is-active' : ''}" type="button" data-control="joystick" aria-pressed="${g.controlMode === 'joystick'}">${escapeHtml(t('controlJoystick'))}</button>
        <button class="mode-btn${g.controlMode === 'swipe' ? ' is-active' : ''}" type="button" data-control="swipe" aria-pressed="${g.controlMode === 'swipe'}">${escapeHtml(t('controlSwipe'))}</button>
        <button class="mode-btn${g.controlMode === 'buttons' ? ' is-active' : ''}" type="button" data-control="buttons" aria-pressed="${g.controlMode === 'buttons'}">${escapeHtml(t('controlButtons'))}</button>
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
  if (hint) hint.textContent = loc(MODES[g.mode], 'hint');
  const fieldHint = root.querySelector('.field-hint');
  if (fieldHint) fieldHint.textContent = loc(FIELDS[g.field], 'hint');
  root.querySelectorAll('[data-control]').forEach((btn) => {
    const on = btn.dataset.control === g.controlMode;
    btn.classList.toggle('is-active', on);
    btn.setAttribute('aria-pressed', String(on));
  });
}

export function overlayTemplate(g, type, data = {}) {
  const chips = `
    <div class="result-row">
      <div class="result-chip"><span>${escapeHtml(t('score'))}</span><strong>${g.score}</strong></div>
      <div class="result-chip"><span>${escapeHtml(t('length'))}</span><strong>${g.segments.length}</strong></div>
      <div class="result-chip"><span>${escapeHtml(t('chipFish'))}</span><strong>${g.eaten}</strong></div>
      <div class="result-chip"><span>${escapeHtml(t('level'))}</span><strong>${g.level}</strong></div>
    </div>`;

  const shopButton = `<button class="btn btn--ghost" type="button" data-action="open-shop">${escapeHtml(t('openShopWithCoins', { coins: g.coins }))}</button>`;
  const settingsButton = `<button class="btn btn--ghost" type="button" data-action="open-settings">${escapeHtml(t('settings'))}</button>`;
  const shareButton = `<button class="btn btn--ghost" type="button" data-action="share">${escapeHtml(t('share'))}</button>`;
  const againButton = `<button class="btn btn--primary" type="button" data-action="restart">${escapeHtml(t('again'))}</button>`;

  if (type === 'ready') {
    if (g.savedRun) {
      const modeName = MODES[g.savedRun.mode]
        ? loc(MODES[g.savedRun.mode], 'name')
        : g.savedRun.mode;
      return `
        <div class="overlay-kicker">${PAW_SVG}${escapeHtml(t('readyWaitingKicker'))}</div>
        <h2 class="overlay-title" id="overlayTitle">${escapeHtml(t('readyWaitingTitle'))}</h2>
        <p class="overlay-text">${t('readyWaitingText', { mode: escapeHtml(modeName), score: g.savedRun.score })}</p>
        <button class="btn btn--primary" type="button" data-action="continue">${escapeHtml(t('continue'))}</button>
        <div class="overlay-actions">
          ${settingsButton}
          ${shopButton}
          <button class="btn btn--ghost" type="button" data-action="start">${escapeHtml(t('newGame'))}</button>
        </div>
        <p class="overlay-hint">${escapeHtml(t('hintEnterContinue'))}</p>`;
    }
    return `
      <div class="overlay-kicker">${PAW_SVG}${escapeHtml(t('readyKicker'))}</div>
      <h2 class="overlay-title" id="overlayTitle">${escapeHtml(t('readyTitle'))}</h2>
      <p class="overlay-text">${escapeHtml(t('readyText'))}</p>
      <button class="btn btn--primary" type="button" data-action="start">${escapeHtml(t('play'))} <span aria-hidden="true">→</span></button>
      <div class="overlay-actions">
        ${settingsButton}
        ${shopButton}
      </div>
      <p class="overlay-hint">${escapeHtml(t('hintEnterStart'))}</p>`;
  }

  if (type === 'paused') {
    return `
      <div class="overlay-kicker">${escapeHtml(t('pausedKicker'))}</div>
      <h2 class="overlay-title" id="overlayTitle">${escapeHtml(t('pausedTitle'))}</h2>
      <p class="overlay-text">${escapeHtml(t('pausedText'))}</p>
      <div class="overlay-actions">
        <button class="btn btn--primary" type="button" data-action="resume">${escapeHtml(t('resume'))}</button>
        ${shopButton}
        ${settingsButton}
        <button class="btn btn--ghost" type="button" data-action="restart">${escapeHtml(t('restart'))}</button>
      </div>
      <p class="overlay-hint">${escapeHtml(t('hintResume'))}</p>`;
  }

  if (type === 'won') {
    return `
      <div class="overlay-kicker">${PAW_SVG}${escapeHtml(t('wonKicker'))}</div>
      <h2 class="overlay-title" id="overlayTitle">${escapeHtml(t('wonTitle'))}</h2>
      <p class="overlay-text">${escapeHtml(t('wonText'))}</p>
      ${bossSummaryHTML(g)}
      ${chips}
      <div class="overlay-actions">
        ${againButton}
        ${shopButton}
        ${settingsButton}
        ${shareButton}
      </div>
      <p class="overlay-hint">${escapeHtml(t('hintPlayAgain'))}</p>`;
  }

  const recordText = data.isRecord ? t('recordNew') : t('recordOld');

  if (type === 'time') {
    return `
      <div class="overlay-kicker">${escapeHtml(t('timeKicker'))}</div>
      <h2 class="overlay-title" id="overlayTitle">${escapeHtml(t('timeTitle'))}</h2>
      <p class="overlay-text">${escapeHtml(recordText)}</p>
      ${bossSummaryHTML(g)}
      ${chips}
      <div class="overlay-actions">
        ${againButton}
        ${shopButton}
        ${settingsButton}
        ${shareButton}
      </div>
      <p class="overlay-hint">${escapeHtml(t('hintPlayAgain'))}</p>`;
  }

  return `
    <div class="overlay-kicker">${escapeHtml(t('overKicker'))}</div>
    <h2 class="overlay-title" id="overlayTitle">${escapeHtml(t('overTitle'))}</h2>
    <p class="overlay-text">${escapeHtml(recordText)}</p>
    ${bossSummaryHTML(g)}
    ${chips}
    <div class="overlay-actions">
      ${againButton}
      ${shopButton}
      ${settingsButton}
      ${shareButton}
    </div>
    <p class="overlay-hint">${escapeHtml(t('hintPlayAgain'))}</p>`;
}
