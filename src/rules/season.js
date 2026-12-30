import { COLORS, FIELD_THEMES, SEASONS } from '../config.js';

/* ---------- Сезонная тема ---------- */

/** Сезон по ключу даты вида YYYY-MM-DD. */
export function seasonOf(dateKey) {
  const month = Number(String(dateKey).slice(5, 7));
  if (month === 12 || month === 1 || month === 2) return 'winter';
  if (month >= 3 && month <= 5) return 'spring';
  if (month >= 6 && month <= 8) return 'summer';
  if (month >= 9 && month <= 11) return 'autumn';
  return 'winter';
}

/**
 * Цвета игрового поля.
 * Тема из магазина (в том числе неон) важнее сезона. Без сезона — обычная доска.
 */
export function boardPalette(seasonId, { neon = false, theme = null, dark = false } = {}) {
  const themeId = theme || (neon ? 'theme_neon' : null);
  const fieldTheme = themeId && FIELD_THEMES[themeId];
  if (fieldTheme) {
    return { board: fieldTheme.board, light: fieldTheme.light, mark: fieldTheme.mark };
  }
  const season = SEASONS[seasonId];
  if (season) return { board: season.board, light: season.light, mark: season.mark };
  return {
    board: dark ? '#0f241f' : COLORS.board,
    light: dark ? 'rgba(255, 248, 232, 0.025)' : COLORS.boardLight,
    mark: 'rgba(255, 248, 232, 0.05)',
  };
}
