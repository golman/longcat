import { game } from './state.js';
import { historyList, leaderboardList, leaderboardBossList } from './dom.js';
import { BOSS_KINDS, MODES } from './config.js';
import { escapeHtml } from './escape.js';
import { formatRunDate } from './rules.js';
import { t, loc } from './i18n.js';

function runRow(run, prefix = '') {
  const modeName = MODES[run.mode] ? loc(MODES[run.mode], 'name') : run.mode;
  const label = prefix ? `${prefix} · ${escapeHtml(modeName)}` : escapeHtml(modeName);
  const meta = t('historyMeta', {
    length: run.length,
    eaten: run.eaten,
    date: escapeHtml(formatRunDate(run.date)),
  });
  return `<li class="history-item"><span class="history-mode">${label}</span><strong class="history-score">${run.score}</strong><span class="history-meta">${meta}</span></li>`;
}

export function renderHistory() {
  if (!historyList) return;
  if (game.history.length === 0) {
    historyList.innerHTML = `<li class="history-empty">${escapeHtml(t('historyEmpty'))}</li>`;
    return;
  }
  historyList.innerHTML = game.history.map((run) => runRow(run)).join('');
}

export function renderLeaderboard() {
  if (!leaderboardList) return;
  const top = [...game.history]
    .sort((a, b) => b.score - a.score || b.length - a.length)
    .slice(0, 5);
  if (top.length === 0) {
    leaderboardList.innerHTML = `<li class="history-empty">${escapeHtml(t('leaderboardEmpty'))}</li>`;
  } else {
    leaderboardList.innerHTML = top.map((run, i) => runRow(run, `#${i + 1}`)).join('');
  }
  renderBossLeaderboard();
}

/** Лучший счёт по каждому виду босса в таблице лидеров. */
function renderBossLeaderboard() {
  if (!leaderboardBossList) return;
  const bests = game.bossBests || {};
  const kinds = BOSS_KINDS.filter((kind) => !kind.final || (Number(bests[kind.id]) || 0) > 0);
  const rows = kinds.map((kind) => ({ kind, score: Number(bests[kind.id]) || 0 }));
  if (!rows.some((row) => row.score > 0)) {
    leaderboardBossList.innerHTML = `<li class="history-empty">${escapeHtml(t('bossLeaderboardEmpty'))}</li>`;
    return;
  }
  leaderboardBossList.innerHTML = rows
    .map(
      ({ kind, score }) =>
        `<li class="history-item"><span class="history-mode">${t('bossLeaderboardRow', { name: escapeHtml(loc(kind, 'name')) })}</span><strong class="history-score">${score > 0 ? score : '—'}</strong></li>`,
    )
    .join('');
}
