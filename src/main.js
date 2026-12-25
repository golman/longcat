import '@fontsource-variable/unbounded';
import '@fontsource-variable/manrope';
import './style.css';

/* ============================================================
   Longcat Snake — классическая «Змейка» с длинным котом
   ============================================================ */

const CELL = 30;
let COLS = 20;
let ROWS = 20;
let SIZE = COLS * CELL;
const BASE_INTERVAL = 155;
const MIN_INTERVAL = 78;
const SPEED_STEP = 4;
const POINTS = 10;
const GOLD_POINTS = 50;
const GOLD_LIFETIME = 6500;
const GOLD_MIN_EATEN = 3;
const GOLD_CHANCE = 0.35;
const GOLD_GUARANTEE = 6;
const OBSTACLE_TYPES = ['box', 'pillow', 'bowl', 'yarn'];
let OBSTACLE_COUNT = 8;
const SPECIAL_LIFETIME = 8000;
const SPECIAL_MIN_EATEN = 2;
const SPECIAL_CHANCE = 0.3;
const SPECIAL_GUARANTEE = 5;
const SPECIAL_TYPES = ['mouse', 'milk', 'catnip'];
const SPECIAL_POINTS = { mouse: 25, milk: 15, catnip: 15 };
const SLOW_FACTOR = 1.35;
const SLOW_TIME = 6000;
const TAU = Math.PI * 2;
const BEST_KEY = 'longcat-snake-best';
const MODE_KEY = 'longcat-snake-mode';
const SOUND_KEY = 'longcat-snake-sound';
const FIELD_KEY = 'longcat-snake-field';
const CHAR_KEY = 'longcat-snake-character';
const MUSIC_KEY = 'longcat-snake-music';
const VIB_KEY = 'longcat-snake-vibration';
const DAILY_KEY = 'longcat-snake-daily';
const RECORDS_KEY = 'longcat-snake-records';
const ACH_KEY = 'longcat-snake-achievements';

const ACHIEVEMENTS = [
  { id: 'first', name: 'Первая рыбка', desc: 'Съешь первую рыбку.' },
  { id: 'golden', name: 'Золотая рыбка', desc: 'Съешь золотую рыбку.' },
  { id: 'gourmet', name: 'Гурман', desc: 'Попробуй все три лакомства за всё время.' },
  { id: 'length15', name: 'Длинный кот', desc: 'Вырасти до 15 клеток.' },
  { id: 'relax50', name: 'Без спешки', desc: 'Набери 50 очков в режиме «Без спешки».' },
  { id: 'sprint100', name: 'Спринтер', desc: 'Набери 100 очков в режиме «На время».' },
  { id: 'daily', name: 'Планы на день', desc: 'Выполни задачу дня.' },
  { id: 'record', name: 'Рекордсмен', desc: 'Побей свой рекорд.' },
];

const DAILY_TASKS = [
  { type: 'score', target: 60, text: 'Набери 60 очков за один забег.' },
  { type: 'eaten', target: 6, text: 'Съешь 6 вкусняшек за один забег.' },
  { type: 'length', target: 9, text: 'Вырасти до 9 клеток за один забег.' },
  { type: 'golden', target: 1, text: 'Съешь золотую рыбку за забег.' },
  { type: 'special', target: 2, text: 'Съешь 2 лакомства за один забег.' },
  { type: 'time', target: 30, text: 'Продержись 30 секунд в одном забеге.' },
];

const CHARACTERS = {
  cat: {
    name: 'Кот',
    hint: 'Тот самый длинный кот.',
    body: '#fffaf0',
    inner: '#f3b2ad',
    nose: '#ee8d87',
    tailTip: '#f3b2ad',
    ears: 'cat',
    patch: false,
  },
  dog: {
    name: 'Такса',
    hint: 'Длинная такса с висячими ушами.',
    body: '#e3b778',
    inner: '#b9834a',
    nose: '#20261f',
    tailTip: '#b9834a',
    ears: 'floppy',
    patch: false,
  },
  panda: {
    name: 'Панда',
    hint: 'Панда с чёрными ушами и пятнами.',
    body: '#fffaf0',
    inner: '#20261f',
    nose: '#20261f',
    tailTip: '#20261f',
    ears: 'round',
    patch: true,
  },
};

const FIELDS = {
  small: {
    name: 'Маленькое',
    hint: 'Поле 14 × 14 и 5 вещей. Тесно, зато быстро.',
    cols: 14,
    rows: 14,
    obstacles: 5,
  },
  normal: {
    name: 'Обычное',
    hint: 'Поле 20 × 20 и 8 вещей. Золотая середина.',
    cols: 20,
    rows: 20,
    obstacles: 8,
  },
  large: {
    name: 'Большое',
    hint: 'Поле 26 × 26 и 12 вещей. Много простора.',
    cols: 26,
    rows: 26,
    obstacles: 12,
  },
};

const MODES = {
  classic: {
    name: 'Классика',
    hint: 'Скорость растёт с каждой рыбкой. Рекорд сохраняется.',
    speedUp: true,
    time: 0,
  },
  relax: {
    name: 'Без спешки',
    hint: 'Скорость не растёт — можно спокойно думать.',
    speedUp: false,
    time: 0,
  },
  timed: {
    name: 'На время',
    hint: '45 секунд на охоту. Успей набрать больше очков!',
    speedUp: true,
    time: 45000,
  },
};

const COLORS = {
  ink: '#20261f',
  inkSoft: '#5b6057',
  cream: '#fffaf0',
  mustard: '#f4b63f',
  tomato: '#e9553c',
  pink: '#f3b2ad',
  board: '#163f35',
  boardLight: 'rgba(255, 248, 232, 0.032)',
};

const DIRS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

const KEY_DIRS = {
  ArrowUp: DIRS.up,
  KeyW: DIRS.up,
  ArrowDown: DIRS.down,
  KeyS: DIRS.down,
  ArrowLeft: DIRS.left,
  KeyA: DIRS.left,
  ArrowRight: DIRS.right,
  KeyD: DIRS.right,
};

const SPEED_WORDS = ['спокойная', 'бодрая', 'шустрая', 'кошачья', 'ураган'];

const MUSIC_STEP = 0.24;
const MUSIC_MELODY = [
  523.25, 0, 659.25, 0, 783.99, 0, 659.25, 587.33, 523.25, 0, 440, 0, 523.25, 0, 0, 0,
  440, 0, 523.25, 0, 659.25, 0, 587.33, 523.25, 392, 0, 440, 0, 523.25, 0, 0, 0,
];
const MUSIC_BASS = [130.81, 0, 98, 0, 110, 0, 82.41, 0, 87.31, 0, 98, 0, 130.81, 0, 98, 0];

const PAW_SPOTS = [
  [0.1, 0.15, 0.24],
  [0.85, 0.1, -0.3],
  [0.15, 0.8, -0.16],
  [0.8, 0.85, 0.32],
  [0.5, 0.3, 0.5],
  [0.35, 0.65, -0.4],
];

/* ---------- DOM ---------- */

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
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
const recClassic = document.getElementById('recClassic');
const recRelax = document.getElementById('recRelax');
const recTimed = document.getElementById('recTimed');
const recLongest = document.getElementById('recLongest');
const recEaten = document.getElementById('recEaten');
const achList = document.getElementById('achList');
const achCount = document.getElementById('achCount');
const speedBars = [...document.querySelectorAll('#speedBars i')];
const speedText = document.getElementById('speedText');
const dpadButtons = [...document.querySelectorAll('.dpad-btn')];

/* ---------- Storage ---------- */

function loadNumber(key, fallback) {
  try {
    const value = Number(localStorage.getItem(key));
    return Number.isFinite(value) ? value : fallback;
  } catch {
    return fallback;
  }
}

function bestKey(forMode) {
  return forMode === 'classic' ? BEST_KEY : `${BEST_KEY}-${forMode}`;
}

function saveBest() {
  try {
    localStorage.setItem(bestKey(mode), String(best));
  } catch {
    /* storage can be unavailable in private mode */
  }
}

function loadBests() {
  const out = {};
  for (const key of Object.keys(MODES)) {
    out[key] = Math.max(0, Math.floor(loadNumber(bestKey(key), 0)));
  }
  return out;
}

function loadMode() {
  try {
    const saved = localStorage.getItem(MODE_KEY);
    return saved && MODES[saved] ? saved : 'classic';
  } catch {
    return 'classic';
  }
}

function saveMode() {
  try {
    localStorage.setItem(MODE_KEY, mode);
  } catch {
    /* ignore */
  }
}

function loadField() {
  try {
    const saved = localStorage.getItem(FIELD_KEY);
    return saved && FIELDS[saved] ? saved : 'normal';
  } catch {
    return 'normal';
  }
}

function saveField() {
  try {
    localStorage.setItem(FIELD_KEY, field);
  } catch {
    /* ignore */
  }
}

function loadCharacter() {
  try {
    const saved = localStorage.getItem(CHAR_KEY);
    return saved && CHARACTERS[saved] ? saved : 'cat';
  } catch {
    return 'cat';
  }
}

