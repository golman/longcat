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
    querySelector() { return null; },
    focus() {},
    contains() { return false; },
    querySelectorAll() { return []; },
    getContext() { return { fillRect() {}, clearRect() {} }; },
    getBoundingClientRect() { return { left: 0, top: 0, width: 0, height: 0 }; },
  };
}

globalThis.localStorage = {
  getItem() { return null; },
  setItem() {},
  removeItem() {},
};

globalThis.document = {
  body: { classList: { contains() { return false; }, add() {}, remove() {}, toggle() {} } },
  getElementById() { return makeEl(); },
  querySelectorAll() { return []; },
  addEventListener() {},
  contains() { return false; },
  hidden: false,
};

globalThis.window = {
  devicePixelRatio: 1,
  addEventListener() {},
  removeEventListener() {},
  matchMedia() { return { matches: false, addEventListener() {} }; },
};

globalThis.performance = { now: () => 0 };

const { game, applyFieldSpec } = await import('../src/state.js');
const { createRng } = await import('../src/rng.js');
const { startNewRun, tick, checkLevel, inputDir, endRun, shareText } = await import('../src/game-flow.js');
const { uiHooks } = await import('../src/ui.js');
const { coinsForRun } = await import('../src/rules.js');

uiHooks.checkLevel = checkLevel;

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
  game.segments = [{ x: 0, y: 1 }, { x: 1, y: 1 }];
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

test('game flow: щит спасает от босса, но забег становится с касанием', () => {
  applyFieldSpec(game, 'small');
  game.rng = createRng(7);
  game.mode = 'boss';
  startNewRun();
  game.segments = [{ x: 2, y: 2 }, { x: 1, y: 2 }, { x: 0, y: 2 }];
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
  game.mode = 'classic';
});

test('game flow: победа над боссом даёт монеты, бонус за время и значок', () => {
  applyFieldSpec(game, 'small');
  game.rng = createRng(8);
  game.mode = 'boss';
  game.bossMedals = {};
  game.bossBests = {};
  game.bossDailyPref = false;
  game.bossDifficulty = 'normal';
  startNewRun();
  const head = game.segments[0];
  const dir = game.direction;
  game.food = { x: head.x + dir.x, y: head.y + dir.y };
  game.goldenFish = null;
  game.specialFood = null;
  game.obstacles = [];
  game.movers = [];
  game.turnQueue = [];
  game.bossTouched = false;
  game.runTime = 0;
  game.eaten = 12;
  game.score = 100;
  const coinsBefore = game.coins;
  tick();
  assert.equal(game.eaten, 13);
  assert.equal(game.state, 'won');
  // Победа 150 + без касаний 100 + за время 120 + рекорд вида 50.
  assert.deepEqual(game.bossRewards, { win: 150, noHit: 100, time: 120, total: 420, record: 50, effort: 0 });
  assert.equal(game.coins, coinsBefore + coinsForRun(game.score) + 420);
  assert.equal(game.bossMedal, game.boss.kind);
  assert.equal(game.bossMedalNew, true);
  assert.equal(game.bossMedalLevel, 'gold');
  assert.equal(game.bossMedalUpgrade, false);
  assert.deepEqual(game.bossMedals, { [game.boss.kind]: 'gold' });
  // Лучший результат вида обновлён победой.
  assert.equal(game.bossBestKind, game.boss.kind);
  assert.equal(game.bossBestNew, true);
  assert.equal(game.bossBests[game.boss.kind], game.score);
  clearTimeout(game.overlayTimer);
  game.mode = 'classic';
});

test('game flow: статистика босса считает минимальную дистанцию до босса', () => {
  applyFieldSpec(game, 'small');
  game.rng = createRng(9);
  game.mode = 'boss';
  game.bossBests = {};
  startNewRun();
  game.obstacles = [];
  game.movers = [];
  game.goldenFish = null;
  game.specialFood = null;
  game.segments = [{ x: 2, y: 2 }, { x: 1, y: 2 }, { x: 0, y: 2 }];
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
  game.mode = 'classic';
});

test('game flow: рекорд вида босса не уменьшается от слабого забега', () => {
  applyFieldSpec(game, 'small');
  game.rng = createRng(10);
  game.mode = 'boss';
  game.bossBests = {};
  startNewRun();
  const kind = game.boss.kind;
  game.bossBests = { [kind]: 500 };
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
  game.mode = 'classic';
});

