/* ============================================================
   Longcat Snake — константы и справочные данные игры
   ============================================================ */

export const CELL = 30;
export const BASE_INTERVAL = 155;
export const MIN_INTERVAL = 78;
export const SPEED_STEP = 4;
export const POINTS = 10;
export const GOLD_POINTS = 50;
export const GOLD_LIFETIME = 6500;
export const GOLD_MIN_EATEN = 3;
export const GOLD_CHANCE = 0.35;
export const GOLD_GUARANTEE = 6;
// «Золотая приманка» из магазина: чаще, дольше и с видимым кольцом.
export const GOLD_LURE_LIFETIME_MULT = 1.5;
export const GOLD_LURE_MIN_EATEN = 1;
export const GOLD_LURE_CHANCE = 0.55;
export const GOLD_LURE_GUARANTEE = 3;
export const OBSTACLE_TYPES = ['box', 'pillow', 'bowl', 'yarn'];
export const SPECIAL_LIFETIME = 8000;
export const SPECIAL_MIN_EATEN = 2;
export const SPECIAL_CHANCE = 0.3;
export const SPECIAL_GUARANTEE = 5;
export const SPECIAL_TYPES = ['mouse', 'milk', 'catnip', 'shield'];
export const SPECIAL_POINTS = { mouse: 25, milk: 15, catnip: 15, shield: 20 };
export const SLOW_FACTOR = 1.35;
export const SLOW_TIME = 6000;
export const TAU = Math.PI * 2;
export const HISTORY_LIMIT = 7;

// Вещи появляются по ходу забега: первая — после нескольких рыбок, дальше по одной.
export const OBSTACLE_MIN_EATEN = 4;
export const OBSTACLE_GROW_EVERY = 3;
// Ворота лабиринта: закрытая клетка стены, которая открывается после рыбки.
export const GATE_KIND = 'gate';
// Робот-пылесос: движущаяся помеха. Выезжает позже вещей.
export const MOVER_MIN_EATEN = 8;
export const MOVER_SPAWN_GAP = 8;
export const MOVER_STEP_MS = 620;
// Шанс самопроизвольно повернуть на свободном перекрёстке.
export const MOVER_TURN_CHANCE = 0.35;
// Бонусы магазина: спокойный старт, второе дыхание, лакомый кусочек, призрак.
export const STEADY_START_MS = 10000;
export const SECOND_WIND_AT = 20;
export const SPECIAL_TASTY_MIN_EATEN = 1;
export const SPECIAL_TASTY_CHANCE = 0.5;
export const SPECIAL_TASTY_GUARANTEE = 3;
export const SPECIAL_TASTY_LIFETIME_MULT = 1.4;
export const GHOST_TIME_MS = 2500;
// Бонус за пройденный уровень.
export const LEVEL_BONUS = 25;
// Монеты за забег: небольшая награда за участие и монета за каждое очко.
export const COINS_RUN_BASE = 50;
export const COINS_PER_POINT = 1;

// Цели уровней по кругу. После восьмого уровня круг повторяется сложнее.
// step — на сколько растёт цель за каждый следующий круг (0 — цель не меняется).
export const LEVEL_GOALS = [
  { type: 'fish', target: 3, step: 1 },
  { type: 'golden', target: 1, step: 1 },
  { type: 'grow', target: 3, step: 2 },
  { type: 'maze', target: 1, step: 0 },
  { type: 'golden', target: 2, step: 1 },
  { type: 'grow', target: 5, step: 2 },
  { type: 'special', target: 2, step: 1 },
  { type: 'grow', target: 7, step: 2 },
];

