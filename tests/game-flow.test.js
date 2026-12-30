import test from 'node:test';
import assert from 'node:assert/strict';

function makeEl() {
  return {
    width: 0,
    height: 0,
    classList: { add() {}, remove() {}, toggle() {} },
    style: {},
    hidden: false,
    innerHTML: '',
    textContent: '',
    setAttribute() {},
    removeAttribute() {},
    addEventListener() {},
    querySelector() {
      return null;
    },
    focus() {},
    contains() {
      return false;
    },
    querySelectorAll() {
      return [];
    },
    getContext() {
      return { fillRect() {}, clearRect() {} };
    },
    getBoundingClientRect() {
      return { left: 0, top: 0, width: 0, height: 0 };
    },
  };
}

globalThis.localStorage = {
  getItem() {
    return null;
  },
  setItem() {},
  removeItem() {},
};

globalThis.document = {
  body: {
    classList: {
      contains() {
        return false;
      },
      add() {},
      remove() {},
      toggle() {},
    },
  },
  getElementById() {
    return makeEl();
  },
  querySelectorAll() {
    return [];
  },
  addEventListener() {},
  contains() {
    return false;
  },
  hidden: false,
};

globalThis.window = {
  devicePixelRatio: 1,
  addEventListener() {},
  removeEventListener() {},
  matchMedia() {
    return { matches: false, addEventListener() {} };
  },
};

globalThis.performance = { now: () => 0 };

const { game, applyFieldSpec } = await import('../src/state.js');
const { createRng } = await import('../src/rng.js');
const { startNewRun, endRun, shareText } = await import('../src/game-run.js');
const { checkLevel, completeLevel } = await import('../src/game-levels.js');
const { tick, inputDir } = await import('../src/game-flow.js');
const { uiHooks, hideBossBanner } = await import('../src/ui.js');
const { coinsForRun, bossStepMsForCat } = await import('../src/rules.js');
const { BOSS_TRAITS } = await import('../src/config.js');

uiHooks.checkLevel = checkLevel;

/** Обычный забег, у которого только что пройден 5-й уровень: идёт бой с боссом. */
function beginBossBattle(
  seed,
  {
    field = 'small',
    mode = 'classic',
    medals = {},
    bests = {},
    daily = false,
    difficulty = 'normal',
  } = {},
) {
  applyFieldSpec(game, field);
  game.rng = createRng(seed);
  game.mode = mode;
  game.bossMedals = medals;
  game.bossBests = bests;
  game.bossDailyPref = daily;
  game.bossDifficulty = difficulty;
  startNewRun();
  game.level = 5;
  completeLevel();
  return game.boss;
}

test('game flow: tick moves head one cell in current direction', () => {
  applyFieldSpec(game, 'small');
  game.rng = createRng(2);
  startNewRun();
  game.food = { x: game.cols - 1, y: game.rows - 1 };
  game.goldenFish = null;
  game.specialFood = null;
  game.obstacles = [];
  game.movers = [];
  game.turnQueue = [];
  const before = { x: game.segments[0].x, y: game.segments[0].y };
  const dir = { x: game.direction.x, y: game.direction.y };
  tick();
  assert.equal(game.segments[0].x, before.x + dir.x);
  assert.equal(game.segments[0].y, before.y + dir.y);
  assert.equal(game.state, 'running');
});

test('game flow: collision with wall ends run', () => {
  applyFieldSpec(game, 'small');
  game.rng = createRng(3);
  startNewRun();
  game.segments = [
    { x: 0, y: 1 },
    { x: 1, y: 1 },
  ];
  game.direction = { x: -1, y: 0 };
  game.turnQueue = [];
  game.food = { x: game.cols - 1, y: game.rows - 1 };
  game.goldenFish = null;
  game.specialFood = null;
  game.obstacles = [];
  game.movers = [];
  game.shield = false;
  tick();
  assert.equal(game.state, 'over');
});

test('game flow: eating food increases score and length', () => {
  applyFieldSpec(game, 'small');
  game.rng = createRng(4);
  startNewRun();
  const head = game.segments[0];
  const dir = game.direction;
  game.food = { x: head.x + dir.x, y: head.y + dir.y };
  game.goldenFish = null;
  game.specialFood = null;
  game.obstacles = [];
  game.movers = [];
  game.turnQueue = [];
  const scoreBefore = game.score;
  const lengthBefore = game.segments.length;
  tick();
  assert.ok(game.score > scoreBefore);
  assert.equal(game.segments.length, lengthBefore + 1);
  assert.equal(game.eaten, 1);
  assert.equal(game.state, 'running');
});

