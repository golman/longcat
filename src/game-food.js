/* ============================================================
   Longcat Snake — спавн рыбок, лакомств и золотой рыбки
   ============================================================ */

import { CELL, SPECIAL_TYPES } from './config.js';
import { game } from './state.js';
import {
  comboAfterFishMiss,
  goldenLifetime,
  hasGoldenLure,
  hasTasty,
  pickSpawnCell,
  tastyLifetime,
  tastySpawnRules,
} from './rules.js';
import { soundGoldenAppear, soundSpecialAppear } from './audio.js';
import { showCoachTip } from './coach.js';
import { spawnBurst, spawnFadeSparkles } from './render-effects.js';
import { t } from './i18n.js';

export function spawnFood() {
  return pickSpawnCell(
    {
      cols: game.cols,
      rows: game.rows,
      segments: game.segments,
      obstacles: game.obstacles,
      movers: game.movers,
      goldenFish: game.goldenFish,
      specialFood: game.specialFood,
      boss: game.boss,
    },
    game.rng,
  );
}

export function spawnGoldenFish() {
  return pickSpawnCell(
    {
      cols: game.cols,
      rows: game.rows,
      segments: game.segments,
      obstacles: game.obstacles,
      movers: game.movers,
      food: game.food,
      specialFood: game.specialFood,
      boss: game.boss,
    },
    game.rng,
  );
}

export function spawnSpecialFood() {
  const cell = pickSpawnCell(
    {
      cols: game.cols,
      rows: game.rows,
      segments: game.segments,
      obstacles: game.obstacles,
      movers: game.movers,
      food: game.food,
      goldenFish: game.goldenFish,
      boss: game.boss,
    },
    game.rng,
  );
  if (!cell) return null;
  const kind = SPECIAL_TYPES[Math.floor(game.rng() * SPECIAL_TYPES.length)];
  return { ...cell, kind };
}

export function maybeSpawnSpecialFood() {
  if (game.specialFood || game.goldenFish) return;
  game.specialStreak += 1;
  const { minEaten, chance, guarantee } = tastySpawnRules(game.owned);
  if (game.eaten < minEaten) return;
  // A random chance each fish, with a guaranteed treat after a few tries.
  if (game.specialStreak < guarantee && game.rng() >= chance) return;
  const spot = spawnSpecialFood();
  if (!spot) return;
  game.specialFood = spot;
  game.specialRemaining = tastyLifetime(game.owned);
  game.specialStreak = 0;
  soundSpecialAppear();
  if (hasTasty(game.owned)) {
    game.floaters.push({
      x: (spot.x + 0.5) * CELL,
      y: (spot.y + 0.5) * CELL - 22,
      life: 0,
      max: 1.4,
      text: t('tastyFloater'),
      big: false,
    });
  }
  if (spot.kind === 'shield') showCoachTip('shield');
}

export function expireSpecialFood() {
  if (!game.specialFood) return;
  spawnFadeSparkles(game.specialFood.x, game.specialFood.y);
  game.specialFood = null;
  game.specialRemaining = 0;
  game.specialStreak = 0;
  game.fishCombo = comboAfterFishMiss();
}

/** Заметная подпись и искры, когда приманка привела золотую рыбку. */
export function announceGoldenLure(spot) {
  if (!hasGoldenLure(game.owned)) return;
  spawnBurst(spot.x, spot.y, true);
  game.floaters.push({
    x: (spot.x + 0.5) * CELL,
    y: (spot.y + 0.5) * CELL - 14,
    life: 0,
    max: 1.5,
    text: t('lureFloater'),
    big: false,
  });
}

export function startGoldenFish(spot) {
  game.goldenFish = spot;
  game.goldenRemaining = goldenLifetime(game.owned);
  game.goldenStreak = 0;
  soundGoldenAppear();
  announceGoldenLure(spot);
  showCoachTip('golden');
}

export function forceGoldenFish() {
  if (game.goldenFish) {
    game.goldenRemaining = goldenLifetime(game.owned);
    return;
  }
  const spot = spawnGoldenFish();
  if (!spot) return;
  startGoldenFish(spot);
}