function saveCharacter() {
  try {
    localStorage.setItem(CHAR_KEY, character);
  } catch {
    /* ignore */
  }
}

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function pickDailyTask(key) {
  let hash = 0;
  for (let i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  return DAILY_TASKS[hash % DAILY_TASKS.length];
}

function loadDaily() {
  const key = todayKey();
  dailyTask = pickDailyTask(key);
  dailyDone = false;
  try {
    const saved = JSON.parse(localStorage.getItem(DAILY_KEY) || 'null');
    if (saved && saved.date === key && saved.done) dailyDone = true;
  } catch {
    /* ignore */
  }
}

function saveDaily() {
  try {
    localStorage.setItem(DAILY_KEY, JSON.stringify({ date: todayKey(), done: dailyDone }));
  } catch {
    /* ignore */
  }
}

function loadAch() {
  try {
    const saved = JSON.parse(localStorage.getItem(ACH_KEY) || 'null');
    if (saved && typeof saved === 'object') {
      return {
        unlocked: Array.isArray(saved.unlocked)
          ? saved.unlocked.filter((id) => ACHIEVEMENTS.some((a) => a.id === id))
          : [],
        tasted: Array.isArray(saved.tasted)
          ? saved.tasted.filter((kind) => SPECIAL_TYPES.includes(kind))
          : [],
      };
    }
  } catch {
    /* ignore */
  }
  return { unlocked: [], tasted: [] };
}

function saveAch() {
  try {
    localStorage.setItem(ACH_KEY, JSON.stringify(achState));
  } catch {
    /* ignore */
  }
}

function renderAchievements() {
  achList.innerHTML = ACHIEVEMENTS.map(
    (a) =>
      `<li class="ach" data-ach="${a.id}"><span class="ach-mark" aria-hidden="true"></span><div><strong>${a.name}</strong><span>${a.desc}</span></div></li>`,
  ).join('');
  updateAchievementsUI();
}

function updateAchievementsUI() {
  achList.querySelectorAll('.ach').forEach((item) => {
    item.classList.toggle('is-open', achState.unlocked.includes(item.dataset.ach));
  });
  achCount.textContent = `${achState.unlocked.length} / ${ACHIEVEMENTS.length}`;
}

function unlock(id) {
  if (achState.unlocked.includes(id)) return;
  const ach = ACHIEVEMENTS.find((a) => a.id === id);
  if (!ach) return;
  achState.unlocked.push(id);
  saveAch();
  if (segments.length > 0) {
    const head = segments[0];
    floaters.push({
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

function loadRecords() {
  try {
    const saved = JSON.parse(localStorage.getItem(RECORDS_KEY) || 'null');
    if (saved && typeof saved === 'object') {
      return {
        longest: Math.max(4, Math.floor(Number(saved.longest) || 0)),
        mostEaten: Math.max(0, Math.floor(Number(saved.mostEaten) || 0)),
      };
    }
  } catch {
    /* ignore */
  }
  return { longest: 4, mostEaten: 0 };
}

function saveRecords() {
  try {
    localStorage.setItem(RECORDS_KEY, JSON.stringify(records));
  } catch {
    /* ignore */
  }
}

function loadSound() {
  try {
    return localStorage.getItem(SOUND_KEY) !== 'off';
  } catch {
    return true;
  }
}

function saveSound() {
  try {
    localStorage.setItem(SOUND_KEY, soundOn ? 'on' : 'off');
  } catch {
    /* ignore */
  }
}

function loadMusic() {
  try {
    return localStorage.getItem(MUSIC_KEY) !== 'off';
  } catch {
    return true;
  }
}

function saveMusic() {
  try {
    localStorage.setItem(MUSIC_KEY, musicOn ? 'on' : 'off');
  } catch {
    /* ignore */
  }
}

function loadVibration() {
  try {
    return localStorage.getItem(VIB_KEY) !== 'off';
  } catch {
    return true;
  }
}

function saveVibration() {
  try {
    localStorage.setItem(VIB_KEY, vibrationOn ? 'on' : 'off');
  } catch {
    /* ignore */
  }
}

/* ---------- State ---------- */

let mode = loadMode();
let field = loadField();
let character = loadCharacter();
{
  const spec = FIELDS[field];
  COLS = spec.cols;
  ROWS = spec.rows;
  SIZE = COLS * CELL;
  OBSTACLE_COUNT = spec.obstacles;
}
const bests = loadBests();
let best = bests[mode];
let soundOn = loadSound();
let musicOn = loadMusic();
let vibrationOn = loadVibration();
let timeRemaining = 0;
let timerText = '';
let records = loadRecords();
let goldenCombo = 0;
let achState = loadAch();
let dailyTask = DAILY_TASKS[0];
let dailyDone = false;
let goldenEaten = 0;
let specialEaten = 0;
let runTime = 0;

let segments = [];
let direction = { ...DIRS.right };
let turnQueue = [];
let food = null;
let obstacles = [];
let specialFood = null;
let specialRemaining = 0;
let specialStreak = 0;
let slowRemaining = 0;
let goldenFish = null;
let goldenRemaining = 0;
let goldenStreak = 0;
let state = 'ready';
let score = 0;
let eaten = 0;
let bestAtStart = best;
let interval = BASE_INTERVAL;
let acc = 0;
let lastTime = performance.now();
let frozenAlpha = 0;
let particles = [];
let floaters = [];
let eatFlash = 0;
let hitFlash = 0;
let overlayTimer = null;
let shakeTimer = null;
let swipeStart = null;
let dpr = 1;

/* ---------- Canvas setup ---------- */

function setupCanvas() {
  dpr = Math.min(window.devicePixelRatio || 1, 3);
  canvas.width = Math.round(SIZE * dpr);
  canvas.height = Math.round(SIZE * dpr);
}

setupCanvas();
window.addEventListener('resize', setupCanvas);

/* ---------- Game logic ---------- */

function spawnFood() {
  const occupied = new Set(segments.map((s) => s.y * COLS + s.x));
  for (const o of obstacles) occupied.add(o.y * COLS + o.x);
  if (goldenFish) occupied.add(goldenFish.y * COLS + goldenFish.x);
  if (specialFood) occupied.add(specialFood.y * COLS + specialFood.x);
  const free = [];
  for (let i = 0; i < COLS * ROWS; i++) {
    if (!occupied.has(i)) free.push(i);
  }
  if (free.length === 0) return null;
  const cell = free[Math.floor(Math.random() * free.length)];
  return { x: cell % COLS, y: Math.floor(cell / COLS) };
}

function spawnGoldenFish() {
  const occupied = new Set(segments.map((s) => s.y * COLS + s.x));
  for (const o of obstacles) occupied.add(o.y * COLS + o.x);
  if (food) occupied.add(food.y * COLS + food.x);
  if (specialFood) occupied.add(specialFood.y * COLS + specialFood.x);
  const free = [];
  for (let i = 0; i < COLS * ROWS; i++) {
    if (!occupied.has(i)) free.push(i);
  }
  if (free.length === 0) return null;
  const cell = free[Math.floor(Math.random() * free.length)];
  return { x: cell % COLS, y: Math.floor(cell / COLS) };
}

function spawnSpecialFood() {
  const occupied = new Set(segments.map((s) => s.y * COLS + s.x));
  for (const o of obstacles) occupied.add(o.y * COLS + o.x);
  if (food) occupied.add(food.y * COLS + food.x);
  if (goldenFish) occupied.add(goldenFish.y * COLS + goldenFish.x);
  const free = [];
  for (let i = 0; i < COLS * ROWS; i++) {
    if (!occupied.has(i)) free.push(i);
  }
  if (free.length === 0) return null;
  const cell = free[Math.floor(Math.random() * free.length)];
  const kind = SPECIAL_TYPES[Math.floor(Math.random() * SPECIAL_TYPES.length)];
  return { x: cell % COLS, y: Math.floor(cell / COLS), kind };
}

function maybeSpawnSpecialFood() {
  if (specialFood || goldenFish) return;
  specialStreak += 1;
  if (eaten < SPECIAL_MIN_EATEN) return;
  // A random chance each fish, with a guaranteed treat after a few tries.
  if (specialStreak < SPECIAL_GUARANTEE && Math.random() >= SPECIAL_CHANCE) return;
  const spot = spawnSpecialFood();
  if (!spot) return;
  specialFood = spot;
  specialRemaining = SPECIAL_LIFETIME;
  specialStreak = 0;
  soundSpecialAppear();
}

function expireSpecialFood() {
  if (!specialFood) return;
  spawnFadeSparkles(specialFood.x, specialFood.y);
  specialFood = null;
  specialRemaining = 0;
  specialStreak = 0;
}

function forceGoldenFish() {
  if (goldenFish) {
    goldenRemaining = GOLD_LIFETIME;
    return;
  }
  const spot = spawnGoldenFish();
  if (!spot) return;
  goldenFish = spot;
  goldenRemaining = GOLD_LIFETIME;
  goldenStreak = 0;
  soundGoldenAppear();
}

function stepInterval() {
  return slowRemaining > 0 ? interval * SLOW_FACTOR : interval;
}

function spawnObstacles() {
  obstacles = [];
  const taken = new Set();
  // Keep the starting row clear so the cat always has room to move.
  const startY = Math.floor(ROWS / 2);
  for (let x = 0; x < COLS; x++) taken.add(startY * COLS + x);
  const kinds = [...OBSTACLE_TYPES];
  let guard = 0;
  while (obstacles.length < OBSTACLE_COUNT && guard < 600) {
    guard += 1;
    const x = Math.floor(Math.random() * COLS);
    const y = Math.floor(Math.random() * ROWS);
    // Leave a one-cell gap around each thing to keep paths open.
    let clear = true;
    for (let dy = -1; dy <= 1 && clear; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const cx = x + dx;
        const cy = y + dy;
        if (cx < 0 || cx >= COLS || cy < 0 || cy >= ROWS) continue;
        if (taken.has(cy * COLS + cx)) {
          clear = false;
          break;
        }
      }
    }
    if (!clear) continue;
    taken.add(y * COLS + x);
    const kind = obstacles.length < kinds.length
      ? kinds[obstacles.length]
      : kinds[Math.floor(Math.random() * kinds.length)];
    obstacles.push({ x, y, kind, seed: Math.random() });
  }
}

function maybeSpawnGoldenFish() {
  if (goldenFish) return;
  goldenStreak += 1;
  if (eaten < GOLD_MIN_EATEN) return;
  // A random chance each fish, with a guaranteed appearance after a few tries.
  if (goldenStreak < GOLD_GUARANTEE && Math.random() >= GOLD_CHANCE) return;
  const spot = spawnGoldenFish();
  if (!spot) return;
  goldenFish = spot;
  goldenRemaining = GOLD_LIFETIME;
  goldenStreak = 0;
  soundGoldenAppear();
}

function expireGoldenFish() {
  if (!goldenFish) return;
  spawnFadeSparkles(goldenFish.x, goldenFish.y);
  goldenFish = null;
  goldenRemaining = 0;
  goldenStreak = 0;
  goldenCombo = 0;
}

function resetRound() {
  const hx = Math.max(3, Math.floor(COLS * 0.3));
  const hy = Math.floor(ROWS / 2);
  segments = [
    { x: hx, y: hy },
    { x: hx - 1, y: hy },
    { x: hx - 2, y: hy },
    { x: hx - 3, y: hy },
  ];
  direction = { ...DIRS.right };
  turnQueue = [];
  score = 0;
  eaten = 0;
  bestAtStart = best;
  interval = BASE_INTERVAL;
  acc = 0;
  frozenAlpha = 0;
  particles = [];
  floaters = [];
  eatFlash = 0;
  hitFlash = 0;
  goldenFish = null;
  goldenRemaining = 0;
  goldenStreak = 0;
  specialFood = null;
  specialRemaining = 0;
  specialStreak = 0;
  slowRemaining = 0;
  timeRemaining = MODES[mode].time;
  timerText = '';
  goldenEaten = 0;
  specialEaten = 0;
  goldenCombo = 0;
  runTime = 0;
  swipeStart = null;
  canvasWrap.classList.remove('is-shaking');
  spawnObstacles();
  food = spawnFood();
}

function speedLevel() {
  const progress = (BASE_INTERVAL - interval) / (BASE_INTERVAL - MIN_INTERVAL);
  return 1 + Math.min(4, Math.floor(progress * 5 + 1e-6));
}

function updateTimerUI() {
  const timed = MODES[mode].time > 0;
  timerStat.hidden = !timed;
  statsEl.classList.toggle('has-timer', timed);
  if (!timed) return;
  const text = String(Math.max(0, Math.ceil(timeRemaining / 1000)));
  if (text !== timerText) {
    timerText = text;
    timerEl.textContent = text;
    timerStat.classList.toggle('is-low', timeRemaining > 0 && timeRemaining <= 10000);
  }
}

function dailyValue() {
  if (state !== 'running' && state !== 'paused') return 0;
  switch (dailyTask.type) {
    case 'score':
      return score;
    case 'eaten':
      return eaten;
    case 'length':
      return segments.length;
    case 'golden':
      return goldenEaten;
    case 'special':
      return specialEaten;
    case 'time':
      return Math.floor(runTime / 1000);
    default:
      return 0;
  }
}

function updateDailyUI() {
  const value = Math.min(dailyTask.target, dailyValue());
  dailyText.textContent = dailyTask.text;
  dailyStatus.textContent = dailyDone ? 'Готово!' : 'В процессе';
  dailyProgress.textContent = dailyDone ? 'Засчитано сегодня' : `${value} / ${dailyTask.target}`;
  dailyCard.classList.toggle('is-done', dailyDone);
}

function completeDaily() {
  if (dailyDone) return;
  dailyDone = true;
  saveDaily();
  const head = segments[0];
  floaters.push({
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
  scoreEl.textContent = String(score);
  bestEl.textContent = String(best);
  lengthEl.textContent = String(segments.length);
  const level = speedLevel();
  speedBars.forEach((bar, index) => bar.classList.toggle('is-on', index < level));
  speedText.textContent = SPEED_WORDS[level - 1];
  updateTimerUI();
  recClassic.textContent = String(bests.classic);
  recRelax.textContent = String(bests.relax);
  recTimed.textContent = String(bests.timed);
  recLongest.textContent = String(records.longest);
  recEaten.textContent = String(records.mostEaten);
  if (!dailyDone && state === 'running' && dailyValue() >= dailyTask.target) completeDaily();
  updateDailyUI();
}

function startNewRun() {
  clearTimeout(overlayTimer);
  clearTimeout(shakeTimer);
  resetRound();
  hideOverlay();
  state = 'running';
  pauseBtn.hidden = false;
  lastTime = performance.now();
  updateUI();
  soundStart();
  startMusic();
}

function resumeGame() {
  if (state !== 'paused') return;
  hideOverlay();
  state = 'running';
  pauseBtn.hidden = false;
  lastTime = performance.now();
  soundResume();
  startMusic();
}

function pauseGame() {
  if (state !== 'running') return;
  frozenAlpha = Math.max(0, Math.min(1, acc / stepInterval()));
  state = 'paused';
  pauseBtn.hidden = true;
  stopMusic();
  showOverlay('paused');
  soundPause();
}

function endRun(reason) {
  if (state !== 'running') return;
  stopMusic();
  const won = reason === 'won';
  const timeUp = reason === 'time';
  state = won ? 'won' : timeUp ? 'time' : 'over';
  frozenAlpha = won || timeUp ? 0 : 1;
  pauseBtn.hidden = true;
  turnQueue = [];
  swipeStart = null;

  if (won) {
    soundWin();
  } else if (timeUp) {
    soundTimeUp();
  } else {
    hitFlash = 1;
    clearTimeout(shakeTimer);
    canvasWrap.classList.remove('is-shaking');
    void canvasWrap.offsetWidth;
    canvasWrap.classList.add('is-shaking');
    shakeTimer = setTimeout(() => canvasWrap.classList.remove('is-shaking'), 380);
    soundCrash();
  }

  updateUI();
  const isRecord = score > 0 && score > bestAtStart;
  showOverlay(state, 280, { isRecord });
}

function tick() {
  const head = segments[0];
  const nx = head.x + direction.x;
  const ny = head.y + direction.y;

  if (nx < 0 || nx >= COLS || ny < 0 || ny >= ROWS) {
    endRun('wall');
    return;
  }

  for (const o of obstacles) {
    if (o.x === nx && o.y === ny) {
      endRun('obstacle');
      return;
    }
  }

  const eatsFood = Boolean(food && food.x === nx && food.y === ny);
  const eatsGolden = Boolean(goldenFish && goldenFish.x === nx && goldenFish.y === ny);
  const eatsSpecial = Boolean(specialFood && specialFood.x === nx && specialFood.y === ny);
  const eats = eatsFood || eatsGolden || eatsSpecial;
  // When the cat does not grow, the tail cell becomes free at this step.
  const limit = eats ? segments.length : segments.length - 1;
  for (let i = 0; i < limit; i++) {
    if (segments[i].x === nx && segments[i].y === ny) {
      endRun('self');
      return;
    }
  }

  segments.unshift({ x: nx, y: ny });

  if (eats) {
    const specialKind = eatsSpecial ? specialFood.kind : null;
    const goldenMult = Math.min(goldenCombo + 1, 3);
    const points =
      (eatsFood ? POINTS : 0) +
      (eatsGolden ? GOLD_POINTS * goldenMult : 0) +
      (specialKind ? SPECIAL_POINTS[specialKind] : 0);
    score += points;
    eaten += 1;
    if (MODES[mode].speedUp) {
      interval = Math.max(MIN_INTERVAL, BASE_INTERVAL - eaten * SPEED_STEP);
    }
    eatFlash = 1;

    if (eatsFood) unlock('first');
    if (eatsGolden) {
      goldenFish = null;
      goldenRemaining = 0;
      goldenStreak = 0;
      goldenEaten += 1;
      goldenCombo += 1;
      unlock('golden');
    }
    if (eatsSpecial) {
      specialFood = null;
      specialRemaining = 0;
      specialStreak = 0;
      specialEaten += 1;
      if (!achState.tasted.includes(specialKind)) {
        achState.tasted.push(specialKind);
        saveAch();
      }
      if (achState.tasted.length === SPECIAL_TYPES.length) unlock('gourmet');
      if (specialKind === 'mouse') unlock('first');
      if (specialKind === 'milk') slowRemaining = SLOW_TIME;
      if (specialKind === 'catnip') forceGoldenFish();
    }
    if (eatsFood) {
      food = spawnFood();
      maybeSpawnGoldenFish();
      maybeSpawnSpecialFood();
    }

    spawnBurst(nx, ny, eatsGolden);
    floaters.push({
      x: (nx + 0.5) * CELL,
      y: (ny + 0.5) * CELL - 6,
      life: 0,
      max: eatsGolden ? 1.05 : 0.85,
      text: `+${points}`,
      big: eatsGolden,
    });
    if (eatsGolden && goldenMult > 1) {
      floaters.push({
        x: (nx + 0.5) * CELL,
        y: (ny + 0.5) * CELL + 16,
        life: 0,
        max: 1.2,
        text: `Комбо ×${goldenMult}`,
        big: false,
      });
    }
    if (specialKind) {
      floaters.push({
        x: (nx + 0.5) * CELL,
        y: (ny + 0.5) * CELL + 16,
        life: 0,
        max: 1.2,
        text: specialKind === 'mouse' ? 'Мышка!' : specialKind === 'milk' ? 'Замедление' : 'Мята!',
        big: false,
      });
    }

    if (eatsGolden) {
      soundGolden();
    } else if (specialKind) {
      soundSpecial(specialKind);
    } else {
      soundEat();
    }

    if (score > best) {
      best = score;
      bests[mode] = best;
      saveBest();
      bestEl.classList.remove('bump');
      void bestEl.offsetWidth;
      bestEl.classList.add('bump');
    }
    if (segments.length >= 15) unlock('length15');
    if (mode === 'relax' && score >= 50) unlock('relax50');
    if (mode === 'timed' && score >= 100) unlock('sprint100');
    if (bestAtStart > 0 && score > bestAtStart) unlock('record');
    if (segments.length > records.longest) {
      records.longest = segments.length;
      saveRecords();
    }
    if (eaten > records.mostEaten) {
      records.mostEaten = eaten;
      saveRecords();
    }

    if (segments.length >= COLS * ROWS) {
      updateUI();
      endRun('won');
      return;
    }
  } else {
    segments.pop();
  }

  // The queued turn takes effect for the next step.
  if (turnQueue.length > 0) {
    const next = turnQueue.shift();
    if (next.x !== -direction.x || next.y !== -direction.y) {
      direction = next;
    }
  }

  updateUI();
}

function inputDir(dir) {
  if (state !== 'running') return;
  // The direction the cat will move after all buffered turns.
  const last = turnQueue.length > 0 ? turnQueue[turnQueue.length - 1] : direction;
  if (dir.x === last.x && dir.y === last.y) return;

  // The reverse of the last buffered turn is a change of mind: swap that turn.
  // The reverse of the current course is ignored, as in classic Snake.
  if (dir.x === -last.x && dir.y === -last.y) {
    if (turnQueue.length > 0) {
      turnQueue[turnQueue.length - 1] = { x: dir.x, y: dir.y };
    }
    return;
  }

  // The direction of the course before the last buffered turn cancels that turn,
  // so the cat goes straight.
  if (turnQueue.length > 0) {
    const before = turnQueue.length > 1 ? turnQueue[turnQueue.length - 2] : direction;
    if (dir.x === before.x && dir.y === before.y) {
      turnQueue.pop();
      return;
    }
  }

  if (turnQueue.length < 2) turnQueue.push({ x: dir.x, y: dir.y });
}

/* ---------- Effects ---------- */

function spawnBurst(gx, gy, golden = false) {
  const cx = (gx + 0.5) * CELL;
  const cy = (gy + 0.5) * CELL;
  const colors = golden
    ? ['#ffe788', '#ffd45e', '#fff6c9', '#ffb02e', '#ffffff']
    : ['#f6b73c', '#e9553c', '#fff4de', '#ffd77a', '#f3b2ad'];
  const count = golden ? 20 : 12;
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * TAU;
    const speed = (golden ? 70 : 55) + Math.random() * (golden ? 170 : 135);
    particles.push({
      x: cx,
      y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 45,
      life: 0,
      max: (golden ? 0.5 : 0.42) + Math.random() * 0.36,
      size: (golden ? 2.4 : 2) + Math.random() * 3.4,
      color: colors[i % colors.length],
    });
  }
}

function spawnFadeSparkles(gx, gy) {
  const cx = (gx + 0.5) * CELL;
  const cy = (gy + 0.5) * CELL;
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * TAU + 0.35;
    particles.push({
      x: cx,
      y: cy,
      vx: Math.cos(angle) * 42,
      vy: Math.sin(angle) * 42 - 12,
      life: 0,
      max: 0.4,
      size: 2.4,
      color: '#ffe788',
    });
  }
}

function updateEffects(dt) {
  if (dt <= 0) return;
  for (const p of particles) {
    p.life += dt;
    p.vy += 250 * dt;
    p.vx *= 1 - Math.min(1, 1.7 * dt);
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  }
  particles = particles.filter((p) => p.life < p.max);
  for (const f of floaters) f.life += dt;
  floaters = floaters.filter((f) => f.life < f.max);
}

/* ---------- Sound ---------- */

let audioCtx = null;
let musicGain = null;
let musicTimer = null;
let musicStep = 0;
let musicNextTime = 0;

function vibrate(pattern) {
  if (!vibrationOn) return;
  if (typeof navigator.vibrate !== 'function') return;
  try {
    navigator.vibrate(pattern);
  } catch {
    /* vibration is a nice extra, ignore errors */
  }
}

function musicNote(freq, start, duration, type, volume) {
  if (!audioCtx || !musicGain) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain);
  gain.connect(musicGain);
  osc.start(start);
  osc.stop(start + duration + 0.03);
}

function startMusic() {
  if (!musicOn || !soundOn || musicTimer) return;
  const context = getAudioCtx();
  if (!context) return;
  if (!musicGain) {
    musicGain = context.createGain();
    musicGain.gain.value = 0.5;
    musicGain.connect(context.destination);
  }
  musicNextTime = Math.max(musicNextTime, context.currentTime + 0.06);
  musicTimer = setInterval(() => {
    if (state !== 'running' || !musicOn || !soundOn) {
      stopMusic();
      return;
    }
    const now = context.currentTime;
    while (musicNextTime < now + 0.3) {
      const i = musicStep % MUSIC_MELODY.length;
      const melody = MUSIC_MELODY[i];
      if (melody) musicNote(melody, musicNextTime, MUSIC_STEP * 0.9, 'triangle', 0.05);
      if (i % 2 === 0) {
        const bass = MUSIC_BASS[Math.floor(i / 2) % MUSIC_BASS.length];
        if (bass) musicNote(bass, musicNextTime, MUSIC_STEP * 1.8, 'sine', 0.07);
      }
      musicNextTime += MUSIC_STEP;
      musicStep += 1;
    }
  }, 60);
}

function stopMusic() {
  if (musicTimer) {
    clearInterval(musicTimer);
    musicTimer = null;
  }
}

function getAudioCtx() {
  if (!soundOn) return null;
  if (!audioCtx) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    try {
      audioCtx = new AudioCtor();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function tone(freq, delay, duration, { type = 'triangle', volume = 0.05, endFreq = freq } = {}) {
  const context = getAudioCtx();
  if (!context) return;
  const start = context.currentTime + delay;
  const osc = context.createOscillator();
  const gain = context.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (endFreq !== freq) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, endFreq), start + duration);
  }
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain);
  gain.connect(context.destination);
  osc.start(start);
  osc.stop(start + duration + 0.03);
}

function soundStart() {
  tone(440, 0, 0.09, { volume: 0.045 });
  tone(587, 0.08, 0.09, { volume: 0.045 });
  tone(784, 0.16, 0.14, { volume: 0.05 });
}

function soundEat() {
  vibrate(12);
  tone(680, 0, 0.07, { endFreq: 900, volume: 0.06 });
  tone(1020, 0.065, 0.11, { endFreq: 1280, volume: 0.045, type: 'sine' });
}

function soundGoldenAppear() {
  tone(1047, 0, 0.1, { type: 'sine', volume: 0.035 });
  tone(1319, 0.09, 0.12, { type: 'sine', volume: 0.035 });
  tone(1568, 0.18, 0.2, { type: 'sine', volume: 0.03 });
}

function soundGolden() {
  vibrate(32);
  [784, 988, 1175, 1568].forEach((freq, index) => {
    tone(freq, index * 0.055, 0.12, { volume: 0.05 });
  });
  tone(2093, 0.26, 0.3, { type: 'sine', volume: 0.035 });
}

function soundSpecialAppear() {
  tone(880, 0, 0.09, { type: 'sine', volume: 0.03 });
  tone(1108, 0.08, 0.12, { type: 'sine', volume: 0.03 });
}

function soundSpecial(kind) {
  vibrate(18);
  if (kind === 'mouse') {
    tone(1320, 0, 0.05, { endFreq: 1760, volume: 0.05 });
    tone(1560, 0.06, 0.07, { endFreq: 1980, volume: 0.045, type: 'sine' });
  } else if (kind === 'milk') {
    tone(520, 0, 0.12, { endFreq: 430, volume: 0.05, type: 'sine' });
    tone(390, 0.11, 0.16, { endFreq: 330, volume: 0.045, type: 'sine' });
  } else {
    tone(988, 0, 0.09, { volume: 0.04 });
    tone(1175, 0.07, 0.09, { volume: 0.04 });
    tone(1480, 0.14, 0.14, { type: 'sine', volume: 0.04 });
  }
}

function soundPause() {
  tone(440, 0, 0.1, { endFreq: 330, volume: 0.04, type: 'sine' });
}

function soundResume() {
  tone(520, 0, 0.09, { endFreq: 660, volume: 0.04, type: 'sine' });
}

function soundCrash() {
  vibrate(70);
  tone(300, 0, 0.16, { endFreq: 190, volume: 0.055 });
  tone(240, 0.12, 0.24, { endFreq: 110, volume: 0.045, type: 'sine' });
}

function soundAchievement() {
  tone(880, 0, 0.08, { volume: 0.04 });
  tone(1175, 0.07, 0.1, { volume: 0.04 });
  tone(1568, 0.16, 0.22, { type: 'sine', volume: 0.04 });
}

function soundDaily() {
  tone(784, 0, 0.09, { volume: 0.045 });
  tone(988, 0.08, 0.09, { volume: 0.045 });
  tone(1319, 0.16, 0.12, { volume: 0.05 });
  tone(1568, 0.27, 0.24, { type: 'sine', volume: 0.04 });
}

function soundTimeUp() {
  tone(660, 0, 0.12, { volume: 0.045 });
  tone(520, 0.12, 0.14, { volume: 0.045 });
  tone(392, 0.26, 0.26, { volume: 0.05 });
}

function soundWin() {
  vibrate([30, 40, 70]);
  [523, 659, 784, 1047].forEach((freq, index) => {
    tone(freq, index * 0.11, 0.18, { volume: 0.05 });
  });
  tone(1319, 0.45, 0.35, { volume: 0.04, type: 'sine' });
}

function applySoundUI() {
  soundBtn.classList.toggle('is-muted', !soundOn);
  const label = soundOn ? 'Выключить звук' : 'Включить звук';
  soundBtn.setAttribute('aria-label', label);
  soundBtn.title = label;
}

function applyMusicUI() {
  musicBtn.classList.toggle('is-muted', !musicOn);
  const label = musicOn ? 'Выключить музыку' : 'Включить музыку';
  musicBtn.setAttribute('aria-label', label);
  musicBtn.title = label;
}

function applyVibrateUI() {
  vibBtn.classList.toggle('is-muted', !vibrationOn);
  const label = vibrationOn ? 'Выключить вибрацию' : 'Включить вибрацию';
  vibBtn.setAttribute('aria-label', label);
  vibBtn.title = label;
}

/* ---------- Overlay ---------- */

const PAW_SVG = `<svg class="paw-icon" viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="15.6" rx="5.3" ry="4.4"/><ellipse cx="5.1" cy="10.2" rx="2.2" ry="2.9" transform="rotate(-22 5.1 10.2)"/><ellipse cx="9.3" cy="5.9" rx="2.2" ry="3" transform="rotate(-7 9.3 5.9)"/><ellipse cx="14.7" cy="5.9" rx="2.2" ry="3" transform="rotate(7 14.7 5.9)"/><ellipse cx="18.9" cy="10.2" rx="2.2" ry="2.9" transform="rotate(22 18.9 10.2)"/></svg>`;

function modePickerHTML() {
  const charPills = Object.entries(CHARACTERS)
    .map(
      ([key, c]) =>
        `<button class="mode-btn${key === character ? ' is-active' : ''}" type="button" data-character="${key}" aria-pressed="${key === character}">${c.name}</button>`,
    )
    .join('');
  const pills = Object.entries(MODES)
    .map(
      ([key, m]) =>
        `<button class="mode-btn${key === mode ? ' is-active' : ''}" type="button" data-mode="${key}" aria-pressed="${key === mode}">${m.name}</button>`,
    )
    .join('');
  const fieldPills = Object.entries(FIELDS)
    .map(
      ([key, f]) =>
        `<button class="mode-btn${key === field ? ' is-active' : ''}" type="button" data-field="${key}" aria-pressed="${key === field}">${f.name}</button>`,
    )
    .join('');
  return `
    <div class="mode-picker">
      <span class="picker-label">Режим</span>
      <div class="mode-row" role="group" aria-label="Режим игры">${pills}</div>
      <p class="mode-hint">${MODES[mode].hint}</p>
      <span class="picker-label picker-label--field">Поле</span>
      <div class="mode-row" role="group" aria-label="Размер поля">${fieldPills}</div>
      <p class="mode-hint field-hint">${FIELDS[field].hint}</p>
      <span class="picker-label picker-label--char">Персонаж</span>
      <div class="mode-row" role="group" aria-label="Персонаж">${charPills}</div>
      <p class="mode-hint char-hint">${CHARACTERS[character].hint}</p>
    </div>`;
}

function syncModePicker() {
  overlayContent.querySelectorAll('[data-mode]').forEach((btn) => {
    const on = btn.dataset.mode === mode;
    btn.classList.toggle('is-active', on);
    btn.setAttribute('aria-pressed', String(on));
  });
  overlayContent.querySelectorAll('[data-field]').forEach((btn) => {
    const on = btn.dataset.field === field;
    btn.classList.toggle('is-active', on);
    btn.setAttribute('aria-pressed', String(on));
  });
  const hint = overlayContent.querySelector('.mode-hint:not(.field-hint)');
  if (hint) hint.textContent = MODES[mode].hint;
  const fieldHint = overlayContent.querySelector('.field-hint');
  if (fieldHint) fieldHint.textContent = FIELDS[field].hint;
  overlayContent.querySelectorAll('[data-character]').forEach((btn) => {
    const on = btn.dataset.character === character;
    btn.classList.toggle('is-active', on);
    btn.setAttribute('aria-pressed', String(on));
  });
  const charHint = overlayContent.querySelector('.char-hint');
  if (charHint) charHint.textContent = CHARACTERS[character].hint;
}

function setMode(next) {
  if (!MODES[next] || next === mode) return;
  if (state === 'running' || state === 'paused') return;
  mode = next;
  saveMode();
  best = bests[mode];
  timeRemaining = MODES[mode].time;
  timerText = '';
  updateUI();
  syncModePicker();
  tone(620, 0, 0.08, { volume: 0.035 });
}

function setField(next) {
  if (!FIELDS[next] || next === field) return;
  if (state === 'running' || state === 'paused') return;
  field = next;
  saveField();
  const spec = FIELDS[field];
  COLS = spec.cols;
  ROWS = spec.rows;
  SIZE = COLS * CELL;
  OBSTACLE_COUNT = spec.obstacles;
  setupCanvas();
  if (state === 'ready') resetRound();
  updateUI();
  syncModePicker();
  tone(520, 0, 0.08, { volume: 0.035 });
}

function setCharacter(next) {
  if (!CHARACTERS[next] || next === character) return;
  if (state === 'running' || state === 'paused') return;
  character = next;
  saveCharacter();
  syncModePicker();
  tone(700, 0, 0.08, { volume: 0.035 });
}

function overlayTemplate(type, data = {}) {
  const chips = `
    <div class="result-row">
      <div class="result-chip"><span>Счёт</span><strong>${score}</strong></div>
      <div class="result-chip"><span>Длина</span><strong>${segments.length}</strong></div>
      <div class="result-chip"><span>Рыбок</span><strong>${eaten}</strong></div>
    </div>`;

  if (type === 'ready') {
    return `
      <div class="overlay-kicker">${PAW_SVG}Мяу! Пора перекусить</div>
      <h2 class="overlay-title" id="overlayTitle">Кот голоден</h2>
      <p class="overlay-text">Собирай рыбок и лакомства, обходи коробки и подушки и не запутайся в собственном хвосте.</p>
      ${modePickerHTML()}
      <button class="btn btn--primary" type="button" data-action="start">Играть <span aria-hidden="true">→</span></button>
      <p class="overlay-hint">или нажми Enter</p>`;
  }

  if (type === 'paused') {
    return `
      <div class="overlay-kicker">Перерыв</div>
      <h2 class="overlay-title" id="overlayTitle">Кот отдыхает</h2>
      <p class="overlay-text">Длинный кот решил прилечь. Рыбки подождут.</p>
      <div class="overlay-actions">
        <button class="btn btn--primary" type="button" data-action="resume">Продолжить</button>
        <button class="btn btn--ghost" type="button" data-action="restart">Начать заново</button>
      </div>
      <p class="overlay-hint">Пробел — продолжить</p>`;
  }

  if (type === 'won') {
    return `
      <div class="overlay-kicker">${PAW_SVG}Идеально!</div>
      <h2 class="overlay-title" id="overlayTitle">Кот занял весь стол!</h2>
      <p class="overlay-text">Весь стол в коте. Дальше расти уже некуда — только любоваться.</p>
      ${chips}
      ${modePickerHTML()}
      <button class="btn btn--primary" type="button" data-action="restart">Ещё раз</button>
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
      ${modePickerHTML()}
      <button class="btn btn--primary" type="button" data-action="restart">Ещё раз</button>
      <p class="overlay-hint">Enter — сыграть снова</p>`;
  }

  return `
    <div class="overlay-kicker">Забег окончен</div>
    <h2 class="overlay-title" id="overlayTitle">Кот запутался!</h2>
    <p class="overlay-text">${recordText}</p>
    ${chips}
    ${modePickerHTML()}
    <button class="btn btn--primary" type="button" data-action="restart">Ещё раз</button>
    <p class="overlay-hint">Enter — сыграть снова</p>`;
}

function showOverlay(type, delay = 0, data = {}) {
  clearTimeout(overlayTimer);
  const reveal = () => {
    overlayContent.innerHTML = overlayTemplate(type, data);
    overlay.inert = false;
    overlay.setAttribute('aria-hidden', 'false');
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'overlayTitle');
    overlay.classList.add('is-visible');
    overlay.focus({ preventScroll: true });
  };
  if (delay > 0) {
    overlayTimer = setTimeout(reveal, delay);
  } else {
    reveal();
  }
}

