import '@fontsource-variable/unbounded';
import '@fontsource-variable/manrope';
import './style.css';

/* ============================================================
   Longcat Snake — классическая «Змейка» с длинным котом.
   Здесь: игровой цикл, управление и связь модулей.
   ============================================================ */

import {
  ACHIEVEMENTS,
  BASE_INTERVAL,
  CELL,
  CHARACTERS,
  DIRS,
  FIELDS,
  GATE_KIND,
  KEY_DIRS,
  LEVEL_BONUS,
  MODES,
  SLOW_TIME,
  SPECIAL_CHANCE,
  SPECIAL_GUARANTEE,
  SPECIAL_LIFETIME,
  SPECIAL_MIN_EATEN,
  SPECIAL_TYPES,
  SHOP_ITEMS,
} from './config.js';
import { applyFieldSpec, game } from './state.js';
import { createRng } from './rng.js';
import { joystickDirection, swipeDirection } from './touch.js';
import { updateTimerUI, updateDailyUI, updateUI, updateLevelUI, uiHooks } from './ui.js';
import {
  achievementProgress,
  addRunToHistory,
  coinsForRun,
  collisionReason,
  comboAfterFish,
  comboAfterFishMiss,
  comboAfterGolden,
  comboAfterGoldenMiss,
  currentStreak,
  dailyValueFor,
  daysWord,
  eatReward,
  eatsAt,
  formatRunDate,
  goldenLifetime,
  goldenSpawnRules,
  hasGoldenLure,
  initialBow,
  intervalAfterEat,
  isLevelComplete,
  levelGoal,
  levelProgress,
  moverCountTarget,
  nextStreak,
  obstacleTarget,
  openGate,
  passedGate,
  pickDailyTask,
  placeMaze,
  queueDirection,
  removeMazeWalls,
  pickSpawnCell,
  sanitizeSavedRun,
  shieldEscape,
  snapshotRun,
  spawnMover,
  spawnObstacle,
  stepInterval,
  stepMover,
  takeQueuedTurn,
} from './rules.js';
import {
  clearSavedRun,
  loadAch,
  loadActiveCosmetic,
  loadBests,
  loadBow,
  loadCoins,
  loadContrast,
  loadOwned,
  loadControlMode,
  loadCharacter,
  loadDailyDone,
  loadField,
  loadHistory,
  loadMode,
  loadMusic,
  loadMasterVolume,
  loadMusicVolume,
  loadSfxVolume,
  loadReducedMotion,
  loadRecords,
  loadSavedRun,
  loadSound,
  loadStreak,
  loadTipsSeen,
  loadVibration,
  saveAch,
  saveActiveCosmetic,
  saveBest,
  saveBow,
  saveCoins,
  saveContrast,
  saveOwned,
  saveControlMode,
  saveCharacter,
  saveDailyDone,
  saveField,
  saveHistory,
  saveMode,
  saveMusic,
  saveMasterVolume,
  saveMusicVolume,
  saveSfxVolume,
  saveReducedMotion,
  saveRecords,
  saveSavedRun,
  saveSound,
  saveStreak,
  saveTipsSeen,
  saveVibration,
  todayKey,
} from './storage.js';
import {
  getAudioCtx,
  isSoundOn,
  setMusicOn,
  setRunningCheck,
  setSoundOn,
  setVibrationOn,
  setMasterVolume,
  setMusicVolume,
  setSfxVolume,
  duckMusic,
  soundAchievement,
  soundCoins,
  soundCrash,
  soundDaily,
  soundEat,
  soundGolden,
  soundGoldenAppear,
  soundLevelUp,
  soundPause,
  soundRecord,
  soundResume,
  soundShield,
  soundSpecial,
  soundSpecialAppear,
  soundStart,
  soundTimeUp,
  soundWin,
  startMusic,
  stopMusic,
  tone,
  vibrate,
} from './audio.js';
import { draw, initRender, spawnBurst, spawnFadeSparkles, updateEffects } from './render.js';
import { overlayTemplate, popupTemplate, syncModePicker } from './overlay.js';
import { helpHTML } from './help.js';
import { markTipSeen, tipFor } from './tips.js';
import { escapeHtml } from './escape.js';
import { getLang, setLang, loadLang, saveLang } from './i18n.js';
import { loadTelemetry, recordEvent, getSummary, telemetryExport } from './telemetry.js';

/* ---------- DOM ---------- */

const canvas = document.getElementById('game');
const canvasWrap = document.getElementById('canvasWrap');
const overlay = document.getElementById('overlay');
const overlayContent = document.getElementById('overlayContent');
const popup = document.getElementById('popup');
const popupContent = document.getElementById('popupContent');
const pauseBtn = document.getElementById('pauseBtn');
const settingsBtn = document.getElementById('settingsBtn');
const shopBtn = document.getElementById('shopBtn');
const installBtn = document.getElementById('installBtn');
const touchHint = document.getElementById('touchHint');
const coachTip = document.getElementById('coachTip');
const bestEl = document.getElementById('bestEl');
const statsEl = document.getElementById('statsEl');
const timerStat = document.getElementById('timerStat');
const timerEl = document.getElementById('timerEl');
const dailyCard = document.getElementById('dailyCard');
const dailyStatus = document.getElementById('dailyStatus');
const dailyText = document.getElementById('dailyText');
const dailyProgress = document.getElementById('dailyProgress');
const dailyStreak = document.getElementById('dailyStreak');
const achList = document.getElementById('achList');
const achCount = document.getElementById('achCount');
const historyList = document.getElementById('historyList');
const helpGroups = document.getElementById('helpGroups');
const dpadButtons = [...document.querySelectorAll('.dpad-btn')];
const infoTabs = [...document.querySelectorAll('[data-info-tab]')];
const infoPanels = [...document.querySelectorAll('[data-info-panel]')];

