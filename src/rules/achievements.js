import { BOSS_MEDALS, BOSS_WIN_AT, SPECIAL_TYPES } from '../config.js';

/* ---------- Прогресс достижений ---------- */

/** Текущий и целевой прогресс достижения по состоянию игры. */
export function achievementProgress(id, state = {}) {
  const n = (value) => Math.max(0, Math.floor(Number(value) || 0));
  const length = n(state.length);
  const score = n(state.score);
  switch (id) {
    case 'first':
      return { current: state.eaten > 0 ? 1 : 0, target: 1 };
    case 'golden':
      return { current: Math.min(1, n(state.goldenEaten)), target: 1 };
    case 'gourmet':
      return {
        current: Math.min(SPECIAL_TYPES.length, (state.tasted || []).length),
        target: SPECIAL_TYPES.length,
      };
    case 'length15':
      return { current: Math.min(15, length), target: 15 };
    case 'length20':
      return { current: Math.min(20, length), target: 20 };
    case 'relax50':
      return { current: state.mode === 'relax' ? Math.min(50, score) : 0, target: 50 };
    case 'sprint100':
      return { current: state.mode === 'timed' ? Math.min(100, score) : 0, target: 100 };
    case 'daily':
      return { current: state.dailyDone ? 1 : 0, target: 1 };
    case 'streak3':
      return { current: Math.min(3, n(state.streak)), target: 3 };
    case 'record':
      return { current: state.bestAtStart > 0 && score > state.bestAtStart ? 1 : 0, target: 1 };
    case 'combos':
      return {
        current: Math.min(3, n(state.fishCombo)) + Math.min(3, n(state.goldenCombo)),
        target: 6,
      };
    case 'level2':
      return { current: n(state.level) >= 2 ? 1 : 0, target: 1 };
    case 'gold5':
      return { current: Math.min(5, n(state.goldenEaten)), target: 5 };
    case 'survivor60':
      return { current: Math.min(60, Math.floor(n(state.runTime) / 1000)), target: 60 };
    case 'boss':
      return { current: Math.min(BOSS_WIN_AT, n(state.bossEaten)), target: BOSS_WIN_AT };
    case 'eaten50':
      return { current: Math.min(50, n(state.eaten)), target: 50 };
    case 'score200':
      return { current: Math.min(200, score), target: 200 };
    case 'level3':
      return { current: Math.min(3, n(state.level)), target: 3 };
    case 'level5':
      return { current: Math.min(5, n(state.level)), target: 5 };
    case 'maze':
      return { current: state.mazePassed ? 1 : 0, target: 1 };
    case 'streak7':
      return { current: Math.min(7, n(state.streak)), target: 7 };
    case 'bossmedals': {
      const kinds = Object.keys(BOSS_MEDALS);
      const medals = state.bossMedals || {};
      const got = kinds.filter((kind) => medals[kind]).length;
      return { current: Math.min(kinds.length, got), target: kinds.length };
    }
    case 'bossgold': {
      const medals = Object.values(state.bossMedals || {});
      return { current: medals.includes('gold') ? 1 : 0, target: 1 };
    }
    default:
      return { current: 0, target: 1 };
  }
}

/** Дата вида YYYY-MM-DD → ДД.ММ.ГГГГ для показа. */
export function formatRunDate(dateKey) {
  if (typeof dateKey !== 'string') return '';
  const parts = dateKey.split('-');
  if (parts.length !== 3) return dateKey;
  return `${parts[2]}.${parts[1]}.${parts[0]}`;
}
