import {
  BOSS_DIFFICULTIES,
  BOSS_KINDS,
  BOSS_MEDALS,
  BOSS_RAGE_AT,
  BOSS_RAGE_OFFSETS,
  BOSS_WIN_AT,
  FIELD_FRAMES,
  MODES,
} from './config.js';
import { t, getLang, loc, cellUnit, medalLevelName } from './i18n.js';
import { fieldFrameEffect, nextStreakReward } from './rules.js';
import { game } from './state.js';
import {
  bossDistance,
  bossOfDay,
  dailyValueFor,
  currentStreak,
  daysWord,
  levelGoal,
  levelProgress,
  isLevelComplete,
  speedLevel,
  isDailyComplete,
} from './rules.js';
import { todayKey } from './storage.js';

const timerStat = document.getElementById('timerStat');
const timerEl = document.getElementById('timerEl');
const statsEl = document.getElementById('statsEl');
const dailyText = document.getElementById('dailyText');
const dailyStatus = document.getElementById('dailyStatus');
const dailyProgress = document.getElementById('dailyProgress');
const dailyCard = document.getElementById('dailyCard');
const dailyStreak = document.getElementById('dailyStreak');

const scoreEl = document.getElementById('scoreEl');
const doubleBadge = document.getElementById('doubleBadge');
const canvasWrap = document.getElementById('canvasWrap');
const stageFrame = document.getElementById('stageFrame');
const shopCoins = document.getElementById('shopCoins');
const bestEl = document.getElementById('bestEl');
const lengthEl = document.getElementById('lengthEl');
const speedBars = [...document.querySelectorAll('#speedBars i')];
const speedText = document.getElementById('speedText');
const levelTitle = document.getElementById('levelTitle');
const levelText = document.getElementById('levelText');
const levelStatus = document.getElementById('levelStatus');
const levelProgressEl = document.getElementById('levelProgress');
const levelCard = document.getElementById('levelCard');
const recClassic = document.getElementById('recClassic');
const recRelax = document.getElementById('recRelax');
const recTimed = document.getElementById('recTimed');
const recLongest = document.getElementById('recLongest');
const recEaten = document.getElementById('recEaten');
const recBossMedals = document.getElementById('recBossMedals');
const recBossGray = document.getElementById('recBossGray');
const recBossKing = document.getElementById('recBossKing');
const recBossBully = document.getElementById('recBossBully');
const recBossNight = document.getElementById('recBossNight');
const recBossFinal = document.getElementById('recBossFinal');
const recBossDaily = document.getElementById('recBossDaily');
const bossHud = document.getElementById('bossHud');
const bossHudTitle = document.getElementById('bossHudTitle');
const bossHudStatus = document.getElementById('bossHudStatus');
const bossHudText = document.getElementById('bossHudText');
const ghostBtn = document.getElementById('ghostBtn');
const bossBanner = document.getElementById('bossBanner');
const bossBannerTitle = document.getElementById('bossBannerTitle');
const bossBannerText = document.getElementById('bossBannerText');
let bossBannerTimer = null;

/** Показывает короткий баннер победы над боссом и сам прячет его через паузу. */
export function showBossBanner(title, text, duration = 5600) {
  if (!bossBanner) return;
  clearTimeout(bossBannerTimer);
  if (bossBannerTitle) bossBannerTitle.textContent = title;
  if (bossBannerText) bossBannerText.textContent = text;
  bossBanner.hidden = false;
  bossBanner.classList.remove('is-visible');
  void bossBanner.offsetWidth;
  bossBanner.classList.add('is-visible');
  bossBannerTimer = setTimeout(() => {
    bossBanner.hidden = true;
    bossBanner.classList.remove('is-visible');
    bossBannerTimer = null;
  }, duration);
}

/** Прячет баннер боя: перед новым боем, в конце забега и при новом старте. */
export function hideBossBanner() {
  clearTimeout(bossBannerTimer);
  bossBannerTimer = null;
  if (!bossBanner) return;
  bossBanner.hidden = true;
  bossBanner.classList.remove('is-visible');
}

