import test from 'node:test';
import assert from 'node:assert/strict';

import {
  BOSS_NEAR_DISTANCE,
  BOSS_RAGE_AT,
  BOSS_RAGE_MIN_STEP_MS,
  BOSS_RAGE_RAMP_MS,
  BOSS_RAGE_STEP_MULT,
  BOSS_RAGE_WARN_MS,
  BOSS_SPEED_STEP_MS,
  BOSS_SQUEAK_FAR_MS,
  BOSS_SQUEAK_NEAR_MS,
  BOSS_TRAITS,
  BOSS_WINDUP_MS,
} from '../src/config.js';
import {
  advanceBossRage,
  advanceBossRest,
  advanceBossWindup,
  bossDistance,
  bossRageStepMs,
  bossSqueakDelay,
  bossTarget,
  sanitizeSavedRun,
  spawnBoss,
  startBossRage,
  startBossWindup,
  stepBoss,
} from '../src/rules.js';

const board = { cols: 20, rows: 20 };

function makeBoss(over = {}) {
  const seg = (x, y) => ({ x, y, px: x, py: y });
  return {
    kind: 'gray',
    segments: [seg(8, 8), seg(7, 8), seg(6, 8)],
    dx: 1,
    dy: 0,
    stepMs: BOSS_TRAITS.gray.stepMs,
    acc: 0,
    windup: 0,
    rest: 0,
    steps: 0,
    dash: null,
    rage: 0,
    seed: 0.5,
    ...over,
  };
}

test('босс появляется из трёх клеток в линию и смотрит по ходу движения', () => {
  for (let i = 0; i < 20; i++) {
    const boss = spawnBoss({ ...board, segments: [{ x: 1, y: 1 }], random: () => (i + 0.5) / 20 });
    assert.ok(boss);
    assert.equal(boss.segments.length, 3);
    const [head, body, tail] = boss.segments;
    assert.equal(head.x - body.x, body.x - tail.x);
    assert.equal(head.y - body.y, body.y - tail.y);
    assert.equal(Math.abs(head.x - body.x) + Math.abs(head.y - body.y), 1);
    assert.equal(boss.dx, head.x - body.x);
    assert.equal(boss.dy, head.y - body.y);
    assert.equal(boss.stepMs, BOSS_TRAITS[boss.kind].stepMs);
    assert.equal(boss.rest, 0);
    assert.equal(boss.steps, 0);
    assert.equal(boss.dash, null);
  }
});

test('босс ползёт как кот: части идут след в след', () => {
  const boss = makeBoss();
  const old = boss.segments;
  const next = stepBoss(boss, { ...board, segments: [{ x: 12, y: 11 }] });
  assert.deepEqual(
    next.segments.map((s) => [s.x, s.y]),
    [
      [old[0].x + 1, old[0].y],
      [old[0].x, old[0].y],
      [old[1].x, old[1].y],
    ],
  );
  // Плавный ход: каждая часть помнит свою прошлую клетку.
  assert.deepEqual(
    next.segments.map((s) => [s.px, s.py]),
    old.map((s) => [s.x, s.y]),
  );
});

test('босс не въезжает в своё туловище и хвост', () => {
  const boss = makeBoss();
  // Кот слева: прямой путь ведёт в клетку туловища.
  const next = stepBoss(boss, { ...board, segments: [{ x: 2, y: 8 }] });
  assert.notEqual(next.dy, 0, 'босс должен обойти своё тело сбоку');
  assert.equal(new Set(next.segments.map((s) => `${s.x},${s.y}`)).size, 3);
  assert.ok(!(next.segments[0].x === boss.segments[1].x && next.segments[0].y === boss.segments[1].y));
});

test('босс едет по прямой, а не петляет на каждом шаге', () => {
  let boss = makeBoss();
  const cat = [{ x: 12, y: 11 }];
  for (let i = 0; i < 3; i++) {
    boss = stepBoss(boss, { ...board, segments: cat });
    assert.equal(boss.dx, 1);
    assert.equal(boss.dy, 0);
  }
  assert.deepEqual(
    boss.segments.map((s) => [s.x, s.y]),
    [
      [11, 8],
      [10, 8],
      [9, 8],
    ],
  );
});