export const ACHIEVEMENTS = [
  { id: 'first', name: 'Первая рыбка', desc: 'Съешь первую рыбку.' },
  { id: 'golden', name: 'Золотая рыбка', desc: 'Съешь золотую рыбку.' },
  { id: 'gourmet', name: 'Гурман', desc: 'Попробуй все лакомства за всё время.' },
  { id: 'length15', name: 'Длинный кот', desc: 'Вырасти до 15 клеток.' },
  { id: 'relax50', name: 'Без спешки', desc: 'Набери 50 очков в режиме «Без спешки».' },
  { id: 'sprint100', name: 'Спринтер', desc: 'Набери 100 очков в режиме «На время».' },
  { id: 'daily', name: 'Планы на день', desc: 'Выполни задачу дня.' },
  { id: 'record', name: 'Рекордсмен', desc: 'Побей свой рекорд.' },
  { id: 'length20', name: 'Двадцатиклеточный', desc: 'Вырасти до 20 клеток.' },
  { id: 'streak3', name: 'Три дня подряд', desc: 'Выполни задачу дня 3 дня подряд.' },
  { id: 'combos', name: 'Мастер комбо', desc: 'Собери серию из 3 рыбок и 3 золотых рыбок.' },
  { id: 'level2', name: 'Первый уровень', desc: 'Дойди до второго уровня.' },
  { id: 'gold5', name: 'Золотоискатель', desc: 'Съешь 5 золотых рыбок за один забег.' },
  { id: 'survivor60', name: 'Минута жизни', desc: 'Продержись 60 секунд в одном забеге.' },
  { id: 'boss', name: 'Победитель босса', desc: 'Победи босса в бою: съешь 13 рыбок.' },
  { id: 'eaten50', name: 'Полсотни рыбок', desc: 'Съешь 50 рыбок и лакомств за один забег.' },
  { id: 'score200', name: 'Двести очков', desc: 'Набери 200 очков за один забег.' },
  { id: 'level3', name: 'Третий уровень', desc: 'Дойди до третьего уровня.' },
  { id: 'level5', name: 'Пятый уровень', desc: 'Дойди до пятого уровня.' },
  { id: 'maze', name: 'Через ворота', desc: 'Пройди через лабиринт из коробок.' },
  { id: 'streak7', name: 'Неделя подряд', desc: 'Выполняй задачу дня 7 дней подряд.' },
  { id: 'bossmedals', name: 'Знаток мышей', desc: 'Получи значки всех четырёх обычных боссов.' },
  { id: 'bossgold', name: 'Без единого касания', desc: 'Победи босса и получи золотой значок.' },
  { id: 'coins1000', name: 'Копилка', desc: 'Накопи 1000 монет.' },
  { id: 'coins5000', name: 'Богач', desc: 'Накопи 5000 монет.' },
  { id: 'modnik', name: 'Модник', desc: 'Купи 3 вещи в магазине.' },
  { id: 'collector', name: 'Коллекционер', desc: 'Открой всех персонажей магазина.' },
  {
    id: 'faststart',
    name: 'Быстрый старт',
    desc: 'Съешь первую рыбку быстрее чем за 3 секунды после старта.',
  },
  { id: 'quiet', name: 'Тихий час', desc: 'Продержись 30 секунд в режиме «Без спешки».' },
  { id: 'goldrush', name: 'Золотая лихорадка', desc: 'Съешь 3 золотые рыбки за 15 секунд.' },
  {
    id: 'cleanlevel',
    name: 'Чистый лист',
    desc: 'Пройди уровень, не задев ни одной вещи и стены.',
  },
  { id: 'shieldmaster', name: 'Мастер щита', desc: 'Используй щит и останься в игре.' },
  { id: 'bossking', name: 'Мышиный король', desc: 'Победи финального босса — короля мышей.' },
  { id: 'allbosses', name: 'Все виды', desc: 'Победи каждого босса хотя бы раз.' },
  { id: 'streak14', name: 'Две недели подряд', desc: 'Выполняй задачу дня 14 дней подряд.' },
  { id: 'veteran', name: 'Долгожитель', desc: 'Съешь 500 рыбок и лакомств за всё время.' },
  {
    id: 'fullset',
    name: 'Полный комплект',
    desc: 'Получи золотые значки всех четырёх обычных боссов.',
  },
  { id: 'marathon', name: 'Марафонец', desc: 'Заверши 20 забегов.' },
  { id: 'perkghost', name: 'Призрачный кот', desc: 'Используй бонус «Кот-невидимка».' },
  { id: 'perkwind', name: 'Второе дыхание', desc: 'Получи щит от бонуса «Второе дыхание».' },
  {
    id: 'perkgates',
    name: 'Волшебный проход',
    desc: 'Пройди лабиринт с бонусом «Волшебные ворота».',
  },
  { id: 'perktasty', name: 'Лакомка', desc: 'Съешь лакомство с бонусом «Лакомый кусочек».' },
  {
    id: 'perksteady',
    name: 'Тише едешь',
    desc: 'Продержись 10 секунд с бонусом «Спокойный старт».',
  },
];

// Награды за серию дней: монеты за достигнутый рубеж.
export const STREAK_REWARDS = [
  { days: 3, coins: 150 },
  { days: 7, coins: 400 },
  { days: 14, coins: 900 },
];

export const DAILY_TASKS = [
  { type: 'score', target: 60, text: 'Набери 60 очков за один забег.' },
  { type: 'eaten', target: 6, text: 'Съешь 6 рыбок и лакомств за один забег.' },
  { type: 'length', target: 9, text: 'Вырасти до 9 клеток за один забег.' },
  { type: 'golden', target: 1, text: 'Съешь золотую рыбку за один забег.' },
  { type: 'special', target: 2, text: 'Съешь 2 лакомства за один забег.' },
  { type: 'time', target: 30, text: 'Продержись 30 секунд в одном забеге.' },
];

export const CHARACTERS = {
  cat: {
    name: 'Кот',
    hint: 'Тот самый длинный кот.',
    body: '#fffaf0',
    inner: '#f3b2ad',
    nose: '#ee8d87',
    tailTip: '#f3b2ad',
    pattern: 'stripes',
    stripe: '#dcb287',
    ears: 'cat',
    patch: false,
    bowPalette: {
      body: '#f9d3ad',
      inner: '#f2ada4',
      nose: '#e88576',
      tailTip: '#f2ada4',
      stripe: '#d99f6b',
    },
  },
  dog: {
    name: 'Такса',
    hint: 'Длинная такса с висячими ушами.',
    body: '#e3b778',
    inner: '#b9834a',
    nose: '#20261f',
    tailTip: '#b9834a',
    pattern: 'spots',
    stripe: '#c08e52',
    ears: 'floppy',
    patch: false,
    spot: true,
  },
  panda: {
    name: 'Панда',
    hint: 'Панда с чёрными ушами и пятнами.',
    body: '#fffaf0',
    inner: '#20261f',
    nose: '#20261f',
    tailTip: '#20261f',
    pattern: 'panda',
    stripe: '#20261f',
    ears: 'round',
    patch: true,
    legColor: '#20261f',
  },
  space: {
    name: 'Космокот',
    hint: 'Кот в космическом окрасе.',
    body: '#d7e6ff',
    inner: '#9bb7ff',
    nose: '#6f8cff',
    tailTip: '#9bb7ff',
    pattern: 'stripes',
    stripe: '#8aa6e8',
    ears: 'cat',
    patch: false,
  },
  fox: {
    name: 'Лис',
    hint: 'Рыжий лис с белым кончиком хвоста.',
    body: '#f09a4a',
    inner: '#ffd9b0',
    nose: '#20261f',
    tailTip: '#fffaf0',
    pattern: 'plain',
    stripe: '#d97e33',
    ears: 'fox',
    patch: false,
    legColor: '#3d2a1e',
  },
  rabbit: {
    name: 'Кролик',
    hint: 'Белый кролик с длинными ушами.',
    body: '#f2e6da',
    inner: '#f3b2ad',
    nose: '#ee8d87',
    tailTip: '#ffffff',
    pattern: 'plain',
    stripe: '#d9c8b8',
    ears: 'long',
    patch: false,
  },
  ghost: {
    name: 'Кот-призрак',
    hint: 'Полупрозрачный кот-призрак.',
    body: '#d9ecff',
    inner: '#b8c9ff',
    nose: '#7d8fd6',
    tailTip: '#eaf6ff',
    pattern: 'plain',
    stripe: '#bcd4f0',
    ears: 'cat',
    patch: false,
    ghost: true,
  },
  robot: {
    name: 'Робот',
    hint: 'Металлический кот-робот с антенной.',
    body: '#c9d4dc',
    inner: '#8aa0b0',
    nose: '#e9553c',
    tailTip: '#e9553c',
    pattern: 'plain',
    stripe: '#9fb0bc',
    ears: 'robot',
    patch: false,
  },
};

