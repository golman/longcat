import { BOSS_WIN_COINS, COINS_PER_POINT, COINS_RUN_BASE, GOLD_CHANCE, GOLD_GUARANTEE, GOLD_LIFETIME, GOLD_LURE_CHANCE, GOLD_LURE_GUARANTEE, GOLD_LURE_LIFETIME_MULT, GOLD_LURE_MIN_EATEN, GOLD_MIN_EATEN } from '../config.js';

export function coinsForRun(score = 0) {
  const safe = Number.isFinite(score) ? Math.max(0, score) : 0;
  return Math.max(1, Math.floor(COINS_RUN_BASE + safe * COINS_PER_POINT));
}

/** Бонус монет за победу в режиме «Босс». */
export function bossWinBonus(mode = null, won = false) {
  return mode === 'boss' && won ? BOSS_WIN_COINS : 0;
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