test('босс плавно поворачивает: на повороте голова ведёт, части тянутся следом', () => {
  let boss = makeBoss();
  const cat = [{ x: 1, y: 9 }];
  boss = stepBoss(boss, { ...board, segments: cat });
  assert.equal(boss.dx, 0);
  assert.equal(boss.dy, 1);
  assert.deepEqual(
    boss.segments.map((s) => [s.x, s.y]),
    [
      [8, 9],
      [8, 8],
      [7, 8],
    ],
  );
  const next = stepBoss(boss, { ...board, segments: cat });
  assert.equal(next.dx, -1);
  assert.equal(next.dy, 0);
  assert.deepEqual(
    next.segments.map((s) => [s.x, s.y]),
    [
      [7, 9],
      [8, 9],
      [8, 8],
    ],
  );
});

test('босс пищит чаще, когда он близко к коту', () => {
  const boss = makeBoss();
  assert.equal(bossDistance(boss, [{ x: 8, y: 8 }]), 0);
  assert.equal(bossDistance(boss, [{ x: 5, y: 6 }]), 5);
  assert.equal(bossDistance(boss, []), Infinity);
  assert.equal(bossDistance(null, [{ x: 1, y: 1 }]), Infinity);
  assert.equal(bossSqueakDelay(0), BOSS_SQUEAK_NEAR_MS);
  assert.equal(bossSqueakDelay(BOSS_NEAR_DISTANCE), BOSS_SQUEAK_NEAR_MS);
  assert.equal(bossSqueakDelay(BOSS_NEAR_DISTANCE + 1), BOSS_SQUEAK_FAR_MS);
  assert.equal(bossSqueakDelay(Infinity), BOSS_SQUEAK_FAR_MS);
  assert.equal(bossSqueakDelay(2, { near: 100, far: 500, nearDistance: 1 }), 500);
});

test('перед ускорением босс замирает, злится и только потом делает рывок', () => {
  const boss = makeBoss();
  const base = BOSS_TRAITS.gray.stepMs;
  const winding = startBossWindup(boss);
  assert.notEqual(winding, boss);
  assert.equal(winding.windup, BOSS_WINDUP_MS);
  assert.equal(winding.stepMs, base);
  assert.equal(winding.acc, 0);
  // Телеграф рывка: замах сразу показывает направление рывка.
  assert.deepEqual(winding.dash, { x: 1, y: 0 });
  // Повторный замах не начинается, пока идёт текущий.
  assert.equal(startBossWindup(winding), winding);
  const half = advanceBossWindup(winding, 300);
  assert.equal(half.windup, BOSS_WINDUP_MS - 300);
  assert.equal(half.stepMs, base);
  assert.deepEqual(half.dash, { x: 1, y: 0 });
  const done = advanceBossWindup(half, 500);
  assert.equal(done.windup, 0);
  assert.equal(done.stepMs, base - BOSS_SPEED_STEP_MS);
  assert.equal(done.acc, 0);
  assert.deepEqual(done.dash, { x: 1, y: 0 });
  // Рывок идёт туда, куда босс замахнулся, и сбрасывает телеграф.
  const dashed = stepBoss(done, { ...board, segments: [{ x: 8, y: 14 }], direction: { x: 0, y: 1 } });
  assert.deepEqual([dashed.segments[0].x, dashed.segments[0].y], [9, 8]);
  assert.equal(dashed.dash, null);
  // Если путь рывка закрыт, босс ждёт и телеграф гаснет.
  const walled = stepBoss(done, { ...board, segments: [{ x: 9, y: 8 }], direction: { x: 1, y: 0 } });
  assert.deepEqual([walled.segments[0].x, walled.segments[0].y], [8, 8]);
  assert.equal(walled.dash, null);
  // Телеграф не ведёт в клетку прямо перед головой кота: босс ждёт.
  const fronted = stepBoss(done, { ...board, segments: [{ x: 10, y: 8 }], direction: { x: -1, y: 0 } });
  assert.deepEqual([fronted.segments[0].x, fronted.segments[0].y], [8, 8]);
  assert.equal(fronted.dash, null);
});

