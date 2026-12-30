
/* ============================================================
   Longcat Snake — классическая «Змейка» с длинным котом.
   Здесь: игровой цикл, управление и связь модулей.
   ============================================================ */

import { BASE_INTERVAL, BOSS_DIFFICULTIES, BOSS_KINDS, BOSS_RAGE_AT, BOSS_RAGE_OFFSETS, BOSS_SHIELD_AT, BOSS_STAGE2_AT, BOSS_VOICES, BOSS_WIN_AT, CELL, DIRS, FIELDS, GHOST_TIME_MS, MODES, SECOND_WIND_AT, SLOW_TIME, SPECIAL_TYPES, STEADY_START_MS } from './config.js';
import { applyFieldSpec, game } from './state.js';
import { beginLevel, bumpBest, openMazeGate, growWorld } from './game-levels.js';
import { winBossFight, announceBoss } from './game-boss.js';
export { currentGoal, levelState, beginLevel, bumpBest, completeLevel, checkLevel, openMazeGate, growWorld } from './game-levels.js';
export { startBossFight } from './game-boss.js';
import { spawnFood, spawnGoldenFish, forceGoldenFish, maybeSpawnSpecialFood, startGoldenFish } from './game-food.js';
export { spawnFood, spawnGoldenFish, spawnSpecialFood, maybeSpawnSpecialFood, expireSpecialFood, announceGoldenLure, forceGoldenFish } from './game-food.js';import { createRng } from './rng.js';import { hideBossBanner, updateDailyUI, updateUI } from './ui.js';import { addRunToHistory, bossDistance, bossEffortBonus, bossRecordBonus, bossRewards, coinsForRun, collisionReason, comboAfterFish, dropBossBox, comboAfterFishMiss, comboAfterGolden, claimStreakRewards, comboAfterGoldenMiss, currentStreak, dailyRunSeed, eatReward, eatsAt, goldenSpawnRules, intervalAfterEat, nextStreak, passedGate, queueDirection, shieldEscape, startBossRage, startBossWindup, snapshotRun, stepInterval, takeQueuedTurn } from './rules.js';
import { clearSavedRun, saveAch, saveBossBests, saveCoins, saveDailyDone, saveField, saveHistory, saveMode, saveRecords, saveSavedRun, saveStreak, saveStreakClaimed, todayKey } from './storage.js';
import { duckMusic, soundBossAlarm, soundCoins, soundCrash, soundDaily, soundEat, soundGolden, soundPause, soundRecord, soundResume, soundShield, soundSpecial, soundStart, soundTimeUp, soundWin, startMusic, stopMusic } from './audio.js';
import { spawnBurst, spawnFadeSparkles } from './render.js';import { recordEvent } from './telemetry.js';
import { showOverlay, hideOverlay } from './overlay-ui.js';import { canvasWrap, pauseBtn } from './dom.js';
import { setupCanvas } from './canvas-setup.js';import { showCoachTip, hideCoachTip } from './coach.js';import { checkShopAchievements, unlock } from './achievements-ui.js';import { renderHistory, renderLeaderboard } from './history-ui.js';export function maybeSpawnGoldenFish() {
  if (game.goldenFish) return;
  game.goldenStreak += 1;
  const { minEaten, chance, guarantee } = goldenSpawnRules(game.owned);
  if (game.eaten < minEaten) return;
  // A random chance each fish, with a guaranteed appearance after a few tries.
  if (game.goldenStreak < guarantee && game.rng() >= chance) return;
  const spot = spawnGoldenFish();
  if (!spot) return;
  startGoldenFish(spot);
}

export function expireGoldenFish() {
  if (!game.goldenFish) return;
  spawnFadeSparkles(game.goldenFish.x, game.goldenFish.y);
  game.goldenFish = null;
  game.goldenRemaining = 0;
  game.goldenStreak = 0;
  game.goldenCombo = comboAfterGoldenMiss();
  game.fishCombo = comboAfterFishMiss();
}