initRender(canvas);

/* ---------- Canvas setup ---------- */

function setupCanvas() {
  game.dpr = Math.min(window.devicePixelRatio || 1, 3);
  canvas.width = Math.round(game.size * game.dpr);
  canvas.height = Math.round(game.size * game.dpr);
}

window.addEventListener('resize', setupCanvas);

/* ---------- Achievements UI ---------- */

function renderAchievements() {
  achList.innerHTML = ACHIEVEMENTS.map(
    (a) =>
      `<li class="ach" data-ach="${a.id}"><span class="ach-mark" aria-hidden="true"></span><div><strong>${escapeHtml(a.name)}</strong><span>${escapeHtml(a.desc)}</span><em class="ach-progress" data-progress="${a.id}"></em></div></li>`,
  ).join('');
  updateAchievementsUI();
}

function achievementState() {
  return {
    eaten: game.eaten,
    goldenEaten: game.goldenEaten,
    tasted: game.achState.tasted,
    length: game.segments.length,
    mode: game.mode,
    score: game.score,
    dailyDone: game.dailyDone,
    streak: currentStreak(game.streak, todayKey()),
    bestAtStart: game.bestAtStart,
    fishCombo: game.fishCombo,
    goldenCombo: game.goldenCombo,
  };
}

function updateAchievementsUI() {
  const state = achievementState();
  achList.querySelectorAll('.ach').forEach((item) => {
    const id = item.dataset.ach;
    const open = game.achState.unlocked.includes(id);
    item.classList.toggle('is-open', open);
    const progress = item.querySelector('.ach-progress');
    if (progress) {
      if (open) {
        progress.textContent = '✓';
      } else {
        const p = achievementProgress(id, state);
        progress.textContent = `${p.current}/${p.target}`;
      }
    }
  });
  achCount.textContent = `${game.achState.unlocked.length} / ${ACHIEVEMENTS.length}`;
}

function renderHelp() {
  if (helpGroups) helpGroups.innerHTML = helpHTML();
}

function renderHistory() {
  if (!historyList) return;
  if (game.history.length === 0) {
    historyList.innerHTML = '<li class="history-empty">Пока нет завершённых забегов.</li>';
    return;
  }
  historyList.innerHTML = game.history
    .map((run) => {
      const modeName = MODES[run.mode] ? MODES[run.mode].name : run.mode;
      return `<li class="history-item"><span class="history-mode">${escapeHtml(modeName)}</span><strong class="history-score">${run.score}</strong><span class="history-meta">длина ${run.length} · рыбок ${run.eaten} · ${escapeHtml(formatRunDate(run.date))}</span></li>`;
    })
    .join('');
}

function unlock(id) {
  if (game.achState.unlocked.includes(id)) return;
  const ach = ACHIEVEMENTS.find((a) => a.id === id);
  if (!ach) return;
  game.achState.unlocked.push(id);
  saveAch(game.achState);
  if (game.segments.length > 0) {
    const head = game.segments[0];
    game.floaters.push({
      x: (head.x + 0.5) * CELL,
      y: (head.y + 0.5) * CELL - 52,
      life: 0,
      max: 1.6,
      text: `Достижение: ${ach.name}`,
      big: false,
    });
  }
  soundAchievement();
  updateAchievementsUI();
}

/* ---------- Game logic ---------- */

function spawnFood() {
  return pickSpawnCell({
    cols: game.cols,
    rows: game.rows,
    segments: game.segments,
    obstacles: game.obstacles,
    movers: game.movers,
    goldenFish: game.goldenFish,
    specialFood: game.specialFood,
  }, game.rng);
}

function spawnGoldenFish() {
  return pickSpawnCell({
    cols: game.cols,
    rows: game.rows,
    segments: game.segments,
    obstacles: game.obstacles,
    movers: game.movers,
    food: game.food,
    specialFood: game.specialFood,
  }, game.rng);
}

function spawnSpecialFood() {
  const cell = pickSpawnCell({
    cols: game.cols,
    rows: game.rows,
    segments: game.segments,
    obstacles: game.obstacles,
    movers: game.movers,
    food: game.food,
    goldenFish: game.goldenFish,
  }, game.rng);
  if (!cell) return null;
  const kind = SPECIAL_TYPES[Math.floor(game.rng() * SPECIAL_TYPES.length)];
  return { ...cell, kind };
}

function maybeSpawnSpecialFood() {
  if (game.specialFood || game.goldenFish) return;
  game.specialStreak += 1;
  if (game.eaten < SPECIAL_MIN_EATEN) return;
  // A random chance each fish, with a guaranteed treat after a few tries.
  if (game.specialStreak < SPECIAL_GUARANTEE && game.rng() >= SPECIAL_CHANCE) return;
  const spot = spawnSpecialFood();
  if (!spot) return;
  game.specialFood = spot;
  game.specialRemaining = SPECIAL_LIFETIME;
  game.specialStreak = 0;
  soundSpecialAppear();
  if (spot.kind === 'shield') showCoachTip('shield');
}

