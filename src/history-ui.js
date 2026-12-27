import { game } from './state.js';
import { historyList } from './dom.js';
import { MODES } from './config.js';
import { escapeHtml } from './escape.js';
import { formatRunDate } from './rules.js';

export function renderHistory() {
  if (!historyList) return;
  if (game.history.length === 0) {
    historyList.innerHTML = '<li class="history-empty">Пока нет завершённых забегов.</li>';
    return;
  }
  historyList.innerHTML = game.history
    .map((run) => {
      const modeName = MODES[run.mode] ? MODES[run.mode].name : run.mode;
      return `<li class="history-item"><span class="history-mode">${escapeHtml(modeName)}</span><strong class="history-score">${run.score}</strong><span class="history-meta">длина ${run.length} · рыбок ${run.eaten} · ${escapeHtml(formatRunDate(run.date))}</span></li>`;
    })
    .join('');
}