// Кот с бантиком — отдельный персонаж, доступный в магазине.
CHARACTERS.cat_bow = {
  ...CHARACTERS.cat,
  ...CHARACTERS.cat.bowPalette,
  name: 'Кот с бантом',
  hint: 'Тот же кот, но с бантиком.',
  bow: true,
};

export const FIELDS = {
  small: {
    name: 'Маленькое',
    hint: 'Поле 14\u00A0×\u00A014 и 5 вещей. Тесно, зато быстро.',
    cols: 14,
    rows: 14,
    obstacles: 5,
    movers: 1,
  },
  normal: {
    name: 'Обычное',
    hint: 'Поле 20\u00A0×\u00A020 и 8 вещей. Золотая середина.',
    cols: 20,
    rows: 20,
    obstacles: 8,
    movers: 1,
  },
  large: {
    name: 'Большое',
    hint: 'Поле 26\u00A0×\u00A026 и 12 вещей. Много простора.',
    cols: 26,
    rows: 26,
    obstacles: 12,
    movers: 2,
  },
};

export const MODES = {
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
    hint: '58 секунд на охоту. Успей набрать больше очков!',
    speedUp: true,
    time: 58000,
  },
  daily: {
    name: 'Забег дня',
    hint: 'У всех одинаковое поле: раскладка зависит от даты.',
    speedUp: true,
    time: 0,
  },
};

// Старые режимы: при загрузке переносим их в похожие существующие.
export const MODE_ALIASES = {
  calm: 'relax',
  survival: 'timed',
};

// Виды босса-мыша: вид выбирается случайно в начале забега.
export const BOSS_KINDS = [
  { id: 'gray', name: 'Классический серый мыш' },
  { id: 'king', name: 'Мыш-король' },
  { id: 'bully', name: 'Мыш-хулиган' },
  { id: 'night', name: 'Ночной мыш' },
  { id: 'bossking', name: 'Король мышей', final: true },
];
// Финальный босс открывается после победы над всеми четырьмя видами.
export const BOSS_FINAL_ID = 'bossking';

// Голос босса: высота писка и реплики по этапам. У каждого вида свой голос,
// свои фразы на старте, перед рывком, в ярости и после победы.
export const BOSS_VOICES = {
  gray: {
    pitch: 1500,
    start: 'Серый мыш выходит на охоту.',
    windup: 'Рывок!',
    rage: 'Ярость!',
    stage2: 'Серый мыш петляет вдвое хитрее!',
    defeat: 'Серый мыш уполз, поджав хвост.',
  },
  king: {
    pitch: 1050,
    start: 'Мыш-король: «С дороги, я король!»',
    windup: 'Королевский рывок!',
    rage: 'Гнев короля!',
    stage2: 'Король: двойной рывок!',
    defeat: 'Король потерял корону и сдался.',
  },
  bully: {
    pitch: 1900,
    start: 'Мыш-хулиган: «Эй, полосатый!»',
    windup: 'Держись!',
    rage: 'Я злюсь!',
    stage2: 'Хулиган бросил коробку!',
    defeat: 'Хулиган получил по усам и убежал.',
  },
  night: {
    pitch: 2300,
    start: 'Ночной мыш: «Темнота — мой дом.»',
    windup: 'Тихий рывок!',
    rage: 'Полная тьма!',
    stage2: 'Темнота сгущается!',
    defeat: 'Ночной мыш растворился в темноте.',
  },
  bossking: {
    pitch: 900,
    start: 'Король мышей: «Я всех вас съем!»',
    windup: 'Королевский прыжок!',
    rage: 'Ярость королей!',
    stage2: 'Король мышей бьёт вдвойне!',
    defeat: 'Король мышей пал. Все мыши в страхе!',
  },
};
// Сложность босса: множитель скорости шага и рыбка, с которой начинается ярость.
export const BOSS_DIFFICULTIES = {
  easy: { name: 'Лёгкий', stepMult: 1.18, rageAt: 10 },
  normal: { name: 'Обычный', stepMult: 1, rageAt: 8 },
  evil: { name: 'Злой', stepMult: 0.87, rageAt: 7 },
};