test('босс не встаёт прямо перед головой кота', () => {
  const cell = (x, y) => ({ x, y, px: x, py: y });
  // Кот идёт вправо, клетка перед головой — (6, 8). Без правила босс
  // метит туда же, но обязан выбрать другой шаг.
  const cat = [{ x: 5, y: 8 }];
  const direction = { x: 1, y: 0 };
  const boss = makeBoss({ segments: [cell(6, 7), cell(6, 6), cell(6, 5)], dx: 0, dy: 1 });
  const next = stepBoss(boss, { ...board, segments: cat, direction });
  assert.notDeepEqual([next.segments[0].x, next.segments[0].y], [6, 8]);
  assert.deepEqual([next.segments[0].x, next.segments[0].y], [7, 7]);
  // Босс не шагает и в саму голову кота.
  const onHead = stepBoss(makeBoss({ segments: [cell(8, 8), cell(7, 8), cell(6, 8)] }), {
    ...board,
    segments: [{ x: 9, y: 8 }],
    direction: { x: 1, y: 0 },
  });
  assert.notDeepEqual([onHead.segments[0].x, onHead.segments[0].y], [9, 8]);
  // Если все шаги ведут в запретные клетки, босс ждёт на месте.
  // Босс в углу, единственный свободный шаг — клетка перед головой кота.
  const boxed = makeBoss({ segments: [cell(0, 0), cell(0, 1), cell(0, 2)], dx: 0, dy: 1 });
  const wait = stepBoss(boxed, { ...board, segments: [{ x: 1, y: 1 }], direction: { x: 0, y: -1 } });
  assert.deepEqual([wait.segments[0].x, wait.segments[0].y], [0, 0]);
});

test('на минимальной скорости босс больше не замахивается', () => {
  const min = BOSS_TRAITS.gray.minStepMs;
  const boss = makeBoss({ stepMs: min });
  assert.equal(startBossWindup(boss), boss);
  const fast = advanceBossWindup({ ...boss, windup: 100 }, 1000);
  assert.equal(fast.stepMs, min);
});

test('у каждого вида босса свой характер движения', () => {
  assert.deepEqual(BOSS_TRAITS.gray, { stepMs: 520, minStepMs: 282, restEvery: 0, restMs: 0 });
  assert.deepEqual(BOSS_TRAITS.king, { stepMs: 600, minStepMs: 240, restEvery: 0, restMs: 0 });
  assert.deepEqual(BOSS_TRAITS.bully, { stepMs: 460, minStepMs: 228, restEvery: 3, restMs: 85 });
  assert.deepEqual(BOSS_TRAITS.night, { stepMs: 440, minStepMs: 200, restEvery: 2, restMs: 130 });
  assert.equal(BOSS_WINDUP_MS, 500);
  const king = BOSS_TRAITS.king;
  const gray = BOSS_TRAITS.gray;
  const night = BOSS_TRAITS.night;
  const bully = BOSS_TRAITS.bully;
  // Король стартует медленнее серого и едет без передышек.
  assert.ok(king.stepMs > gray.stepMs);
  assert.equal(king.restEvery, 0);
  // Ночной мыш быстрее серого, но часто замирает.
  assert.ok(night.stepMs < gray.stepMs);
  assert.ok(night.restEvery > 0 && night.restMs > 0);
  // Хулиган делает серию из трёх шагов и отдыхает меньше ночного.
  assert.ok(bully.restEvery > night.restEvery);
  assert.ok(bully.restMs < night.restMs);
});

test('босс метит вперёд по ходу кота, чтобы встать на пути', () => {
  const cat = [{ x: 5, y: 8 }];
  assert.deepEqual(bossTarget(cat, { x: 1, y: 0 }, board), { x: 8, y: 8 });
  assert.deepEqual(bossTarget(cat, { x: -1, y: 0 }, board), { x: 2, y: 8 });
  // У края поля цель не выходит за поле.
  assert.deepEqual(bossTarget([{ x: 1, y: 1 }], { x: -1, y: -1 }, board), { x: 0, y: 0 });
  // Без направления босс метит в голову кота.
  assert.deepEqual(bossTarget(cat, null, board), { x: 5, y: 8 });
  assert.equal(bossTarget([], { x: 1, y: 0 }, board), null);
  // Кот внизу идёт вправо: босс не поворачивает назад к голове, а идёт вперёд
  // к месту на пути кота.
  const ahead = stepBoss(makeBoss(), { ...board, segments: cat, direction: { x: 1, y: 0 } });
  assert.equal(ahead.dx, 1);
  assert.equal(ahead.dy, 0);
  // Кот идёт вправо по соседней строке: босс сворачивает на его путь.
  const across = stepBoss(makeBoss({ dx: 1, dy: 0 }), {
    ...board,
    segments: [{ x: 5, y: 9 }],
    direction: { x: 1, y: 0 },
  });
  assert.deepEqual([across.segments[0].x, across.segments[0].y], [8, 9]);
  // Старое поведение без направления: босс идёт к голове кота.
  const old = stepBoss(makeBoss(), { ...board, segments: [{ x: 12, y: 11 }] });
  assert.equal(old.dx, 1);
});