test('game flow: reaching level goal advances level', () => {
  applyFieldSpec(game, 'small');
  game.rng = createRng(5);
  startNewRun();
  game.level = 1;
  game.levelFish = 2;
  const head = game.segments[0];
  const dir = game.direction;
  game.food = { x: head.x + dir.x, y: head.y + dir.y };
  game.goldenFish = null;
  game.specialFood = null;
  game.obstacles = [];
  game.movers = [];
  game.turnQueue = [];
  const levelBefore = game.level;
  tick();
  assert.equal(game.level, levelBefore + 1);
});

test('game flow: inputDir queues a turn', () => {
  applyFieldSpec(game, 'small');
  game.rng = createRng(6);
  startNewRun();
  game.turnQueue = [];
  inputDir({ x: 0, y: 1 });
  assert.equal(game.turnQueue.length, 1);
});

test('game flow: после 5-го и 10-го уровня в обычном режиме начинается бой с боссом', () => {
  applyFieldSpec(game, 'small');
  game.rng = createRng(21);
  game.mode = 'classic';
  game.bossMedals = {};
  game.bossBests = {};
  game.bossDailyPref = false;
  game.bossDifficulty = 'normal';
  startNewRun();
  assert.equal(game.boss, null, 'в начале забега босса нет');
  game.obstacles = [{ x: 2, y: 2, kind: 'box', seed: 0.5 }];
  game.movers = [
    { x: 6, y: 6, px: 6, py: 6, dx: 1, dy: 0, kind: 'vacuum', stepMs: 620, acc: 0, seed: 0.5 },
  ];
  game.level = 4;
  completeLevel();
  assert.equal(game.level, 5);
  assert.equal(game.boss, null, 'после 4-го уровня босса ещё нет');
  completeLevel();
  assert.equal(game.level, 6);
  assert.ok(game.boss, 'после 5-го уровня начинается бой');
  assert.equal(game.state, 'running');
  assert.equal(game.bossEaten, 0);
  assert.equal(game.bossWon, false);
  assert.equal(game.obstacles.length, 0, 'поле боя очищено от вещей');
  assert.equal(game.movers.length, 0, 'поле боя очищено от пылесосов');
  // Бой блокирует зачёт цели следующего уровня.
  game.levelFish = 99;
  checkLevel();
  assert.equal(game.level, 6);
  // После нового забега бой снова приходит после 10-го уровня.
  startNewRun();
  game.level = 10;
  completeLevel();
  assert.equal(game.level, 11);
  assert.ok(game.boss, 'после 10-го уровня снова бой');
});

test('game flow: щит спасает от босса, но забег становится с касанием', () => {
  beginBossBattle(7);
  game.segments = [
    { x: 2, y: 2 },
    { x: 1, y: 2 },
    { x: 0, y: 2 },
  ];
  game.direction = { x: 1, y: 0 };
  game.turnQueue = [];
  game.food = { x: game.cols - 1, y: game.rows - 1 };
  game.goldenFish = null;
  game.specialFood = null;
  game.obstacles = [];
  game.movers = [];
  game.boss.segments = [
    { x: 3, y: 2, px: 3, py: 2 },
    { x: 4, y: 2, px: 4, py: 2 },
    { x: 5, y: 2, px: 5, py: 2 },
  ];
  game.shield = true;
  game.bossTouched = false;
  tick();
  assert.equal(game.state, 'running');
  assert.equal(game.shield, false);
  assert.equal(game.bossTouched, true);
});

test('game flow: победа над боссом даёт монеты, значок и продолжает забег', () => {
  beginBossBattle(8, { bests: {}, medals: {}, difficulty: 'normal' });
  const kind = game.boss.kind;
  const head = game.segments[0];
  const dir = game.direction;
  game.food = { x: head.x + dir.x, y: head.y + dir.y };
  game.goldenFish = null;
  game.specialFood = null;
  game.obstacles = [];
  game.movers = [];
  game.turnQueue = [];
  game.bossTouched = false;
  game.bossTimeMs = 0;
  game.bossEaten = 12;
  game.bossScore = 90;
  game.eaten = 40;
  game.score = 100;
  const coinsBefore = game.coins;
  tick();
  assert.equal(game.bossEaten, 13);
  assert.equal(game.boss, null, 'босс уходит с поля');
  assert.equal(game.state, 'running', 'победа продолжает забег');
  assert.equal(game.bossWon, true);
  assert.equal(game.level, 6, 'забег идёт со следующего уровня');
  // Победа 150 + без касаний 100 + за время 120 + рекорд вида 50.
  assert.deepEqual(game.bossRewards, {
    win: 150,
    noHit: 100,
    time: 120,
    total: 420,
    record: 50,
    effort: 0,
  });
  assert.equal(game.coins, coinsBefore + 420);
  assert.equal(game.bossMedal, kind);
  assert.equal(game.bossMedalNew, true);
  assert.equal(game.bossMedalLevel, 'gold');
  assert.equal(game.bossMedalUpgrade, false);
  assert.deepEqual(game.bossMedals, { [kind]: 'gold' });
  // Лучший результат вида обновлён счётом боя, а не всем счётом забега.
  assert.equal(game.bossBestKind, kind);
  assert.equal(game.bossBestNew, true);
  assert.ok(game.bossScore > 90, 'счёт боя вырос за 13-ю рыбку');
  assert.equal(game.bossBests[kind], game.bossScore);
  assert.equal(game.bossWins, 1);
  // Рыбки боя не засчитаны в цель следующего уровня.
  assert.equal(game.levelFish, 0);
  // После победы обычная цель уровня снова работает.
  game.food = { x: game.segments[0].x + 1, y: game.segments[0].y };
  game.bossTouched = false;
  tick();
  assert.equal(game.state, 'running');
  assert.equal(game.levelFish, 1);
  hideBossBanner();
});

