import '@fontsource-variable/unbounded';
import '@fontsource-variable/manrope';
import './style.css';

/* ============================================================
   Longcat Snake — классическая «Змейка» с длинным котом.
   Здесь: игровой цикл, управление и связь модулей.
   ============================================================ */

import {
  BOSS_DIFFICULTIES,
  BOSS_NEAR_DISTANCE,
  CHARACTERS,
  DIRS,
  FIELDS,
  KEY_DIRS,
  MODES,
  SHOP_ITEMS,
} from './config.js';
import { applyFieldSpec, game } from './state.js';
import { createRng } from './rng.js';
import { joystickDirection, swipeDirection } from './touch.js';
import { updateTimerUI, updateUI, uiHooks } from './ui.js';
import {
  advanceBossRage,
  advanceBossRest,
  advanceBossWindup,
  bossDistance,
  bossSqueakDelay,
  dailyRunSeed,
  hasBow,
  nextStreak,
  sanitizeSavedRun,
  seasonOf,
  stepInterval,
  stepMover,
  stepBoss,
} from './rules.js';
import {
  clearAllProgress,
  clearSavedRun,
  loadAch,
  loadActiveCosmetic,
  loadActiveMusic,
  loadActiveFrame,
  loadBests,
  loadBow,
  loadCoins,
  loadContrast,
  loadOwned,
  loadControlMode,
  loadCharacter,
  loadField,
  loadHistory,
  loadMode,
  loadMusic,
  loadMasterVolume,
  loadMusicVolume,
  loadSfxVolume,
  loadReducedMotion,
  loadRecords,
  loadBossBests,
  loadBossDaily,
  loadBossDifficulty,
  loadBossMedals,
  loadLessFlash,
  loadTheme,
  loadSavedRun,
  loadSound,
  loadStreak,
  loadStreakClaimed,
  loadTipsSeen,
  loadVibration,
  saveActiveCosmetic,
  saveActiveFrame,
  saveActiveMusic,
  saveBossDaily,
  saveBossDifficulty,
  saveBow,
  saveCoins,
  saveContrast,
  saveOwned,
  saveControlMode,
  saveCharacter,
  saveField,
  saveLessFlash,
  saveTheme,
  saveMode,
  saveMusic,
  saveMasterVolume,
  saveMusicVolume,
  saveSfxVolume,
  saveReducedMotion,
  saveSound,
  saveStreak,
  saveStreakClaimed,
  saveVibration,
  todayKey,
} from './storage.js';
import {
  getAudioCtx,
  isSoundOn,
  previewMusic,
  soundBossDash,
  soundBossSqueak,
  setMusicOn,
  setRunningCheck,
  setSoundOn,
  setMusicTrack,
  setVibrationOn,
  setMasterVolume,
  setMusicVolume,
  setSfxVolume,
  startMusic,
  stopMusic,
  stopPreviewMusic,
  tone,
  vibrate,
} from './audio.js';
import { draw } from './render.js';
import { initRender } from './render-context.js';
import { updateEffects } from './render-effects.js';
import { popupTemplate, syncModePicker } from './overlay.js';
import { getLang, setLang, loadLang, saveLang, t, loc, translatePage } from './i18n.js';
import { loadTelemetry, recordEvent, telemetryExport } from './telemetry.js';
/* ---------- DOM ---------- */

import {
  canvas,
  canvasWrap,
  overlay,
  overlayContent,
  popup,
  popupContent,
  pauseBtn,
  ghostBtn,
  settingsBtn,
  shopBtn,
  installBtn,
  touchHint,
  dpadButtons,
  infoTabs,
  infoPanels,
} from './dom.js';
import { showOverlay, refreshOverlay } from './overlay-ui.js';
import { setupCanvas } from './canvas-setup.js';
import { expireSpecialFood } from './game-food.js';
import { bumpBest, checkLevel } from './game-levels.js';
import { expireGoldenFish, tick, inputDir } from './game-flow.js';
import {
  resetRound,
  completeDaily,
  startNewRun,
  persistRun,
  continueRun,
  resumeGame,
  pauseGame,
  endRun,
  activateGhost,
  refreshDailyDay,
  shareText,
} from './game-run.js';
import {
  checkShopAchievements,
  renderAchievements,
  updateAchievementsUI,
} from './achievements-ui.js';
import { renderHelp } from './help-ui.js';
import { renderHistory, renderLeaderboard } from './history-ui.js';
initRender(canvas);

/* ---------- Canvas setup ---------- */

window.addEventListener('resize', setupCanvas);

/* ---------- Game logic ---------- */

/* ---------- Overlay ---------- */

let lastPopupFocus = null;

function stopMusicPreview() {
  if (!game.musicPreview) return;
  game.musicPreview = null;
  stopPreviewMusic();
}

const SHOP_ACTION_SELECTOR =
  '[data-buy], [data-select-character], [data-equip], [data-select-music]';

// Запоминает товар и вид кнопки, чтобы вернуть фокус после перерисовки.
function shopFocusTarget(button) {
  const item = button.closest('[data-shop-item]');
  if (!item) return null;
  return {
    item: item.dataset.shopItem,
    selector: button.matches('[data-preview-music]')
      ? '[data-preview-music]'
      : SHOP_ACTION_SELECTOR,
  };
}