function hideOverlay() {
  clearTimeout(overlayTimer);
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
  }
});

/* ============================================================
   Rendering
   ============================================================ */

function drawPawMark(cx, cy, s, rot) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.beginPath();
  ctx.ellipse(0, s * 0.35, s * 0.52, s * 0.42, 0, 0, TAU);
  ctx.fill();
  const toes = [
    [-0.62, -0.25, -0.28],
    [-0.22, -0.62, -0.08],
    [0.22, -0.62, 0.08],
    [0.62, -0.25, 0.28],
  ];
  for (const [tx, ty, tr] of toes) {
    ctx.beginPath();
    ctx.ellipse(tx * s, ty * s, s * 0.22, s * 0.29, tr, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function drawBoard() {
  ctx.fillStyle = COLORS.board;
  ctx.fillRect(0, 0, SIZE, SIZE);

  ctx.fillStyle = COLORS.boardLight;
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      if ((x + y) % 2 === 0) {
        ctx.fillRect(x * CELL, y * CELL, CELL, CELL);
      }
    }
  }

  ctx.fillStyle = 'rgba(255, 248, 232, 0.05)';
      for (const [fx, fy, rot] of PAW_SPOTS) {
    drawPawMark((fx * COLS + 0.5) * CELL, (fy * ROWS + 0.5) * CELL, CELL * 0.3, rot);
  }

  const vignette = ctx.createRadialGradient(
    SIZE / 2,
    SIZE / 2,
    SIZE * 0.32,
    SIZE / 2,
    SIZE / 2,
    SIZE * 0.72,
  );
  vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vignette.addColorStop(1, 'rgba(0, 0, 0, 0.24)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, SIZE, SIZE);
}

function drawSparkle(x, y, radius, alpha, rotation) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.fillStyle = `rgba(255, 246, 201, ${alpha})`;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? radius : radius * 0.34;
    const angle = (i * Math.PI) / 4;
    ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawFood(f, t, golden = false) {
  const cx = (f.x + 0.5) * CELL;
  const cy = (f.y + 0.5) * CELL;
  const bob = Math.sin(t * (golden ? 4.1 : 3.4)) * (golden ? 1.9 : 1.6);
  const pulse = 0.5 + 0.5 * Math.sin(t * (golden ? 5.4 : 4.2));
  const urgent = golden && goldenRemaining < 1500;

  // Warm halo so the fish is easy to spot.
  const haloRadius = golden ? 27 : 20;
  const halo = ctx.createRadialGradient(cx, cy, 2, cx, cy, haloRadius);
  if (golden) {
    halo.addColorStop(0, `rgba(255, 214, 92, ${0.4 + pulse * 0.2})`);
    halo.addColorStop(0.6, `rgba(255, 196, 64, ${0.16 + pulse * 0.08})`);
    halo.addColorStop(1, 'rgba(255, 214, 92, 0)');
  } else {
    halo.addColorStop(0, `rgba(244, 182, 63, ${0.24 + pulse * 0.1})`);
    halo.addColorStop(1, 'rgba(244, 182, 63, 0)');
  }
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, haloRadius, 0, TAU);
  ctx.fill();

  // Shadow under the plate.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.26)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 9.5, golden ? 11 : 10, 3.2, 0, 0, TAU);
  ctx.fill();

  // Plate.
  ctx.fillStyle = golden ? '#fff3cf' : '#f7eedc';
  ctx.strokeStyle = golden ? '#f4b63f' : 'rgba(32, 38, 31, 0.35)';
  ctx.lineWidth = golden ? 2 : 1.4;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 5 + bob * 0.35, 12, 5.4, 0, 0, TAU);
  ctx.fill();
  ctx.stroke();

  // Fish on the plate. Near the end of its life the golden fish blinks.
  const blink = urgent ? 0.62 + 0.38 * (0.5 + 0.5 * Math.sin(t * 16)) : 1;
  ctx.save();
  ctx.globalAlpha = blink;
  ctx.translate(cx, cy - 1.2 + bob);
  ctx.rotate(golden ? -0.18 : -0.24);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  ctx.fillStyle = golden ? '#ff8a3d' : COLORS.tomato;
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-6, 0);
  ctx.lineTo(-14.5, -5.6);
  ctx.quadraticCurveTo(-12.2, 0, -14.5, 5.6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  let bodyFill = COLORS.mustard;
  if (golden) {
    const shine = ctx.createLinearGradient(0, -5.4, 0, 5.4);
    shine.addColorStop(0, '#fff4ae');
    shine.addColorStop(0.5, '#ffd45e');
    shine.addColorStop(1, '#f3a521');
    bodyFill = shine;
  }
  ctx.fillStyle = bodyFill;
  ctx.beginPath();
  ctx.ellipse(0, 0, golden ? 8.7 : 8.2, golden ? 5.4 : 5, 0, 0, TAU);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = golden ? 'rgba(255, 255, 255, 0.65)' : 'rgba(255, 255, 255, 0.42)';
  ctx.beginPath();
  ctx.ellipse(-0.6, -2.1, 3.8, 1.3, -0.15, 0, TAU);
  ctx.fill();

  ctx.fillStyle = COLORS.ink;
  ctx.beginPath();
  ctx.arc(4.2, -1.3, 1.5, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(4.65, -1.8, 0.55, 0, TAU);
  ctx.fill();

  ctx.strokeStyle = golden ? 'rgba(32, 38, 31, 0.65)' : 'rgba(32, 38, 31, 0.5)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(1.8, 0, 2.6, -0.9, 0.9);
  ctx.stroke();
  ctx.restore();

  // Sparkles.
  if (golden) {
    drawSparkle(cx + 11, cy - 10 + bob * 0.5, 4.2 + pulse * 1.1, 0.7 + pulse * 0.3, t * 0.9);
    drawSparkle(cx - 11, cy + 7 - bob * 0.4, 3 + (1 - pulse) * 0.9, 0.5 + (1 - pulse) * 0.4, -t * 0.7);
  } else {
    const sparkle = 0.45 + 0.55 * pulse;
    drawSparkle(cx + 11, cy - 10 + bob * 0.6, 3.2 + sparkle * 1.8, 0.45 + sparkle * 0.55, t * 0.6);
  }

  // Countdown ring for the golden fish.
  if (golden) {
    const fraction = Math.max(0, Math.min(1, goldenRemaining / GOLD_LIFETIME));
    const ringRadius = 15.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx, cy, ringRadius, 0, TAU);
    ctx.strokeStyle = 'rgba(255, 243, 207, 0.24)';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    if (fraction > 0) {
      ctx.beginPath();
      ctx.arc(cx, cy, ringRadius, -Math.PI / 2, -Math.PI / 2 + TAU * fraction);
      ctx.strokeStyle = urgent ? '#ff9a5a' : '#ffe788';
      ctx.lineWidth = 2.6;
      ctx.stroke();
    }
  }
}