function expireSpecialFood() {
  if (!game.specialFood) return;
  spawnFadeSparkles(game.specialFood.x, game.specialFood.y);
  game.specialFood = null;
  game.specialRemaining = 0;
  game.specialStreak = 0;
  game.fishCombo = comboAfterFishMiss();
}

/** Заметная подпись и искры, когда приманка привела золотую рыбку. */
function announceGoldenLure(spot) {
  if (!hasGoldenLure(game.owned)) return;
  spawnBurst(spot.x, spot.y, true);
  game.floaters.push({
    x: (spot.x + 0.5) * CELL,
    y: (spot.y + 0.5) * CELL - 14,
    life: 0,
    max: 1.5,
    text: 'Золотая приманка!',
    big: false,
  });
}

let coachTimer = null;

/** Короткая подсказка новичку: каждая показывается один раз. */
function showCoachTip(id) {
  const tip = tipFor(id, game.tipsSeen);
  if (!tip) return;
  game.tipsSeen = markTipSeen(game.tipsSeen, id);
  saveTipsSeen(game.tipsSeen);
  coachTip.textContent = tip.text;
  coachTip.hidden = false;
  coachTip.classList.remove('is-visible');
  void coachTip.offsetWidth;
  coachTip.classList.add('is-visible');
  clearTimeout(coachTimer);
  coachTimer = setTimeout(() => {
    coachTip.classList.remove('is-visible');
    coachTip.hidden = true;
  }, 4500);
}

function hideCoachTip() {
  clearTimeout(coachTimer);
  coachTip.classList.remove('is-visible');
  coachTip.hidden = true;
}

function forceGoldenFish() {
  if (game.goldenFish) {
    game.goldenRemaining = goldenLifetime(game.owned);
    return;
  }
  const spot = spawnGoldenFish();
  if (!spot) return;
  game.goldenFish = spot;
  game.goldenRemaining = goldenLifetime(game.owned);
  game.goldenStreak = 0;
  soundGoldenAppear();
  announceGoldenLure(spot);
  showCoachTip('golden');
}

function currentGoal() {
  return levelGoal(game.level);
}

function levelState() {
  return {
    levelFish: game.levelFish,
    levelGolden: game.levelGolden,
    levelSpecial: game.levelSpecial,
    mazePassed: game.mazePassed,
  };
}

/** Начало уровня: для цели «лабиринт» ставит стену из коробок с воротами. */
function beginLevel() {
  const goal = currentGoal();
  if (goal.type !== 'maze') {
    game.maze = null;
    game.mazePassed = false;
    return;
  }
  const layout = placeMaze({
    cols: game.cols,
    rows: game.rows,
    segments: game.segments,
    obstacles: game.obstacles,
    movers: game.movers,
    food: game.food,
    goldenFish: game.goldenFish,
    specialFood: game.specialFood,
  });
  if (!layout) {
    // Если стена не помещается, уровень засчитывается без лабиринта.
    game.maze = null;
    game.mazePassed = true;
    return;
  }
  for (const box of layout.obstacles) game.obstacles.push(box);
  game.obstacles.push({ x: layout.gate.x, y: layout.gate.y, kind: GATE_KIND, seed: game.rng() });
  game.maze = { gate: { ...layout.gate }, passage: { ...layout.passage }, opened: false };
  game.mazePassed = false;
  showCoachTip('maze');
}

function bumpBest() {
  if (game.score <= game.best) return;
  game.best = game.score;
  game.bests[game.mode] = game.best;
  saveBest(game.mode, game.best);
  bestEl.classList.remove('bump');
  void bestEl.offsetWidth;
  bestEl.classList.add('bump');
}

/** Уровень пройден: бонус, новый уровень и новая цель. */
function completeLevel() {
  const passed = game.level;
  if (game.maze) {
    spawnFadeSparkles(game.maze.gate.x, game.maze.gate.y);
    game.obstacles = removeMazeWalls(game.obstacles).filter((o) => o.kind !== GATE_KIND);
    game.maze = null;
  }
  const levelMult = game.owned.includes('double_points') ? 2 : 1;
  game.score += LEVEL_BONUS * levelMult;
  game.level = passed + 1;
  game.levelFish = 0;
  game.levelGolden = 0;
  game.levelSpecial = 0;
  game.mazePassed = false;
  const head = game.segments[0];
  game.floaters.push({
    x: (head.x + 0.5) * CELL,
    y: (head.y + 0.5) * CELL - 44,
    life: 0,
    max: 1.8,
    text: `Уровень ${passed}!`,
    big: true,
  });
  game.floaters.push({
    x: (head.x + 0.5) * CELL,
    y: (head.y + 0.5) * CELL - 20,
    life: 0,
    max: 1.5,
    text: `+${LEVEL_BONUS}`,
    big: false,
  });
  soundLevelUp();
  bumpBest();
  recordEvent('level_up', { level: game.level });
  beginLevel();
}

function checkLevel() {
  if (game.state !== 'running') return;
  const goal = currentGoal();
  if (isLevelComplete(goal, levelProgress(goal, levelState()))) completeLevel();
}

/** Ворота лабиринта открываются после первой съеденной рыбки. */
function openMazeGate() {
  if (!game.maze || game.maze.opened) return;
  game.obstacles = openGate(game.obstacles, game.maze.gate);
  game.maze.opened = true;
  spawnFadeSparkles(game.maze.gate.x, game.maze.gate.y);
  game.floaters.push({
    x: (game.maze.gate.x + 0.5) * CELL,
    y: (game.maze.gate.y + 0.5) * CELL - 30,
    life: 0,
    max: 1.4,
    text: 'Ворота открыты!',
    big: false,
  });
  tone(740, 0, 0.09, { volume: 0.045 });
  tone(988, 0.08, 0.14, { volume: 0.045 });
}

