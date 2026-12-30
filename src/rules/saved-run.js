import {
  BASE_INTERVAL,
  BOSS_DIFFICULTIES,
  BOSS_KINDS,
  BOSS_RAGE_RAMP_MS,
  BOSS_RAGE_STEP_MULT,
  BOSS_RAGE_WARN_MS,
  FIELDS,
  GATE_KIND,
  MIN_INTERVAL,
  MODE_ALIASES,
  MODES,
  MOVER_STEP_MS,
  OBSTACLE_TYPES,
  SPECIAL_TYPES,
} from '../config.js';

/* ---------- Незавершённый забег ---------- */

/** Снимок незавершённого забега для localStorage. */
export function snapshotRun(g) {
  return {
    mode: g.mode,
    field: g.field,
    segments: g.segments.map((s) => ({ x: s.x, y: s.y })),
    direction: { x: g.direction.x, y: g.direction.y },
    turnQueue: g.turnQueue.map((d) => ({ x: d.x, y: d.y })),
    food: g.food ? { x: g.food.x, y: g.food.y } : null,
    obstacles: g.obstacles.map((o) => ({
      x: o.x,
      y: o.y,
      kind: o.kind,
      seed: o.seed,
      ...(o.maze ? { maze: true } : {}),
    })),
    movers: (g.movers || []).map((m) => ({
      x: m.x,
      y: m.y,
      px: m.px,
      py: m.py,
      dx: m.dx,
      dy: m.dy,
      kind: 'vacuum',
      stepMs: m.stepMs,
      acc: m.acc,
      seed: cleanNumber(m.seed, 0, 1),
    })),
    level: g.level,
    levelFish: g.levelFish,
    levelGolden: g.levelGolden,
    levelSpecial: g.levelSpecial,
    maze: g.maze
      ? { gate: { ...g.maze.gate }, passage: { ...g.maze.passage }, opened: Boolean(g.maze.opened) }
      : null,
    mazePassed: Boolean(g.mazePassed),
    goldenFish: g.goldenFish ? { x: g.goldenFish.x, y: g.goldenFish.y } : null,
    specialFood: g.specialFood
      ? { x: g.specialFood.x, y: g.specialFood.y, kind: g.specialFood.kind }
      : null,
    specialRemaining: g.specialRemaining,
    specialStreak: g.specialStreak,
    slowRemaining: g.slowRemaining,
    goldenRemaining: g.goldenRemaining,
    goldenStreak: g.goldenStreak,
    score: g.score,
    eaten: g.eaten,
    bestAtStart: g.bestAtStart,
    interval: g.interval,
    ...(Number.isFinite(g.patternSeed)
      ? { patternSeed: Math.floor(Math.min(0x7fffffff, Math.max(0, g.patternSeed))) }
      : {}),
    ...(g.rng && typeof g.rng.getState === 'function' ? { rngState: g.rng.getState() >>> 0 } : {}),
    timeRemaining: g.timeRemaining,
    runTime: g.runTime,
    goldenEaten: g.goldenEaten,
    specialEaten: g.specialEaten,
    goldenCombo: g.goldenCombo,
    fishCombo: g.fishCombo,
    shield: Boolean(g.shield),
    bossEaten: cleanNumber(g.bossEaten, 0, 1000000),
    bossScore: cleanNumber(g.bossScore, 0, 1000000),
    bossTimeMs: cleanNumber(g.bossTimeMs, 0, 10000000),
    bossWon: Boolean(g.bossWon),
    bossWins: Math.floor(cleanNumber(g.bossWins, 0, 10000)),
    bossBestKind: BOSS_KINDS.some((b) => b.id === g.bossBestKind) ? g.bossBestKind : null,
    bossBestNew: Boolean(g.bossBestNew),
    bossRewards: cleanBossRewards(g.bossRewards),
    bossMedal: BOSS_KINDS.some((b) => b.id === g.bossMedal) ? g.bossMedal : null,
    bossMedalNew: Boolean(g.bossMedalNew),
    bossMedalUpgrade: Boolean(g.bossMedalUpgrade),
    bossMedalLevel:
      g.bossMedalLevel === 'silver' || g.bossMedalLevel === 'gold' ? g.bossMedalLevel : null,
    bossTouched: Boolean(g.bossTouched),
    bossMinDistance:
      g.bossMinDistance === null || g.bossMinDistance === undefined
        ? null
        : cleanNumber(g.bossMinDistance, 0, 100000),
    bossRageMs: cleanNumber(g.bossRageMs, 0, 10000000),
    ...(g.boss
      ? {
          boss: {
            kind: g.boss.kind,
            difficulty: g.boss.difficulty || 'normal',
            stage: g.boss.stage || 1,
            segments: g.boss.segments.map((s) => ({ x: s.x, y: s.y, px: s.px, py: s.py })),
            dx: g.boss.dx,
            dy: g.boss.dy,
            stepMs: g.boss.stepMs,
            acc: g.boss.acc,
            windup: cleanNumber(g.boss.windup, 0, 3000),
            rest: cleanNumber(g.boss.rest, 0, 3000),
            steps: Math.floor(cleanNumber(g.boss.steps, 0, 1000000)),
            dash: g.boss.dash ? { x: g.boss.dash.x, y: g.boss.dash.y } : null,
            dashLeft: Math.floor(cleanNumber(g.boss.dashLeft, 0, 10)),
            rage: Math.floor(cleanNumber(g.boss.rage, 0, 2)),
            rageWarn: cleanNumber(g.boss.rageWarn, 0, 5000),
            rageT: cleanNumber(g.boss.rageT, 0, 100000),
            rageFrom: cleanNumber(g.boss.rageFrom, 0, 5000),
            seed: cleanNumber(g.boss.seed, 0, 1),
          },
        }
      : {}),
  };
}

