/* ============================================================
   Longcat Snake — жизненный цикл забега
   ============================================================ */

import { BASE_INTERVAL, BOSS_KINDS, CELL, DIRS, FIELDS, GHOST_TIME_MS, MODES } from './config.js';
import { applyFieldSpec, game } from './state.js';
import { announceBoss } from './game-boss.js';
import { beginLevel } from './game-levels.js';
import { spawnFood, spawnGoldenFish, startGoldenFish } from './game-food.js';
import { createRng } from './rng.js';
import { hideBossBanner, updateDailyUI, updateUI } from './ui.js';
import {
  addRunToHistory,
  bossEffortBonus,
  bossRecordBonus,
  bossRewards,
  coinsForRun,
  comboAfterFishMiss,
  claimStreakRewards,
  comboAfterGoldenMiss,
  currentStreak,
  dailyRunSeed,
  goldenSpawnRules,
  nextStreak,
  snapshotRun,
  stepInterval,
} from './rules.js';
import {
  clearSavedRun,
  saveBossBests,
  saveCoins,
  saveDailyDone,
  saveField,
  saveHistory,
  saveMode,
  saveRecords,
  saveSavedRun,
  saveStreak,
  saveStreakClaimed,
  todayKey,
} from './storage.js';
import {
  duckMusic,
  soundCoins,
  soundCrash,
  soundDaily,
  soundPause,
  soundRecord,
  soundResume,
  soundShield,
  soundStart,
  soundTimeUp,
  soundWin,
  startMusic,
  stopMusic,
} from './audio.js';
import { recordEvent } from './telemetry.js';
import { showOverlay, hideOverlay } from './overlay-ui.js';
import { canvasWrap, pauseBtn } from './dom.js';
import { setupCanvas } from './canvas-setup.js';
import { showCoachTip, hideCoachTip } from './coach.js';
import { checkShopAchievements, unlock } from './achievements-ui.js';
import { renderHistory, renderLeaderboard } from './history-ui.js';
export function maybeSpawnGoldenFish() {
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
  const dist =
    g.bossMinDistance === null || g.bossMinDistance === undefined ? '—' : `${g.bossMinDistance} кл`;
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
    ? {
        gate: { ...saved.maze.gate },
        passage: { ...saved.maze.passage },
        opened: saved.maze.opened,
      }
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
  game.frozenAlpha = Math.max(
    0,
    Math.min(1, game.acc / stepInterval(game.interval, game.slowRemaining)),
  );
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
    const rewards = bossRewards({
      won: false,
      touched: game.bossTouched,
      runTimeMs: game.bossTimeMs,
    });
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
