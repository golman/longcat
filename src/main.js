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
  GOLD_CHANCE,
  GOLD_GUARANTEE,
  GOLD_LIFETIME,
  GOLD_MIN_EATEN,
  KEY_DIRS,
  MODES,
  OBSTACLE_TYPES,
  SLOW_TIME,
  SPECIAL_CHANCE,
  SPECIAL_GUARANTEE,
  SPECIAL_LIFETIME,
  SPECIAL_MIN_EATEN,
  SPECIAL_TYPES,
  SPEED_WORDS,
} from './config.js';
import { applyFieldSpec, game } from './state.js';
import {
  addRunToHistory,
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
  intervalAfterEat,
  isDailyComplete,
  nextStreak,
  pickDailyTask,
  queueDirection,
  sanitizeSavedRun,
  snapshotRun,
  speedLevel,
  stepInterval,
  takeQueuedTurn,
} from './rules.js';
import {
  clearSavedRun,
  loadAch,
  loadBests,
  loadCharacter,
  loadDailyDone,
  loadField,
  loadHistory,
  loadMode,
  loadMusic,
  loadRecords,
  loadSavedRun,
  loadSound,
  loadStreak,
  loadVibration,
  saveAch,
  saveBest,
  saveCharacter,
  saveDailyDone,
  saveField,
  saveHistory,
  saveMode,
  saveMusic,
  saveRecords,
  saveSavedRun,
  saveSound,
  saveStreak,
  saveVibration,
  todayKey,
} from './storage.js';
import {
  getAudioCtx,
  isMusicOn,
  isSoundOn,
  isVibrationOn,
  setMusicOn,
  setRunningCheck,
  setSoundOn,
  setVibrationOn,
  soundAchievement,
  soundCrash,
  soundDaily,
  soundEat,
  soundGolden,
  soundGoldenAppear,
  soundPause,
  soundResume,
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
import { overlayTemplate, syncModePicker } from './overlay.js';
import { helpHTML } from './help.js';

/* ---------- DOM ---------- */

const canvas = document.getElementById('game');
const canvasWrap = document.getElementById('canvasWrap');
const overlay = document.getElementById('overlay');
const overlayContent = document.getElementById('overlayContent');
const pauseBtn = document.getElementById('pauseBtn');
const soundBtn = document.getElementById('soundBtn');
const musicBtn = document.getElementById('musicBtn');
const vibBtn = document.getElementById('vibBtn');
const scoreEl = document.getElementById('scoreEl');
const bestEl = document.getElementById('bestEl');
const lengthEl = document.getElementById('lengthEl');
const statsEl = document.getElementById('statsEl');
const timerStat = document.getElementById('timerStat');
const timerEl = document.getElementById('timerEl');
const dailyCard = document.getElementById('dailyCard');
const dailyStatus = document.getElementById('dailyStatus');
const dailyText = document.getElementById('dailyText');
const dailyProgress = document.getElementById('dailyProgress');
const dailyStreak = document.getElementById('dailyStreak');
const recClassic = document.getElementById('recClassic');
const recRelax = document.getElementById('recRelax');
const recTimed = document.getElementById('recTimed');
const recLongest = document.getElementById('recLongest');
const recEaten = document.getElementById('recEaten');
const achList = document.getElementById('achList');
const achCount = document.getElementById('achCount');
const historyList = document.getElementById('historyList');
const helpGroups = document.getElementById('helpGroups');
const speedBars = [...document.querySelectorAll('#speedBars i')];
const speedText = document.getElementById('speedText');
const dpadButtons = [...document.querySelectorAll('.dpad-btn')];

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
      `<li class="ach" data-ach="${a.id}"><span class="ach-mark" aria-hidden="true"></span><div><strong>${a.name}</strong><span>${a.desc}</span></div></li>`,
  ).join('');
  updateAchievementsUI();
}

