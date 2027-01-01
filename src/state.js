import { BASE_INTERVAL, CELL, DAILY_TASKS, DIRS, FIELDS } from './config.js';

/**
 * Единое изменяемое состояние игры.
 * Его читают и меняют основной цикл, отрисовка и окна.
 */
export const game = {
  // Поле
  cols: FIELDS.normal.cols,
  rows: FIELDS.normal.rows,
  size: FIELDS.normal.cols * CELL,
  obstacleCount: FIELDS.normal.obstacles,

  // Настройки игрока
  mode: 'classic',
  field: 'normal',
  character: 'cat',
  bow: false,
  controlMode: 'joystick',
  reduceMotion: false,
  reduceMotionPref: false,
  lessFlash: false,
  lessFlashPref: false,
  themeMode: 'auto',
  season: 'spring',
  bossDifficulty: 'normal',
  bossDailyPref: false,

  // Рекорды и прогресс
  bests: {},
  best: 0,
  coins: 0,
  owned: [],
  activeCosmetic: null,
  activeFrame: null,
  activeMusic: null,
  musicPreview: null,
  shopTab: 'characters',
  records: { longest: 4, mostEaten: 0, totalEaten: 0, totalRuns: 0 },
  history: [],
  achState: { unlocked: [], tasted: [] },
  tipsSeen: [],
  dailyTask: DAILY_TASKS[0],
  dailyDone: false,
  dayKey: '',
  streak: { lastDoneDate: null, streak: 0 },
  streakClaimed: [],

  // Таймеры и счётчики
  timeRemaining: 0,
  timerText: '',
  goldenCombo: 0,
  fishCombo: 0,
  goldenEaten: 0,
  specialEaten: 0,
  goldenTimes: [],
  levelHits: 0,
  fastStart: false,
  cleanLevel: false,
  shieldUsed: false,
  ghostReady: false,
  ghostLeft: 0,
  ghostUsed: false,
  secondWindUsed: false,
  magicGateUsed: false,
  tastyUsed: false,
  runTime: 0,

  // Уровни и лабиринт
  level: 1,
  levelFish: 0,
  levelGolden: 0,
  levelSpecial: 0,
  maze: null,
  mazePassed: false,

  // Бой с боссом: крупная движущаяся помеха, счётчик рыбок и итог боя.
  boss: null,
  bossSqueakAcc: 0,
  bossEaten: 0,
  bossScore: 0,
  bossTimeMs: 0,
  bossWon: false,
  bossWins: 0,
  bossFights: 0,
  bossFoughtKinds: [],
  // Награды за бой: касался ли кот босса, итог наград и значки видов.
  bossTouched: false,
  bossRewards: null,
  bossMedal: null,
  bossMedalNew: false,
  bossMedalUpgrade: false,
  bossMedalLevel: null,
  bossMedals: {},
  // Статистика босса за забег и лучший результат по каждому виду.
  bossMinDistance: null,
  bossRageMs: 0,
  bossBests: {},
  bossBestKind: null,
  bossBestNew: false,

  // Змейка и предметы
  segments: [],
  movers: [],
  direction: { ...DIRS.right },
  turnQueue: [],
  food: null,
  obstacles: [],
  specialFood: null,
  specialRemaining: 0,
  specialStreak: 0,
  slowRemaining: 0,
  shield: false,
  goldenFish: null,
  goldenRemaining: 0,
  goldenStreak: 0,

  // Ход игры
  state: 'ready',
  savedRun: null,
  score: 0,
  eaten: 0,
  bestAtStart: 0,
  interval: BASE_INTERVAL,
  acc: 0,
  lastTime: 0,
  frozenAlpha: 0,

  // Эффекты и служебное
  particles: [],
  floaters: [],
  eatFlash: 0,
  hitFlash: 0,
  overlayTimer: null,
  shakeTimer: null,
  swipeStart: null,
  rng: null,
  patternSeed: 0,
  dpr: 1,
};

/** Применяет размер поля и число вещей из выбранного размера. */
export function applyFieldSpec(spec) {
  game.cols = spec.cols;
  game.rows = spec.rows;
  game.size = spec.cols * CELL;
  game.obstacleCount = spec.obstacles;
}
