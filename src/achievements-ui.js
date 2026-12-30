import { ACHIEVEMENTS, CELL } from './config.js';
import { game } from './state.js';
import { escapeHtml } from './escape.js';
import { currentStreak } from './rules.js';
import { achievementProgress } from './rules.js';
import { todayKey } from './storage.js';
import { saveAch } from './storage.js';
import { soundAchievement } from './audio.js';
import { achList, achCount } from './dom.js';

export function renderAchievements() {
  achList.innerHTML = ACHIEVEMENTS.map(
    (a) =>
      `<li class="ach" data-ach="${a.id}"><span class="ach-mark" aria-hidden="true"></span><div><strong>${escapeHtml(a.name)}</strong><span>${escapeHtml(a.desc)}</span><em class="ach-progress" data-progress="${a.id}"></em></div></li>`,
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
      text: `Достижение: ${ach.name}`,
      big: false,
    });
  }
  soundAchievement();
  updateAchievementsUI();
}