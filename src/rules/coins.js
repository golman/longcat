import { BOSS_NO_HIT_COINS, BOSS_TIME_COIN_PER_SEC, BOSS_TIME_MAX_COINS, BOSS_TIME_PAR_MS, BOSS_WIN_COINS, COINS_PER_POINT, COINS_RUN_BASE, GOLD_CHANCE, GOLD_GUARANTEE, GOLD_LIFETIME, GOLD_LURE_CHANCE, GOLD_LURE_GUARANTEE, GOLD_LURE_LIFETIME_MULT, GOLD_LURE_MIN_EATEN, GOLD_MIN_EATEN } from '../config.js';

export function coinsForRun(score = 0) {
  const safe = Number.isFinite(score) ? Math.max(0, score) : 0;
  return Math.max(1, Math.floor(COINS_RUN_BASE + safe * COINS_PER_POINT));
}

/** Бонус монет за победу в режиме «Босс». */
export function bossWinBonus(mode = null, won = false) {
  return mode === 'boss' && won ? BOSS_WIN_COINS : 0;
}

/** Бонус за чистую победу: ни разу не коснулся босса. */
export function bossNoHitBonus(mode = null, won = false, touched = false) {
  return mode === 'boss' && won && !touched ? BOSS_NO_HIT_COINS : 0;
}

/** Бонус за оставшееся время: монеты за каждую полную секунду до нормы 45 с. */
export function bossTimeBonus(
  runTimeMs = 0,
  { parMs = BOSS_TIME_PAR_MS, coinPerSec = BOSS_TIME_COIN_PER_SEC, max = BOSS_TIME_MAX_COINS } = {},
) {
  const spent = Math.max(0, Number(runTimeMs) || 0);
  const left = Math.max(0, parMs - spent);
  if (left <= 0) return 0;
  return Math.min(max, Math.floor(left / 1000) * coinPerSec);
}

/**
 * Все награды за победу над боссом одним набором: победа, чистая победа
 * и оставшееся время. Без победы награды нулевые.
 */
export function bossRewards({ mode = null, won = false, touched = false, runTimeMs = 0 } = {}) {
  if (mode !== 'boss' || !won) return { win: 0, noHit: 0, time: 0, total: 0 };
  const win = BOSS_WIN_COINS;
  const noHit = bossNoHitBonus(mode, won, touched);
  const time = bossTimeBonus(runTimeMs);
  return { win, noHit, time, total: win + noHit + time };
}

export function hasGoldenLure(owned = []) {
  return owned.includes('golden_lure');
}

export function goldenLifetime(owned = []) {
  return hasGoldenLure(owned) ? GOLD_LIFETIME * GOLD_LURE_LIFETIME_MULT : GOLD_LIFETIME;
}

export function goldenSpawnRules(owned = []) {
  if (hasGoldenLure(owned)) {
    return {
      minEaten: GOLD_LURE_MIN_EATEN,
      chance: GOLD_LURE_CHANCE,
      guarantee: GOLD_LURE_GUARANTEE,
    };
  }
  return {
    minEaten: GOLD_MIN_EATEN,
    chance: GOLD_CHANCE,
    guarantee: GOLD_GUARANTEE,
  };
}