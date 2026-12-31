/* ============================================================
   Longcat Snake — бой с боссом
   ============================================================ */

import {
  BOSS_FINAL_ID,
  BOSS_KINDS,
  BOSS_MEDALS,
  BOSS_VOICES,
  BOSS_WIN_AT,
  CELL,
} from './config.js';
import { game } from './state.js';
import {
  bossDistance,
  bossFinalUnlocked,
  bossMedalLevel,
  bossOfDay,
  bossRecordBonus,
  bossRewardParts,
  bossRewards,
  isMedalUpgrade,
  spawnBoss,
} from './rules.js';
import { saveBossBests, saveBossMedals, saveCoins, todayKey } from './storage.js';
import { hideBossBanner, showBossBanner } from './ui.js';
import { showCoachMessage } from './coach.js';
import { unlock, checkShopAchievements } from './achievements-ui.js';
import { soundBossMedal, soundBossWin, soundCoins } from './audio.js';
import { recordEvent } from './telemetry.js';
import { beginLevel } from './game-levels.js';
import { t, getLang, loc, formatSeconds, cellUnit, medalLevelName } from './i18n.js';

export function startBossFight() {
  hideBossBanner();
  game.obstacles = [];
  game.movers = [];
  game.maze = null;
  game.mazePassed = false;
  game.goldenFish = null;
  game.goldenRemaining = 0;
  game.goldenStreak = 0;
  game.specialFood = null;
  game.specialRemaining = 0;
  game.specialStreak = 0;
  game.bossSqueakAcc = 0;
  game.bossEaten = 0;
  game.bossScore = 0;
  game.bossTimeMs = 0;
  game.bossWon = false;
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
  game.bossFights += 1;
  game.levelHits = 0;
  // Финальный босс открыт после всех четырёх видов. Чтобы он не занимал все бои,
  // чередуем его с обычными видами: финальный — каждый второй бой.
  let forcedKind = null;
  if (bossFinalUnlocked(game.bossMedals)) {
    forcedKind = game.bossFights % 2 === 1 ? BOSS_FINAL_ID : null;
  } else if (game.bossDailyPref) {
    forcedKind = bossOfDay(todayKey());
  }
  game.boss = spawnBoss({
    cols: game.cols,
    rows: game.rows,
    segments: game.segments,
    obstacles: game.obstacles,
    movers: game.movers,
    food: game.food,
    goldenFish: game.goldenFish,
    specialFood: game.specialFood,
    direction: game.direction,
    forcedKind,
    difficulty: game.bossDifficulty,
    catInterval: game.interval,
    random: game.rng,
  });
  if (!game.boss) return false;
  game.bossMinDistance = bossDistance(game.boss, game.segments);
  announceBoss();
  return true;
}