function updateAchievementsUI() {
  achList.querySelectorAll('.ach').forEach((item) => {
    item.classList.toggle('is-open', game.achState.unlocked.includes(item.dataset.ach));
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
      return `<li class="history-item"><span class="history-mode">${modeName}</span><strong class="history-score">${run.score}</strong><span class="history-meta">длина ${run.length} · рыбок ${run.eaten} · ${formatRunDate(run.date)}</span></li>`;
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
  const occupied = new Set(game.segments.map((s) => s.y * game.cols + s.x));
  for (const o of game.obstacles) occupied.add(o.y * game.cols + o.x);
  if (game.goldenFish) occupied.add(game.goldenFish.y * game.cols + game.goldenFish.x);
  if (game.specialFood) occupied.add(game.specialFood.y * game.cols + game.specialFood.x);
  const free = [];
  for (let i = 0; i < game.cols * game.rows; i++) {
    if (!occupied.has(i)) free.push(i);
  }
  if (free.length === 0) return null;
  const cell = free[Math.floor(Math.random() * free.length)];
  return { x: cell % game.cols, y: Math.floor(cell / game.cols) };
}

function spawnGoldenFish() {
  const occupied = new Set(game.segments.map((s) => s.y * game.cols + s.x));
  for (const o of game.obstacles) occupied.add(o.y * game.cols + o.x);
  if (game.food) occupied.add(game.food.y * game.cols + game.food.x);
  if (game.specialFood) occupied.add(game.specialFood.y * game.cols + game.specialFood.x);
  const free = [];
  for (let i = 0; i < game.cols * game.rows; i++) {
    if (!occupied.has(i)) free.push(i);
  }
  if (free.length === 0) return null;
  const cell = free[Math.floor(Math.random() * free.length)];
  return { x: cell % game.cols, y: Math.floor(cell / game.cols) };
}

function spawnSpecialFood() {
  const occupied = new Set(game.segments.map((s) => s.y * game.cols + s.x));
  for (const o of game.obstacles) occupied.add(o.y * game.cols + o.x);
  if (game.food) occupied.add(game.food.y * game.cols + game.food.x);
  if (game.goldenFish) occupied.add(game.goldenFish.y * game.cols + game.goldenFish.x);
  const free = [];
  for (let i = 0; i < game.cols * game.rows; i++) {
    if (!occupied.has(i)) free.push(i);
  }
  if (free.length === 0) return null;
  const cell = free[Math.floor(Math.random() * free.length)];
  const kind = SPECIAL_TYPES[Math.floor(Math.random() * SPECIAL_TYPES.length)];
  return { x: cell % game.cols, y: Math.floor(cell / game.cols), kind };
}

function maybeSpawnSpecialFood() {
  if (game.specialFood || game.goldenFish) return;
  game.specialStreak += 1;
  if (game.eaten < SPECIAL_MIN_EATEN) return;
  // A random chance each fish, with a guaranteed treat after a few tries.
  if (game.specialStreak < SPECIAL_GUARANTEE && Math.random() >= SPECIAL_CHANCE) return;
  const spot = spawnSpecialFood();
  if (!spot) return;
  game.specialFood = spot;
  game.specialRemaining = SPECIAL_LIFETIME;
  game.specialStreak = 0;
  soundSpecialAppear();
}

function expireSpecialFood() {
  if (!game.specialFood) return;
  spawnFadeSparkles(game.specialFood.x, game.specialFood.y);
  game.specialFood = null;
  game.specialRemaining = 0;
  game.specialStreak = 0;
  game.fishCombo = comboAfterFishMiss();
}

function forceGoldenFish() {
  if (game.goldenFish) {
    game.goldenRemaining = GOLD_LIFETIME;
    return;
  }
  const spot = spawnGoldenFish();
  if (!spot) return;
  game.goldenFish = spot;
  game.goldenRemaining = GOLD_LIFETIME;
  game.goldenStreak = 0;
  soundGoldenAppear();
}

function spawnObstacles() {
  game.obstacles = [];
  const taken = new Set();
  // Keep the starting row clear so the cat always has room to move.
  const startY = Math.floor(game.rows / 2);
  for (let x = 0; x < game.cols; x++) taken.add(startY * game.cols + x);
  const kinds = [...OBSTACLE_TYPES];
  let guard = 0;
  while (game.obstacles.length < game.obstacleCount && guard < 600) {
    guard += 1;
    const x = Math.floor(Math.random() * game.cols);
    const y = Math.floor(Math.random() * game.rows);
    // Leave a one-cell gap around each thing to keep paths open.
    let clear = true;
    for (let dy = -1; dy <= 1 && clear; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const cx = x + dx;
        const cy = y + dy;
        if (cx < 0 || cx >= game.cols || cy < 0 || cy >= game.rows) continue;
        if (taken.has(cy * game.cols + cx)) {
          clear = false;
          break;
        }
      }
    }
    if (!clear) continue;
    taken.add(y * game.cols + x);
    const kind = game.obstacles.length < kinds.length
      ? kinds[game.obstacles.length]
      : kinds[Math.floor(Math.random() * kinds.length)];
    game.obstacles.push({ x, y, kind, seed: Math.random() });
  }
}

function maybeSpawnGoldenFish() {
  if (game.goldenFish) return;
  game.goldenStreak += 1;
  if (game.eaten < GOLD_MIN_EATEN) return;
  // A random chance each fish, with a guaranteed appearance after a few tries.
  if (game.goldenStreak < GOLD_GUARANTEE && Math.random() >= GOLD_CHANCE) return;
  const spot = spawnGoldenFish();
  if (!spot) return;
  game.goldenFish = spot;
  game.goldenRemaining = GOLD_LIFETIME;
  game.goldenStreak = 0;
  soundGoldenAppear();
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
  game.timeRemaining = MODES[game.mode].time;
  game.timerText = '';
  game.goldenEaten = 0;
  game.specialEaten = 0;
  game.goldenCombo = comboAfterGoldenMiss();
  game.fishCombo = comboAfterFishMiss();
  game.runTime = 0;
  game.swipeStart = null;
  canvasWrap.classList.remove('is-shaking');
  spawnObstacles();
  game.food = spawnFood();
}

function updateTimerUI() {
  const timed = MODES[game.mode].time > 0;
  timerStat.hidden = !timed;
  statsEl.classList.toggle('has-timer', timed);
  if (!timed) return;
  const text = String(Math.max(0, Math.ceil(game.timeRemaining / 1000)));
  if (text !== game.timerText) {
    game.timerText = text;
    timerEl.textContent = text;
    timerStat.classList.toggle('is-low', game.timeRemaining > 0 && game.timeRemaining <= 10000);
  }
}

function dailyValue() {
  if (game.state !== 'running' && game.state !== 'paused') return 0;
  return dailyValueFor(game.dailyTask, {
    score: game.score,
    eaten: game.eaten,
    length: game.segments.length,
    goldenEaten: game.goldenEaten,
    specialEaten: game.specialEaten,
    runTime: game.runTime,
  });
}

function updateDailyUI() {
  const value = Math.min(game.dailyTask.target, dailyValue());
  dailyText.textContent = game.dailyTask.text;
  dailyStatus.textContent = game.dailyDone ? 'Готово!' : 'В процессе';
  dailyProgress.textContent = game.dailyDone ? 'Засчитано сегодня' : `${value} / ${game.dailyTask.target}`;
  dailyCard.classList.toggle('is-done', game.dailyDone);
  const streak = currentStreak(game.streak, todayKey());
  dailyStreak.textContent = `Серия: ${streak} ${daysWord(streak)}`;
  dailyStreak.classList.toggle('is-active', streak > 0);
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
  unlock('daily');
}

function updateUI() {
  scoreEl.textContent = String(game.score);
  bestEl.textContent = String(game.best);
  lengthEl.textContent = String(game.segments.length);
  const level = speedLevel(game.interval);
  speedBars.forEach((bar, index) => bar.classList.toggle('is-on', index < level));
  speedText.textContent = SPEED_WORDS[level - 1];
  updateTimerUI();
  recClassic.textContent = String(game.bests.classic);
  recRelax.textContent = String(game.bests.relax);
  recTimed.textContent = String(game.bests.timed);
  recLongest.textContent = String(game.records.longest);
  recEaten.textContent = String(game.records.mostEaten);
  if (!game.dailyDone && game.state === 'running' && isDailyComplete(game.dailyTask, dailyValue())) completeDaily();
  updateDailyUI();
}

function startNewRun() {
  clearTimeout(game.overlayTimer);
  clearTimeout(game.shakeTimer);
  game.savedRun = null;
  clearSavedRun();
  resetRound();
  hideOverlay();
  game.state = 'running';
  pauseBtn.hidden = false;
  game.lastTime = performance.now();
  updateUI();
  soundStart();
  startMusic();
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
  game.obstacles = saved.obstacles.map((o) => ({ x: o.x, y: o.y, kind: o.kind, seed: o.seed }));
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
  game.goldenCombo = saved.goldenCombo;
  game.fishCombo = saved.fishCombo;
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
  soundResume();
  startMusic();
}

function resumeGame() {
  if (game.state !== 'paused') return;
  hideOverlay();
  game.state = 'running';
  pauseBtn.hidden = false;
  game.lastTime = performance.now();
  soundResume();
  startMusic();
}

function pauseGame() {
  if (game.state !== 'running') return;
  game.frozenAlpha = Math.max(0, Math.min(1, game.acc / stepInterval(game.interval, game.slowRemaining)));
  game.state = 'paused';
  pauseBtn.hidden = true;
  stopMusic();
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
    void canvasWrap.offsetWidth;
    canvasWrap.classList.add('is-shaking');
    game.shakeTimer = setTimeout(() => canvasWrap.classList.remove('is-shaking'), 380);
    soundCrash();
  }

  updateUI();
  // Забег окончен — продолжать нечего.
  game.savedRun = null;
  clearSavedRun();
  const isRecord = game.score > 0 && game.score > game.bestAtStart;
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
    grows: eats.any,
  });
  if (reason) {
    endRun(reason);
    return;
  }

  game.segments.unshift({ x: nx, y: ny });

  if (eats.any) {
    const specialKind = eats.special ? game.specialFood.kind : null;
    const { points, goldenMult, fishMult } = eatReward({
      food: eats.food,
      golden: eats.golden,
      specialKind,
      goldenCombo: game.goldenCombo,
      fishCombo: game.fishCombo,
    });
    game.score += points;
    game.eaten += 1;
    if (MODES[game.mode].speedUp) {
      game.interval = intervalAfterEat({ interval: game.interval, eaten: game.eaten, speedUp: true });
    }
    game.eatFlash = 1;

    if (eats.food) {
      game.fishCombo = comboAfterFish(game.fishCombo);
      unlock('first');
    }
    if (eats.golden) {
      game.goldenFish = null;
      game.goldenRemaining = 0;
      game.goldenStreak = 0;
      game.goldenEaten += 1;
      game.goldenCombo = comboAfterGolden(game.goldenCombo);
      unlock('golden');
    }
    if (eats.special) {
      game.specialFood = null;
      game.specialRemaining = 0;
      game.specialStreak = 0;
      game.specialEaten += 1;
      if (!game.achState.tasted.includes(specialKind)) {
        game.achState.tasted.push(specialKind);
        saveAch(game.achState);
      }
      if (game.achState.tasted.length === SPECIAL_TYPES.length) unlock('gourmet');
      if (specialKind === 'mouse') unlock('first');
      if (specialKind === 'milk') game.slowRemaining = SLOW_TIME;
      if (specialKind === 'catnip') forceGoldenFish();
    }
    if (eats.food) {
      game.food = spawnFood();
      maybeSpawnGoldenFish();
      maybeSpawnSpecialFood();
    }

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
        text: specialKind === 'mouse' ? 'Мышка!' : specialKind === 'milk' ? 'Замедление' : 'Мята!',
        big: false,
      });
    }

    if (eats.golden) {
      soundGolden();
    } else if (specialKind) {
      soundSpecial(specialKind);
    } else {
      soundEat();
    }

    if (game.score > game.best) {
      game.best = game.score;
      game.bests[game.mode] = game.best;
      saveBest(game.mode, game.best);
      bestEl.classList.remove('bump');
      void bestEl.offsetWidth;
      bestEl.classList.add('bump');
    }
    if (game.segments.length >= 15) unlock('length15');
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
    overlay.focus({ preventScroll: true });
  };
  if (delay > 0) {
    game.overlayTimer = setTimeout(reveal, delay);
  } else {
    reveal();
  }
}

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
}