function drawSpecial(f, t) {
  const cx = (f.x + 0.5) * CELL;
  const cy = (f.y + 0.5) * CELL;
  const bob = Math.sin(t * 3.8 + 1) * 1.7;
  const pulse = 0.5 + 0.5 * Math.sin(t * 4.6);
  const urgent = specialRemaining < 1800;
  const rgb = f.kind === 'mouse' ? '196, 208, 220' : f.kind === 'milk' ? '170, 215, 235' : '132, 210, 148';

  // Soft halo.
  const halo = ctx.createRadialGradient(cx, cy, 2, cx, cy, 21);
  halo.addColorStop(0, `rgba(${rgb}, ${0.26 + pulse * 0.12})`);
  halo.addColorStop(1, `rgba(${rgb}, 0)`);
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, 21, 0, TAU);
  ctx.fill();

  ctx.fillStyle = 'rgba(0, 0, 0, 0.26)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 9.5, 10, 3.2, 0, 0, TAU);
  ctx.fill();

  const blink = urgent ? 0.62 + 0.38 * (0.5 + 0.5 * Math.sin(t * 16)) : 1;
  ctx.save();
  ctx.globalAlpha = blink;
  ctx.translate(cx, cy - 1 + bob);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (f.kind === 'mouse') {
    ctx.rotate(-0.14);
    // Tail.
    ctx.strokeStyle = '#d98ba8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-8, 1.5);
    ctx.quadraticCurveTo(-15, 3, -14, -4);
    ctx.stroke();
    // Ear.
    ctx.fillStyle = '#aeb9c6';
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(4.6, -4.2, 3.4, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = COLORS.pink;
    ctx.beginPath();
    ctx.arc(4.6, -4.2, 1.6, 0, TAU);
    ctx.fill();
    // Body.
    ctx.fillStyle = '#b9c4d0';
    ctx.beginPath();
    ctx.ellipse(-2, 1, 8.6, 6, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
    // Head.
    ctx.beginPath();
    ctx.ellipse(6.2, 1.6, 5, 4.2, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
    // Belly.
    ctx.fillStyle = 'rgba(255, 250, 240, 0.7)';
    ctx.beginPath();
    ctx.ellipse(-1.5, 3.4, 4.6, 2.4, 0, 0, TAU);
    ctx.fill();
    // Eye.
    ctx.fillStyle = COLORS.ink;
    ctx.beginPath();
    ctx.arc(7.6, 0.6, 1.4, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(8, 0.2, 0.55, 0, TAU);
    ctx.fill();
    // Nose.
    ctx.fillStyle = COLORS.tomato;
    ctx.beginPath();
    ctx.arc(11.1, 2.4, 1.3, 0, TAU);
    ctx.fill();
  } else if (f.kind === 'milk') {
    // Saucer.
    ctx.fillStyle = '#efe7d6';
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 5.6, 12.5, 5, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
    // Milk surface.
    ctx.fillStyle = '#fffdf6';
    ctx.beginPath();
    ctx.ellipse(0, 4, 9.6, 3.4, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(32, 38, 31, 0.4)';
    ctx.lineWidth = 1.3;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.beginPath();
    ctx.ellipse(-2.4, 3, 3.2, 1.1, -0.2, 0, TAU);
    ctx.fill();
  } else {
    // Stem.
    ctx.strokeStyle = '#2e7d54';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-6, 9.5);
    ctx.quadraticCurveTo(-1.5, 2, 4, -7.5);
    ctx.stroke();
    // Leaves.
    const leaves = [
      [-4.6, 5.6, -3.4, -0.5],
      [-0.6, 2.2, -3.3, -0.55],
      [2.2, -1.6, -3.2, -0.6],
      [-1, 5.8, -3.2, 0.45],
      [2.6, 2.2, -3.2, 0.4],
      [4.2, -6.2, -3.4, 0.1],
    ];
    for (const [lx, ly, rx, rot] of leaves) {
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(rot);
      ctx.fillStyle = '#5fc27a';
      ctx.strokeStyle = COLORS.ink;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.ellipse(0, 0, -rx, 2.2, 0, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = 'rgba(32, 38, 31, 0.35)';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(1.8, 0);
      ctx.lineTo(-rx * 0.75, 0);
      ctx.stroke();
      ctx.restore();
    }
  }
  ctx.restore();

  // Sparkle.
  const sparkle = 0.45 + 0.55 * pulse;
  drawSparkle(cx + 11, cy - 10 + bob * 0.6, 3.2 + sparkle * 1.8, 0.45 + sparkle * 0.55, t * 0.6);

  // Countdown ring.
  const fraction = Math.max(0, Math.min(1, specialRemaining / SPECIAL_LIFETIME));
  const ringRadius = 15.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx, cy, ringRadius, 0, TAU);
  ctx.strokeStyle = 'rgba(255, 250, 240, 0.24)';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  if (fraction > 0) {
    ctx.beginPath();
    ctx.arc(cx, cy, ringRadius, -Math.PI / 2, -Math.PI / 2 + TAU * fraction);
    ctx.strokeStyle = urgent ? '#ff9a5a' : '#e9f4e2';
    ctx.lineWidth = 2.6;
    ctx.stroke();
  }
}

function roundRectPath(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawBox(cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.06);

  ctx.fillStyle = 'rgba(0, 0, 0, 0.26)';
  ctx.beginPath();
  ctx.ellipse(0, 11, 12.5, 3.4, 0, 0, TAU);
  ctx.fill();

  ctx.lineJoin = 'round';
  ctx.fillStyle = '#c98f55';
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 2.2;
  roundRectPath(-12, -11, 24, 22, 3.5);
  ctx.fill();
  ctx.stroke();

  // Left flap open a little.
  ctx.fillStyle = '#b57a42';
  ctx.beginPath();
  ctx.moveTo(-12, -11);
  ctx.lineTo(-16, -14.5);
  ctx.lineTo(-4, -14);
  ctx.lineTo(-2, -11);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Tape stripe.
  ctx.fillStyle = '#f2dca8';
  ctx.fillRect(-3, -11, 6, 22);
  ctx.strokeStyle = 'rgba(32, 38, 31, 0.32)';
  ctx.lineWidth = 1.1;
  ctx.strokeRect(-3, -11, 6, 22);
  ctx.restore();
}

function drawPillow(cx, cy, seed) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((seed - 0.5) * 0.3);

  ctx.fillStyle = 'rgba(0, 0, 0, 0.26)';
  ctx.beginPath();
  ctx.ellipse(0, 11, 12.5, 3.2, 0, 0, TAU);
  ctx.fill();

  ctx.lineJoin = 'round';
  const w = 24;
  const h = 20;
  // Soft pillow with pinched corners.
  ctx.beginPath();
  ctx.moveTo(-w / 2, -h / 2);
  ctx.quadraticCurveTo(0, -h / 2 + 3, w / 2, -h / 2);
  ctx.quadraticCurveTo(w / 2 - 3, 0, w / 2, h / 2);
  ctx.quadraticCurveTo(0, h / 2 - 3, -w / 2, h / 2);
  ctx.quadraticCurveTo(-w / 2 + 3, 0, -w / 2, -h / 2);
  ctx.closePath();
  ctx.fillStyle = '#d98ba8';
  ctx.fill();
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Inner stitching.
  ctx.setLineDash([2.6, 2.6]);
  ctx.strokeStyle = 'rgba(255, 250, 240, 0.7)';
  ctx.lineWidth = 1.2;
  roundRectPath(-w / 2 + 5, -h / 2 + 4.5, w - 10, h - 9, 4);
  ctx.stroke();
  ctx.setLineDash([]);

  // Corner tufts.
  ctx.fillStyle = COLORS.mustard;
  for (const [tx, ty] of [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]]) {
    ctx.beginPath();
    ctx.arc(tx * 0.92, ty * 0.92, 2, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function drawBowl(cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);

  ctx.fillStyle = 'rgba(0, 0, 0, 0.26)';
  ctx.beginPath();
  ctx.ellipse(0, 11, 12.5, 3.4, 0, 0, TAU);
  ctx.fill();

  ctx.lineJoin = 'round';
  // Bowl body.
  ctx.beginPath();
  ctx.moveTo(-12.5, -3);
  ctx.quadraticCurveTo(-11.5, 10, 0, 10.5);
  ctx.quadraticCurveTo(11.5, 10, 12.5, -3);
  ctx.closePath();
  ctx.fillStyle = '#6fa8bf';
  ctx.fill();
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Rim.
  ctx.beginPath();
  ctx.ellipse(0, -3, 12.5, 4.2, 0, 0, TAU);
  ctx.fillStyle = '#a9d3e2';
  ctx.fill();
  ctx.stroke();

  // Inner shadow.
  ctx.beginPath();
  ctx.ellipse(0, -2.6, 9, 2.4, 0, 0, TAU);
  ctx.fillStyle = '#3d5866';
  ctx.fill();

  // Paw mark on the side.
  ctx.fillStyle = 'rgba(255, 250, 240, 0.85)';
  ctx.beginPath();
  ctx.ellipse(0, 3.4, 3.2, 2.4, 0, 0, TAU);
  ctx.fill();
  for (const [px, py] of [[-3.6, 0.8], [-1.3, -0.4], [1.3, -0.4], [3.6, 0.8]]) {
    ctx.beginPath();
    ctx.arc(px, py, 1.15, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function drawYarn(cx, cy, seed) {
  ctx.save();
  ctx.translate(cx, cy);

  ctx.fillStyle = 'rgba(0, 0, 0, 0.26)';
  ctx.beginPath();
  ctx.ellipse(0, 11, 12, 3.2, 0, 0, TAU);
  ctx.fill();

  // Loose thread.
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(8, 7);
  ctx.quadraticCurveTo(15, 11, 12, 15);
  ctx.stroke();
  ctx.strokeStyle = '#f4b63f';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Ball.
  ctx.beginPath();
  ctx.arc(0, -1, 11.5, 0, TAU);
  ctx.fillStyle = '#f4b63f';
  ctx.fill();
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Thread wraps.
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, -1, 10.2, 0, TAU);
  ctx.clip();
  ctx.strokeStyle = 'rgba(32, 38, 31, 0.4)';
  ctx.lineWidth = 1.3;
  const shift = (seed - 0.5) * 4;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.ellipse(0, -1, 10.5, 4.2, 0.7 + i * 0.42, 0, TAU);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.ellipse(shift, -1, 4, 10.5, 0.15, 0, TAU);
  ctx.stroke();
  ctx.restore();
  ctx.restore();
}

function drawObstacles(t) {
  for (const o of obstacles) {
    const cx = (o.x + 0.5) * CELL;
    const cy = (o.y + 0.5) * CELL;
    if (o.kind === 'box') drawBox(cx, cy);
    else if (o.kind === 'pillow') drawPillow(cx, cy + Math.sin(t * 1.8 + o.seed * 6) * 0.5, o.seed);
    else if (o.kind === 'bowl') drawBowl(cx, cy);
    else drawYarn(cx, cy, o.seed);
  }
}

/**
 * Smooth visual path of the cat for the current tick progress (alpha).
 * points[0] is the head tip; the last point is the tail tip.
 */
function buildCatPath(alpha) {
  const head = segments[0];
  const headX = (head.x + 0.5) * CELL + direction.x * alpha * CELL;
  const headY = (head.y + 0.5) * CELL + direction.y * alpha * CELL;
  const pts = [{ x: headX, y: headY }];

  // Body cells from head to the cell before the tail.
  for (let i = 0; i < segments.length - 1; i++) {
    pts.push({
      x: (segments[i].x + 0.5) * CELL,
      y: (segments[i].y + 0.5) * CELL,
    });
  }

  // Tail slides toward the previous cell unless the next step eats food.
  const tail = segments[segments.length - 1];
  let tailX = (tail.x + 0.5) * CELL;
  let tailY = (tail.y + 0.5) * CELL;
  const nx = head.x + direction.x;
  const ny = head.y + direction.y;
  const willEat = Boolean(
    (food && nx === food.x && ny === food.y) ||
      (goldenFish && nx === goldenFish.x && ny === goldenFish.y) ||
      (specialFood && nx === specialFood.x && ny === specialFood.y),
  );

  if (!willEat && segments.length > 1) {
    const beforeTail = segments[segments.length - 2];
    tailX += ((beforeTail.x + 0.5) * CELL - tailX) * alpha;
    tailY += ((beforeTail.y + 0.5) * CELL - tailY) * alpha;
  }

  pts.push({ x: tailX, y: tailY });
  return pts;
}

function drawTail(pts, t, who) {
  const tip = pts[pts.length - 1];
  let index = pts.length - 2;
  while (index >= 0) {
    const dx = pts[index].x - tip.x;
    const dy = pts[index].y - tip.y;
    if (Math.hypot(dx, dy) > 0.5) break;
    index--;
  }
  if (index < 0) return;

  const dx = tip.x - pts[index].x;
  const dy = tip.y - pts[index].y;
  const len = Math.hypot(dx, dy) || 1;
  const tx = dx / len;
  const ty = dy / len;
  const px = -ty;
  const py = tx;

  const sway = Math.sin(t * 3.6 + 0.4) * 3.2;
  const start = { x: tip.x - tx * 4, y: tip.y - ty * 4 };
  const cp = { x: tip.x + tx * 9 + px * (2 + sway * 0.4), y: tip.y + ty * 9 + py * (2 + sway * 0.4) };
  const end = { x: tip.x + tx * 11 + px * (10 + sway), y: tip.y + ty * 11 + py * (10 + sway) };

  const strokeTail = (color, width) => {
    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.quadraticCurveTo(cp.x, cp.y, end.x, end.y);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.stroke();
  };

  strokeTail(COLORS.ink, 11.5);
  strokeTail(who.body, 7.5);

  ctx.beginPath();
  ctx.arc(end.x, end.y, 2.6, 0, TAU);
  ctx.fillStyle = who.tailTip;
  ctx.fill();
}

function drawPaws(pts, t, who) {
  const maxIndex = pts.length - 2;
  if (maxIndex < 2) return;

  const indices = [2];
  if (maxIndex > 2) {
    const diff = maxIndex - 2;
    if (diff > 7) {
      const extra = Math.ceil(diff / 5) - 1;
      for (let k = 1; k <= extra; k++) {
        indices.push(Math.round(2 + (diff * k) / (extra + 1)));
      }
    }
    indices.push(maxIndex);
  }

  const wiggle = Math.sin(t * 4.2) * 0.6;

  for (const index of indices) {
    const p = pts[index];
    const prev = pts[index - 1];
    let dx = prev.x - p.x;
    let dy = prev.y - p.y;
    const len = Math.hypot(dx, dy);
    if (len < 0.01) continue;
    dx /= len;
    dy /= len;
    const nx = -dy;
    const ny = dx;

    for (const side of [-1, 1]) {
      const ax = p.x + nx * side * CELL * 0.22;
      const ay = p.y + ny * side * CELL * 0.22;
      const bx = p.x + nx * side * (CELL * 0.31 + 5.2 + wiggle);
      const by = p.y + ny * side * (CELL * 0.31 + 5.2 + wiggle);

      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.strokeStyle = COLORS.ink;
      ctx.lineWidth = 8.5;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.strokeStyle = who.body;
      ctx.lineWidth = 4.8;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(bx, by, 1.9, 0, TAU);
      ctx.fillStyle = who.tailTip;
      ctx.fill();
    }
  }
}

function drawHead(p, dir, t, who) {
  const r = CELL * 0.5;
  const angle = Math.atan2(dir.y, dir.x);
  const pop = 1 + eatFlash * 0.1;

  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(angle);
  ctx.scale(pop, pop);

  // Ears (behind the head).
  ctx.lineJoin = 'round';
  for (const side of [-1, 1]) {
    if (who.ears === 'cat') {
      ctx.beginPath();
      ctx.moveTo(-0.34 * r, side * 0.34 * r);
      ctx.lineTo(0.22 * r, side * 0.5 * r);
      ctx.lineTo(-0.3 * r, side * 1.12 * r);
      ctx.closePath();
      ctx.fillStyle = who.body;
      ctx.strokeStyle = COLORS.ink;
      ctx.lineWidth = 2.8;
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(-0.2 * r, side * 0.52 * r);
      ctx.lineTo(0.08 * r, side * 0.6 * r);
      ctx.lineTo(-0.23 * r, side * 0.94 * r);
      ctx.closePath();
      ctx.fillStyle = who.inner;
      ctx.fill();
    } else if (who.ears === 'floppy') {
      // Long hanging spaniel ear.
      ctx.save();
      ctx.translate(-0.08 * r, side * 0.5 * r);
      ctx.rotate(side * 0.32);
      ctx.beginPath();
      ctx.ellipse(0, 0, 0.3 * r, 0.64 * r, 0, 0, TAU);
      ctx.fillStyle = who.inner;
      ctx.fill();
      ctx.strokeStyle = COLORS.ink;
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.restore();
    } else {
      // Round panda ear.
      ctx.beginPath();
      ctx.arc(-0.12 * r, side * 0.74 * r, 0.35 * r, 0, TAU);
      ctx.fillStyle = COLORS.ink;
      ctx.fill();
    }
  }

  // Head.
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, TAU);
  ctx.fillStyle = who.body;
  ctx.fill();
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 2.9;
  ctx.stroke();

  if (who.ears === 'cat') {
    // Blush.
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(0.02 * r, side * 0.64 * r, 0.15 * r, 0.09 * r, 0, 0, TAU);
      ctx.fillStyle = 'rgba(243, 150, 142, 0.5)';
      ctx.fill();
    }

    // Whiskers.
    ctx.strokeStyle = 'rgba(32, 38, 31, 0.55)';
    ctx.lineWidth = 1.25;
    ctx.lineCap = 'round';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(0.12 * r, side * 0.58 * r);
      ctx.lineTo(-0.12 * r, side * 1.12 * r);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0.3 * r, side * 0.55 * r);
      ctx.lineTo(0.18 * r, side * 1.14 * r);
      ctx.stroke();
    }
  }

  if (who.ears === 'floppy') {
    // Lighter muzzle for the dachshund.
    ctx.beginPath();
    ctx.ellipse(0.5 * r, 0, 0.36 * r, 0.3 * r, 0, 0, TAU);
    ctx.fillStyle = '#f1d6a8';
    ctx.fill();
  }

  // Eyes have a tiny blink/side-glance sway.
  const look = Math.sin(t * 1.7) * 0.025 * r;
  for (const side of [-1, 1]) {
    if (who.patch) {
      ctx.beginPath();
      ctx.ellipse(0.18 * r + look, side * 0.36 * r, 0.3 * r, 0.25 * r, side * 0.25, 0, TAU);
      ctx.fillStyle = COLORS.ink;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0.25 * r + look, side * 0.35 * r - 0.04 * r, 0.085 * r, 0, TAU);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(0.2 * r + look, side * 0.35 * r, 0.19 * r, 0, TAU);
      ctx.fillStyle = COLORS.ink;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0.255 * r + look, side * 0.35 * r - 0.06 * r, 0.062 * r, 0, TAU);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
    }
  }

  // Nose at the snout tip.
  ctx.beginPath();
  ctx.moveTo(0.88 * r, -0.13 * r);
  ctx.lineTo(0.88 * r, 0.13 * r);
  ctx.lineTo(0.6 * r, 0);
  ctx.closePath();
  ctx.fillStyle = who.nose;
  ctx.fill();
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 1.6;
  ctx.lineJoin = 'round';
  ctx.stroke();

  ctx.restore();
}