// Повадки видов: скорость шага, передышки и своя угроза.
// Серый — золотая середина и чередует дальность перехвата (interceptAlt).
// Король едет ровно и медленнее, но делает рывок на две клетки (dashCells).
// Хулиган делает три быстрых шага, коротко отдыхает, а после рывка берёт паузу
// подольше (dashRestMs).
// Ночной мыш самый быстрый, замирает чаще и гасит свет вокруг кота.
export const BOSS_TRAITS = {
  gray: {
    stepMs: 520,
    minStepMs: 282,
    restEvery: 0,
    restMs: 0,
    dashCells: 1,
    dashRestMs: 0,
    interceptAlt: [2, 4],
    interceptAlt2: [5, 2],
  },
  king: {
    stepMs: 600,
    minStepMs: 240,
    restEvery: 0,
    restMs: 0,
    dashCells: 2,
    dashRestMs: 0,
    interceptAlt: null,
    interceptAlt2: null,
  },
  bully: {
    stepMs: 460,
    minStepMs: 228,
    restEvery: 3,
    restMs: 85,
    dashCells: 1,
    dashRestMs: 340,
    interceptAlt: null,
    interceptAlt2: null,
  },
  night: {
    stepMs: 440,
    minStepMs: 200,
    restEvery: 2,
    restMs: 130,
    dashCells: 1,
    dashRestMs: 0,
    interceptAlt: null,
    interceptAlt2: null,
  },
  bossking: {
    stepMs: 490,
    minStepMs: 215,
    restEvery: 0,
    restMs: 0,
    dashCells: 2,
    dashRestMs: 0,
    interceptAlt: [2, 4],
    interceptAlt2: [5, 2],
  },
};
// Бой с боссом приходит после каждого 5-го уровня забега.
export const BOSS_LEVEL_EVERY = 5;
// Победа над боссом: съесть столько рыбок в бою.
export const BOSS_WIN_AT = 13;
// Вторая стадия: с 11-й рыбки угрозы видов усиливаются.
// Король и король мышей бегут на клетку дальше, серый перехватывает хитрее,
// хулиган роняет коробку, ночной мыш уменьшает круг света.
export const BOSS_STAGE2_AT = 11;
export const BOSS_DASH_STAGE2_BONUS = 1;
export const BOSS_NIGHT_VISION_STAGE2_CELLS = 4;
// Ночной мыш: кот видит только вокруг себя, дальше поле тонет в темноте.
export const BOSS_NIGHT_VISION_CELLS = 5;

// Звуки босса: писк чаще и громче, когда босс близко к коту.
export const BOSS_NEAR_DISTANCE = 5;
export const BOSS_SQUEAK_FAR_MS = 3200;
export const BOSS_SQUEAK_NEAR_MS = 1400;
// Разгон босса: шаг сокращается на 100 мс, но не меньше минимума вида.
// Перед рывком босс замирает на 500 мс и злится.
// В обычном забеге шаг босса на старте боя привязан к текущему шагу кота:
// чем быстрее кот, тем быстрее босс. Ниже этого предела шаг не падает.
export const BOSS_SPEED_STEP_MS = 100;
export const BOSS_WINDUP_MS = 500;
export const BOSS_MIN_STEP_MS = 120;
// Босс метит не в голову кота, а на столько клеток вперёд по его ходу,
// чтобы встать на пути.
export const BOSS_INTERCEPT_CELLS = 3;
// Награды за победу над боссом: монеты за победу, бонус за чистую победу
// (ни разу не коснулся босса), бонус за оставшееся время до нормы 35 с,
// бонус за новый рекорд вида, утешительный приз за 10+ рыбок без победы
// и значок вида босса (серебро за победу, золото за победу без касаний).
export const BOSS_WIN_COINS = 150;
export const BOSS_NO_HIT_COINS = 100;
export const BOSS_TIME_PAR_MS = 35000;
export const BOSS_TIME_COIN_PER_SEC = 4;
export const BOSS_TIME_MAX_COINS = 120;
export const BOSS_RECORD_COINS = 50;
export const BOSS_EFFORT_AT = 10;
export const BOSS_EFFORT_COINS = 40;
export const BOSS_MEDALS = {
  gray: { name: 'Серый значок' },
  king: { name: 'Корона короля' },
  bully: { name: 'Значок хулигана' },
  night: { name: 'Звёздочка ночи' },
};
// Щит в подарок на 7-й рыбке боя с боссом: один шанс спастись.
export const BOSS_SHIELD_AT = 7;
// Ярость в конце: когда до победы осталось пять рыбок (после 8-й из 13),
// босс сначала 0,5 с мигает и подаёт сигнал, а потом плавно разгоняется за 1,5 с.
// В конце разгона шаг становится на четверть быстрее — даже ниже минимума вида.
export const BOSS_RAGE_AT = 8;
// Сдвиг порога ярости по видам: ночной мыш злится раньше, король — позже.
export const BOSS_RAGE_OFFSETS = { gray: 0, king: 1, bully: 0, night: -2, bossking: 0 };
export const BOSS_RAGE_WARN_MS = 500;
export const BOSS_RAGE_RAMP_MS = 1500;
export const BOSS_RAGE_STEP_MULT = 0.75;
export const BOSS_RAGE_MIN_STEP_MS = 120;

export const COLORS = {
  ink: '#20261f',
  inkSoft: '#5b6057',
  cream: '#fffaf0',
  mustard: '#f4b63f',
  tomato: '#e9553c',
  pink: '#f3b2ad',
  board: '#163f35',
  boardLight: 'rgba(255, 248, 232, 0.032)',
};

export const DIRS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

export const KEY_DIRS = {
  ArrowUp: DIRS.up,
  KeyW: DIRS.up,
  ArrowDown: DIRS.down,
  KeyS: DIRS.down,
  ArrowLeft: DIRS.left,
  KeyA: DIRS.left,
  ArrowRight: DIRS.right,
  KeyD: DIRS.right,
};

// Сезонные темы поля: выбираются по текущей дате.
export const SEASONS = {
  winter: {
    name: 'Зима',
    board: '#143246',
    light: 'rgba(214, 240, 255, 0.055)',
    mark: 'rgba(220, 245, 255, 0.08)',
  },
  spring: {
    name: 'Весна',
    board: '#1c4433',
    light: 'rgba(214, 255, 225, 0.05)',
    mark: 'rgba(210, 255, 220, 0.075)',
  },
  summer: {
    name: 'Лето',
    board: '#123f45',
    light: 'rgba(255, 250, 225, 0.045)',
    mark: 'rgba(255, 250, 220, 0.07)',
  },
  autumn: {
    name: 'Осень',
    board: '#3a2a24',
    light: 'rgba(255, 232, 205, 0.05)',
    mark: 'rgba(255, 226, 190, 0.075)',
  },
};

