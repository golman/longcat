import { ACHIEVEMENTS, CELL, SHOP_ITEMS } from './config.js';
import { game } from './state.js';
import { escapeHtml } from './escape.js';
import { currentStreak } from './rules.js';
import { achievementProgress } from './rules.js';
import { todayKey } from './storage.js';
import { saveAch } from './storage.js';
import { soundAchievement } from './audio.js';
import { achList, achCount } from './dom.js';
import { t, loc } from './i18n.js';

export function renderAchievements() {
  achList.innerHTML = ACHIEVEMENTS.map(
    (a) =>
      `<li class="ach" data-ach="${a.id}"><span class="ach-mark" aria-hidden="true"></span><div><strong>${escapeHtml(loc(a, 'name'))}</strong><span>${escapeHtml(loc(a, 'desc'))}</span><em class="ach-progress" data-progress="${a.id}"></em></div></li>`,
  ).join('');
  updateAchievementsUI();
}

export function achievementState() {
  return {
    eaten: game.eaten,
    bossEaten: game.bossEaten,
    goldenEaten: game.goldenEaten,
    tasted: game.achState.tasted,
    length: game.segments.length,
    level: game.level,
    runTime: game.runTime,
    mazePassed: game.mazePassed,
    bossMedals: game.bossMedals,
    mode: game.mode,
    score: game.score,
    dailyDone: game.dailyDone,
    streak: currentStreak(game.streak, todayKey()),
    bestAtStart: game.bestAtStart,
    fishCombo: game.fishCombo,
    goldenCombo: game.goldenCombo,
    coins: game.coins,
    owned: game.owned,
    fastStart: game.fastStart,
    goldenRush: (game.goldenTimes || []).length,
    cleanLevel: game.cleanLevel,
    shieldUsed: game.shieldUsed,
    bossBests: game.bossBests,
    totalEaten: game.records.totalEaten,
    totalRuns: game.records.totalRuns,
    ghostUsed: game.ghostUsed,
    secondWindUsed: game.secondWindUsed,
    magicGateUsed: game.magicGateUsed,
    tastyUsed: game.tastyUsed,
  };
}

export function updateAchievementsUI() {
  const state = achievementState();
  achList.querySelectorAll('.ach').forEach((item) => {
    const id = item.dataset.ach;
    const open = game.achState.unlocked.includes(id);
    item.classList.toggle('is-open', open);
    const progress = item.querySelector('.ach-progress');
    if (progress) {
      if (open) {
        progress.textContent = '✓';
      } else {
        const p = achievementProgress(id, state);
        progress.textContent = `${p.current}/${p.target}`;
      }
    }
  });
  achCount.textContent = `${game.achState.unlocked.length} / ${ACHIEVEMENTS.length}`;
}

/** Открывает достижения за монеты, покупки и коллекцию персонажей. */
export function checkShopAchievements() {
  if (game.coins >= 1000) unlock('coins1000');
  if (game.coins >= 5000) unlock('coins5000');
  const shopIds = SHOP_ITEMS.map((item) => item.id);
  const bought = game.owned.filter((id) => shopIds.includes(id));
  if (bought.length >= 3) unlock('modnik');
  const chars = SHOP_ITEMS.filter((item) => item.character);
  if (chars.length > 0 && chars.every((item) => game.owned.includes(item.id))) unlock('collector');
}

export function unlock(id) {
  if (game.achState.unlocked.includes(id)) return;
  const ach = ACHIEVEMENTS.find((a) => a.id === id);
  if (!ach) return;
  game.achState.unlocked.push(id);
  saveAch(game.achState);
  if (game.segments.length > 0) {
    const head = game.segments[0];
    game.floaters.push({
      x: (head.x + 0.5) * CELL,
      y: (head.y + 0.5) * CELL - 52,
      life: 0,
      max: 1.6,
      text: t('achievementUnlocked', { name: loc(ach, 'name') }),
      big: false,
    });
  }
  soundAchievement();
  updateAchievementsUI();
}