// Возвращает фокус только при активации с клавиатуры (detail === 0).
function restoreShopFocus(event, target) {
  if (event.detail !== 0 || !target) return;
  const item = [...popupContent.querySelectorAll('[data-shop-item]')].find(
    (el) => el.dataset.shopItem === target.item,
  );
  const focusable = item?.querySelector(target.selector) || item?.querySelector('.shop-owned');
  if (focusable) focusable.focus();
  else focusShopTab(game.shopTab);
}

function focusShopTab(tab) {
  popupContent.querySelector(`[data-shop-tab="${tab}"]`)?.focus();
}

function announceShopStatus(message) {
  const region = popupContent.querySelector('#shopLiveStatus');
  if (!region) return;
  region.textContent = '';
  requestAnimationFrame(() => {
    region.textContent = message;
  });
}

function openPopup(type) {
  if (type !== 'shop') stopMusicPreview();
  if (game.state === 'running') pauseGame();
  if (!popup.open) lastPopupFocus = document.activeElement;
  popupContent.innerHTML = popupTemplate(game, type);
  if (!popup.open) popup.showModal();
}

function setShopTab(tab) {
  stopMusicPreview();
  game.shopTab = tab;
  openPopup('shop');
}

function closePopup() {
  if (popup.open) popup.close();
}

popup.addEventListener('close', () => {
  stopMusicPreview();
  popupContent.innerHTML = '';
  if (lastPopupFocus && document.contains(lastPopupFocus)) {
    lastPopupFocus.focus({ preventScroll: true });
  }
  lastPopupFocus = null;
});

popupContent.addEventListener('input', (event) => {
  const settingToggle = event.target.closest('[data-toggle]');
  if (settingToggle) {
    const kind = settingToggle.dataset.toggle;
    const on = settingToggle.checked;
    if (kind === 'sound' || kind === 'music') {
      if (kind === 'sound') {
        setSoundOn(on);
        saveSound(on);
      } else {
        setMusicOn(on);
        saveMusic(on);
      }
      if (on) {
        getAudioCtx();
        if (game.state === 'running') startMusic();
      } else {
        stopMusic();
      }
    } else if (kind === 'vibration') {
      setVibrationOn(on);
      saveVibration(on);
      if (on) vibrate(25);
    } else if (kind === 'contrast') {
      document.body.classList.toggle('theme-contrast', on);
      saveContrast(on);
    } else if (kind === 'bossDaily') {
      game.bossDailyPref = on;
      saveBossDaily(on);
    }
    return;
  }
  const motionToggle = event.target.closest('[data-reduce-motion]');
  if (motionToggle) {
    game.reduceMotionPref = motionToggle.checked;
    saveReducedMotion(game.reduceMotionPref);
    updateReducedMotion();
    return;
  }
  const flashToggle = event.target.closest('[data-less-flash]');
  if (flashToggle) {
    game.lessFlashPref = flashToggle.checked;
    saveLessFlash(game.lessFlashPref);
    updateLessFlash();
    return;
  }
  const slider = event.target.closest('.volume-slider');
  if (!slider) return;
  const kind = slider.dataset.volume;
  const value = Number(slider.value) / 100;
  if (kind === 'master') {
    setMasterVolume(value);
    saveMasterVolume(value);
  } else if (kind === 'music') {
    setMusicVolume(value);
    saveMusicVolume(value);
  } else if (kind === 'sfx') {
    setSfxVolume(value);
    saveSfxVolume(value);
  }
  getAudioCtx();
});