// Темы поля из магазина: важнее сезонной темы и не зависят от даты.
export const FIELD_THEMES = {
  theme_neon: {
    name: 'Неон',
    board: '#14002b',
    light: 'rgba(0, 255, 255, 0.08)',
    mark: 'rgba(255, 43, 214, 0.12)',
  },
  theme_night: {
    name: 'Ночное поле',
    board: '#0b1224',
    light: 'rgba(170, 200, 255, 0.05)',
    mark: 'rgba(180, 205, 255, 0.08)',
  },
  theme_picnic: {
    name: 'Пикник',
    board: '#2c5a3c',
    light: 'rgba(255, 250, 225, 0.07)',
    mark: 'rgba(255, 235, 180, 0.09)',
  },
  theme_snow: {
    name: 'Снежная поляна',
    board: '#1d3a50',
    light: 'rgba(230, 246, 255, 0.07)',
    mark: 'rgba(240, 250, 255, 0.1)',
  },
  theme_space: {
    name: 'Космос',
    board: '#17112e',
    light: 'rgba(200, 190, 255, 0.055)',
    mark: 'rgba(190, 170, 255, 0.085)',
  },
};

// Рамки поля из магазина: отдельный слот, не заменяют тему и украшения.
export const FIELD_FRAMES = {
  frame_fir: { name: 'Еловые ветки', preview: 'fir', className: 'frame-fir' },
  frame_leaves: { name: 'Осенние листья', preview: 'leaves', className: 'frame-leaves' },
  frame_flowers: { name: 'Весенние цветы', preview: 'flowers', className: 'frame-flowers' },
  frame_waves: { name: 'Морские волны', preview: 'waves', className: 'frame-waves' },
};

export const SHOP_ITEMS = [
  { id: 'cat_bow', name: 'Кот с бантом', desc: 'Кот с бантиком.', cost: 900, character: true },
  {
    id: 'dog',
    name: 'Такса',
    desc: 'Длинная такса с висячими ушами.',
    cost: 1200,
    character: true,
  },
  {
    id: 'panda',
    name: 'Панда',
    desc: 'Панда с чёрными ушами и пятнами.',
    cost: 1800,
    character: true,
  },
  { id: 'space', name: 'Космокот', desc: 'Кот в космическом окрасе.', cost: 2100, character: true },
  {
    id: 'fox',
    name: 'Лис',
    desc: 'Рыжий лис с белым кончиком хвоста.',
    cost: 1500,
    character: true,
  },
  {
    id: 'rabbit',
    name: 'Кролик',
    desc: 'Белый кролик с длинными ушами.',
    cost: 1600,
    character: true,
  },
  {
    id: 'ghost',
    name: 'Кот-призрак',
    desc: 'Полупрозрачный кот-призрак.',
    cost: 2000,
    character: true,
  },
  {
    id: 'robot',
    name: 'Робот',
    desc: 'Металлический кот-робот с антенной.',
    cost: 2300,
    character: true,
  },
  {
    id: 'trail_gold',
    name: 'Золотой след',
    desc: 'Хвост оставляет золотые искорки.',
    cost: 600,
    preview: 'gold',
  },
  { id: 'hat_crown', name: 'Корона', desc: 'Кот носит корону.', cost: 1400, preview: 'crown' },
  {
    id: 'theme_neon',
    name: 'Неон',
    desc: 'Яркая неоновая раскраска.',
    cost: 2400,
    preview: 'neon',
  },
  {
    id: 'theme_night',
    name: 'Ночное поле',
    desc: 'Тёмное синее поле с прохладными клетками.',
    cost: 1500,
    preview: 'night',
  },
  {
    id: 'theme_picnic',
    name: 'Пикник',
    desc: 'Зелёное поле, как летняя лужайка.',
    cost: 1500,
    preview: 'picnic',
  },
  {
    id: 'theme_snow',
    name: 'Снежная поляна',
    desc: 'Зимнее поле с холодными бликами.',
    cost: 1500,
    preview: 'snowfield',
  },
  {
    id: 'theme_space',
    name: 'Космос',
    desc: 'Фиолетовое поле с далёкими звёздами.',
    cost: 2000,
    preview: 'space',
  },
  {
    id: 'trail_leaves',
    name: 'Осенние листья',
    desc: 'Осенний след: тёплые искорки за хвостом.',
    cost: 900,
    preview: 'autumn',
    season: 'autumn',
  },
  {
    id: 'hat_santa',
    name: 'Колпак Деда Мороза',
    desc: 'Зимний колпак с помпоном.',
    cost: 1500,
    preview: 'santa',
    season: 'winter',
  },
  {
    id: 'hat_flower',
    name: 'Весенний цветок',
    desc: 'Цветок на ухе.',
    cost: 1200,
    preview: 'flower',
    season: 'spring',
  },
  {
    id: 'trail_sun',
    name: 'Солнечный след',
    desc: 'Летний след: солнечные искорки за хвостом.',
    cost: 900,
    preview: 'sun',
    season: 'summer',
  },
  {
    id: 'hat_pirate',
    name: 'Пиратская треуголка',
    desc: 'Чёрная треуголка с золотым кантом.',
    cost: 1300,
    preview: 'pirate',
  },
  {
    id: 'hat_bowler',
    name: 'Котелок',
    desc: 'Строгий чёрный котелок.',
    cost: 1000,
    preview: 'bowler',
  },
  { id: 'hat_halo', name: 'Нимб', desc: 'Сияющий нимб над головой.', cost: 1600, preview: 'halo' },
  {
    id: 'hat_glasses',
    name: 'Очки',
    desc: 'Круглые очки в тёмной оправе.',
    cost: 900,
    preview: 'glasses',
  },
  {
    id: 'hat_hood',
    name: 'Шапочка с ушками',
    desc: 'Тёплая шапочка с кошачьими ушками.',
    cost: 1100,
    preview: 'hood',
  },
  {
    id: 'trail_stars',
    name: 'Звёздная пыль',
    desc: 'Голубые звёздочки за хвостом.',
    cost: 800,
    preview: 'stars',
  },
  {
    id: 'trail_bubbles',
    name: 'Мыльные пузыри',
    desc: 'Прозрачные пузыри за хвостом.',
    cost: 900,
    preview: 'bubbles',
  },
  {
    id: 'trail_rainbow',
    name: 'Радужный след',
    desc: 'Разноцветные искорки за хвостом.',
    cost: 1200,
    preview: 'rainbow',
  },
  {
    id: 'trail_hearts',
    name: 'Сердечки',
    desc: 'Розовые сердечки за хвостом.',
    cost: 800,
    preview: 'hearts',
  },
  {
    id: 'trail_snow',
    name: 'Снежинки',
    desc: 'Лёгкие снежинки за хвостом.',
    cost: 800,
    preview: 'snow',
  },
  {
    id: 'frame_fir',
    name: 'Еловые ветки',
    desc: 'Зелёная рамка поля с хвоей и красными ягодами.',
    cost: 1600,
    preview: 'fir',
    frame: true,
  },
  {
    id: 'frame_leaves',
    name: 'Осенние листья',
    desc: 'Тёплая рамка поля с осенними листьями.',
    cost: 1400,
    preview: 'leaves',
    frame: true,
  },
  {
    id: 'frame_flowers',
    name: 'Весенние цветы',
    desc: 'Весенняя рамка поля в цветах.',
    cost: 1300,
    preview: 'flowers',
    frame: true,
  },
  {
    id: 'frame_waves',
    name: 'Морские волны',
    desc: 'Синяя рамка поля с морскими волнами.',
    cost: 1500,
    preview: 'waves',
    frame: true,
  },
  {
    id: 'music_chip_chase',
    name: '8-бит: Погоня',
    desc: 'Быстрая мелодия в духе денди: квадратные волны и энергичный ритм.',
    cost: 1200,
    music: true,
  },
  {
    id: 'music_chip_flight',
    name: '8-бит: Полёт',
    desc: 'Спокойная восьмибитная мелодия с треугольным басом.',
    cost: 1400,
    music: true,
  },
  {
    id: 'music_new_year_tree',
    name: 'Новогодняя: Ёлочка',
    desc: 'Знакомая новогодняя песенка в восьмибитном звучании.',
    cost: 1500,
    music: true,
  },
  {
    id: 'music_new_year_bells',
    name: 'Новогодняя: Звон',
    desc: 'Весёлая зимняя мелодия с колокольчиками.',
    cost: 1600,
    music: true,
  },
  {
    id: 'start_shield',
    name: 'Щит на старте',
    desc: 'Каждый новый забег начинается со щитом.',
    cost: 3200,
    perk: true,
  },
  {
    id: 'golden_lure',
    name: 'Золотая приманка',
    desc: 'Золотая рыбка появляется чаще, живёт дольше и светится кольцом приманки.',
    cost: 4200,
    perk: true,
  },
  {
    id: 'double_points',
    name: 'Двойной счёт',
    desc: 'За каждую рыбку и лакомство начисляется вдвое больше очков.',
    cost: 3600,
    perk: true,
  },
  {
    id: 'perk_steady',
    name: 'Спокойный старт',
    desc: 'Первые 10 секунд забега скорость не растёт.',
    cost: 2800,
    perk: true,
  },
  {
    id: 'perk_second_wind',
    name: 'Второе дыхание',
    desc: 'После 20 съеденных рыбок за забег появляется щит.',
    cost: 3000,
    perk: true,
  },
  {
    id: 'perk_magic_gates',
    name: 'Волшебные ворота',
    desc: 'Ворота лабиринта открыты сразу.',
    cost: 2500,
    perk: true,
  },
  {
    id: 'perk_tasty',
    name: 'Лакомый кусочек',
    desc: 'Лакомства появляются чаще и держатся дольше.',
    cost: 3400,
    perk: true,
  },
  {
    id: 'perk_ghost',
    name: 'Кот-невидимка',
    desc: 'Раз за забег стань призраком: 2,5 секунды проходи сквозь вещи и стены. Кнопка или клавиша G.',
    cost: 4200,
    perk: true,
  },
];