function cleanNumber(value, fallback = 0, max = Infinity) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(0, num));
}

/** Чистит разбор наград за бой; без наград возвращает null. */
function cleanBossRewards(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const keys = ['win', 'noHit', 'time', 'record', 'effort', 'total'];
  return Object.fromEntries(
    keys.map((key) => [key, Math.floor(cleanNumber(raw[key], 0, 1000000))]),
  );
}

function isCell(point) {
  return (
    Boolean(point) &&
    Number.isInteger(point.x) &&
    Number.isInteger(point.y) &&
    point.x >= 0 &&
    point.y >= 0
  );
}

function isUnitDir(dir) {
  return (
    Boolean(dir) &&
    Math.abs(dir.x) + Math.abs(dir.y) === 1 &&
    Number.isInteger(dir.x) &&
    Number.isInteger(dir.y)
  );
}

/**
 * Проверяет и чистит сохранённый забег.
 * Возвращает готовый к игре объект или null, если сохранение битое.
 */
export function sanitizeSavedRun(saved, { modes = MODES, fields = FIELDS } = {}) {
  if (!saved || typeof saved !== 'object') return null;
  const mode = MODE_ALIASES[saved.mode] || saved.mode;
  if (!modes[mode] || !fields[saved.field]) return null;

  const { cols, rows } = fields[saved.field];
  const inBoard = (p) => isCell(p) && p.x < cols && p.y < rows;

  if (!Array.isArray(saved.segments) || saved.segments.length === 0) return null;
  if (!saved.segments.every(inBoard)) return null;
  if (!isUnitDir(saved.direction)) return null;

  const segments = saved.segments.map((s) => ({ x: s.x, y: s.y }));
  const direction = { x: saved.direction.x, y: saved.direction.y };
  const turnQueue = Array.isArray(saved.turnQueue)
    ? saved.turnQueue
        .filter(isUnitDir)
        .slice(0, 2)
        .map((d) => ({ x: d.x, y: d.y }))
    : [];

  const food = inBoard(saved.food) ? { x: saved.food.x, y: saved.food.y } : null;
  const goldenFish = inBoard(saved.goldenFish)
    ? { x: saved.goldenFish.x, y: saved.goldenFish.y }
    : null;
  const specialFood =
    inBoard(saved.specialFood) && SPECIAL_TYPES.includes(saved.specialFood.kind)
      ? { x: saved.specialFood.x, y: saved.specialFood.y, kind: saved.specialFood.kind }
      : null;
  const obstacles = Array.isArray(saved.obstacles)
    ? saved.obstacles
        .filter((o) => inBoard(o) && (OBSTACLE_TYPES.includes(o.kind) || o.kind === GATE_KIND))
        .map((o) => ({
          x: o.x,
          y: o.y,
          kind: o.kind,
          seed: cleanNumber(o.seed, 0, 1),
          ...(o.maze ? { maze: true } : {}),
        }))
    : [];

  const moveDir = (m) => isUnitDir({ x: m.dx, y: m.dy });
  const movers = Array.isArray(saved.movers)
    ? saved.movers
        .filter((m) => inBoard(m) && inBoard({ x: m.px, y: m.py }) && moveDir(m))
        .slice(0, 4)
        .map((m) => ({
          x: m.x,
          y: m.y,
          px: m.px,
          py: m.py,
          dx: m.dx,
          dy: m.dy,
          kind: 'vacuum',
          stepMs: Math.min(3000, Math.max(100, cleanNumber(m.stepMs, MOVER_STEP_MS))),
          acc: cleanNumber(m.acc, 0, 3000),
          seed: cleanNumber(m.seed, 0, 1),
        }))
    : [];

  const maze =
    saved.maze &&
    typeof saved.maze === 'object' &&
    inBoard(saved.maze.gate) &&
    inBoard(saved.maze.passage)
      ? {
          gate: { x: saved.maze.gate.x, y: saved.maze.gate.y },
          passage: { x: saved.maze.passage.x, y: saved.maze.passage.y },
          opened: Boolean(saved.maze.opened),
        }
      : null;

  const bossDir = (b) => isUnitDir({ x: b.dx, y: b.dy });
  const bossKind = BOSS_KINDS.some((b) => b.id === saved.boss?.kind)
    ? saved.boss.kind
    : BOSS_KINDS[0].id;
  let boss = null;
  if (saved.boss && typeof saved.boss === 'object') {
    const raw = saved.boss;
    let cells = Array.isArray(raw.segments) ? raw.segments.filter(inBoard) : [];
    // Старое сохранение: босс из двух клеток. Хвост ставим третьей клеткой позади.
    if (cells.length < 2 && inBoard(raw.head) && inBoard(raw.tail)) cells = [raw.head, raw.tail];
    if (cells.length >= 2) {
      cells = cells.slice(0, 3);
      while (cells.length < 3) {
        const prev = cells[cells.length - 2];
        const last = cells[cells.length - 1];
        cells.push({
          x: Math.min(cols - 1, Math.max(0, last.x + (last.x - prev.x))),
          y: Math.min(rows - 1, Math.max(0, last.y + (last.y - prev.y))),
        });
      }
      const segments = cells.map((c, i) => {
        const behind = i < cells.length - 1 ? cells[i + 1] : c;
        const hasPrev = inBoard({ x: c.px, y: c.py });
        return {
          x: c.x,
          y: c.y,
          px: hasPrev ? c.px : behind.x,
          py: hasPrev ? c.py : behind.y,
        };
      });
      const dirOk = bossDir(raw);
      const stepMs = Math.min(3000, Math.max(100, cleanNumber(raw.stepMs, 800)));
      let rage = Math.floor(cleanNumber(raw.rage, 0, 2));
      let windup = cleanNumber(raw.windup, 0, 3000);
      let rageWarn = cleanNumber(raw.rageWarn, 0, 5000);
      let rageT = cleanNumber(raw.rageT, 0, 100000);
      let rageFrom = cleanNumber(raw.rageFrom, 0, 5000);
      let dash = isUnitDir(raw.dash) ? { x: raw.dash.x, y: raw.dash.y } : null;
      let dashLeft = Math.floor(cleanNumber(raw.dashLeft, 0, 10));
      // Старые сохранения: ярость после замаха (rage 1 + windup) и ярость
      // без плавного разгона (rage 2 без полей ярости).
      if (rage === 1) {
        if (windup > 0) {
          windup = 0;
          dash = null;
          dashLeft = 0;
          rageWarn = BOSS_RAGE_WARN_MS;
          rageFrom = stepMs;
          rageT = 0;
        } else {
          if (!(rageWarn > 0)) rageWarn = BOSS_RAGE_WARN_MS;
          if (!(rageFrom > 0)) rageFrom = stepMs;
        }
      } else if (rage === 2) {
        if (!(rageFrom > 0)) {
          rageFrom = Math.max(100, Math.round(stepMs / BOSS_RAGE_STEP_MULT));
          rageT = BOSS_RAGE_RAMP_MS;
        }
        rageWarn = 0;
      } else {
        rageWarn = 0;
        rageT = 0;
        rageFrom = 0;
      }
      const dirX = dirOk ? raw.dx : Math.sign(segments[0].x - segments[1].x);
      const dirY = dirOk ? raw.dy : Math.sign(segments[0].y - segments[1].y);
      // Старый замах без поля dash: телеграф рывка смотрит в сторону босса.
      if (windup > 0 && rage === 0 && !dash) dash = { x: dirX, y: dirY };
      // Ярость и замах без рывка не хранят остаток рывка.
      if (rage > 0) {
        dash = null;
        dashLeft = 0;
      } else if (dash && !(dashLeft > 0)) dashLeft = 1;
      boss = {
        kind: bossKind,
        difficulty: BOSS_DIFFICULTIES[raw.difficulty] ? raw.difficulty : 'normal',
        stage: Math.max(1, Math.min(2, Math.floor(cleanNumber(raw.stage, 1, 2)) || 1)),
        segments,
        dx: dirX,
        dy: dirY,
        stepMs,
        acc: cleanNumber(raw.acc, 0, 3000),
        windup,
        rest: cleanNumber(raw.rest, 0, 3000),
        steps: Math.floor(cleanNumber(raw.steps, 0, 1000000)),
        dash,
        dashLeft: dash ? Math.max(1, dashLeft) : 0,
        rage,
        rageWarn,
        rageT,
        rageFrom,
        seed: cleanNumber(raw.seed, 0, 1),
      };
    }
  }

  const timeMax = modes[mode].time || 0;
  const interval = Math.min(
    BASE_INTERVAL,
    Math.max(MIN_INTERVAL, cleanNumber(saved.interval, BASE_INTERVAL)),
  );

  return {
    mode,
    field: saved.field,
    segments,
    direction,
    turnQueue,
    food,
    obstacles,
    movers,
    level: Math.max(1, Math.floor(cleanNumber(saved.level, 1, 1000)) || 1),
    levelFish: Math.floor(cleanNumber(saved.levelFish)),
    levelGolden: Math.floor(cleanNumber(saved.levelGolden)),
    levelSpecial: Math.floor(cleanNumber(saved.levelSpecial)),
    maze,
    mazePassed: Boolean(saved.mazePassed),
    goldenFish,
    specialFood,
    specialRemaining: cleanNumber(saved.specialRemaining),
    specialStreak: cleanNumber(saved.specialStreak),
    slowRemaining: cleanNumber(saved.slowRemaining),
    goldenRemaining: cleanNumber(saved.goldenRemaining),
    goldenStreak: cleanNumber(saved.goldenStreak),
    score: Math.floor(cleanNumber(saved.score)),
    eaten: Math.floor(cleanNumber(saved.eaten)),
    bestAtStart: Math.floor(cleanNumber(saved.bestAtStart)),
    interval,
    ...(saved.patternSeed !== null &&
    saved.patternSeed !== undefined &&
    Number.isFinite(Number(saved.patternSeed))
      ? { patternSeed: Math.floor(cleanNumber(saved.patternSeed, 0, 0x7fffffff)) }
      : {}),
    ...(saved.rngState !== null &&
    saved.rngState !== undefined &&
    Number.isFinite(Number(saved.rngState))
      ? { rngState: Math.floor(Math.max(0, Math.min(0xffffffff, Number(saved.rngState)))) }
      : {}),
    timeRemaining: timeMax > 0 ? Math.min(timeMax, cleanNumber(saved.timeRemaining)) : 0,
    runTime: cleanNumber(saved.runTime),
    goldenEaten: Math.floor(cleanNumber(saved.goldenEaten)),
    specialEaten: Math.floor(cleanNumber(saved.specialEaten)),
    goldenCombo: Math.floor(cleanNumber(saved.goldenCombo)),
    fishCombo: Math.floor(cleanNumber(saved.fishCombo)),
    shield: Boolean(saved.shield),
    bossEaten: Math.floor(cleanNumber(saved.bossEaten, 0, 1000000)),
    bossScore: Math.floor(cleanNumber(saved.bossScore, 0, 1000000)),
    bossTimeMs: cleanNumber(saved.bossTimeMs, 0, 10000000),
    bossWon: Boolean(saved.bossWon),
    bossWins: Math.floor(cleanNumber(saved.bossWins, 0, 10000)),
    bossBestKind: BOSS_KINDS.some((b) => b.id === saved.bossBestKind) ? saved.bossBestKind : null,
    bossBestNew: Boolean(saved.bossBestNew),
    bossRewards: cleanBossRewards(saved.bossRewards),
    bossMedal: BOSS_KINDS.some((b) => b.id === saved.bossMedal) ? saved.bossMedal : null,
    bossMedalNew: Boolean(saved.bossMedalNew),
    bossMedalUpgrade: Boolean(saved.bossMedalUpgrade),
    bossMedalLevel:
      saved.bossMedalLevel === 'silver' || saved.bossMedalLevel === 'gold'
        ? saved.bossMedalLevel
        : null,
    bossTouched: Boolean(saved.bossTouched),
    bossMinDistance:
      saved.bossMinDistance === null || saved.bossMinDistance === undefined
        ? null
        : cleanNumber(saved.bossMinDistance, 0, 100000),
    bossRageMs: cleanNumber(saved.bossRageMs, 0, 10000000),
    boss,
  };
}