test('босс отдыхает после рывков по повадкам вида', () => {
  const makeKind = (kind) => makeBoss({ kind, stepMs: BOSS_TRAITS[kind].stepMs });
  // Ночной мыш: шаг, шаг — передышка.
  let night = makeKind('night');
  night = stepBoss(night, { ...board, segments: [{ x: 15, y: 8 }] });
  assert.equal(night.rest, 0);
  night = stepBoss(night, { ...board, segments: [{ x: 15, y: 8 }] });
  assert.equal(night.rest, BOSS_TRAITS.night.restMs);
  const rested = advanceBossRest(night, 50);
  assert.equal(rested.rest, BOSS_TRAITS.night.restMs - 50);
  assert.equal(advanceBossRest(rested, 9999).rest, 0);
  // Хулиган: три шага — отдых.
  let bully = makeKind('bully');
  for (let i = 0; i < 2; i++) {
    bully = stepBoss(bully, { ...board, segments: [{ x: 15, y: 8 }] });
    assert.equal(bully.rest, 0);
  }
  bully = stepBoss(bully, { ...board, segments: [{ x: 15, y: 8 }] });
  assert.equal(bully.rest, BOSS_TRAITS.bully.restMs);
  // Король без передышек.
  let king = makeKind('king');
  for (let i = 0; i < 4; i++) {
    king = stepBoss(king, { ...board, segments: [{ x: 15, y: 8 }] });
    assert.equal(king.rest, 0);
  }
});

test('ярость: сначала 0,5 с мигает, потом плавно ускоряется', () => {
  const boss = makeBoss();
  const base = BOSS_TRAITS.gray.stepMs;
  const target = Math.round(base * BOSS_RAGE_STEP_MULT);
  const warned = startBossRage(boss);
  assert.notEqual(warned, boss);
  // Сначала предупреждение: скорость ещё прежняя, замах отменён.
  assert.equal(warned.rage, 1);
  assert.equal(warned.windup, 0);
  assert.equal(warned.acc, 0);
  assert.equal(warned.rageWarn, BOSS_RAGE_WARN_MS);
  assert.equal(warned.rageT, 0);
  assert.equal(warned.rageFrom, base);
  assert.equal(warned.stepMs, base);
  // Повторно ярость не включается.
  assert.equal(startBossRage(warned), warned);
  // Часы идут, но предупреждение ещё не кончилось.
  const half = advanceBossRage(warned, 250);
  assert.equal(half.rage, 1);
  assert.equal(half.rageWarn, 250);
  assert.equal(half.stepMs, base);
  // Ровно 500 мс: предупреждение кончилось, разгон только начался.
  const started = advanceBossRage(half, 250);
  assert.equal(started.rage, 2);
  assert.equal(started.rageWarn, 0);
  assert.equal(started.rageT, 0);
  assert.equal(started.stepMs, base);
  // Плавный разгон: каждый следующий шаг короче предыдущего, без скачка.
  let cur = started;
  const steps = [];
  for (let i = 0; i < 5; i++) {
    cur = advanceBossRage(cur, 300);
    steps.push(cur.stepMs);
  }
  assert.ok(steps.every((v, i) => i === 0 || v <= steps[i - 1]), 'шаг должен только уменьшаться');
  assert.ok(steps[0] < base, 'скорость должна расти сразу после предупреждения');
  assert.ok(steps[0] > target, 'скорость не должна прыгать в цель скачком');
  // К концу разгона шаг выходит на цель.
  const done = advanceBossRage(cur, 5000);
  assert.equal(done.rage, 2);
  assert.equal(done.stepMs, target);
  assert.equal(advanceBossRage(done, 100).stepMs, target);
  // От остатка времени предупреждения разгон начинается сразу.
  const carried = advanceBossRage(warned, 800);
  assert.equal(carried.rage, 2);
  assert.equal(carried.rageT, 300);
  assert.equal(carried.stepMs, bossRageStepMs(carried));
  assert.ok(carried.stepMs < base && carried.stepMs > target);
});