// Английские названия и описания: UI выбирает их через loc(obj, 'name' | 'desc').
const ACHIEVEMENTS_EN = {
  first: ['First fish', 'Eat your first fish.'],
  golden: ['Golden fish', 'Eat a golden fish.'],
  gourmet: ['Gourmet', 'Try every treat over all time.'],
  length15: ['Long cat', 'Grow to 15 cells.'],
  relax50: ['No rush', 'Score 50 points in "No rush" mode.'],
  sprint100: ['Sprinter', 'Score 100 points in "Timed" mode.'],
  daily: ['Plans for the day', 'Complete the daily task.'],
  record: ['Record breaker', 'Beat your own record.'],
  length20: ['Twenty cells', 'Grow to 20 cells.'],
  streak3: ['Three days in a row', 'Complete the daily task 3 days in a row.'],
  combos: ['Combo master', 'Get a streak of 3 fish and 3 golden fish.'],
  level2: ['First level', 'Reach level 2.'],
  gold5: ['Gold digger', 'Eat 5 golden fish in one run.'],
  survivor60: ['One minute alive', 'Survive 60 seconds in one run.'],
  boss: ['Boss winner', 'Beat the boss in a fight: eat 13 fish.'],
  eaten50: ['Fifty fish', 'Eat 50 fish and treats in one run.'],
  score200: ['Two hundred points', 'Score 200 points in one run.'],
  level3: ['Third level', 'Reach level 3.'],
  level5: ['Fifth level', 'Reach level 5.'],
  maze: ['Through the gate', 'Pass the box maze.'],
  streak7: ['A week in a row', 'Complete the daily task 7 days in a row.'],
  bossmedals: ['Mouse expert', 'Get medals for all four regular bosses.'],
  bossgold: ['Without a single touch', 'Beat a boss and get a gold medal.'],
  coins1000: ['Piggy bank', 'Save up 1000 coins.'],
  coins5000: ['Rich cat', 'Save up 5000 coins.'],
  modnik: ['Fashionable', 'Buy 3 items in the shop.'],
  collector: ['Collector', 'Unlock all shop characters.'],
  faststart: ['Fast start', 'Eat the first fish in under 3 seconds after the start.'],
  quiet: ['Quiet hour', 'Survive 30 seconds in "No rush" mode.'],
  goldrush: ['Gold rush', 'Eat 3 golden fish in 15 seconds.'],
  cleanlevel: ['Clean sheet', 'Pass a level without touching any item or wall.'],
  shieldmaster: ['Shield master', 'Use a shield and stay in the game.'],
  bossking: ['Mouse king', 'Beat the final boss — the king of mice.'],
  allbosses: ['All kinds', 'Beat every boss at least once.'],
  streak14: ['Two weeks in a row', 'Complete the daily task 14 days in a row.'],
  veteran: ['Veteran', 'Eat 500 fish and treats over all time.'],
  fullset: ['Full set', 'Get gold medals for all four regular bosses.'],
  marathon: ['Marathoner', 'Finish 20 runs.'],
  perkghost: ['Ghost cat', 'Use the "Ghost cat" perk.'],
  perkwind: ['Second wind', 'Get a shield from the "Second wind" perk.'],
  perkgates: ['Magic passage', 'Pass a maze with the "Magic gates" perk.'],
  perktasty: ['Gourmand', 'Eat a treat with the "Tasty bite" perk.'],
  perksteady: ['Slow and steady', 'Survive 10 seconds with the "Steady start" perk.'],
};
for (const item of ACHIEVEMENTS) {
  const en = ACHIEVEMENTS_EN[item.id];
  if (en) Object.assign(item, { nameEn: en[0], descEn: en[1] });
}

