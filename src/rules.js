/* ============================================================
   Правила игры: чистые функции без DOM и без побочных эффектов.
   Их проверяют тесты в папке tests/.
   ============================================================ */

/* ---------- Монеты и золотая приманка ---------- */
export {
  coinsForRun,
  bossWinBonus,
  bossNoHitBonus,
  bossTimeBonus,
  bossRewards,
  bossRewardParts,
  bossRecordBonus,
  bossEffortBonus,
  bossMedalLevel,
  isMedalUpgrade,
  hasGoldenLure,
  goldenLifetime,
  goldenSpawnRules,
  hasTasty,
  tastyLifetime,
  tastySpawnRules,
} from './rules/coins.js';

/* ---------- Столкновения ---------- */
export { eatsAt, collisionReason } from './rules/collisions.js';
export {
  freeCells,
  reachableCells,
  isReachable,
  pickFreeCell,
  pickSpawnCell,
  placeObstacles,
  obstacleTarget,
  spawnObstacle,
  placeMaze,
  openGate,
  passedGate,
  removeMazeWalls,
  moverCountTarget,
  spawnMover,
  stepMover,
  spawnBoss,
  bossStepMsForCat,
  stepBoss,
  bossCells,
  bossDistance,
  bossSqueakDelay,
  startBossWindup,
  advanceBossWindup,
  advanceBossRest,
  startBossRage,
  advanceBossRage,
  bossRageStepMs,
  bossTarget,
  bossInterceptCells,
  bossNightVision,
  bossFinalUnlocked,
  bossOfDay,
  dropBossBox,
} from './rules/spawns.js';

/* ---------- Спавн предметов и вещей ---------- */

/* ---------- Вещи появляются по ходу забега ---------- */

/* ---------- Лабиринт из коробок ---------- */

/* ---------- Робот-пылесос: движущаяся помеха ---------- */

/* ---------- Уровни и цели ---------- */
export { levelGoalText, levelGoal, levelProgress, isLevelComplete } from './rules/levels.js';

/* ---------- Буфер поворотов ---------- */
export { queueDirection, takeQueuedTurn, shieldEscape } from './rules/turns.js';

/* ---------- Очки и комбо ---------- */
export {
  goldenComboMultiplier,
  comboAfterGolden,
  comboAfterGoldenMiss,
  fishComboMultiplier,
  comboAfterFish,
  comboAfterFishMiss,
  eatReward,
} from './rules/combos.js';

/* ---------- Скорость ---------- */
export { intervalAfterEat, stepInterval, speedLevel } from './rules/speed.js';

/* ---------- Задача дня ---------- */
export { dailyRunSeed, pickDailyTask, dailyValueFor, isDailyComplete } from './rules/daily.js';

/* ---------- Сезонная тема ---------- */
export { seasonOf, boardPalette } from './rules/season.js';

/* ---------- Серия дней ---------- */
export {
  previousDayKey,
  nextStreak,
  currentStreak,
  daysWord,
  claimStreakRewards,
  nextStreakReward,
} from './rules/streak.js';

/* ---------- История забегов ---------- */
export { addRunToHistory } from './rules/history.js';

/* ---------- Расцветка и узор ---------- */
export { characterColors, patternMarks, pandaSections, pandaSpots } from './rules/appearance.js';

/* ---------- Лапы ---------- */
export { legAnchors } from './rules/legs.js';

/* ---------- Бантик кота ---------- */
export { hasBow } from './rules/bow.js';

/* ---------- Рамка поля ---------- */
export { fieldFrameEffect } from './rules/frame.js';

/* ---------- Незавершённый забег ---------- */
export { snapshotRun, sanitizeSavedRun } from './rules/saved-run.js';

/* ---------- Прогресс достижений ---------- */
export { achievementProgress, formatRunDate } from './rules/achievements.js';
