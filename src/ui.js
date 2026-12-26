import { MODES, CELL } from './config.js';
import { game } from './state.js';
import { dailyValueFor, currentStreak, daysWord, nextStreak } from './rules.js';
import { saveDailyDone, saveStreak, todayKey } from './storage.js';

const timerStat = document.getElementById('timerStat');
const timerEl = document.getElementById('timerEl');
const statsEl = document.getElementById('statsEl');
const dailyText = document.getElementById('dailyText');
const dailyStatus = document.getElementById('dailyStatus');
const dailyProgress = document.getElementById('dailyProgress');
const dailyCard = document.getElementById('dailyCard');
const dailyStreak = document.getElementById('dailyStreak');

export function updateTimerUI() {
  const timed = MODES[game.mode].time > 0;
  timerStat.hidden = !timed;
  statsEl.classList.toggle('has-timer', timed);
  if (!timed) return;
  const text = String(Math.max(0, Math.ceil(game.timeRemaining / 1000)));
  if (text !== game.timerText) {
    game.timerText = text;
    timerEl.textContent = text;
    timerStat.classList.toggle('is-low', game.timeRemaining > 0 && game.timeRemaining <= 10000);
  }
}

export function dailyValue() {
  if (game.state !== 'running' && game.state !== 'paused') return 0;
  return dailyValueFor(game.dailyTask, {
    score: game.score,
    eaten: game.eaten,
    length: game.segments.length,
    goldenEaten: game.goldenEaten,
    specialEaten: game.specialEaten,
    runTime: game.runTime,
  });
}

export function updateDailyUI() {
  const value = Math.min(game.dailyTask.target, dailyValue());
  dailyText.textContent = game.dailyTask.text;
  dailyStatus.textContent = game.dailyDone ? 'Готово!' : 'В процессе';
  dailyProgress.textContent = game.dailyDone ? 'Засчитано сегодня' : `${value} / ${game.dailyTask.target}`;
  dailyCard.classList.toggle('is-done', game.dailyDone);
  const streak = currentStreak(game.streak, todayKey());
  dailyStreak.textContent = `Серия: ${streak} ${daysWord(streak)}`;
  dailyStreak.classList.toggle('is-active', streak > 0);
}


EOF