test('ярость начинается с 8-й рыбки и длится не меньше пяти рыбок', () => {
  // Победа — на 13-й рыбке: ярость идёт с 8-й по 13-ю, то есть пять рыбок.
  assert.equal(BOSS_RAGE_AT, 8);
  assert.ok(13 - BOSS_RAGE_AT >= 5);
  // Ярость можно включить только один раз, порог не сбрасывается.
  const warned = startBossRage(makeBoss());
  assert.equal(warned.rage, 1);
  assert.equal(startBossRage(warned).rage, 1);
});

test('ярость отменяет замах, не включает замах заново и уважает пол скорости', () => {
  const boss = makeBoss();
  const base = BOSS_TRAITS.gray.stepMs;
  // Ярость отменяет начатый обычный замах, чтобы не стоять на месте.
  const winding = startBossWindup(boss);
  assert.ok(winding.windup > 0);
  const warnedNow = startBossRage(winding);
  assert.equal(warnedNow.rage, 1);
  assert.equal(warnedNow.windup, 0);
  assert.equal(warnedNow.rageWarn, BOSS_RAGE_WARN_MS);
  assert.equal(warnedNow.stepMs, base);
  // После ярости обычные замахи больше не нужны.
  const raging = advanceBossRage(warnedNow, BOSS_RAGE_WARN_MS + BOSS_RAGE_RAMP_MS);
  assert.equal(raging.stepMs, Math.round(base * BOSS_RAGE_STEP_MULT));
  assert.equal(startBossWindup(raging), raging);
  // На пределе вида ярость всё равно ускоряет босса ниже минимума вида.
  const slow = makeBoss({ stepMs: BOSS_TRAITS.gray.minStepMs });
  const slowRage = advanceBossRage(startBossRage(slow), BOSS_RAGE_WARN_MS + BOSS_RAGE_RAMP_MS);
  assert.equal(slowRage.rage, 2);
  assert.equal(slowRage.stepMs, Math.round(BOSS_TRAITS.gray.minStepMs * BOSS_RAGE_STEP_MULT));
  assert.ok(slowRage.stepMs < BOSS_TRAITS.gray.minStepMs);
  // Ниже общего пола скорости ярости шаг не падает.
  const tiny = makeBoss({ stepMs: 100 });
  const tinyRage = advanceBossRage(startBossRage(tiny), BOSS_RAGE_WARN_MS + BOSS_RAGE_RAMP_MS);
  assert.equal(tinyRage.stepMs, BOSS_RAGE_MIN_STEP_MS);
  // Старое сохранение ярости с замахом: после замаха скорость всё равно растёт.
  const oldRage = advanceBossWindup({ ...boss, rage: 1, windup: 100 }, 100);
  assert.equal(oldRage.rage, 2);
  assert.equal(oldRage.stepMs, Math.round(base * BOSS_RAGE_STEP_MULT));
  // Без предупреждения ярость включается сразу на полной скорости.
  const instant = startBossRage(boss, { warnMs: 0 });
  assert.equal(instant.rage, 2);
  assert.equal(instant.stepMs, Math.round(base * BOSS_RAGE_STEP_MULT));
  assert.equal(instant.rageT, BOSS_RAGE_RAMP_MS);
});