export function resetRound() {
  hideCoachTip();
  hideBossBanner();
  // В «Забеге дня» каждый новый забег начинается с одного и того же seed за дату.
  if (game.mode === 'daily') game.rng = createRng(dailyRunSeed(todayKey()));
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
  game.goldenTimes = [];
  game.levelHits = 0;
  game.fastStart = false;
  game.cleanLevel = false;
  game.shieldUsed = false;
  game.ghostReady = false;
  game.ghostLeft = 0;
  game.ghostUsed = false;
  game.secondWindUsed = false;
  game.magicGateUsed = false;
  game.tastyUsed = false;
  game.goldenCombo = comboAfterGoldenMiss();
  game.fishCombo = comboAfterFishMiss();
  game.runTime = 0;
  game.swipeStart = null;
  game.patternSeed = Math.floor(game.rng() * 0x7fffffff);
  canvasWrap.classList.remove('is-shaking');
  game.obstacles = [];
  game.movers = [];
  game.boss = null;
  game.bossSqueakAcc = 0;
  game.bossEaten = 0;
  game.bossScore = 0;
  game.bossTimeMs = 0;
  game.bossWon = false;
  game.bossWins = 0;
  game.bossFights = 0;
  game.bossFoughtKinds = [];
  game.bossTouched = false;
  game.bossRewards = null;
  game.bossMedal = null;
  game.bossMedalNew = false;
  game.bossMedalUpgrade = false;
  game.bossMedalLevel = null;
  game.bossMinDistance = null;
  game.bossRageMs = 0;
  game.bossBestKind = null;
  game.bossBestNew = false;
  game.maze = null;
  game.mazePassed = false;
  game.level = 1;
  game.levelFish = 0;
  game.levelGolden = 0;
  game.levelSpecial = 0;
  game.food = spawnFood();
  beginLevel();
}


export function completeDaily() {
  if (game.dailyDone) return;
  game.dailyDone = true;
  const today = todayKey();
  saveDailyDone(today, game.dailyDone);
  game.streak = nextStreak(game.streak, today);
  // При сбросе серии полученные награды тоже сбрасываются.
  if (game.streak.streak <= 1) game.streakClaimed = [];
  const streakReward = claimStreakRewards(game.streak.streak, game.streakClaimed);
  game.streakClaimed = streakReward.claimed;
  saveStreakClaimed(game.streakClaimed);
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
  if (streakReward.coins > 0) {
    game.coins += streakReward.coins;
    saveCoins(game.coins);
    game.floaters.push({
      x: (head.x + 0.5) * CELL,
      y: (head.y + 0.5) * CELL - 62,
      life: 0,
      max: 1.8,
      text: `Награда за серию: +${streakReward.coins} монет!`,
      big: true,
    });
    recordEvent('streak_reward', { coins: streakReward.coins, days: streakReward.days });
  }
  soundDaily();
  updateDailyUI();
  recordEvent('daily_complete');
  const streakDays = currentStreak(game.streak, today);
  if (streakDays >= 3) unlock('streak3');
  if (streakDays >= 7) unlock('streak7');
  if (streakDays >= 14) unlock('streak14');
  unlock('daily');
  checkShopAchievements();
}


/**
 * Текст для кнопки «Поделиться». Если в забеге был бой с боссом, показывает,
 * победил ли кот, и честно называет рекорд вида: новый или прежний.
 */
export function shareText(g = game) {
  const base = `Я набрал ${g.score} очков в Longcat Snake!`;
  const kindId = (g.boss && g.boss.kind) || g.bossBestKind;
  if (!kindId) return base;
  const kind = BOSS_KINDS.find((b) => b.id === kindId);
  const name = kind ? kind.name : kindId;
  const won = Boolean(g.bossWon);
  const best = Number((g.bossBests || {})[kindId]) || 0;
  const record = g.bossBestNew
    ? `новый рекорд вида ${best}`
    : best > 0
      ? `лучший результат вида ${best} не побит`
      : 'рекорда вида пока нет';
  const dist = g.bossMinDistance === null || g.bossMinDistance === undefined ? '—' : `${g.bossMinDistance} кл`;
  const rage = ((Number(g.bossRageMs) || 0) / 1000).toFixed(1).replace('.', ',');
  const result = won ? `Победил босса «${name}»` : `Не победил босса «${name}»`;
  return `${base} ${result}: ${record}, дистанция ${dist}, ярость ${rage} с.`;
}