/** Новые вещи и пылесосы появляются по ходу забега, до предела поля. */
function growWorld() {
  const target = obstacleTarget(game.eaten, game.obstacleCount);
  let items = game.obstacles.filter((o) => !o.maze && o.kind !== GATE_KIND).length;
  while (items < target) {
    const item = spawnObstacle({
      cols: game.cols,
      rows: game.rows,
      segments: game.segments,
      obstacles: game.obstacles,
      movers: game.movers,
      food: game.food,
      goldenFish: game.goldenFish,
      specialFood: game.specialFood,
      maze: game.maze,
      random: game.rng,
    });
    if (!item) break;
    game.obstacles.push(item);
    items += 1;
  }
  const moverTarget = moverCountTarget(game.eaten, FIELDS[game.field].movers || 0, game.mode);
  while (game.movers.length < moverTarget) {
    const mover = spawnMover({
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
    if (!mover) break;
    game.movers.push(mover);
    game.floaters.push({
      x: (mover.x + 0.5) * CELL,
      y: (mover.y + 0.5) * CELL - 32,
      life: 0,
      max: 1.4,
      text: 'Пылесос!',
      big: false,
    });
    soundSpecialAppear();
    showCoachTip('mover');
  }
}

function maybeSpawnGoldenFish() {
  if (game.goldenFish) return;
  game.goldenStreak += 1;
  const { minEaten, chance, guarantee } = goldenSpawnRules(game.owned);
  if (game.eaten < minEaten) return;
  // A random chance each fish, with a guaranteed appearance after a few tries.
  if (game.goldenStreak < guarantee && game.rng() >= chance) return;
  const spot = spawnGoldenFish();
  if (!spot) return;
  game.goldenFish = spot;
  game.goldenRemaining = goldenLifetime(game.owned);
  game.goldenStreak = 0;
  soundGoldenAppear();
  announceGoldenLure(spot);
  showCoachTip('golden');
}

function expireGoldenFish() {
  if (!game.goldenFish) return;
  spawnFadeSparkles(game.goldenFish.x, game.goldenFish.y);
  game.goldenFish = null;
  game.goldenRemaining = 0;
  game.goldenStreak = 0;
  game.goldenCombo = comboAfterGoldenMiss();
  game.fishCombo = comboAfterFishMiss();
}

function resetRound() {
  hideCoachTip();
  const hx = Math.max(3, Math.floor(game.cols * 0.3));
  const hy = Math.floor(game.rows / 2);
  game.segments = [
    { x: hx, y: hy },
    { x: hx - 1, y: hy },
    { x: hx - 2, y: hy },
    { x: hx - 3, y: hy },
  ];
  game.direction = { ...DIRS.right };
  game.turnQueue = [];
  game.score = 0;
  game.eaten = 0;
  game.bestAtStart = game.best;
  game.interval = BASE_INTERVAL;
  game.acc = 0;
  game.frozenAlpha = 0;
  game.particles = [];
  game.floaters = [];
  game.eatFlash = 0;
  game.hitFlash = 0;
  game.goldenFish = null;
  game.goldenRemaining = 0;
  game.goldenStreak = 0;
  game.specialFood = null;
  game.specialRemaining = 0;
  game.specialStreak = 0;
  game.slowRemaining = 0;
  game.shield = false;
  game.timeRemaining = MODES[game.mode].time;
  game.timerText = '';
  game.goldenEaten = 0;
  game.specialEaten = 0;
  game.goldenCombo = comboAfterGoldenMiss();
  game.fishCombo = comboAfterFishMiss();
  game.runTime = 0;
  game.swipeStart = null;
  game.patternSeed = Math.floor(game.rng() * 0x7fffffff);
  canvasWrap.classList.remove('is-shaking');
  game.obstacles = [];
  game.movers = [];
  game.maze = null;
  game.mazePassed = false;
  game.level = 1;
  game.levelFish = 0;
  game.levelGolden = 0;
  game.levelSpecial = 0;
  game.food = spawnFood();
  beginLevel();
}


function completeDaily() {
  if (game.dailyDone) return;
  game.dailyDone = true;
  saveDailyDone(todayKey(), game.dailyDone);
  game.streak = nextStreak(game.streak, todayKey());
  saveStreak(game.streak);
  const head = game.segments[0];
  game.floaters.push({
    x: (head.x + 0.5) * CELL,
    y: (head.y + 0.5) * CELL - 34,
    life: 0,
    max: 1.5,
    text: 'Задача дня!',
    big: true,
  });
  soundDaily();
  updateDailyUI();
  recordEvent('daily_complete');
  if (currentStreak(game.streak, todayKey()) >= 3) unlock('streak3');
  unlock('daily');
}


function startNewRun() {
  clearTimeout(game.overlayTimer);
  clearTimeout(game.shakeTimer);
  game.savedRun = null;
  clearSavedRun();
  resetRound();
  if (game.owned.includes('start_shield')) game.shield = true;
  hideOverlay();
  game.state = 'running';
  pauseBtn.hidden = false;
  game.lastTime = performance.now();
  updateUI();
  soundStart();
  startMusic();
  recordEvent('run_start', { mode: game.mode, field: game.field });
}

/** Сохраняет идущий или поставленный на паузу забег в localStorage. */
function persistRun() {
  if (game.state !== 'running' && game.state !== 'paused') return;
  game.savedRun = snapshotRun(game);
  saveSavedRun(game.savedRun);
}

/** Продолжает сохранённый забег с того же места. */
function continueRun() {
  const saved = game.savedRun;
  if (!saved || (game.state !== 'ready' && game.state !== 'over')) return;
  game.mode = saved.mode;
  game.field = saved.field;
  saveMode(game.mode);
  saveField(game.field);
  applyFieldSpec(FIELDS[game.field]);
  setupCanvas();
  game.best = game.bests[game.mode];
  game.segments = saved.segments.map((s) => ({ x: s.x, y: s.y }));
  game.direction = { x: saved.direction.x, y: saved.direction.y };
  game.turnQueue = saved.turnQueue.map((d) => ({ x: d.x, y: d.y }));
  game.food = saved.food ? { x: saved.food.x, y: saved.food.y } : null;
  game.obstacles = saved.obstacles.map((o) => ({
    x: o.x,
    y: o.y,
    kind: o.kind,
    seed: o.seed,
    ...(o.maze ? { maze: true } : {}),
  }));
  game.movers = saved.movers.map((m) => ({ ...m }));
  game.level = saved.level;
  game.levelFish = saved.levelFish;
  game.levelGolden = saved.levelGolden;
  game.levelSpecial = saved.levelSpecial;
  game.maze = saved.maze
    ? { gate: { ...saved.maze.gate }, passage: { ...saved.maze.passage }, opened: saved.maze.opened }
    : null;
  game.mazePassed = saved.mazePassed;
  game.goldenFish = saved.goldenFish ? { x: saved.goldenFish.x, y: saved.goldenFish.y } : null;
  game.specialFood = saved.specialFood
    ? { x: saved.specialFood.x, y: saved.specialFood.y, kind: saved.specialFood.kind }
    : null;
  game.specialRemaining = saved.specialRemaining;
  game.specialStreak = saved.specialStreak;
  game.slowRemaining = saved.slowRemaining;
  game.goldenRemaining = saved.goldenRemaining;
  game.goldenStreak = saved.goldenStreak;
  game.score = saved.score;
  game.eaten = saved.eaten;
  game.bestAtStart = saved.bestAtStart;
  game.interval = saved.interval;
  game.timeRemaining = saved.timeRemaining;
  game.timerText = '';
  game.runTime = saved.runTime;
  game.goldenEaten = saved.goldenEaten;
  game.specialEaten = saved.specialEaten;
  game.shield = Boolean(saved.shield);
  game.goldenCombo = saved.goldenCombo;
  game.fishCombo = saved.fishCombo;
  game.patternSeed = Math.floor(game.rng() * 0x7fffffff);
  game.acc = 0;
  game.frozenAlpha = 0;
  game.particles = [];
  game.floaters = [];
  game.eatFlash = 0;
  game.hitFlash = 0;
  game.swipeStart = null;
  canvasWrap.classList.remove('is-shaking');
  game.state = 'running';
  pauseBtn.hidden = false;
  game.lastTime = performance.now();
  hideOverlay();
  updateUI();
  duckMusic(false);
  soundResume();
  startMusic();
}

function resumeGame() {
  if (game.state !== 'paused') return;
  hideOverlay();
  game.state = 'running';
  pauseBtn.hidden = false;
  game.lastTime = performance.now();
  duckMusic(false);
  soundResume();
  startMusic();
}

function pauseGame() {
  if (game.state !== 'running') return;
  game.frozenAlpha = Math.max(0, Math.min(1, game.acc / stepInterval(game.interval, game.slowRemaining)));
  game.state = 'paused';
  pauseBtn.hidden = true;
  stopMusic();
  duckMusic(true);
  persistRun();
  showOverlay('paused');
  soundPause();
}

function endRun(reason) {
  if (game.state !== 'running') return;
  stopMusic();
  const won = reason === 'won';
  const timeUp = reason === 'time';
  game.state = won ? 'won' : timeUp ? 'time' : 'over';
  game.frozenAlpha = won || timeUp ? 0 : 1;
  pauseBtn.hidden = true;
  game.turnQueue = [];
  game.swipeStart = null;

  if (won) {
    soundWin();
  } else if (timeUp) {
    soundTimeUp();
  } else {
    game.hitFlash = 1;
    clearTimeout(game.shakeTimer);
    canvasWrap.classList.remove('is-shaking');
    if (!game.reduceMotion) {
      void canvasWrap.offsetWidth;
      canvasWrap.classList.add('is-shaking');
      game.shakeTimer = setTimeout(() => canvasWrap.classList.remove('is-shaking'), 380);
    }
    soundCrash();
  }

  // Награда монетами за забег.
  game.coins += coinsForRun(game.score);
  saveCoins(game.coins);
  updateUI();
  soundCoins();
  recordEvent('run_end', {
    mode: game.mode,
    score: game.score,
    length: game.segments.length,
    eaten: game.eaten,
    level: game.level,
    reason,
    time: Math.round(game.runTime),
  });
  // Забег окончен — продолжать нечего.
  game.savedRun = null;
  clearSavedRun();
  const isRecord = game.score > 0 && game.score > game.bestAtStart;
  if (isRecord) soundRecord();
  game.history = addRunToHistory(
    game.history,
    { mode: game.mode, score: game.score, length: game.segments.length, eaten: game.eaten },
    todayKey(),
  );
  saveHistory(game.history);
  renderHistory();
  showOverlay(game.state, 280, { isRecord });
}

function tick() {
  if (!game.food) game.food = spawnFood();
  const head = game.segments[0];
  const nx = head.x + game.direction.x;
  const ny = head.y + game.direction.y;

  const eats = eatsAt(nx, ny, {
    food: game.food,
    goldenFish: game.goldenFish,
    specialFood: game.specialFood,
  });

  const reason = collisionReason({
    segments: game.segments,
    direction: game.direction,
    cols: game.cols,
    rows: game.rows,
    obstacles: game.obstacles,
    movers: game.movers,
    grows: eats.any,
  });
  if (reason && game.shield) {
    const escape = shieldEscape({
      segments: game.segments,
      direction: game.direction,
      queue: game.turnQueue,
      cols: game.cols,
      rows: game.rows,
      obstacles: game.obstacles,
      movers: game.movers,
    });
    if (!escape) {
      endRun(reason);
      return;
    }
    game.shield = false;
    game.turnQueue = escape.queue;
    game.direction = escape.direction;
    if (escape.remove) {
      const { x, y } = escape.remove;
      game.obstacles = game.obstacles.filter((o) => o.x !== x || o.y !== y);
      game.movers = game.movers.filter((m) => m.x !== x || m.y !== y);
      spawnBurst(x, y, false);
    }
    const head = game.segments[0];
    game.floaters.push({
      x: (head.x + 0.5) * CELL,
      y: (head.y + 0.5) * CELL - 30,
      life: 0,
      max: 1.2,
      text: 'Щит!',
      big: false,
    });
    soundShield();
    persistRun();
    return;
  }
  if (reason) {
    endRun(reason);
    return;
  }

  game.segments.unshift({ x: nx, y: ny });
  if (!game.mazePassed && passedGate(game.maze, game.segments[0])) {
    game.mazePassed = true;
    spawnBurst(nx, ny, false);
  }

  if (eats.any) {
    const specialKind = eats.special ? game.specialFood.kind : null;
    const { points, goldenMult, fishMult } = eatReward({
      food: eats.food,
      golden: eats.golden,
      specialKind,
      goldenCombo: game.goldenCombo,
      fishCombo: game.fishCombo,
    });
    const scoreMult = game.owned.includes('double_points') ? 2 : 1;
    game.score += points * scoreMult;
    game.eaten += 1;
    if (MODES[game.mode].speedUp) {
      game.interval = intervalAfterEat({ interval: game.interval, eaten: game.eaten, speedUp: true });
    }
    game.eatFlash = 1;

    if (eats.food) {
      game.fishCombo = comboAfterFish(game.fishCombo);
      game.levelFish += 1;
      unlock('first');
    }
    if (eats.golden) {
      game.goldenFish = null;
      game.goldenRemaining = 0;
      game.goldenStreak = 0;
      game.goldenEaten += 1;
      game.levelGolden += 1;
      game.goldenCombo = comboAfterGolden(game.goldenCombo);
      unlock('golden');
    }
    if (eats.special) {
      game.specialFood = null;
      game.specialRemaining = 0;
      game.specialStreak = 0;
      game.specialEaten += 1;
      game.levelSpecial += 1;
      if (!game.achState.tasted.includes(specialKind)) {
        game.achState.tasted.push(specialKind);
        saveAch(game.achState);
      }
      if (game.achState.tasted.length === SPECIAL_TYPES.length) unlock('gourmet');
      if (specialKind === 'mouse') unlock('first');
      if (specialKind === 'milk') game.slowRemaining = SLOW_TIME;
      if (specialKind === 'catnip') forceGoldenFish();
      if (specialKind === 'shield') game.shield = true;
    }
    if (eats.food || eats.golden) openMazeGate();
    if (eats.food) {
      game.food = spawnFood();
      maybeSpawnGoldenFish();
      maybeSpawnSpecialFood();
    }
    growWorld();
    if (!game.food) game.food = spawnFood();

    spawnBurst(nx, ny, eats.golden);
    game.floaters.push({
      x: (nx + 0.5) * CELL,
      y: (ny + 0.5) * CELL - 6,
      life: 0,
      max: eats.golden ? 1.05 : 0.85,
      text: `+${points}`,
      big: eats.golden,
    });
    const comboMult = eats.golden ? goldenMult : eats.food ? fishMult : 0;
    if (comboMult > 1) {
      game.floaters.push({
        x: (nx + 0.5) * CELL,
        y: (ny + 0.5) * CELL + 16,
        life: 0,
        max: 1.2,
        text: `Комбо ×${comboMult}`,
        big: false,
      });
    }
    if (specialKind) {
      game.floaters.push({
        x: (nx + 0.5) * CELL,
        y: (ny + 0.5) * CELL + 16,
        life: 0,
        max: 1.2,
        text: specialKind === 'mouse' ? 'Мышка!' : specialKind === 'milk' ? 'Замедление' : specialKind === 'shield' ? 'Щит!' : 'Мята!',
        big: false,
      });
    }

    if (eats.golden) {
      soundGolden();
    } else if (specialKind === 'shield') {
      soundShield();
    } else if (specialKind) {
      soundSpecial(specialKind);
    } else {
      soundEat();
    }

    bumpBest();
    if (game.segments.length >= 15) unlock('length15');
    if (game.segments.length >= 20) unlock('length20');
    if (game.fishCombo >= 3 && game.goldenCombo >= 3) unlock('combos');
    if (game.mode === 'relax' && game.score >= 50) unlock('relax50');
    if (game.mode === 'timed' && game.score >= 100) unlock('sprint100');
    if (game.bestAtStart > 0 && game.score > game.bestAtStart) unlock('record');
    if (game.segments.length > game.records.longest) {
      game.records.longest = game.segments.length;
      saveRecords(game.records);
    }
    if (game.eaten > game.records.mostEaten) {
      game.records.mostEaten = game.eaten;
      saveRecords(game.records);
    }

    if (game.segments.length >= game.cols * game.rows) {
      updateUI();
      endRun('won');
      return;
    }
  } else {
    game.segments.pop();
  }

  // Буферный поворот вступает в силу к следующему шагу.
  const turn = takeQueuedTurn(game.turnQueue, game.direction);
  game.turnQueue = turn.queue;
  game.direction = turn.direction;

  updateUI();
  persistRun();
}

function inputDir(dir) {
  if (game.state !== 'running') return;
  game.turnQueue = queueDirection(game.turnQueue, game.direction, dir);
}

/* ---------- Overlay ---------- */

let lastOverlayFocus = null;
let lastPopupFocus = null;

function showOverlay(type, delay = 0, data = {}) {
  clearTimeout(game.overlayTimer);
  const reveal = () => {
    overlayContent.innerHTML = overlayTemplate(game, type, data);
    overlay.inert = false;
    overlay.setAttribute('aria-hidden', 'false');
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'overlayTitle');
    overlay.classList.add('is-visible');
    lastOverlayFocus = document.activeElement;
    const focusTarget = overlayContent.querySelector(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    );
    if (focusTarget) focusTarget.focus({ preventScroll: true });
    else overlay.focus({ preventScroll: true });
  };
  if (delay > 0) {
    game.overlayTimer = setTimeout(reveal, delay);
  } else {
    reveal();
  }
}

function openPopup(type) {
  if (game.state === 'running') pauseGame();
  lastPopupFocus = document.activeElement;
  popupContent.innerHTML = popupTemplate(game, type);
  if (!popup.open) popup.showModal();
}

function closePopup() {
  if (popup.open) popup.close();
}

popup.addEventListener('close', () => {
  popupContent.innerHTML = '';
  if (lastPopupFocus && document.contains(lastPopupFocus)) {
    lastPopupFocus.focus({ preventScroll: true });
  }
  lastPopupFocus = null;
});

function hideOverlay() {
  clearTimeout(game.overlayTimer);
  overlay.classList.remove('is-visible');
  overlay.setAttribute('aria-hidden', 'true');
  overlay.removeAttribute('role');
  overlay.removeAttribute('aria-modal');
  overlay.removeAttribute('aria-labelledby');
  overlay.inert = true;
  if (overlay.contains(document.activeElement)) {
    document.activeElement.blur();
  }
  if (lastOverlayFocus && document.contains(lastOverlayFocus)) {
    lastOverlayFocus.focus({ preventScroll: true });
  }
  lastOverlayFocus = null;
}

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
  const buyButton = event.target.closest('[data-buy]');
  if (buyButton) {
    const id = buyButton.dataset.buy;
    const item = SHOP_ITEMS.find((i) => i.id === id);
    if (item && !game.owned.includes(id) && game.coins >= item.cost) {
      game.coins -= item.cost;
      game.owned.push(id);
      saveCoins(game.coins);
      saveOwned(game.owned);
      if (item.character) {
        game.character = id;
        game.bow = id === 'cat_bow';
        saveCharacter(id);
        saveBow(game.bow);
      } else {
        game.activeCosmetic = id;
        saveActiveCosmetic(id);
      }
      recordEvent('purchase', { id });
      openPopup('shop');
    }
    buyButton.blur();
    return;
  }

  const selectCharacterButton = event.target.closest('[data-select-character]');
  if (selectCharacterButton) {
    const id = selectCharacterButton.dataset.selectCharacter;
    if ((id === 'cat' || game.owned.includes(id)) && CHARACTERS[id]) {
      game.character = id;
      game.bow = id === 'cat_bow';
      saveCharacter(id);
      saveBow(game.bow);
      openPopup('shop');
    }
    selectCharacterButton.blur();
    return;
  }

  const equipButton = event.target.closest('[data-equip]');
  if (equipButton) {
    const id = equipButton.dataset.equip;
    if (game.owned.includes(id)) {
      game.activeCosmetic = game.activeCosmetic === id ? null : id;
      saveActiveCosmetic(game.activeCosmetic);
      openPopup('shop');
    }
    equipButton.blur();
    return;
  }

  const shopTabButton = event.target.closest('[data-shop-tab]');
  if (shopTabButton) {
    game.shopTab = shopTabButton.dataset.shopTab;
    openPopup('shop');
    shopTabButton.blur();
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
    const text = `Я набрал ${game.score} очков в Longcat Snake!`;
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
    } catch (e) {
      file = null;
    }
    if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ title: 'Longcat Snake', text, url, files: [file] });
        button.blur();
        return;
      } catch (e) {
        /* fall through */
      }
    }
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Longcat Snake', text, url });
        button.blur();
        return;
      } catch (e) {
        /* fall through */
      }
    }
    if (navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(`${text} ${url}`);
        button.textContent = 'Скопировано!';
        setTimeout(() => { button.textContent = 'Поделиться'; }, 2000);
      } catch (e) {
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
  const nextIndex = event.key === 'ArrowRight'
    ? (index + 1) % tabs.length
    : (index - 1 + tabs.length) % tabs.length;
  game.shopTab = tabs[nextIndex].dataset.shopTab;
  openPopup('shop');
  requestAnimationFrame(() => {
    const nextTab = popupContent.querySelector(`[data-shop-tab="${game.shopTab}"]`);
    if (nextTab) nextTab.focus();
  });
  event.preventDefault();
});