test('game flow: 10-я рыбка даёт щит, 11-я открывает вторую стадию', () => {
  applyFieldSpec(game, 'normal');
  game.rng = createRng(11);
  game.mode = 'boss';
  game.bossMedals = {};
  game.bossBests = {};
  game.bossDailyPref = false;
  game.bossDifficulty = 'normal';
  startNewRun();
  game.obstacles = [];
  game.movers = [];
  game.goldenFish = null;
  game.specialFood = null;
  game.segments = [{ x: 2, y: 2 }, { x: 1, y: 2 }, { x: 0, y: 2 }];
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
  game.eaten = 9;
  game.shield = false;
  game.food = { x: 3, y: 2 };
  tick();
  assert.equal(game.eaten, 10);
  assert.equal(game.shield, true);
  assert.equal(game.boss.stage, 1);
  // Уровень мог поставить вещь на клетку за хвостом — освобождаем её для коробки.
  game.obstacles = game.obstacles.filter((o) => !(o.x === 1 && o.y === 6));
  game.movers = [];
  game.food = { x: 4, y: 2 };
  tick();
  assert.equal(game.eaten, 11);
  assert.equal(game.boss.stage, 2);
  // Хулиган на второй стадии роняет коробку позади хвоста: (2,6) → (1,6).
  assert.ok(game.obstacles.some((o) => o.x === 1 && o.y === 6 && o.kind === 'box'));
  game.mode = 'classic';
});

test('game flow: утешительный приз за 10 рыбок без победы', () => {
  applyFieldSpec(game, 'small');
  game.rng = createRng(14);
  game.mode = 'boss';
  game.bossMedals = {};
  game.bossBests = {};
  game.bossDailyPref = false;
  game.bossDifficulty = 'normal';
  startNewRun();
  game.eaten = 10;
  game.score = 80;
  const coinsBefore = game.coins;
  endRun('over');
  assert.equal(game.bossRewards.effort, 40);
  assert.equal(game.bossRewards.record, 50);
  assert.equal(game.coins, coinsBefore + coinsForRun(80) + 90);
  assert.equal(game.bossBestKind, game.boss.kind);
  assert.equal(game.bossBestNew, true);
  clearTimeout(game.overlayTimer);
  game.mode = 'classic';
});

test('game flow: после четырёх значков босс становится королём мышей', () => {
  applyFieldSpec(game, 'small');
  game.rng = createRng(12);
  game.mode = 'boss';
  game.bossBests = {};
  game.bossDailyPref = false;
  game.bossDifficulty = 'normal';
  game.bossMedals = { gray: 'silver', king: 'gold', bully: 'silver', night: 'silver' };
  startNewRun();
  assert.equal(game.boss.kind, 'bossking');
  // Пока значков не хватает, «Босс дня» даёт один и тот же обычный вид.
  game.bossMedals = {};
  game.bossDailyPref = true;
  startNewRun();
  const first = game.boss.kind;
  startNewRun();
  assert.equal(game.boss.kind, first);
  assert.ok(['gray', 'king', 'bully', 'night'].includes(first));
  game.bossDailyPref = false;
  game.mode = 'classic';
});

test('game flow: текст «Поделиться» честно говорит о победе и рекорде вида', () => {
  const base = { mode: 'boss', boss: { kind: 'king' }, score: 350, bossBests: { king: 350 }, bossBestNew: true, bossMinDistance: 2, bossRageMs: 5400 };
  // Победа с новым рекордом.
  assert.equal(
    shareText({ ...base, state: 'won' }),
    'Я набрал 350 очков в Longcat Snake! Победил босса «Мыш-король»: новый рекорд вида 350, дистанция 2 кл, ярость 5,4 с.',
  );
  // Поражение: старый рекорд не называется новым.
  assert.equal(
    shareText({ ...base, state: 'over', score: 120, bossBests: { king: 350 }, bossBestNew: false, bossMinDistance: 1, bossRageMs: 2000 }),
    'Я набрал 120 очков в Longcat Snake! Не победил босса «Мыш-король»: лучший результат вида 350 не побит, дистанция 1 кл, ярость 2,0 с.',
  );
  // Победа, но рекорд остался прежним: он тоже не новый.
  assert.match(
    shareText({ ...base, state: 'won', score: 200, bossBests: { king: 500 }, bossBestNew: false }),
    /Победил босса «Мыш-король»: лучший результат вида 500 не побит/,
  );
  // Рекорда ещё нет — не пишем нулевой рекорд.
  assert.match(
    shareText({ ...base, state: 'over', score: 40, bossBests: {}, bossBestNew: false }),
    /Не победил босса «Мыш-король»: рекорда вида пока нет/,
  );
  // Без дистанции ставим прочерк.
  assert.match(shareText({ ...base, state: 'won', bossMinDistance: null }), /дистанция —, ярость 5,4 с/);
  // В других режимах текст прежний.
  assert.equal(shareText({ mode: 'classic', score: 70 }), 'Я набрал 70 очков в Longcat Snake!');
});

test('game flow: сложность босса задаёт скорость и порог ярости', () => {
  applyFieldSpec(game, 'small');
  game.rng = createRng(13);
  game.mode = 'boss';
  game.bossMedals = {};
  game.bossDailyPref = false;
  game.bossDifficulty = 'normal';
  startNewRun();
  const normalStep = game.boss.stepMs;
  game.bossDifficulty = 'evil';
  startNewRun();
  assert.ok(game.boss.stepMs < normalStep);
  assert.equal(game.boss.difficulty, 'evil');
  game.bossDifficulty = 'normal';
  game.mode = 'classic';
});