/** Начинает бой с боссом: чистит поле от вещей и ставит босса. */
export function startNewRun() {
  clearTimeout(game.overlayTimer);
  clearTimeout(game.shakeTimer);
  game.savedRun = null;
  clearSavedRun();
  resetRound();
  if (game.owned.includes('start_shield')) game.shield = true;
  if (game.owned.includes('perk_ghost')) game.ghostReady = true;
  if (game.owned.includes('perk_steady')) {
    const head = game.segments[0];
    game.floaters.push({
      x: (head.x + 0.5) * CELL,
      y: (head.y + 0.5) * CELL - 34,
      life: 0,
      max: 1.5,
      text: 'Спокойный старт',
      big: false,
    });
  }
  hideOverlay();
  game.state = 'running';
  pauseBtn.hidden = false;
  game.lastTime = performance.now();
  updateUI();
  soundStart();
  startMusic();
  recordEvent('run_start', { mode: game.mode, field: game.field });
  if (game.history.length === 0) showCoachTip('first-run');
  announceBoss();
}

/** Сохраняет идущий или поставленный на паузу забег в localStorage. */
export function persistRun() {
  if (game.state !== 'running' && game.state !== 'paused') return;
  game.savedRun = snapshotRun(game);
  saveSavedRun(game.savedRun);
}

/** Продолжает сохранённый забег с того же места. */
export function continueRun() {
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
  game.boss = saved.boss
    ? {
        kind: saved.boss.kind,
        difficulty: saved.boss.difficulty || 'normal',
        stage: saved.boss.stage || 1,
        segments: saved.boss.segments.map((s) => ({ x: s.x, y: s.y, px: s.px, py: s.py })),
        dx: saved.boss.dx,
        dy: saved.boss.dy,
        stepMs: saved.boss.stepMs,
        acc: saved.boss.acc,
        windup: saved.boss.windup,
        rest: saved.boss.rest,
        steps: saved.boss.steps,
        dash: saved.boss.dash ? { x: saved.boss.dash.x, y: saved.boss.dash.y } : null,
        dashLeft: saved.boss.dashLeft || 0,
        rage: saved.boss.rage,
        rageWarn: saved.boss.rageWarn,
        rageT: saved.boss.rageT,
        rageFrom: saved.boss.rageFrom,
        seed: saved.boss.seed,
      }
    : null;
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
  game.ghostLeft = 0;
  game.ghostReady = game.owned.includes('perk_ghost');
  game.bossTouched = Boolean(saved.bossTouched);
  game.bossEaten = Number.isFinite(saved.bossEaten) ? saved.bossEaten : 0;
  game.bossScore = Number.isFinite(saved.bossScore) ? saved.bossScore : 0;
  game.bossTimeMs = Number.isFinite(saved.bossTimeMs) ? saved.bossTimeMs : 0;
  game.bossWon = Boolean(saved.bossWon);
  game.bossWins = Number.isFinite(saved.bossWins) ? saved.bossWins : 0;
  game.bossRewards = saved.bossRewards ? { ...saved.bossRewards } : null;
  game.bossMedal = saved.bossMedal || null;
  game.bossMedalNew = Boolean(saved.bossMedalNew);
  game.bossMedalUpgrade = Boolean(saved.bossMedalUpgrade);
  game.bossMedalLevel = saved.bossMedalLevel || null;
  game.bossMinDistance = Number.isFinite(saved.bossMinDistance) ? saved.bossMinDistance : null;
  game.bossRageMs = Number.isFinite(saved.bossRageMs) ? Math.max(0, saved.bossRageMs) : 0;
  game.bossBestKind = saved.bossBestKind || null;
  game.bossBestNew = Boolean(saved.bossBestNew);
  game.goldenCombo = saved.goldenCombo;
  game.fishCombo = saved.fishCombo;
  if (game.rng && typeof game.rng.setState === 'function' && Number.isFinite(saved.rngState)) {
    game.rng.setState(saved.rngState);
  }
  if (Number.isFinite(saved.patternSeed)) {
    game.patternSeed = saved.patternSeed;
  } else {
    game.patternSeed = Math.floor(game.rng() * 0x7fffffff);
  }
  game.acc = 0;
  game.frozenAlpha = 0;
  game.particles = [];
  game.floaters = [];
  game.eatFlash = 0;
  game.hitFlash = 0;
  game.bossSqueakAcc = 0;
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
  announceBoss();
}