test('старое сохранение босса из двух клеток превращается в три', () => {
  const saved = {
    mode: 'boss',
    field: 'normal',
    segments: [{ x: 3, y: 3 }],
    direction: { x: 1, y: 0 },
    turnQueue: [],
    food: { x: 10, y: 10 },
    obstacles: [],
    movers: [],
    boss: {
      kind: 'king',
      head: { x: 8, y: 8 },
      tail: { x: 7, y: 8 },
      dx: 1,
      dy: 0,
      stepMs: 800,
      acc: 0,
      seed: 0.5,
    },
    level: 1,
    levelFish: 0,
    levelGolden: 0,
    levelSpecial: 0,
    maze: null,
    mazePassed: false,
    goldenFish: null,
    specialFood: null,
    specialRemaining: 0,
    specialStreak: 0,
    slowRemaining: 0,
    goldenRemaining: 0,
    goldenStreak: 0,
    score: 0,
    eaten: 0,
    bestAtStart: 0,
    interval: 155,
    timeRemaining: 0,
    runTime: 0,
    goldenEaten: 0,
    specialEaten: 0,
    goldenCombo: 0,
    fishCombo: 0,
    shield: false,
  };
  const restored = sanitizeSavedRun(saved);
  assert.equal(restored.boss.kind, 'king');
  assert.deepEqual(
    restored.boss.segments.map((s) => [s.x, s.y]),
    [
      [8, 8],
      [7, 8],
      [6, 8],
    ],
  );
  // Замах, передышка и ярость сохраняются, а мусор в них чистится.
  assert.equal(restored.boss.windup, 0);
  assert.equal(restored.boss.rest, 0);
  assert.equal(restored.boss.steps, 0);
  assert.equal(restored.boss.rage, 0);
  assert.equal(sanitizeSavedRun({ ...saved, boss: { ...saved.boss, windup: 250 } }).boss.windup, 250);
  assert.equal(sanitizeSavedRun({ ...saved, boss: { ...saved.boss, windup: 'много' } }).boss.windup, 0);
  const saved2 = sanitizeSavedRun({ ...saved, boss: { ...saved.boss, rest: 300, steps: 4, rage: 2 } });
  assert.equal(saved2.boss.rest, 300);
  assert.equal(saved2.boss.steps, 4);
  assert.equal(saved2.boss.rage, 2);
  assert.equal(sanitizeSavedRun({ ...saved, boss: { ...saved.boss, rage: 'злой' } }).boss.rage, 0);
  // Часы предупреждения и разгона сохраняются.
  const saved3 = sanitizeSavedRun({
    ...saved,
    boss: { ...saved.boss, stepMs: 520, rage: 1, rageWarn: 200, rageFrom: 520, rageT: 0 },
  });
  assert.equal(saved3.boss.rage, 1);
  assert.equal(saved3.boss.rageWarn, 200);
  assert.equal(saved3.boss.rageFrom, 520);
  assert.equal(saved3.boss.rageT, 0);
  // Старое сохранение с замахом перед яростью становится предупреждением.
  const legacy = sanitizeSavedRun({ ...saved, boss: { ...saved.boss, stepMs: 520, rage: 1, windup: 300 } });
  assert.equal(legacy.boss.rage, 1);
  assert.equal(legacy.boss.windup, 0);
  assert.equal(legacy.boss.rageWarn, BOSS_RAGE_WARN_MS);
  assert.equal(legacy.boss.rageFrom, 520);
  assert.equal(legacy.boss.rageT, 0);
  // Старая ярость без разгона остаётся на своей скорости.
  const legacy2 = sanitizeSavedRun({ ...saved, boss: { ...saved.boss, stepMs: 390, rage: 2 } });
  assert.equal(legacy2.boss.rage, 2);
  assert.equal(legacy2.boss.rageT, BOSS_RAGE_RAMP_MS);
  assert.equal(bossRageStepMs(legacy2.boss), 390);
  // Телеграф рывка сохраняется, а мусор в нём чистится.
  const saved4 = sanitizeSavedRun({ ...saved, boss: { ...saved.boss, dash: { x: 0, y: 1 }, windup: 200 } });
  assert.deepEqual(saved4.boss.dash, { x: 0, y: 1 });
  assert.equal(sanitizeSavedRun({ ...saved, boss: { ...saved.boss, dash: { x: 5, y: 5 } } }).boss.dash, null);
  // Старый замах без телеграфа: рывок смотрит в сторону босса.
  const legacy3 = sanitizeSavedRun({ ...saved, boss: { ...saved.boss, dx: 0, dy: 1, windup: 200 } });
  assert.deepEqual(legacy3.boss.dash, { x: 0, y: 1 });
  // Ярость отменяет замах и телеграф.
  const cancelled = sanitizeSavedRun({ ...saved, boss: { ...saved.boss, rage: 1, windup: 300, dash: { x: 1, y: 0 } } });
  assert.equal(cancelled.boss.windup, 0);
  assert.equal(cancelled.boss.dash, null);
});