test('game flow: повторная победа в том же забеге не даёт рекорд и значок без заслуг', () => {
  beginBossBattle(15, { bests: {}, medals: {}, difficulty: 'normal' });
  const kind = game.boss.kind;
  const winFight = (bossScore, touched) => {
    game.segments = [
      { x: 5, y: 5 },
      { x: 4, y: 5 },
      { x: 3, y: 5 },
      { x: 2, y: 5 },
    ];
    game.direction = { x: 1, y: 0 };
    game.turnQueue = [];
    game.goldenFish = null;
    game.specialFood = null;
    game.obstacles = [];
    game.movers = [];
    game.boss.segments = [
      { x: 11, y: 12, px: 11, py: 12 },
      { x: 10, y: 12, px: 10, py: 12 },
      { x: 9, y: 12, px: 9, py: 12 },
    ];
    game.boss.dx = 1;
    game.boss.dy = 0;
    game.boss.acc = 0;
    game.boss.windup = 0;
    game.boss.rest = 0;
    game.boss.rage = 0;
    game.boss.dash = null;
    game.boss.dashLeft = 0;
    game.food = { x: 6, y: 5 };
    game.bossTouched = touched;
    game.bossEaten = 12;
    game.bossScore = bossScore;
    tick();
  };
  // Первая победа: рекорд и золотой значок.
  game.bossBests = { [kind]: 100 };
  game.bossTimeMs = 0;
  winFight(150, false);
  assert.equal(game.bossBestNew, true);
  assert.ok(game.bossBests[kind] > 150);
  assert.equal(game.bossMedalNew, true);
  assert.equal(game.bossMedalLevel, 'gold');
  const bestAfterFirst = game.bossBests[kind];
  hideBossBanner();
  // Второй бой в том же забеге: босс с тем же видом, счёт боя хуже, было касание.
  game.level = 10;
  completeLevel();
  game.boss = { ...game.boss, kind };
  game.bossBests = { ...game.bossBests, [kind]: bestAfterFirst };
  game.bossTimeMs = 0;
  winFight(60, true);
  assert.equal(game.bossBestNew, false, 'слабый бой не даёт рекорд вида');
  assert.equal(game.bossBests[kind], bestAfterFirst);
  assert.equal(game.bossRewards.record, 0, 'без рекорда нет бонуса за рекорд');
  assert.equal(game.bossRewards.noHit, 0, 'с касанием нет бонуса за чистую победу');
  assert.equal(game.bossMedalNew, false);
  assert.equal(game.bossMedalUpgrade, false, 'серебро не ухудшает золото');
  assert.deepEqual(game.bossMedals, { [kind]: 'gold' });
  assert.equal(game.bossWins, 2);
  hideBossBanner();
  // Конец забега после победы не платит награды за бой второй раз.
  const coinsBeforeEnd = game.coins;
  game.score = 120;
  endRun('over');
  assert.equal(game.coins, coinsBeforeEnd + coinsForRun(120));
  clearTimeout(game.overlayTimer);
});