async function handleClick(event) {
  const langChoice = event.target.closest('[data-lang-choice]');
  if (langChoice) {
    const next = langChoice.dataset.langChoice;
    setLang(next);
    saveLang(next);
    applyLangUI();
    openPopup('settings');
    return;
  }
  const charButton = event.target.closest('[data-character]');
  if (charButton) {
    setCharacter(charButton.dataset.character);
    charButton.blur();
    return;
  }
  const diffButton = event.target.closest('[data-boss-diff]');
  if (diffButton) {
    const next = diffButton.dataset.bossDiff;
    if (BOSS_DIFFICULTIES[next]) {
      game.bossDifficulty = next;
      saveBossDifficulty(next);
      openPopup('settings');
    }
    return;
  }
  const themeButton = event.target.closest('[data-theme]');
  if (themeButton) {
    const next = themeButton.dataset.theme;
    if (next === 'auto' || next === 'light' || next === 'dark') {
      game.themeMode = next;
      saveTheme(next);
      applyTheme();
      openPopup('settings');
    }
    return;
  }
  const fieldButton = event.target.closest('[data-field]');
  if (fieldButton) {
    setField(fieldButton.dataset.field);
    fieldButton.blur();
    return;
  }
  const modeButton = event.target.closest('[data-mode]');
  if (modeButton) {
    setMode(modeButton.dataset.mode);
    modeButton.blur();
    return;
  }
  const controlButton = event.target.closest('[data-control]');
  if (controlButton) {
    setControlMode(controlButton.dataset.control);
    controlButton.blur();
    return;
  }
  const previewButton = event.target.closest('[data-preview-music]');
  if (previewButton) {
    const focusTarget = shopFocusTarget(previewButton);
    game.musicPreview = previewMusic(previewButton.dataset.previewMusic);
    openPopup('shop');
    restoreShopFocus(event, focusTarget);
    return;
  }

  const buyButton = event.target.closest('[data-buy]');
  if (buyButton) {
    const id = buyButton.dataset.buy;
    const item = SHOP_ITEMS.find((i) => i.id === id);
    if (!item || game.owned.includes(id)) return;
    const focusTarget = shopFocusTarget(buyButton);
    if (game.coins < item.cost) {
      announceShopStatus(t('buyNotEnough', { coins: item.cost - game.coins }));
      return;
    }
    game.coins -= item.cost;
    game.owned.push(id);
    saveCoins(game.coins);
    saveOwned(game.owned);
    if (item.character) {
      game.character = id;
      game.bow = id === 'cat_bow';
      saveCharacter(id);
      saveBow(game.bow);
    } else if (item.frame) {
      game.activeFrame = id;
      saveActiveFrame(id);
    } else if (item.music) {
      setActiveMusic(id);
    } else {
      game.activeCosmetic = id;
      saveActiveCosmetic(id);
    }
    recordEvent('purchase', { id });
    checkShopAchievements();
    updateUI();
    openPopup('shop');
    restoreShopFocus(event, focusTarget);
    announceShopStatus(t('boughtCoins', { coins: game.coins }));
    return;
  }

  const selectCharacterButton = event.target.closest('[data-select-character]');
  if (selectCharacterButton) {
    const id = selectCharacterButton.dataset.selectCharacter;
    if (!((id === 'cat' || game.owned.includes(id)) && CHARACTERS[id])) return;
    const focusTarget = shopFocusTarget(selectCharacterButton);
    const name = id === 'cat' ? t('defaultCatName') : loc(CHARACTERS[id], 'name');
    game.character = id;
    game.bow = id === 'cat_bow';
    saveCharacter(id);
    saveBow(game.bow);
    openPopup('shop');
    restoreShopFocus(event, focusTarget);
    announceShopStatus(t('chosenNamed', { name }));
    return;
  }

  const equipButton = event.target.closest('[data-equip]');
  if (equipButton) {
    const id = equipButton.dataset.equip;
    if (!game.owned.includes(id)) return;
    const focusTarget = shopFocusTarget(equipButton);
    const item = SHOP_ITEMS.find((i) => i.id === id);
    if (!item) return;
    const name = loc(item, 'name');
    let equipped;
    if (item.frame) {
      game.activeFrame = game.activeFrame === id ? null : id;
      saveActiveFrame(game.activeFrame);
      equipped = game.activeFrame === id;
    } else if (item.music) {
      setActiveMusic(game.activeMusic === id ? null : id);
      equipped = game.activeMusic === id;
    } else {
      game.activeCosmetic = game.activeCosmetic === id ? null : id;
      saveActiveCosmetic(game.activeCosmetic);
      equipped = game.activeCosmetic === id;
    }
    updateUI();
    openPopup('shop');
    restoreShopFocus(event, focusTarget);
    announceShopStatus(t(equipped ? 'equippedNamed' : 'unequippedNamed', { name }));
    return;
  }

  const selectMusicButton = event.target.closest('[data-select-music]');
  if (selectMusicButton) {
    if (selectMusicButton.dataset.selectMusic !== 'default') return;
    const focusTarget = shopFocusTarget(selectMusicButton);
    setActiveMusic(null);
    updateUI();
    openPopup('shop');
    restoreShopFocus(event, focusTarget);
    announceShopStatus(t('chosenNamed', { name: t('defaultMusicName') }));
    return;
  }

  const shopTabButton = event.target.closest('[data-shop-tab]');
  if (shopTabButton) {
    const tab = shopTabButton.dataset.shopTab;
    setShopTab(tab);
    if (event.detail === 0) focusShopTab(tab);
    return;
  }

  const button = event.target.closest('[data-action]');
  if (!button) return;
  const action = button.dataset.action;
  if (action === 'start' || action === 'restart') {
    startNewRun();
  } else if (action === 'resume') {
    resumeGame();
  } else if (action === 'continue') {
    continueRun();
  } else if (action === 'open-shop') {
    openPopup('shop');
  } else if (action === 'open-settings') {
    openPopup('settings');
  } else if (action === 'share') {
    const text = shareText(game);
    const url = 'https://golman.github.io/longcat/';
    let file = null;
    try {
      const pad = Math.max(12, Math.round(canvas.width * 0.08));
      const out = document.createElement('canvas');
      out.width = canvas.width + pad * 2;
      out.height = canvas.height + pad * 2 + Math.round(pad * 1.2);
      const ctx = out.getContext('2d');
      const grad = ctx.createLinearGradient(0, 0, out.width, out.height);
      grad.addColorStop(0, '#1b4d3f');
      grad.addColorStop(1, '#0b231d');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, out.width, out.height);
      ctx.shadowColor = 'rgba(0,0,0,0.35)';
      ctx.shadowBlur = 20;
      ctx.fillStyle = '#f4ecdc';
      ctx.fillRect(pad - 4, pad - 4, canvas.width + 8, canvas.height + 8);
      ctx.shadowBlur = 0;
      ctx.drawImage(canvas, pad, pad);
      ctx.fillStyle = '#fffaf0';
      ctx.font = `bold ${Math.max(16, Math.round(out.width / 22))}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('LONGCAT SNAKE', out.width / 2, canvas.height + pad * 2 + Math.round(pad * 0.6));
      const blob = await new Promise((resolve) => out.toBlob(resolve, 'image/png'));
      if (blob) file = new File([blob], 'longcat-score.png', { type: 'image/png' });
    } catch {
      file = null;
    }
    if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ title: 'Longcat Snake', text, url, files: [file] });
        button.blur();
        return;
      } catch {
        /* fall through */
      }
    }
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Longcat Snake', text, url });
        button.blur();
        return;
      } catch {
        /* fall through */
      }
    }
    if (navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(`${text} ${url}`);
        button.textContent = t('copied');
        setTimeout(() => {
          button.textContent = t('share');
        }, 2000);
      } catch {
        /* ignore */
      }
    }
    button.blur();
  } else if (action === 'close-popup') {
    closePopup();
  } else if (action === 'export-telemetry') {
    const blob = new Blob([telemetryExport()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'longcat-telemetry.json';
    link.click();
    URL.revokeObjectURL(url);
  } else if (action === 'reset-progress') {
    if (confirm(t('resetConfirm'))) {
      clearAllProgress();
      window.location.reload();
    }
  }
}

overlayContent.addEventListener('click', handleClick);
popupContent.addEventListener('click', handleClick);

popupContent.addEventListener('keydown', (event) => {
  const tab = event.target.closest('[data-shop-tab]');
  if (!tab) return;
  if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
  const tabs = [...popupContent.querySelectorAll('[data-shop-tab]')];
  const index = tabs.indexOf(tab);
  if (index < 0) return;
  const nextIndex =
    event.key === 'ArrowRight'
      ? (index + 1) % tabs.length
      : (index - 1 + tabs.length) % tabs.length;
  setShopTab(tabs[nextIndex].dataset.shopTab);
  focusShopTab(game.shopTab);
  event.preventDefault();
});

popupContent.addEventListener('keydown', (event) => {
  if (event.key !== 'Tab') return;
  const focusables = [
    ...popupContent.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
    ),
  ].filter((el) => !el.disabled && el.offsetParent !== null);
  if (focusables.length === 0) return;
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    last.focus();
    event.preventDefault();
  } else if (!event.shiftKey && document.activeElement === last) {
    first.focus();
    event.preventDefault();
  }
});

/* ---------- Settings ---------- */

function setMode(next) {
  if (!MODES[next] || next === game.mode) return;
  if (game.state === 'running' || game.state === 'paused') return;
  game.mode = next;
  saveMode(next);
  if (game.mode === 'daily') game.rng = createRng(dailyRunSeed(todayKey()));
  game.best = game.bests[game.mode];
  game.timeRemaining = MODES[next].time;
  game.timerText = '';
  updateUI();
  syncModePicker(popupContent, game);
  tone(620, 0, 0.08, { volume: 0.035 });
}

function setField(next) {
  if (!FIELDS[next] || next === game.field) return;
  if (game.state === 'running' || game.state === 'paused') return;
  game.field = next;
  saveField(next);
  applyFieldSpec(FIELDS[game.field]);
  setupCanvas();
  if (game.state === 'ready') resetRound();
  updateUI();
  syncModePicker(popupContent, game);
  tone(520, 0, 0.08, { volume: 0.035 });
}

function setCharacter(next) {
  if (!CHARACTERS[next] || next === game.character) return;
  if (next !== 'cat' && !game.owned.includes(next)) return;
  if (game.state === 'running' || game.state === 'paused') return;
  game.character = next;
  game.bow = next === 'cat_bow';
  saveCharacter(next);
  saveBow(game.bow);
  syncModePicker(popupContent, game);
  tone(700, 0, 0.08, { volume: 0.035 });
}

function setActiveMusic(id) {
  stopMusicPreview();
  game.activeMusic = id || null;
  saveActiveMusic(game.activeMusic);
  setMusicTrack(game.activeMusic);
}

function setControlMode(next) {
  if (next !== 'joystick' && next !== 'swipe' && next !== 'buttons') return;
  if (game.state === 'running' || game.state === 'paused') return;
  if (game.controlMode === next) return;
  game.controlMode = next;
  saveControlMode(next);
  applyControlUI();
  syncModePicker(popupContent, game);
  tone(620, 0, 0.08, { volume: 0.035 });
}

const CONTROL_HINTS = {
  joystick: 'controlJoystickHint',
  swipe: 'controlSwipeHint',
  buttons: 'controlButtonsHint',
};

function applyControlUI() {
  document.body.classList.toggle('control-buttons', game.controlMode === 'buttons');
  if (touchHint) touchHint.textContent = t(CONTROL_HINTS[game.controlMode]);
}

function applyLangUI() {
  document.documentElement.lang = getLang();
  translatePage();
  renderAchievements();
  renderHistory();
  renderLeaderboard();
  renderHelp();
  refreshOverlay();
  applyControlUI();
  updateUI();
}

function syncToggle(kind, on) {
  document.querySelectorAll(`[data-toggle="${kind}"]`).forEach((el) => {
    el.checked = on;
  });
}

const motionQuery = window.matchMedia
  ? window.matchMedia('(prefers-reduced-motion: reduce)')
  : null;

function updateReducedMotion() {
  game.reduceMotion = Boolean(game.reduceMotionPref || (motionQuery && motionQuery.matches));
  document.body.classList.toggle('reduce-motion', game.reduceMotion);
  if (game.reduceMotion) game.particles = [];
}

function updateLessFlash() {
  game.lessFlash = Boolean(game.lessFlashPref);
  document.body.classList.toggle('less-flash', game.lessFlash);
  if (game.lessFlash) game.particles = [];
}

const SEASON_CLASSES = ['season-winter', 'season-spring', 'season-summer', 'season-autumn'];

function applySeason(season) {
  document.body.classList.remove(...SEASON_CLASSES);
  if (season) document.body.classList.add(`season-${season}`);
}

const colorSchemeQuery = window.matchMedia
  ? window.matchMedia('(prefers-color-scheme: dark)')
  : null;

function applyTheme() {
  const mode = game.themeMode || 'auto';
  const dark = mode === 'dark' || (mode === 'auto' && colorSchemeQuery && colorSchemeQuery.matches);
  document.body.classList.toggle('theme-dark', dark);
  document.body.classList.toggle('theme-light', mode === 'light');
}

/* ---------- Фокус в окне ---------- */

overlay.addEventListener('keydown', (event) => {
  if (event.key !== 'Tab' || !overlay.classList.contains('is-visible')) return;
  const focusables = [
    ...overlayContent.querySelectorAll(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ),
  ];
  if (focusables.length === 0) return;
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
});

/* ---------- Main loop ---------- */

let lastDayCheck = 0;

function frame(now) {
  const dt = Math.min(0.05, Math.max(0, (now - game.lastTime) / 1000));
  game.lastTime = now;
  // Раз в секунду проверяем, не наступил ли новый день по UTC.
  if (now - lastDayCheck >= 1000) {
    lastDayCheck = now;
    if (refreshDailyDay()) updateUI();
  }

  if (game.state === 'running') {
    game.runTime += dt * 1000;
    if (
      !game.dailyDone &&
      game.dailyTask.type === 'time' &&
      game.runTime >= game.dailyTask.target * 1000
    ) {
      completeDaily();
    }
    game.acc += dt * 1000;
    while (
      game.state === 'running' &&
      game.acc >= stepInterval(game.interval, game.slowRemaining)
    ) {
      game.acc -= stepInterval(game.interval, game.slowRemaining);
      tick();
    }

    // Timed mode: the clock runs only while the cat is moving.
    if (game.state === 'running' && MODES[game.mode].time > 0) {
      game.timeRemaining -= dt * 1000;
      if (game.timeRemaining <= 0) {
        game.timeRemaining = 0;
        updateTimerUI();
        endRun('time');
      } else {
        updateTimerUI();
      }
    }

    // Bonus timers run only while the game is not paused.
    if (game.state === 'running' && game.goldenFish) {
      game.goldenRemaining -= dt * 1000;
      if (game.goldenRemaining <= 0) expireGoldenFish();
    }
    if (game.state === 'running' && game.specialFood) {
      game.specialRemaining -= dt * 1000;
      if (game.specialRemaining <= 0) expireSpecialFood();
    }
    if (game.state === 'running' && game.slowRemaining > 0) {
      game.slowRemaining = Math.max(0, game.slowRemaining - dt * 1000);
    }
    if (game.state === 'running' && game.ghostLeft > 0) {
      game.ghostLeft = Math.max(0, game.ghostLeft - dt * 1000);
    }

    // Роботы-пылесосы ездят по своим часам, пока забег идёт.
    for (let i = 0; i < game.movers.length; i++) {
      const mover = game.movers[i];
      mover.acc += dt * 1000;
      if (mover.acc >= mover.stepMs) {
        game.movers[i] = stepMover(mover, {
          cols: game.cols,
          rows: game.rows,
          segments: game.segments,
          obstacles: game.obstacles,
          movers: game.movers,
          food: game.food,
          goldenFish: game.goldenFish,
          specialFood: game.specialFood,
          random: game.rng,
        });
      }
    }

    // Босс преследует кота во время боя.
    if (game.boss) {
      game.bossTimeMs += dt * 1000;
      if (game.boss.rage > 0) {
        // Ярость идёт по часам: сначала предупреждение, потом плавный разгон.
        // Считаем всё время ярости для статистики забега.
        game.bossRageMs += dt * 1000;
        game.boss = advanceBossRage(game.boss, dt * 1000);
      }
      if (game.boss.windup > 0) {
        // Замах: босс замер и злится, шаг не идёт. Кончился замах — свист рывка.
        const wasWinding = game.boss.windup;
        game.boss = advanceBossWindup(game.boss, dt * 1000);
        if (wasWinding > 0 && !(game.boss.windup > 0) && game.boss.dash)
          soundBossDash(game.boss.kind);
      } else if (game.boss.rest > 0) {
        // Передышка между рывками: босс стоит на месте.
        game.boss = advanceBossRest(game.boss, dt * 1000);
      } else {
        game.boss.acc += dt * 1000;
        if (game.boss.acc >= game.boss.stepMs) {
          const step = game.boss.stepMs;
          const carry = game.boss.acc - step;
          game.boss = stepBoss(game.boss, {
            cols: game.cols,
            rows: game.rows,
            segments: game.segments,
            direction: game.direction,
            obstacles: game.obstacles,
            movers: game.movers,
            food: game.food,
            goldenFish: game.goldenFish,
            specialFood: game.specialFood,
            random: game.rng,
          });
          // Остаток времени переносим на следующий шаг, чтобы скорость не плавала.
          game.boss.acc = Math.min(game.boss.stepMs, Math.max(0, carry));
        }
      }
      // Босс пищит: редко вдалеке и чаще, когда подбирается к коту.
      const distance = bossDistance(game.boss, game.segments);
      game.bossSqueakAcc += dt * 1000;
      if (game.bossSqueakAcc >= bossSqueakDelay(distance)) {
        game.bossSqueakAcc = 0;
        soundBossSqueak(distance <= BOSS_NEAR_DISTANCE, game.boss.kind);
      }
    }
  }

  const animDt = game.state === 'paused' ? 0 : dt;
  game.eatFlash = Math.max(0, game.eatFlash - animDt * 5.2);
  game.hitFlash = Math.max(0, game.hitFlash - animDt * 2.4);
  updateEffects(animDt);

  draw(now);
  requestAnimationFrame(frame);
}

/* ---------- Input ---------- */

window.addEventListener('keydown', (event) => {
  // The open dialog handles its own keys and closes on Escape.
  if (popup.open) return;
  const code = event.code;
  const dir = KEY_DIRS[code];
  const isActivate = code === 'Space' || code === 'Enter' || code === 'NumpadEnter';
  const isPauseKey = code === 'KeyP' || code === 'Escape';

  if (event.repeat) {
    if (dir || isActivate || isPauseKey) event.preventDefault();
    return;
  }

  if (isActivate) {
    const tag = event.target && event.target.tagName;
    // Let the browser activate a focused button normally.
    if (tag === 'BUTTON' || tag === 'A' || tag === 'INPUT' || tag === 'TEXTAREA') return;

    if (code === 'Space') event.preventDefault();

    if (game.state === 'running') {
      if (code === 'Space') pauseGame();
    } else if (game.state === 'paused') {
      resumeGame();
    } else if (game.state === 'ready' && game.savedRun) {
      continueRun();
    } else {
      startNewRun();
    }
    return;
  }

  if (isPauseKey) {
    if (game.state === 'running') {
      event.preventDefault();
      pauseGame();
    } else if (game.state === 'paused' && code === 'KeyP') {
      event.preventDefault();
      resumeGame();
    }
    return;
  }

  if (code === 'KeyM') {
    event.preventDefault();
    const next = !isSoundOn();
    setSoundOn(next);
    saveSound(next);
    setMusicOn(next);
    saveMusic(next);
    syncToggle('sound', next);
    syncToggle('music', next);
    if (next) {
      getAudioCtx();
      if (game.state === 'running') startMusic();
    } else {
      stopMusic();
    }
    return;
  }

  if (code === 'KeyG') {
    if (game.state === 'running') {
      event.preventDefault();
      activateGhost();
    }
    return;
  }

  if (code === 'KeyR') {
    if (game.state === 'paused' || game.state === 'over') {
      event.preventDefault();
      startNewRun();
    }
    return;
  }

  if (dir) {
    event.preventDefault();
    if (game.state === 'running') inputDir(dir);
  }
});

pauseBtn.addEventListener('click', () => pauseGame());
if (ghostBtn)
  ghostBtn.addEventListener('click', () => {
    activateGhost();
    ghostBtn.blur();
  });

if (settingsBtn) {
  settingsBtn.addEventListener('click', (event) => {
    openPopup('settings');
    if (event.detail > 0) settingsBtn.blur();
  });
}
if (shopBtn) {
  shopBtn.addEventListener('click', (event) => {
    openPopup('shop');
    if (event.detail > 0) shopBtn.blur();
  });
}

let deferredInstallPrompt = null;
window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
  if (installBtn) installBtn.hidden = false;
});
if (installBtn) {
  installBtn.addEventListener('click', async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    try {
      await deferredInstallPrompt.userChoice;
    } catch {
      /* ignore */
    }
    deferredInstallPrompt = null;
    installBtn.hidden = true;
  });
}
window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;
  if (installBtn) installBtn.hidden = true;
});

infoTabs.forEach((tab, index) => {
  tab.tabIndex = index === 0 ? 0 : -1;
  tab.addEventListener('click', () => {
    infoTabs.forEach((other) => {
      const on = other === tab;
      other.classList.toggle('is-active', on);
      other.setAttribute('aria-selected', String(on));
      other.tabIndex = on ? 0 : -1;
    });
    infoPanels.forEach((panel) => {
      panel.classList.toggle('is-active', panel.dataset.infoPanel === tab.dataset.infoTab);
    });
  });
  tab.addEventListener('keydown', (event) => {
    if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    let nextIndex = index;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % infoTabs.length;
    else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + infoTabs.length) % infoTabs.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = infoTabs.length - 1;
    const nextTab = infoTabs[nextIndex];
    if (nextTab) {
      nextTab.focus();
      nextTab.click();
    }
  });
});

dpadButtons.forEach((button) => {
  button.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    const dir = DIRS[button.dataset.dir];
    if (dir) inputDir(dir);
  });
  button.addEventListener('contextmenu', (event) => event.preventDefault());
});

// Виртуальный джойстик на поле: появляется в точке касания и задаёт направление.
let activeJoystick = null;
const JOYSTICK_RADIUS = 46;

function createJoystick(clientX, clientY) {
  const rect = canvasWrap.getBoundingClientRect();
  const cx = clientX - rect.left;
  const cy = clientY - rect.top;
  const base = document.createElement('div');
  base.className = 'joystick-base';
  const stick = document.createElement('div');
  stick.className = 'joystick-stick';
  base.appendChild(stick);
  canvasWrap.appendChild(base);
  base.style.left = cx + 'px';
  base.style.top = cy + 'px';
  activeJoystick = { base, stick, origin: { x: cx, y: cy }, pointerId: null };
}

function removeJoystick() {
  if (activeJoystick) {
    activeJoystick.base.remove();
    activeJoystick = null;
  }
}

canvas.addEventListener('pointerdown', (event) => {
  if (game.state !== 'running') return;
  if (game.controlMode === 'buttons') return;
  event.preventDefault();
  if (game.controlMode === 'swipe') {
    game.swipeStart = { id: event.pointerId, x: event.clientX, y: event.clientY };
    return;
  }
  removeJoystick();
  createJoystick(event.clientX, event.clientY);
  activeJoystick.pointerId = event.pointerId;
  try {
    canvas.setPointerCapture(event.pointerId);
  } catch {
    // Игнорируем: захват указателя не обязателен.
  }
});

window.addEventListener('pointermove', (event) => {
  if (activeJoystick && event.pointerId === activeJoystick.pointerId) {
    const rect = canvasWrap.getBoundingClientRect();
    const x = event.clientX - rect.left - activeJoystick.origin.x;
    const y = event.clientY - rect.top - activeJoystick.origin.y;
    const dist = Math.hypot(x, y);
    const r = Math.min(dist, JOYSTICK_RADIUS);
    const angle = Math.atan2(y, x);
    const sx = Math.cos(angle) * r;
    const sy = Math.sin(angle) * r;
    activeJoystick.stick.style.transform = 'translate(' + sx + 'px, ' + sy + 'px)';
    const dirName = joystickDirection(x, y);
    if (dirName) inputDir(DIRS[dirName]);
    return;
  }
  // Режим свайпов: направление меняется сразу при движении пальца,
  // палец не обязательно отпускать. Начало жеста сдвигается за пальцем.
  if (game.controlMode !== 'swipe' || game.state !== 'running') return;
  const swipe = game.swipeStart;
  if (!swipe || event.pointerId !== swipe.id) return;
  const dx = event.clientX - swipe.x;
  const dy = event.clientY - swipe.y;
  const dirName = swipeDirection(dx, dy);
  if (!dirName) return;
  inputDir(DIRS[dirName]);
  game.swipeStart = { id: swipe.id, x: event.clientX, y: event.clientY };
});

window.addEventListener('pointerup', (event) => {
  if (activeJoystick && event.pointerId === activeJoystick.pointerId) {
    removeJoystick();
    return;
  }
  // Режим свайпов: завершаем жест и меняем направление.
  const swipe = game.swipeStart;
  if (!swipe || event.pointerId !== swipe.id) return;
  const dx = event.clientX - swipe.x;
  const dy = event.clientY - swipe.y;
  game.swipeStart = null;
  if (game.state !== 'running') return;
  const dirName = swipeDirection(dx, dy);
  if (dirName) inputDir(DIRS[dirName]);
});

window.addEventListener('pointercancel', () => {
  removeJoystick();
  game.swipeStart = null;
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden && game.state === 'running') pauseGame();
});

// Последний шанс сохранить забег перед закрытием или перезагрузкой вкладки.
window.addEventListener('pagehide', persistRun);

// Регистрация service worker для офлайн-режима (PWA) и обновления приложения.
let swRegistration = null;
let reloading = false;
const UPDATE_CHECK_MS = 60_000;
let lastUpdateCheck = 0;

function reloadOnce() {
  if (reloading) return;
  reloading = true;
  window.location.reload();
}

function showUpdatePrompt() {
  if (document.getElementById('updateBanner')) return;
  const banner = document.createElement('div');
  banner.id = 'updateBanner';
  banner.className = 'update-banner';
  banner.innerHTML = `<span>${t('updateAvailable')}</span><button type="button" class="btn btn--primary btn--compact" data-action="update-app">${t('updateButton')}</button>`;
  document.body.appendChild(banner);
  const button = banner.querySelector('[data-action="update-app"]');
  if (button) {
    button.addEventListener('click', () => {
      button.disabled = true;
      const waiting = swRegistration && swRegistration.waiting;
      if (!waiting) {
        reloadOnce();
        return;
      }
      navigator.serviceWorker.addEventListener('controllerchange', reloadOnce, { once: true });
      waiting.postMessage({ type: 'SKIP_WAITING' });
      // Если событие controllerchange не пришло, всё равно перезагружаемся.
      setTimeout(reloadOnce, 3000);
    });
  }
}

function checkForUpdate() {
  if (!swRegistration) return;
  const now = Date.now();
  if (now - lastUpdateCheck < UPDATE_CHECK_MS) return;
  lastUpdateCheck = now;
  swRegistration.update().catch(() => {});
}

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('./sw.js')
      .then((registration) => {
        swRegistration = registration;
        lastUpdateCheck = Date.now();
        if (registration.waiting) showUpdatePrompt();
        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          if (!newWorker) return;
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              showUpdatePrompt();
            }
          });
        });
        document.addEventListener('visibilitychange', () => {
          if (!document.hidden) checkForUpdate();
        });
        window.addEventListener('online', checkForUpdate);
      })
      .catch(() => {});
  });
}

/* ---------- Boot ---------- */

uiHooks.completeDaily = completeDaily;
uiHooks.checkLevel = checkLevel;
uiHooks.bumpBest = bumpBest;
uiHooks.updateAchievements = updateAchievementsUI;

setRunningCheck(() => game.state === 'running');

game.mode = loadMode();
game.field = loadField();
game.character = loadCharacter();
game.bow = hasBow(game.character, loadBow());
game.controlMode = loadControlMode();
game.rng = game.mode === 'daily' ? createRng(dailyRunSeed(todayKey())) : createRng();
applyFieldSpec(FIELDS[game.field]);
setupCanvas();

game.bests = loadBests();
game.best = game.bests[game.mode];
setSoundOn(loadSound());
setMusicOn(loadMusic());
setVibrationOn(loadVibration());
setMasterVolume(loadMasterVolume());
setMusicVolume(loadMusicVolume());
setSfxVolume(loadSfxVolume());
game.records = loadRecords();
game.history = loadHistory();
game.achState = loadAch();
game.bossMedals = loadBossMedals();
game.bossBests = loadBossBests();
game.bossDifficulty = loadBossDifficulty();
game.bossDailyPref = loadBossDaily();
game.tipsSeen = loadTipsSeen();
game.savedRun = sanitizeSavedRun(loadSavedRun());
game.coins = loadCoins();
game.owned = loadOwned();
game.activeCosmetic = loadActiveCosmetic();
if (game.activeCosmetic && !game.owned.includes(game.activeCosmetic)) game.activeCosmetic = null;
game.activeFrame = loadActiveFrame();
if (game.activeFrame && !game.owned.includes(game.activeFrame)) game.activeFrame = null;
game.activeMusic = loadActiveMusic();
if (game.activeMusic && !game.owned.includes(game.activeMusic)) game.activeMusic = null;
setMusicTrack(game.activeMusic);
if (game.character !== 'cat' && !game.owned.includes(game.character)) {
  game.character = 'cat';
  game.bow = false;
  saveCharacter('cat');
  saveBow(false);
}
loadTelemetry();
if (!game.savedRun) clearSavedRun();

const today = todayKey();
refreshDailyDay(today);
game.season = seasonOf(today);
applySeason(game.season);
game.streak = loadStreak();
game.streakClaimed = loadStreakClaimed();
if (game.dailyDone) {
  // Совместимость: задача дня могла быть выполнена до появления серии.
  game.streak = nextStreak(game.streak, today);
  if (game.streak.streak <= 1 && game.streakClaimed.length > 0) {
    game.streakClaimed = [];
    saveStreakClaimed(game.streakClaimed);
  }
  saveStreak(game.streak);
}

overlay.inert = true;
if (loadContrast()) document.body.classList.add('theme-contrast');
game.themeMode = loadTheme();
applyTheme();
if (colorSchemeQuery && colorSchemeQuery.addEventListener) {
  colorSchemeQuery.addEventListener('change', () => {
    if (game.themeMode === 'auto') applyTheme();
  });
}
game.reduceMotionPref = loadReducedMotion();
updateReducedMotion();
game.lessFlashPref = loadLessFlash();
updateLessFlash();
if (motionQuery && motionQuery.addEventListener)
  motionQuery.addEventListener('change', updateReducedMotion);
loadLang();
document.documentElement.lang = getLang();
translatePage();
applyControlUI();
renderAchievements();
checkShopAchievements();
renderHistory();
renderLeaderboard();
renderHelp();
resetRound();
updateUI();
showOverlay('ready');
requestAnimationFrame((now) => {
  game.lastTime = now;
  requestAnimationFrame(frame);
});