const DAILY_TASKS_EN = {
  score: 'Score 60 points in one run.',
  eaten: 'Eat 6 fish and treats in one run.',
  length: 'Grow to 9 cells in one run.',
  golden: 'Eat a golden fish in one run.',
  special: 'Eat 2 treats in one run.',
  time: 'Survive 30 seconds in one run.',
};
for (const task of DAILY_TASKS) {
  if (DAILY_TASKS_EN[task.type]) task.textEn = DAILY_TASKS_EN[task.type];
}

const CHARACTERS_EN = {
  cat: ['Cat', 'The one and only long cat.'],
  dog: ['Dachshund', 'Long dachshund with floppy ears.'],
  panda: ['Panda', 'Panda with black ears and patches.'],
  space: ['Space cat', 'Cat in a space color scheme.'],
  fox: ['Fox', 'Red fox with a white tail tip.'],
  rabbit: ['Rabbit', 'White rabbit with long ears.'],
  ghost: ['Ghost cat', 'Translucent ghost cat.'],
  robot: ['Robot', 'Metal robot cat with an antenna.'],
  cat_bow: ['Cat with a bow', 'The same cat, but with a bow.'],
};
for (const [id, [nameEn, hintEn]] of Object.entries(CHARACTERS_EN)) {
  if (CHARACTERS[id]) Object.assign(CHARACTERS[id], { nameEn, hintEn });
}

const FIELDS_EN = {
  small: ['Small', 'Field 14\u00A0×\u00A014 and 5 items. Tight, but fast.'],
  normal: ['Normal', 'Field 20\u00A0×\u00A020 and 8 items. A happy medium.'],
  large: ['Large', 'Field 26\u00A0×\u00A026 and 12 items. Lots of room.'],
};
for (const [id, [nameEn, hintEn]] of Object.entries(FIELDS_EN)) {
  if (FIELDS[id]) Object.assign(FIELDS[id], { nameEn, hintEn });
}

const MODES_EN = {
  classic: ['Classic', 'Speed grows with every fish. Your record is saved.'],
  relax: ['No rush', 'Speed stays the same — you can think calmly.'],
  timed: ['Timed', '58 seconds to hunt. Score as many points as you can!'],
  daily: ['Daily run', 'Everyone gets the same field: the layout depends on the date.'],
};
for (const [id, [nameEn, hintEn]] of Object.entries(MODES_EN)) {
  if (MODES[id]) Object.assign(MODES[id], { nameEn, hintEn });
}

const BOSS_KINDS_EN = {
  gray: 'Classic grey mouse',
  king: 'Mouse king',
  bully: 'Bully mouse',
  night: 'Night mouse',
  bossking: 'King of mice',
};
for (const kind of BOSS_KINDS) {
  if (BOSS_KINDS_EN[kind.id]) kind.nameEn = BOSS_KINDS_EN[kind.id];
}

const BOSS_VOICES_EN = {
  gray: [
    'The grey mouse goes hunting.',
    'Dash!',
    'Rage!',
    'The grey mouse zigzags twice as cleverly!',
    'The grey mouse crawled away with its tail between its legs.',
  ],
  king: [
    'Mouse king: "Out of my way, I am the king!"',
    'Royal dash!',
    "The king's wrath!",
    'King: double dash!',
    'The king lost his crown and gave up.',
  ],
  bully: [
    'Bully mouse: "Hey, striped one!"',
    'Hold on!',
    'I am angry!',
    'The bully dropped a box!',
    'The bully got hit on the whiskers and ran away.',
  ],
  night: [
    'Night mouse: "Darkness is my home."',
    'Silent dash!',
    'Total darkness!',
    'The darkness grows thicker!',
    'The night mouse melted into the dark.',
  ],
  bossking: [
    'King of mice: "I will eat you all!"',
    'Royal jump!',
    'Wrath of kings!',
    'The king of mice strikes twice as hard!',
    'The king of mice has fallen. All mice are afraid!',
  ],
};
for (const [id, lines] of Object.entries(BOSS_VOICES_EN)) {
  const voice = BOSS_VOICES[id];
  if (!voice) continue;
  [voice.startEn, voice.windupEn, voice.rageEn, voice.stage2En, voice.defeatEn] = lines;
}