test('game flow: статистика босса считает минимальную дистанцию до босса', () => {
  beginBossBattle(9);
  game.obstacles = [];
  game.movers = [];
  game.goldenFish = null;
  game.specialFood = null;
  game.segments = [
    { x: 2, y: 2 },
    { x: 1, y: 2 },
    { x: 0, y: 2 },
  ];
  game.direction = { x: 1, y: 0 };
  game.turnQueue = [];
  game.food = { x: game.cols - 1, y: game.rows - 1 };
  game.boss.segments = [
    { x: 5, y: 2, px: 5, py: 2 },
    { x: 6, y: 2, px: 6, py: 2 },
    { x: 7, y: 2, px: 7, py: 2 },
  ];
  game.bossMinDistance = null;
  tick();
  // Кот шагнул на (3,2), голова босса на (5,2): дистанция 2 клетки.
  assert.equal(game.bossMinDistance, 2);
});

test('game flow: рекорд вида босса не уменьшается от слабого забега', () => {
  beginBossBattle(10);
  const kind = game.boss.kind;
  game.bossBests = { [kind]: 500 };
  game.bossScore = 60;
  game.score = 60;
  game.bossMinDistance = 4;
  game.bossRageMs = 3200;
  endRun('over');
  assert.equal(game.bossBestKind, kind);
  assert.equal(game.bossBestNew, false);
  assert.equal(game.bossBests[kind], 500);
  assert.equal(game.bossMinDistance, 4);
  assert.equal(game.bossRageMs, 3200);
  clearTimeout(game.overlayTimer);
});

test('game flow: 7-я рыбка боя даёт щит, 11-я открывает вторую стадию', () => {
  beginBossBattle(11, { field: 'normal' });
  game.obstacles = [];
  game.movers = [];
  game.goldenFish = null;
  game.specialFood = null;
  game.segments = [
    { x: 2, y: 2 },
    { x: 1, y: 2 },
    { x: 0, y: 2 },
  ];
  game.direction = { x: 1, y: 0 };
  game.turnQueue = [];
  game.boss = {
    ...game.boss,
    kind: 'bully',
    stage: 1,
    windup: 0,
    rage: 0,
    rest: 0,
    dash: null,
    dashLeft: 0,
    segments: [
      { x: 4, y: 6, px: 4, py: 6 },
      { x: 3, y: 6, px: 3, py: 6 },
      { x: 2, y: 6, px: 2, py: 6 },
    ],
    dx: 1,
    dy: 0,
  };
  game.bossEaten = 6;
  game.shield = false;
  game.food = { x: 3, y: 2 };
  tick();
  assert.equal(game.bossEaten, 7);
  assert.equal(game.shield, true);
  assert.equal(game.boss.stage, 1);
  // Уровень мог поставить вещь на клетку за хвостом — освобождаем её для коробки.
  game.bossEaten = 10;
  game.obstacles = game.obstacles.filter((o) => !(o.x === 1 && o.y === 6));
  game.movers = [];
  game.food = { x: 4, y: 2 };
  tick();
  assert.equal(game.bossEaten, 11);
  assert.equal(game.boss.stage, 2);
  // Хулиган на второй стадии роняет коробку позади хвоста: (2,6) → (1,6).
  assert.ok(game.obstacles.some((o) => o.x === 1 && o.y === 6 && o.kind === 'box'));
});

test('game flow: утешительный приз за 10 рыбок боя без победы', () => {
  beginBossBattle(14, { bests: {}, medals: {}, difficulty: 'normal' });
  const kind = game.boss.kind;
  game.bossEaten = 10;
  game.bossScore = 80;
  game.score = 80;
  const coinsBefore = game.coins;
  endRun('over');
  assert.equal(game.bossRewards.effort, 40);
  assert.equal(game.bossRewards.record, 50);
  assert.equal(game.coins, coinsBefore + coinsForRun(80) + 90);
  assert.equal(game.bossBestKind, kind);
  assert.equal(game.bossBestNew, true);
  assert.equal(game.bossBests[kind], 80);
  assert.equal(game.bossWon, false);
  clearTimeout(game.overlayTimer);
});

test('game flow: после четырёх значков босс становится королём мышей', () => {
  beginBossBattle(12, {
    bests: {},
    medals: { gray: 'silver', king: 'gold', bully: 'silver', night: 'silver' },
    daily: false,
  });
  assert.equal(game.boss.kind, 'bossking');
  // Пока значков не хватает, «Босс дня» даёт один и тот же обычный вид.
  beginBossBattle(12, { bests: {}, medals: {}, daily: true });
  const first = game.boss.kind;
  startNewRun();
  game.level = 5;
  completeLevel();
  assert.equal(game.boss.kind, first);
  assert.ok(['gray', 'king', 'bully', 'night'].includes(first));
  game.bossDailyPref = false;
});