popupContent.addEventListener('keydown', (event) => {
  if (event.key !== 'Tab') return;
  const focusables = [...popupContent.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')]
    .filter((el) => !el.disabled && el.offsetParent !== null);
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
  if (game.mode === 'daily') game.rng = createRng(dailySeed());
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
  joystick: 'Веди пальцем по полю — как джойстиком',
  swipe: 'Свайпай по полю в нужную сторону',
  buttons: 'Нажимай кнопки под полем или стрелки клавиатуры',
};

function applyControlUI() {
  document.body.classList.toggle('control-buttons', game.controlMode === 'buttons');
  if (touchHint) touchHint.textContent = CONTROL_HINTS[game.controlMode];
}

function applyLangUI() {
  document.documentElement.lang = getLang();
}

function syncToggle(kind, on) {
  document.querySelectorAll(`[data-toggle="${kind}"]`).forEach((el) => {
    el.checked = on;
  });
}

const motionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

function updateReducedMotion() {
  game.reduceMotion = Boolean(game.reduceMotionPref || (motionQuery && motionQuery.matches));
  document.body.classList.toggle('reduce-motion', game.reduceMotion);
  if (game.reduceMotion) game.particles = [];
}

/* ---------- Фокус в окне ---------- */

overlay.addEventListener('keydown', (event) => {
  if (event.key !== 'Tab' || !overlay.classList.contains('is-visible')) return;
  const focusables = [...overlayContent.querySelectorAll(
    'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
  )];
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

function frame(now) {
  const dt = Math.min(0.05, Math.max(0, (now - game.lastTime) / 1000));
  game.lastTime = now;

  if (game.state === 'running') {
    game.runTime += dt * 1000;
    if (!game.dailyDone && game.dailyTask.type === 'time' && game.runTime >= game.dailyTask.target * 1000) {
      completeDaily();
    }
    game.acc += dt * 1000;
    while (game.state === 'running' && game.acc >= stepInterval(game.interval, game.slowRemaining)) {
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
    } catch (e) {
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

infoTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    infoTabs.forEach((other) => {
      const on = other === tab;
      other.classList.toggle('is-active', on);
      other.setAttribute('aria-selected', String(on));
    });
    infoPanels.forEach((panel) => {
      panel.classList.toggle('is-active', panel.dataset.infoPanel === tab.dataset.infoTab);
    });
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
  } catch (e) {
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

function showUpdatePrompt() {
  if (document.getElementById('updateBanner')) return;
  const banner = document.createElement('div');
  banner.id = 'updateBanner';
  banner.className = 'update-banner';
  banner.innerHTML = '<span>Доступна новая версия игры.</span><button type="button" class="btn btn--primary btn--compact" data-action="update-app">Обновить</button>';
  document.body.appendChild(banner);
  const button = banner.querySelector('[data-action="update-app"]');
  if (button) {
    button.addEventListener('click', () => {
      if (swRegistration && swRegistration.waiting) {
        swRegistration.waiting.postMessage({ type: 'SKIP_WAITING' });
      }
      navigator.serviceWorker.addEventListener('controllerchange', () => window.location.reload(), { once: true });
      setTimeout(() => window.location.reload(), 500);
    });
  }
}

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').then((registration) => {
      swRegistration = registration;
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
    }).catch(() => {});
  });
}

function dailySeed() {
  const key = todayKey();
  let hash = 0;
  for (let i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  return hash || 1;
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
game.bow = initialBow(game.character, loadBow());
game.controlMode = loadControlMode();
game.rng = game.mode === 'daily' ? createRng(dailySeed()) : createRng();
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
game.tipsSeen = loadTipsSeen();
game.savedRun = sanitizeSavedRun(loadSavedRun());
game.coins = loadCoins();
game.owned = loadOwned();
game.activeCosmetic = loadActiveCosmetic();
if (game.activeCosmetic && !game.owned.includes(game.activeCosmetic)) game.activeCosmetic = null;
if (game.character !== 'cat' && !game.owned.includes(game.character)) {
  game.character = 'cat';
  game.bow = false;
  saveCharacter('cat');
  saveBow(false);
}
loadTelemetry();
if (!game.savedRun) clearSavedRun();

const today = todayKey();
game.dailyTask = pickDailyTask(today);
game.dailyDone = loadDailyDone(today);
game.streak = loadStreak();
if (game.dailyDone) {
  // Совместимость: задача дня могла быть выполнена до появления серии.
  game.streak = nextStreak(game.streak, today);
  saveStreak(game.streak);
}

overlay.inert = true;
if (loadContrast()) document.body.classList.add('theme-contrast');
game.reduceMotionPref = loadReducedMotion();
updateReducedMotion();
if (motionQuery && motionQuery.addEventListener) motionQuery.addEventListener('change', updateReducedMotion);
loadLang();
applyLangUI();
applyControlUI();
renderAchievements();
renderHistory();
renderHelp();
resetRound();
updateUI();
showOverlay('ready');
requestAnimationFrame((now) => {
  game.lastTime = now;
  requestAnimationFrame(frame);
});