overlayContent.addEventListener('click', (event) => {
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
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const action = button.dataset.action;
  if (action === 'start' || action === 'restart') {
    startNewRun();
  } else if (action === 'resume') {
    resumeGame();
  } else if (action === 'continue') {
    continueRun();
  }
});

/* ---------- Settings ---------- */

function setMode(next) {
  if (!MODES[next] || next === game.mode) return;
  if (game.state === 'running' || game.state === 'paused') return;
  game.mode = next;
  saveMode(next);
  game.best = game.bests[game.mode];
  game.timeRemaining = MODES[next].time;
  game.timerText = '';
  updateUI();
  syncModePicker(overlayContent, game);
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
  syncModePicker(overlayContent, game);
  tone(520, 0, 0.08, { volume: 0.035 });
}

function setCharacter(next) {
  if (!CHARACTERS[next] || next === game.character) return;
  if (game.state === 'running' || game.state === 'paused') return;
  game.character = next;
  saveCharacter(next);
  syncModePicker(overlayContent, game);
  tone(700, 0, 0.08, { volume: 0.035 });
}

function applySoundUI() {
  soundBtn.classList.toggle('is-muted', !isSoundOn());
  const label = isSoundOn() ? 'Выключить звук' : 'Включить звук';
  soundBtn.setAttribute('aria-label', label);
  soundBtn.title = label;
}