Object.assign(BOSS_DIFFICULTIES.easy, { nameEn: 'Easy' });
Object.assign(BOSS_DIFFICULTIES.normal, { nameEn: 'Normal' });
Object.assign(BOSS_DIFFICULTIES.evil, { nameEn: 'Evil' });

const BOSS_MEDALS_EN = {
  gray: 'Grey medal',
  king: "King's crown",
  bully: "Bully's medal",
  night: 'Night star',
};
for (const [id, nameEn] of Object.entries(BOSS_MEDALS_EN)) {
  if (BOSS_MEDALS[id]) BOSS_MEDALS[id].nameEn = nameEn;
}

const SEASONS_EN = { winter: 'Winter', spring: 'Spring', summer: 'Summer', autumn: 'Autumn' };
const THEMES_EN = {
  theme_neon: 'Neon',
  theme_night: 'Night field',
  theme_picnic: 'Picnic',
  theme_snow: 'Snowy meadow',
  theme_space: 'Space',
};
const FRAMES_EN = {
  frame_fir: 'Fir branches',
  frame_leaves: 'Autumn leaves',
  frame_flowers: 'Spring flowers',
  frame_waves: 'Sea waves',
};
for (const [id, nameEn] of Object.entries(SEASONS_EN)) {
  if (SEASONS[id]) SEASONS[id].nameEn = nameEn;
}
for (const [id, nameEn] of Object.entries(THEMES_EN)) {
  if (FIELD_THEMES[id]) FIELD_THEMES[id].nameEn = nameEn;
}
for (const [id, nameEn] of Object.entries(FRAMES_EN)) {
  if (FIELD_FRAMES[id]) FIELD_FRAMES[id].nameEn = nameEn;
}

const SHOP_ITEMS_EN = {
  cat_bow: ['Cat with a bow', 'A cat with a little bow.'],
  dog: ['Dachshund', 'Long dachshund with floppy ears.'],
  panda: ['Panda', 'Panda with black ears and patches.'],
  space: ['Space cat', 'Cat in a space color scheme.'],
  fox: ['Fox', 'Red fox with a white tail tip.'],
  rabbit: ['Rabbit', 'White rabbit with long ears.'],
  ghost: ['Ghost cat', 'Translucent ghost cat.'],
  robot: ['Robot', 'Metal robot cat with an antenna.'],
  trail_gold: ['Golden trail', 'The tail leaves golden sparks.'],
  hat_crown: ['Crown', 'The cat wears a crown.'],
  theme_neon: ['Neon', 'Bright neon colors.'],
  theme_night: ['Night field', 'Dark blue field with cool cells.'],
  theme_picnic: ['Picnic', 'Green field like a summer lawn.'],
  theme_snow: ['Snowy meadow', 'Winter field with cold highlights.'],
  theme_space: ['Space', 'Purple field with distant stars.'],
  trail_leaves: ['Autumn leaves', 'Autumn trail: warm sparks behind the tail.'],
  hat_santa: ['Santa hat', 'Winter hat with a pom-pom.'],
  hat_flower: ['Spring flower', 'A flower on the ear.'],
  trail_sun: ['Sun trail', 'Summer trail: sunny sparks behind the tail.'],
  hat_pirate: ['Pirate tricorn', 'Black tricorn with gold trim.'],
  hat_bowler: ['Bowler hat', 'Strict black bowler hat.'],
  hat_halo: ['Halo', 'A shining halo above the head.'],
  hat_glasses: ['Glasses', 'Round glasses with dark frames.'],
  hat_hood: ['Hood with ears', 'Warm hood with cat ears.'],
  trail_stars: ['Stardust', 'Blue stars behind the tail.'],
  trail_bubbles: ['Soap bubbles', 'Clear bubbles behind the tail.'],
  trail_rainbow: ['Rainbow trail', 'Multicolored sparks behind the tail.'],
  trail_hearts: ['Hearts', 'Pink hearts behind the tail.'],
  trail_snow: ['Snowflakes', 'Light snowflakes behind the tail.'],
  frame_fir: ['Fir branches', 'Green field frame with needles and red berries.'],
  frame_leaves: ['Autumn leaves', 'Warm field frame with autumn leaves.'],
  frame_flowers: ['Spring flowers', 'Spring field frame with flowers.'],
  frame_waves: ['Sea waves', 'Blue field frame with sea waves.'],
  music_chip_chase: ['8-bit: Chase', 'Fast NES-style melody: square waves and a driving rhythm.'],
  music_chip_flight: ['8-bit: Flight', 'Calm 8-bit melody with a triangle bass.'],
  music_new_year_tree: ['New Year: Little Fir Tree', 'A familiar New Year song in 8-bit sound.'],
  music_new_year_bells: ['New Year: Bells', 'A cheerful winter melody with bells.'],
  start_shield: ['Start shield', 'Every new run starts with a shield.'],
  golden_lure: [
    'Golden lure',
    'Golden fish appears more often, stays longer and shines with a lure ring.',
  ],
  double_points: ['Double score', 'Every fish and treat gives twice as many points.'],
  perk_steady: ['Steady start', 'Speed does not grow in the first 10 seconds of a run.'],
  perk_second_wind: ['Second wind', 'A shield appears after 20 fish eaten in a run.'],
  perk_magic_gates: ['Magic gates', 'Maze gates are open from the start.'],
  perk_tasty: ['Tasty bite', 'Treats appear more often and stay longer.'],
  perk_ghost: [
    'Ghost cat',
    'Once per run become a ghost: pass through items and walls for 2.5 seconds. Button or G key.',
  ],
};
for (const item of SHOP_ITEMS) {
  const en = SHOP_ITEMS_EN[item.id];
  if (en) Object.assign(item, { nameEn: en[0], descEn: en[1] });
}