/** Победа в бою с боссом: награды и значок, забег идёт дальше. */
export function winBossFight() {
  if (!game.boss) return;
  game.bossWon = true;
  const kind = game.boss.kind;
  const prevBest = Number(game.bossBests[kind]) || 0;
  game.bossBestKind = kind;
  // Рекорд вида считается по очкам, набранным в бою, а не за весь забег.
  game.bossBestNew = game.bossScore > prevBest && game.bossScore > 0;
  if (game.bossBestNew) {
    game.bossBests = { ...game.bossBests, [kind]: game.bossScore };
    saveBossBests(game.bossBests);
  }
  // Награды за победу: победа, чистая победа, время боя и рекорд вида.
  // Повторный бой с тем же видом в забеге даёт только базовые монеты.
  const kindForReward = game.boss.kind;
  const repeatFight = game.bossFoughtKinds.includes(kindForReward);
  const rewards = bossRewards({
    won: true,
    touched: game.bossTouched,
    runTimeMs: game.bossTimeMs,
    repeat: repeatFight,
  });
  rewards.record = bossRecordBonus(game.bossBestNew);
  rewards.effort = 0;
  rewards.total += rewards.record;
  if (!game.bossFoughtKinds.includes(kindForReward)) game.bossFoughtKinds.push(kindForReward);
  game.bossRewards = rewards;
  game.bossMedal = kind;
  game.bossMedalLevel = null;
  game.bossMedalNew = false;
  game.bossMedalUpgrade = false;
  if (BOSS_MEDALS[kind]) {
    const level = bossMedalLevel(game.bossTouched);
    game.bossMedalLevel = level;
    const prev = game.bossMedals[kind] || null;
    if (isMedalUpgrade(prev, level)) {
      game.bossMedals = { ...game.bossMedals, [kind]: level };
      game.bossMedalNew = !prev;
      game.bossMedalUpgrade = Boolean(prev);
      saveBossMedals(game.bossMedals);
      soundBossMedal();
    }
  }
  game.coins += rewards.total;
  game.bossWins += 1;
  saveCoins(game.coins);
  // Бой окончен — босс уходит, забег продолжается со следующего уровня.
  game.boss = null;
  game.bossSqueakAcc = 0;
  unlock('boss');
  if (kind === BOSS_FINAL_ID) unlock('bossking');
  if (Object.values(game.bossMedals).includes('gold')) unlock('bossgold');
  if (Object.keys(BOSS_MEDALS).every((kind) => game.bossMedals[kind])) unlock('bossmedals');
  if (Object.keys(BOSS_MEDALS).every((kind) => game.bossMedals[kind] === 'gold')) unlock('fullset');
  const defeatedKinds = BOSS_KINDS.filter((k) =>
    k.final ? Number((game.bossBests || {}).bossking) > 0 : Boolean(game.bossMedals[k.id]),
  ).length;
  if (defeatedKinds >= BOSS_KINDS.length) unlock('allbosses');
  checkShopAchievements();
  soundBossWin();
  soundCoins();
  recordEvent('boss_win', {
    kind,
    level: game.level,
    score: game.score,
    fightScore: game.bossScore,
    fightTimeMs: Math.round(game.bossTimeMs),
    touched: game.bossTouched,
    rewards: rewards.total,
  });
  // Короткий баннер с разбором наград и статистикой боя, без остановки забега.
  const dist =
    game.bossMinDistance === null || game.bossMinDistance === undefined
      ? '—'
      : `${game.bossMinDistance}`;
  const unit = cellUnit(game.bossMinDistance);
  const rage = formatSeconds(game.bossRageMs);
  let medalInfo = '';
  if (BOSS_MEDALS[kind] && game.bossMedalLevel) {
    const medalName = loc(BOSS_MEDALS[kind], 'name');
    const levelName = medalLevelName(game.bossMedalLevel);
    if (game.bossMedalNew)
      medalInfo = t('bossBannerNewMedal', { name: medalName, level: levelName });
    else if (game.bossMedalUpgrade)
      medalInfo = t('bossBannerUpMedal', { name: medalName, level: levelName });
    else medalInfo = t('bossBannerMedal', { name: medalName, level: levelName });
  }
  showBossBanner(
    t('bossDefeatedTitle', { coins: rewards.total }),
    t('bossBannerLine', {
      parts: bossRewardParts(rewards, getLang()).join(' · '),
      medal: medalInfo,
      dist,
      unit,
      rage,
      score: game.bossScore,
    }),
  );
  beginLevel();
  const head = game.segments[0];
  const voice = BOSS_VOICES[kind] || BOSS_VOICES.gray;
  game.floaters.push({
    x: (head.x + 0.5) * CELL,
    y: (head.y + 0.5) * CELL - 46,
    life: 0,
    max: 2.2,
    text: t('bossDefeated'),
    big: true,
  });
  game.floaters.push({
    x: (head.x + 0.5) * CELL,
    y: (head.y + 0.5) * CELL - 20,
    life: 0,
    max: 1.8,
    text: t('bossCoinFloater', { n: rewards.total }),
    big: false,
  });
  if (!game.maze)
    showCoachMessage(`${loc(voice, 'defeat')} ${t('bossCoinFloater', { n: rewards.total })}.`);
}

/** Имя босса, его реплика и напоминание о цели в начале боя. */
export function announceBoss() {
  if (!game.boss) return;
  const kind = BOSS_KINDS.find((b) => b.id === game.boss.kind) || BOSS_KINDS[0];
  const voice = BOSS_VOICES[kind.id] || BOSS_VOICES.gray;
  const prefix = kind.final ? t('bossAnnounceFinal') : t('bossAnnouncePrefix');
  const name = loc(kind, 'name');
  showCoachMessage(
    t('bossAnnounceCoach', {
      prefix,
      name,
      start: loc(voice, 'start'),
      n: BOSS_WIN_AT,
    }),
  );
  showBossBanner(t('bossTitle', { name }), loc(voice, 'start'));
  const head = game.segments[0];
  game.floaters.push({
    x: (head.x + 0.5) * CELL,
    y: (head.y + 0.5) * CELL - 46,
    life: 0,
    max: 2.2,
    text: t('bossTitle', { name }),
    big: true,
  });
}