export function resumeGame() {
  if (game.state !== 'paused') return;
  hideOverlay();
  game.state = 'running';
  pauseBtn.hidden = false;
  game.lastTime = performance.now();
  duckMusic(false);
  soundResume();
  startMusic();
}

export function pauseGame() {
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

export function endRun(reason) {
  if (game.state !== 'running') return;
  stopMusic();
  hideBossBanner();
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

  // Бой с боссом не выигран: босс ещё на поле. Считаем рекорд вида,
  // утешительный приз за 10+ рыбок и бонус за рекорд.
  let bossBonus = 0;
  if (game.boss) {
    const kind = game.boss.kind;
    const prev = Number(game.bossBests[kind]) || 0;
    game.bossBestKind = kind;
    game.bossBestNew = game.bossScore > prev && game.bossScore > 0;
    if (game.bossBestNew) {
      game.bossBests = { ...game.bossBests, [kind]: game.bossScore };
      saveBossBests(game.bossBests);
    }
    const repeatFight = game.bossFoughtKinds.includes(game.boss.kind);
    const rewards = bossRewards({ won: false, touched: game.bossTouched, runTimeMs: game.bossTimeMs });
    rewards.record = bossRecordBonus(game.bossBestNew);
    rewards.effort = repeatFight ? 0 : bossEffortBonus({ won, eaten: game.bossEaten });
    rewards.total += rewards.record + rewards.effort;
    game.bossRewards = game.bossBestNew || rewards.effort > 0 ? rewards : null;
    game.bossMedal = null;
    game.bossMedalNew = false;
    game.bossMedalUpgrade = false;
    game.bossMedalLevel = null;
    bossBonus = rewards.total;
  }
  game.coins += coinsForRun(game.score) + bossBonus;
  saveCoins(game.coins);
  game.records.totalRuns = (Number(game.records.totalRuns) || 0) + 1;
  saveRecords(game.records);
  if (game.records.totalRuns >= 20) unlock('marathon');
  checkShopAchievements();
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
  if (isRecord) {
    soundRecord();
  }
  game.history = addRunToHistory(
    game.history,
    { mode: game.mode, score: game.score, length: game.segments.length, eaten: game.eaten },
    todayKey(),
  );
  saveHistory(game.history);
  renderHistory();
  renderLeaderboard();
  showOverlay(game.state, 280, { isRecord });
}

/** Кот-невидимка: раз за забег включает призрака на пару секунд. */
export function activateGhost() {
  if (game.state !== 'running' || !game.owned.includes('perk_ghost')) return;
  if (!game.ghostReady || game.ghostLeft > 0) return;
  game.ghostReady = false;
  game.ghostLeft = GHOST_TIME_MS;
  game.ghostUsed = true;
  unlock('perkghost');
  const head = game.segments[0];
  if (head) {
    game.floaters.push({
      x: (head.x + 0.5) * CELL,
      y: (head.y + 0.5) * CELL - 34,
      life: 0,
      max: 1.2,
      text: 'Призрак!',
      big: false,
    });
  }
  soundShield();
  persistRun();
}

export function tick() {
  if (game.runTime >= 60000) unlock('survivor60');
  if (game.mode === 'relax' && game.runTime >= 30000) unlock('quiet');
  if (game.owned.includes('perk_steady') && game.runTime >= STEADY_START_MS) unlock('perksteady');
  if (!game.food) game.food = spawnFood();
  const head = game.segments[0];
  let nx = head.x + game.direction.x;
  let ny = head.y + game.direction.y;
  const ghosting = game.ghostLeft > 0;
  if (ghosting) {
    // Призрак проходит сквозь стены: появляется с другой стороны поля.
    nx = (nx + game.cols) % game.cols;
    ny = (ny + game.rows) % game.rows;
  }

  const eats = eatsAt(nx, ny, {
    food: game.food,
    goldenFish: game.goldenFish,
    specialFood: game.specialFood,
  });

  const bossHit = !ghosting && Boolean(game.boss) && game.boss.segments.some((s) => nx === s.x && ny === s.y);
  if (bossHit) game.bossTouched = true;
  // Минимальная дистанция до босса за бой (головы в клетках).
  if (game.boss) {
    const dist = bossDistance(game.boss, [{ x: nx, y: ny }]);
    if (Number.isFinite(dist) && (game.bossMinDistance === null || dist < game.bossMinDistance)) {
      game.bossMinDistance = dist;
    }
  }
  const reason = ghosting
    ? null
    : bossHit
      ? 'obstacle'
      : collisionReason({
          segments: game.segments,
          direction: game.direction,
          cols: game.cols,
          rows: game.rows,
          obstacles: game.obstacles,
          movers: game.movers,
          grows: eats.any,
        });
  if (reason) game.levelHits += 1;
  if (reason && game.shield) {
    const escape = shieldEscape({
      segments: game.segments,
      direction: game.direction,
      queue: game.turnQueue,
      cols: game.cols,
      rows: game.rows,
      obstacles: game.obstacles,
      movers: game.movers,
      boss: game.boss,
    });
    if (!escape) {
      endRun(reason);
      return;
    }
    game.shield = false;
    game.shieldUsed = true;
    unlock('shieldmaster');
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
    if (game.owned.includes('perk_magic_gates')) {
      game.magicGateUsed = true;
      unlock('perkgates');
    }
    unlock('maze');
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
    const wasEaten = game.eaten;
    game.score += points * scoreMult;
    game.eaten += 1;
    game.records.totalEaten = (Number(game.records.totalEaten) || 0) + 1;
    if (game.records.totalEaten >= 500) unlock('veteran');
    if (
      wasEaten < SECOND_WIND_AT &&
      game.eaten >= SECOND_WIND_AT &&
      game.owned.includes('perk_second_wind') &&
      !game.shield
    ) {
      game.shield = true;
      game.secondWindUsed = true;
      unlock('perkwind');
      game.floaters.push({
        x: (nx + 0.5) * CELL,
        y: (ny + 0.5) * CELL + 16,
        life: 0,
        max: 1.4,
        text: 'Второе дыхание: щит!',
        big: false,
      });
      soundShield();
    }
    if (game.boss) {
      game.bossEaten += 1;
      game.bossScore += points * scoreMult;
      // Щит в подарок на 10-й рыбке боя: один шанс спастись.
      if (game.bossEaten === BOSS_SHIELD_AT && !game.shield) {
        game.shield = true;
        game.floaters.push({
          x: (nx + 0.5) * CELL,
          y: (ny + 0.5) * CELL + 16,
          life: 0,
          max: 1.2,
          text: 'Щит на 7-й!',
          big: false,
        });
        soundShield();
      }
      // Вторая стадия: с 11-й рыбки боя угрозы видов усиливаются.
      if (game.boss.stage < 2 && game.bossEaten >= BOSS_STAGE2_AT) {
        const kind = game.boss.kind;
        const voice = BOSS_VOICES[kind] || BOSS_VOICES.gray;
        game.boss = { ...game.boss, stage: 2 };
        soundBossAlarm(kind, 'windup');
        game.floaters.push({
          x: (nx + 0.5) * CELL,
          y: (ny + 0.5) * CELL - 6,
          life: 0,
          max: 1.2,
          text: voice.stage2 || 'Вторая стадия!',
          big: true,
        });
        if (kind === 'bully') {
          const box = dropBossBox(game.boss, {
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
          if (box) {
            game.obstacles.push(box);
            spawnBurst(box.x, box.y, false);
          }
        }
      }
    }
    if (MODES[game.mode].speedUp) {
      const steadyLocked = game.owned.includes('perk_steady') && game.runTime < STEADY_START_MS;
      if (!steadyLocked) {
        game.interval = intervalAfterEat({ interval: game.interval, eaten: game.eaten, speedUp: true });
      }
    }
    game.eatFlash = 1;

    if (eats.food) {
      game.fishCombo = comboAfterFish(game.fishCombo);
      if (!game.boss) game.levelFish += 1;
      unlock('first');
      if (wasEaten === 0 && game.runTime <= 3000) {
        game.fastStart = true;
        unlock('faststart');
      }
      if (game.fishCombo >= 2) showCoachTip('combo');
    }
    if (eats.golden) {
      game.goldenFish = null;
      game.goldenRemaining = 0;
      game.goldenStreak = 0;
      game.goldenEaten += 1;
      game.goldenTimes.push(game.runTime);
      game.goldenTimes = game.goldenTimes.filter((time) => time >= game.runTime - 15000);
      if (game.goldenTimes.length >= 3) unlock('goldrush');
      if (game.goldenEaten >= 5) unlock('gold5');
      if (!game.boss) game.levelGolden += 1;
      game.goldenCombo = comboAfterGolden(game.goldenCombo);
      unlock('golden');
    }
    if (eats.special) {
      game.specialFood = null;
      game.specialRemaining = 0;
      game.specialStreak = 0;
      game.specialEaten += 1;
      if (game.owned.includes('perk_tasty')) {
        game.tastyUsed = true;
        unlock('perktasty');
      }
      if (!game.boss) game.levelSpecial += 1;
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
      if (!game.boss) {
        maybeSpawnGoldenFish();
        maybeSpawnSpecialFood();
      }
    }
    if (!game.boss) growWorld();
    if (game.boss && game.bossEaten > 0 && game.bossEaten % 3 === 0) {
      // Перед рывком босс замирает и злится, а скорость растёт после замаха.
      const nextBoss = startBossWindup(game.boss);
      if (nextBoss !== game.boss) {
        const kind = nextBoss.kind;
        const voice = BOSS_VOICES[kind] || BOSS_VOICES.gray;
        soundBossAlarm(kind, 'windup');
        const bh = nextBoss.segments[0];
        game.floaters.push({
          x: (bh.x + 0.5) * CELL,
          y: (bh.y + 0.5) * CELL - 6,
          life: 0,
          max: 1.0,
          text: voice.windup,
          big: true,
        });
      }
      game.boss = nextBoss;
    }
    const baseRageAt =
      (game.boss && BOSS_DIFFICULTIES[game.boss.difficulty] ? BOSS_DIFFICULTIES[game.boss.difficulty].rageAt : BOSS_RAGE_AT) || BOSS_RAGE_AT;
    const kindOffset = game.boss ? (BOSS_RAGE_OFFSETS[game.boss.kind] || 0) : 0;
    // На поздних уровнях ярость чуть мягче: начинается на одну рыбку позже.
    const levelOffset = game.level >= 15 ? 1 : 0;
    const rageAt = Math.max(1, Math.min(BOSS_WIN_AT - 1, baseRageAt + kindOffset + levelOffset));
    if (game.boss && game.bossEaten >= rageAt) {
      // Босс 0,5 с мигает и подаёт сигнал, потом плавно ускоряется.
      const raging = startBossRage(game.boss);
      if (raging !== game.boss) {
        const kind = raging.kind;
        const voice = BOSS_VOICES[kind] || BOSS_VOICES.gray;
        soundBossAlarm(kind, 'rage');
        const bh = raging.segments[0];
        game.floaters.push({
          x: (bh.x + 0.5) * CELL,
          y: (bh.y + 0.5) * CELL - 6,
          life: 0,
          max: 1.2,
          text: voice.rage,
          big: true,
        });
      }
      // Хулиган при ярости бросает коробку — ещё одна угроза на поле.
      if (raging !== game.boss && raging.kind === 'bully') {
        const box = dropBossBox(raging, {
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
        if (box) {
          game.obstacles.push(box);
          spawnBurst(box.x, box.y, false);
        }
      }
      game.boss = raging;
    }
    if (!game.food) game.food = spawnFood();

    spawnBurst(nx, ny, eats.golden);
    game.floaters.push({
      x: (nx + 0.5) * CELL,
      y: (ny + 0.5) * CELL - 6,
      life: 0,
      max: eats.golden ? 1.05 : 0.85,
      text: `+${points * scoreMult}`,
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
    if (game.eaten >= 50) unlock('eaten50');
    if (game.score >= 200) unlock('score200');
    if (game.segments.length > game.records.longest) {
      game.records.longest = game.segments.length;
    }
    if (game.eaten > game.records.mostEaten) {
      game.records.mostEaten = game.eaten;
    }
    saveRecords(game.records);

    if (game.boss && game.bossEaten >= BOSS_WIN_AT) {
      winBossFight();
      updateUI();
      persistRun();
      return;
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

export function inputDir(dir) {
  if (game.state !== 'running') return;
  game.turnQueue = queueDirection(game.turnQueue, game.direction, dir);
}