function drawCat(alpha, t) {
  const who = CHARACTERS[character];
  const pts = buildCatPath(alpha);
  const bodyOutline = CELL * 0.74;
  const bodyFill = CELL * 0.6;

  const trace = (offsetX = 0, offsetY = 0) => {
    ctx.beginPath();
    ctx.moveTo(pts[0].x + offsetX, pts[0].y + offsetY);
    for (let i = 1; i < pts.length; i++) {
      ctx.lineTo(pts[i].x + offsetX, pts[i].y + offsetY);
    }
  };

  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Soft shadow under the cat.
  ctx.save();
  ctx.translate(0, 4.5);
  trace();
  ctx.strokeStyle = 'rgba(12, 34, 28, 0.3)';
  ctx.lineWidth = bodyOutline;
  ctx.stroke();
  ctx.restore();

  // Tail first, so the body covers its base.
  drawTail(pts, t, who);

  // Long body.
  trace();
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = bodyOutline;
  ctx.stroke();

  trace();
  ctx.strokeStyle = who.body;
  ctx.lineWidth = bodyFill;
  ctx.stroke();

  drawPaws(pts, t, who);
  drawHead(pts[0], direction, t, who);
}

function drawParticles() {
  for (const p of particles) {
    const k = Math.min(1, p.life / p.max);
    ctx.globalAlpha = Math.max(0, 1 - k * k);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * (1 - k * 0.4), 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawFloaters() {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  for (const f of floaters) {
    const k = Math.min(1, f.life / f.max);
    const alpha = 1 - k * k;
    const y = f.y - 30 * (1 - Math.pow(1 - k, 2));
    ctx.font = `800 ${f.big ? 19 : 15}px "Unbounded Variable", "Arial Black", sans-serif`;
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.lineWidth = 5;
    ctx.strokeStyle = COLORS.ink;
    ctx.strokeText(f.text, f.x, y);
    ctx.fillStyle = f.big ? '#fff3a6' : '#ffe08a';
    ctx.fillText(f.text, f.x, y);
  }
  ctx.restore();
}

function getAlpha() {
  if (state === 'running') return Math.max(0, Math.min(1, acc / stepInterval()));
  if (state === 'paused') return frozenAlpha;
  if (state === 'ready') return 0;
  return frozenAlpha;
}

function draw(now) {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, SIZE, SIZE);

  const t = now / 1000;
  drawBoard();
  drawObstacles(t);
  if (specialFood) drawSpecial(specialFood, t);
  if (food) drawFood(food, t);
  if (goldenFish) drawFood(goldenFish, t, true);
  drawParticles();
  if (segments.length > 0) drawCat(getAlpha(), t);
  drawFloaters();

  if (hitFlash > 0) {
    ctx.fillStyle = `rgba(233, 85, 60, ${hitFlash * 0.24})`;
    ctx.fillRect(0, 0, SIZE, SIZE);
  }
}

/* ---------- Main loop ---------- */

function frame(now) {
  const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
  lastTime = now;

  if (state === 'running') {
    runTime += dt * 1000;
    if (!dailyDone && dailyTask.type === 'time' && runTime >= dailyTask.target * 1000) {
      completeDaily();
    }
    acc += dt * 1000;
    while (state === 'running' && acc >= stepInterval()) {
      acc -= stepInterval();
      tick();
    }

    // Timed mode: the clock runs only while the cat is moving.
    if (state === 'running' && MODES[mode].time > 0) {
      timeRemaining -= dt * 1000;
      if (timeRemaining <= 0) {
        timeRemaining = 0;
        updateTimerUI();
        endRun('time');
      } else {
        updateTimerUI();
      }
    }

    // Bonus timers run only while the game is not paused.
    if (state === 'running' && goldenFish) {
      goldenRemaining -= dt * 1000;
      if (goldenRemaining <= 0) expireGoldenFish();
    }
    if (state === 'running' && specialFood) {
      specialRemaining -= dt * 1000;
      if (specialRemaining <= 0) expireSpecialFood();
    }
    if (state === 'running' && slowRemaining > 0) {
      slowRemaining = Math.max(0, slowRemaining - dt * 1000);
    }
  }

  const animDt = state === 'paused' ? 0 : dt;
  eatFlash = Math.max(0, eatFlash - animDt * 5.2);
  hitFlash = Math.max(0, hitFlash - animDt * 2.4);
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

    if (state === 'running') {
      if (code === 'Space') pauseGame();
    } else if (state === 'paused') {
      resumeGame();
    } else {
      startNewRun();
    }
    return;
  }

  if (isPauseKey) {
    if (state === 'running') {
      event.preventDefault();
      pauseGame();
    } else if (state === 'paused' && code === 'KeyP') {
      event.preventDefault();
      resumeGame();
    }
    return;
  }

  if (dir) {
    event.preventDefault();
    if (state === 'running') inputDir(dir);
  }
});

