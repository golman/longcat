import {
  BOSS_DIFFICULTIES,
  BOSS_KINDS,
  BOSS_MEDALS,
  BOSS_MEDAL_LEVELS,
  BOSS_RAGE_AT,
  BOSS_RAGE_OFFSETS,
  BOSS_WIN_AT,
  FIELD_FRAMES,
  MODES,
  SPEED_WORDS,
} from './config.js';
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
  dailyText.textContent = game.dailyTask.text;
  dailyStatus.textContent = game.dailyDone ? 'Готово!' : 'В процессе';
  dailyProgress.textContent = game.dailyDone
    ? 'Засчитано сегодня'
    : `${value} / ${game.dailyTask.target}`;
  dailyCard.classList.toggle('is-done', game.dailyDone);
  const streak = currentStreak(game.streak, todayKey());
  const nextReward = streak > 0 ? nextStreakReward(streak, game.streakClaimed) : null;
  const rewardHint = nextReward ? ` · награда через ${nextReward.days - streak} дн.` : '';
  dailyStreak.textContent = `Серия: ${streak} ${daysWord(streak)}${rewardHint}`;
  dailyStreak.classList.toggle('is-active', streak > 0);
}

export function updateLevelUI() {
  if (game.boss) {
    // Во время боя цель уровня ждёт, а на карточке — цель боя с боссом.
    const kind = BOSS_KINDS.find((b) => b.id === game.boss.kind) || BOSS_KINDS[0];
    const eaten = Math.max(0, Math.floor(Number(game.bossEaten) || 0));
    levelTitle.textContent = `Босс: ${kind.name}`;
    levelStatus.textContent = 'Бой';
    levelText.textContent = `Съешь ${BOSS_WIN_AT} рыбок и не врезайся в босса.`;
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
  levelTitle.textContent = `Уровень ${game.level}`;
  levelText.textContent = goal.text;
  levelStatus.textContent = 'Цель';
  if (goal.type === 'maze') {
    levelProgressEl.textContent = !game.maze
      ? 'Лабиринт'
      : game.maze.opened
        ? 'Ворота открыты — проходи!'
        : 'Съешь рыбку — ворота откроются';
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
  speedText.textContent = SPEED_WORDS[level - 1];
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
          `${BOSS_MEDALS[kind.id]?.name || kind.name} (${(BOSS_MEDAL_LEVELS[medalMap[kind.id]] || '').toLowerCase()})`,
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
    recBossDaily.textContent = dailyKind ? dailyKind.name : '—';
  }
  if (bossHud) {
    const showHud = Boolean(game.boss) && game.state === 'running';
    bossHud.hidden = !showHud;
    if (showHud) {
      const kind = BOSS_KINDS.find((b) => b.id === game.boss.kind) || BOSS_KINDS[0];
      const eaten = Math.min(BOSS_WIN_AT, Math.max(0, Math.floor(Number(game.bossEaten) || 0)));
      const dist = bossDistance(game.boss, game.segments);
      if (bossHudTitle) bossHudTitle.textContent = kind.name;
      const stage2 = game.boss.stage >= 2;
      if (game.boss.rage > 0) bossHudStatus.textContent = stage2 ? 'Ярость! · стадия 2' : 'Ярость!';
      else bossHudStatus.textContent = stage2 ? 'Стадия 2' : 'Спокоен';
      const diff = BOSS_DIFFICULTIES[game.boss.difficulty] || BOSS_DIFFICULTIES.normal;
      const baseRageAt = diff.rageAt || BOSS_RAGE_AT;
      const kindOffset = BOSS_RAGE_OFFSETS[game.boss.kind] || 0;
      const levelOffset = game.level >= 15 ? 1 : 0;
      const rageAt = Math.max(1, Math.min(BOSS_WIN_AT - 1, baseRageAt + kindOffset + levelOffset));
      const rageHint =
        game.boss.rage > 0
          ? 'Ярость!'
          : eaten < rageAt
            ? `До ярости: ${rageAt - eaten}`
            : 'Ярость скоро';
      bossHudText.textContent = `Рыбок: ${eaten} / ${BOSS_WIN_AT} · Дистанция: ${Number.isFinite(dist) ? dist : '—'} кл · ${rageHint}`;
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
