import {
  BOSS_EFFORT_AT,
  BOSS_EFFORT_COINS,
  BOSS_NO_HIT_COINS,
  BOSS_RECORD_COINS,
  BOSS_TIME_COIN_PER_SEC,
  BOSS_TIME_MAX_COINS,
  BOSS_TIME_PAR_MS,
  BOSS_WIN_COINS,
  COINS_PER_POINT,
  COINS_RUN_BASE,
  GOLD_CHANCE,
  GOLD_GUARANTEE,
  GOLD_LIFETIME,
  GOLD_LURE_CHANCE,
  GOLD_LURE_GUARANTEE,
  GOLD_LURE_LIFETIME_MULT,
  GOLD_LURE_MIN_EATEN,
  GOLD_MIN_EATEN,
  SPECIAL_CHANCE,
  SPECIAL_GUARANTEE,
  SPECIAL_LIFETIME,
  SPECIAL_MIN_EATEN,
  SPECIAL_TASTY_CHANCE,
  SPECIAL_TASTY_GUARANTEE,
  SPECIAL_TASTY_LIFETIME_MULT,
  SPECIAL_TASTY_MIN_EATEN,
} from '../config.js';

export function coinsForRun(score = 0) {
  const safe = Number.isFinite(score) ? Math.max(0, score) : 0;
  return Math.max(1, Math.floor(COINS_RUN_BASE + safe * COINS_PER_POINT));
}

/** Бонус монет за победу в бою с боссом. */
export function bossWinBonus(won = false) {
  return won ? BOSS_WIN_COINS : 0;
}

/** Бонус за чистую победу: ни разу не коснулся босса. */
export function bossNoHitBonus(won = false, touched = false) {
  return won && !touched ? BOSS_NO_HIT_COINS : 0;
}

/** Бонус за оставшееся время: монеты за каждую полную секунду до нормы 35 с. */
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
export function bossRewards({ won = false, touched = false, runTimeMs = 0, repeat = false } = {}) {
  if (!won) return { win: 0, noHit: 0, time: 0, total: 0 };
  const win = BOSS_WIN_COINS;
  // Повторный бой с тем же видом в забеге: только базовые монеты за победу.
  const noHit = repeat ? 0 : bossNoHitBonus(won, touched);
  const time = repeat ? 0 : bossTimeBonus(runTimeMs);
  return { win, noHit, time, total: win + noHit + time };
}

const BOSS_REWARD_LABELS = {
  ru: {
    win: 'победа',
    noHit: 'без касаний',
    time: 'за время боя',
    record: 'рекорд вида',
    effort: 'за старание',
  },
  en: {
    win: 'win',
    noHit: 'no touches',
    time: 'fight time',
    record: 'kind record',
    effort: 'effort',
  },
};

/** Разбор наград за бой по статьям: победа, чистая победа, время, рекорд, старание. */
export function bossRewardParts(rewards = {}, lang = 'ru') {
  const source = rewards && typeof rewards === 'object' ? rewards : {};
  const labels = BOSS_REWARD_LABELS[lang] || BOSS_REWARD_LABELS.ru;
  const parts = [];
  const add = (value, text) => {
    const num = Math.max(0, Math.floor(Number(value) || 0));
    if (num > 0) parts.push(`${text} +${num}`);
  };
  add(source.win, labels.win);
  add(source.noHit, labels.noHit);
  add(source.time, labels.time);
  add(source.record, labels.record);
  add(source.effort, labels.effort);
  return parts;
}

/** Бонус за новый рекорд вида босса. */
export function bossRecordBonus(isNew = false) {
  return isNew ? BOSS_RECORD_COINS : 0;
}

/** Утешительный приз: 10+ рыбок в бою с боссом, но победы нет. */
export function bossEffortBonus({ won = false, eaten = 0 } = {}) {
  if (won) return 0;
  return Math.max(0, Math.floor(Number(eaten) || 0)) >= BOSS_EFFORT_AT ? BOSS_EFFORT_COINS : 0;
}

/** Значок вида: золото за победу без касаний, серебро за победу с касаниями. */
export function bossMedalLevel(touched = false) {
  return touched ? 'silver' : 'gold';
}

/** Уровень значка выше прежнего: null < silver < gold. */
export function isMedalUpgrade(prev = null, next = null) {
  const rank = (level) => (level === 'gold' ? 2 : level === 'silver' ? 1 : 0);
  return rank(next) > rank(prev);
}

export function hasGoldenLure(owned = []) {
  return owned.includes('golden_lure');
}

export function goldenLifetime(owned = []) {
  return hasGoldenLure(owned) ? GOLD_LIFETIME * GOLD_LURE_LIFETIME_MULT : GOLD_LIFETIME;
}

export function hasTasty(owned = []) {
  return owned.includes('perk_tasty');
}

export function tastyLifetime(owned = []) {
  return hasTasty(owned)
    ? Math.round(SPECIAL_LIFETIME * SPECIAL_TASTY_LIFETIME_MULT)
    : SPECIAL_LIFETIME;
}

export function tastySpawnRules(owned = []) {
  if (hasTasty(owned)) {
    return {
      minEaten: SPECIAL_TASTY_MIN_EATEN,
      chance: SPECIAL_TASTY_CHANCE,
      guarantee: SPECIAL_TASTY_GUARANTEE,
    };
  }
  return {
    minEaten: SPECIAL_MIN_EATEN,
    chance: SPECIAL_CHANCE,
    guarantee: SPECIAL_GUARANTEE,
  };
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