function applyMusicUI() {
  musicBtn.classList.toggle('is-muted', !isMusicOn());
  const label = isMusicOn() ? 'Выключить музыку' : 'Включить музыку';
  musicBtn.setAttribute('aria-label', label);
  musicBtn.title = label;
}

function applyVibrateUI() {
  vibBtn.classList.toggle('is-muted', !isVibrationOn());
  const label = isVibrationOn() ? 'Выключить вибрацию' : 'Включить вибрацию';
  vibBtn.setAttribute('aria-label', label);
  vibBtn.title = label;
}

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

  if (dir) {
    event.preventDefault();
    if (game.state === 'running') inputDir(dir);
  }
});

pauseBtn.addEventListener('click', () => pauseGame());

soundBtn.addEventListener('click', (event) => {
  setSoundOn(!isSoundOn());
  saveSound(isSoundOn());
  applySoundUI();
  if (isSoundOn()) {
    getAudioCtx();
    tone(660, 0, 0.1, { endFreq: 880, volume: 0.045 });
    if (game.state === 'running') startMusic();
  } else {
    stopMusic();
  }
  // Mouse users should not keep focus on the sound button.
  if (event.detail > 0) soundBtn.blur();
});

musicBtn.addEventListener('click', (event) => {
  setMusicOn(!isMusicOn());
  saveMusic(isMusicOn());
  applyMusicUI();
  if (isMusicOn()) {
    getAudioCtx();
    tone(784, 0, 0.09, { volume: 0.04 });
    if (game.state === 'running') startMusic();
  } else {
    stopMusic();
  }
  if (event.detail > 0) musicBtn.blur();
});