test('game flow: текст «Поделиться» честно говорит о победе и рекорде вида', () => {
  const base = {
    mode: 'classic',
    boss: { kind: 'king' },
    bossWon: true,
    score: 350,
    bossBests: { king: 350 },
    bossBestNew: true,
    bossMinDistance: 2,
    bossRageMs: 5400,
  };
  // Победа в бою с новым рекордом.
  assert.equal(
    shareText(base),
    'Я набрал 350 очков в Longcat Snake! Победил босса «Мыш-король»: новый рекорд вида 350, дистанция 2 кл, ярость 5,4 с.',
  );
  // Победа остаётся в тексте и после того, как босс ушёл с поля.
  assert.equal(
    shareText({ ...base, boss: null, bossBestKind: 'king' }),
    'Я набрал 350 очков в Longcat Snake! Победил босса «Мыш-король»: новый рекорд вида 350, дистанция 2 кл, ярость 5,4 с.',
  );
  // Поражение в бою: старый рекорд не называется новым.
  assert.equal(
    shareText({
      ...base,
      bossWon: false,
      score: 120,
      bossBests: { king: 350 },
      bossBestNew: false,
      bossMinDistance: 1,
      bossRageMs: 2000,
    }),
    'Я набрал 120 очков в Longcat Snake! Не победил босса «Мыш-король»: лучший результат вида 350 не побит, дистанция 1 кл, ярость 2,0 с.',
  );
  // Победа, но рекорд остался прежним: он тоже не новый.
  assert.match(
    shareText({ ...base, score: 200, bossBests: { king: 500 }, bossBestNew: false }),
    /Победил босса «Мыш-король»: лучший результат вида 500 не побит/,
  );
  // Рекорда ещё нет — не пишем нулевой рекорд.
  assert.match(
    shareText({ ...base, bossWon: false, score: 40, bossBests: {}, bossBestNew: false }),
    /Не победил босса «Мыш-король»: рекорда вида пока нет/,
  );
  // Без дистанции ставим прочерк.
  assert.match(shareText({ ...base, bossMinDistance: null }), /дистанция —, ярость 5,4 с/);
  // В забеге без босса текст прежний.
  assert.equal(shareText({ mode: 'classic', score: 70 }), 'Я набрал 70 очков в Longcat Snake!');
});

test('game flow: сложность босса задаёт скорость и порог ярости', () => {
  beginBossBattle(13, { difficulty: 'normal' });
  const normalStep = game.boss.stepMs;
  beginBossBattle(13, { difficulty: 'evil' });
  assert.ok(game.boss.stepMs < normalStep);
  assert.equal(game.boss.difficulty, 'evil');
  game.bossDifficulty = 'normal';
});

test('game flow: скорость босса привязана к темпу кота на 5-м и 15-м уровне', () => {
  const enterBoss = (level, eaten, interval, difficulty = 'normal') => {
    applyFieldSpec(game, 'normal');
    game.rng = createRng(18);
    game.mode = 'classic';
    game.bossMedals = {};
    game.bossBests = {};
    game.bossDailyPref = true;
    game.bossDifficulty = difficulty;
    startNewRun();
    game.level = level;
    game.eaten = eaten;
    game.interval = interval;
    completeLevel();
    return game.boss;
  };
  // 5-й уровень: кот уже разогнан, шаг босса подстроен под него.
  const at5 = enterBoss(5, 12, 107);
  assert.ok(at5, 'на 5-м уровне начинается бой');
  assert.equal(at5.stepMs, bossStepMsForCat(at5.kind, 107, 'normal'));
  assert.ok(at5.stepMs < BOSS_TRAITS[at5.kind].stepMs, 'босс быстрее своей базовой скорости');
  // 15-й уровень: кот на предельной скорости, босс тоже быстрее, чем на 5-м.
  const at15 = enterBoss(15, 45, 78);
  assert.ok(at15, 'на 15-м уровне начинается бой');
  assert.equal(at15.kind, at5.kind);
  assert.equal(at15.stepMs, bossStepMsForCat(at15.kind, 78, 'normal'));
  assert.ok(at15.stepMs < at5.stepMs, 'на 15-м уровне босс быстрее, чем на 5-м');
  assert.ok(at15.stepMs >= 120, 'шаг босса не падает ниже общего предела');
  // «Без спешки»: шаг кота не растёт, босс получает базовую скорость вида.
  const relax = enterBoss(5, 0, 155);
  assert.equal(relax.kind, at5.kind);
  assert.equal(relax.stepMs, BOSS_TRAITS[relax.kind].stepMs);
  // Сложность по-прежнему меняет скорость поверх привязки к коту.
  const evil = enterBoss(5, 12, 107, 'evil');
  assert.ok(evil.stepMs < at5.stepMs);
  assert.equal(evil.difficulty, 'evil');
  game.bossDifficulty = 'normal';
});