// Hooks for game-logic side effects that live in main.js.
export const uiHooks = {
  completeDaily: null,
  checkLevel: null,
  bumpBest: null,
  updateAchievements: null,
};

export function updateTimerUI() {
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

export function dailyValue() {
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

export function updateDailyUI() {
  const value = Math.min(game.dailyTask.target, dailyValue());
  dailyText.textContent = loc(game.dailyTask, 'text');
  dailyStatus.textContent = game.dailyDone ? t('done') : t('inProgress');
  dailyProgress.textContent = game.dailyDone
    ? t('dailyDone')
    : `${value} / ${game.dailyTask.target}`;
  dailyCard.classList.toggle('is-done', game.dailyDone);
  const streak = currentStreak(game.streak, todayKey());
  const nextReward = streak > 0 ? nextStreakReward(streak, game.streakClaimed) : null;
  const rewardHint = nextReward ? t('streakRewardHint', { n: nextReward.days - streak }) : '';
  dailyStreak.textContent =
    t('streakLine', { n: streak, word: daysWord(streak, getLang()) }) + rewardHint;
  dailyStreak.classList.toggle('is-active', streak > 0);
}

export function updateLevelUI() {
  if (game.boss) {
    // Во время боя цель уровня ждёт, а на карточке — цель боя с боссом.
    const kind = BOSS_KINDS.find((b) => b.id === game.boss.kind) || BOSS_KINDS[0];
    const eaten = Math.max(0, Math.floor(Number(game.bossEaten) || 0));
    levelTitle.textContent = t('bossCardTitle', { name: loc(kind, 'name') });
    levelStatus.textContent = t('bossFight');
    levelText.textContent = t('bossCardGoal', { n: BOSS_WIN_AT });
    levelProgressEl.textContent = `${Math.min(BOSS_WIN_AT, eaten)} / ${BOSS_WIN_AT}`;
    levelCard.classList.toggle('is-done', eaten >= BOSS_WIN_AT);
    return;
  }
  const goal = levelGoal(game.level);
  const value = levelProgress(goal, {
    levelFish: game.levelFish,
    levelGolden: game.levelGolden,
    levelSpecial: game.levelSpecial,
    mazePassed: game.mazePassed,
  });
  levelTitle.textContent = t('levelTitle', { n: game.level });
  levelText.textContent = loc(goal, 'text');
  levelStatus.textContent = t('goal');
  if (goal.type === 'maze') {
    levelProgressEl.textContent = !game.maze
      ? t('mazeDefault')
      : game.maze.opened
        ? t('mazeOpen')
        : t('mazeClosed');
  } else {
    levelProgressEl.textContent = `${Math.min(goal.target, value)} / ${goal.target}`;
  }
  levelCard.classList.toggle('is-done', isLevelComplete(goal, value));
}

export function updateUI() {
  if (game.state === 'running') {
    if (!game.dailyDone && isDailyComplete(game.dailyTask, dailyValue())) uiHooks.completeDaily?.();
    uiHooks.checkLevel?.();
    uiHooks.bumpBest?.();
  }
  scoreEl.textContent = String(game.score);
  bestEl.textContent = String(game.best);
  lengthEl.textContent = String(game.segments.length);
  const level = speedLevel(game.interval);
  speedBars.forEach((bar, index) => bar.classList.toggle('is-on', index < level));
  speedText.textContent = t(`speedWord${level}`);
  updateTimerUI();
  recClassic.textContent = String(game.bests.classic);
  recRelax.textContent = String(game.bests.relax);
  recTimed.textContent = String(game.bests.timed);
  recLongest.textContent = String(game.records.longest);
  recEaten.textContent = String(game.records.mostEaten);
  const normalKinds = BOSS_KINDS.filter((kind) => !kind.final);
  const medalMap =
    game.bossMedals && typeof game.bossMedals === 'object' && !Array.isArray(game.bossMedals)
      ? game.bossMedals
      : {};
  if (recBossMedals) {
    const earned = normalKinds.filter(
      (kind) => medalMap[kind.id] === 'silver' || medalMap[kind.id] === 'gold',
    );
    recBossMedals.textContent = `${earned.length} / ${normalKinds.length}`;
    recBossMedals.title = earned
      .map(
        (kind) =>
          `${loc(BOSS_MEDALS[kind.id], 'name') || loc(kind, 'name')} (${medalLevelName(medalMap[kind.id])})`,
      )
      .join(', ');
  }
  const bossBests = game.bossBests || {};
  if (recBossGray) recBossGray.textContent = String(Number(bossBests.gray) || 0);
  if (recBossKing) recBossKing.textContent = String(Number(bossBests.king) || 0);
  if (recBossBully) recBossBully.textContent = String(Number(bossBests.bully) || 0);
  if (recBossNight) recBossNight.textContent = String(Number(bossBests.night) || 0);
  if (recBossFinal) recBossFinal.textContent = String(Number(bossBests.bossking) || 0);
  if (recBossDaily) {
    const dailyKind = BOSS_KINDS.find((kind) => kind.id === bossOfDay(todayKey()));
    recBossDaily.textContent = dailyKind ? loc(dailyKind, 'name') : '—';
  }
  if (bossHud) {
    const showHud = Boolean(game.boss) && game.state === 'running';
    bossHud.hidden = !showHud;
    if (showHud) {
      const kind = BOSS_KINDS.find((b) => b.id === game.boss.kind) || BOSS_KINDS[0];
      const eaten = Math.min(BOSS_WIN_AT, Math.max(0, Math.floor(Number(game.bossEaten) || 0)));
      const dist = bossDistance(game.boss, game.segments);
      if (bossHudTitle) bossHudTitle.textContent = loc(kind, 'name');
      const stage2 = game.boss.stage >= 2;
      if (game.boss.rage > 0)
        bossHudStatus.textContent = stage2 ? t('bossRageStage2') : t('bossRage');
      else bossHudStatus.textContent = stage2 ? t('bossStage2') : t('bossCalm');
      const diff = BOSS_DIFFICULTIES[game.boss.difficulty] || BOSS_DIFFICULTIES.normal;
      const baseRageAt = diff.rageAt || BOSS_RAGE_AT;
      const kindOffset = BOSS_RAGE_OFFSETS[game.boss.kind] || 0;
      const levelOffset = game.level >= 15 ? 1 : 0;
      const rageAt = Math.max(1, Math.min(BOSS_WIN_AT - 1, baseRageAt + kindOffset + levelOffset));
      const rageHint =
        game.boss.rage > 0
          ? t('bossRage')
          : eaten < rageAt
            ? t('bossRageIn', { n: rageAt - eaten })
            : t('bossRageSoon');
      const distText = `${Number.isFinite(dist) ? dist : '—'} ${cellUnit(dist)}`;
      bossHudText.textContent = t('bossHudLine', {
        eaten,
        need: BOSS_WIN_AT,
        dist: distText,
        rage: rageHint,
      });
    }
  }
  if (ghostBtn) {
    const showGhost =
      game.state === 'running' &&
      game.owned.includes('perk_ghost') &&
      (game.ghostReady || game.ghostLeft > 0);
    ghostBtn.hidden = !showGhost;
    ghostBtn.classList.toggle('is-active', game.ghostLeft > 0);
    ghostBtn.disabled = game.ghostLeft > 0 || !game.ghostReady;
  }
  if (doubleBadge) {
    const activeRun = game.state === 'running' || game.state === 'paused';
    doubleBadge.hidden = !(activeRun && game.owned.includes('double_points'));
  }
  if (canvasWrap) {
    const frameEffect = fieldFrameEffect(game);
    for (const name of ['ghost', 'shield', 'steady', 'lure', 'tasty', 'double']) {
      canvasWrap.classList.toggle(`fx-${name}`, frameEffect === name);
    }
  }
  if (stageFrame) {
    for (const [id, frame] of Object.entries(FIELD_FRAMES)) {
      stageFrame.classList.toggle(frame.className, game.activeFrame === id);
    }
  }
  updateDailyUI();
  updateLevelUI();
  if (shopCoins) shopCoins.textContent = String(game.coins);
  uiHooks.updateAchievements?.();
}