vibBtn.addEventListener('click', (event) => {
  setVibrationOn(!isVibrationOn());
  saveVibration(isVibrationOn());
  applyVibrateUI();
  if (isVibrationOn()) vibrate(25);
  if (event.detail > 0) vibBtn.blur();
});

dpadButtons.forEach((button) => {
  button.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    const dir = DIRS[button.dataset.dir];
    if (dir) inputDir(dir);
  });
  button.addEventListener('contextmenu', (event) => event.preventDefault());
});

// Swipe control on the board.
canvas.addEventListener('pointerdown', (event) => {
  if (game.state !== 'running') return;
  game.swipeStart = { id: event.pointerId, x: event.clientX, y: event.clientY };
});

window.addEventListener('pointerup', (event) => {
  const swipe = game.swipeStart;
  if (!swipe || event.pointerId !== swipe.id) return;
  const dx = event.clientX - swipe.x;
  const dy = event.clientY - swipe.y;
  game.swipeStart = null;
  if (game.state !== 'running') return;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
  if (Math.abs(dx) > Math.abs(dy)) {
    inputDir(dx > 0 ? DIRS.right : DIRS.left);
  } else {
    inputDir(dy > 0 ? DIRS.down : DIRS.up);
  }
});

window.addEventListener('pointercancel', () => {
  game.swipeStart = null;
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden && game.state === 'running') pauseGame();
});

// Последний шанс сохранить забег перед закрытием или перезагрузкой вкладки.
window.addEventListener('pagehide', persistRun);

/* ---------- Boot ---------- */

setRunningCheck(() => game.state === 'running');

game.mode = loadMode();
game.field = loadField();
game.character = loadCharacter();
applyFieldSpec(FIELDS[game.field]);
setupCanvas();

game.bests = loadBests();
game.best = game.bests[game.mode];
setSoundOn(loadSound());
setMusicOn(loadMusic());
setVibrationOn(loadVibration());
game.records = loadRecords();
game.history = loadHistory();
game.achState = loadAch();
game.savedRun = sanitizeSavedRun(loadSavedRun());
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
applySoundUI();
applyMusicUI();
applyVibrateUI();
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