pauseBtn.addEventListener('click', () => pauseGame());

soundBtn.addEventListener('click', (event) => {
  soundOn = !soundOn;
  saveSound();
  applySoundUI();
  if (soundOn) {
    getAudioCtx();
    tone(660, 0, 0.1, { endFreq: 880, volume: 0.045 });
    if (state === 'running') startMusic();
  } else {
    stopMusic();
  }
  // Mouse users should not keep focus on the sound button.
  if (event.detail > 0) soundBtn.blur();
});

musicBtn.addEventListener('click', (event) => {
  musicOn = !musicOn;
  saveMusic();
  applyMusicUI();
  if (musicOn) {
    getAudioCtx();
    tone(784, 0, 0.09, { volume: 0.04 });
    if (state === 'running') startMusic();
  } else {
    stopMusic();
  }
  if (event.detail > 0) musicBtn.blur();
});

vibBtn.addEventListener('click', (event) => {
  vibrationOn = !vibrationOn;
  saveVibration();
  applyVibrateUI();
  if (vibrationOn) vibrate(25);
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
  if (state !== 'running') return;
  swipeStart = { id: event.pointerId, x: event.clientX, y: event.clientY };
});

window.addEventListener('pointerup', (event) => {
  if (!swipeStart || event.pointerId !== swipeStart.id) return;
  const dx = event.clientX - swipeStart.x;
  const dy = event.clientY - swipeStart.y;
  swipeStart = null;
  if (state !== 'running') return;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
  if (Math.abs(dx) > Math.abs(dy)) {
    inputDir(dx > 0 ? DIRS.right : DIRS.left);
  } else {
    inputDir(dy > 0 ? DIRS.down : DIRS.up);
  }
});

window.addEventListener('pointercancel', () => {
  swipeStart = null;
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden && state === 'running') pauseGame();
});

/* ---------- Boot ---------- */

overlay.inert = true;
applySoundUI();
applyMusicUI();
applyVibrateUI();
renderAchievements();
loadDaily();
resetRound();
updateUI();
showOverlay('ready');
requestAnimationFrame((now) => {
  lastTime = now;
  requestAnimationFrame(frame);
});
