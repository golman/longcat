import {
  HISTORY_LIMIT,
} from '../config.js';

/* ---------- История забегов ---------- */

/** Добавляет забег в историю: новый сверху, хранятся последние HISTORY_LIMIT штук. */
export function addRunToHistory(history, run, dateKey, limit = HISTORY_LIMIT) {
  const list = Array.isArray(history) ? history : [];
  const entry = {
    mode: run && typeof run.mode === 'string' && run.mode ? run.mode : 'classic',
    score: Math.max(0, Math.floor(Number(run && run.score) || 0)),
    length: Math.max(0, Math.floor(Number(run && run.length) || 0)),
    eaten: Math.max(0, Math.floor(Number(run && run.eaten) || 0)),
    date: typeof dateKey === 'string' ? dateKey : '',
  };
  const max = Math.max(1, Math.floor(Number(limit) || HISTORY_LIMIT));
  return [entry, ...list].slice(0, max);
}
