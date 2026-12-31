import { game } from './state.js';
import { coachTip } from './dom.js';
import { tipFor, markTipSeen, tipText } from './tips.js';
import { saveTipsSeen } from './storage.js';

let coachTimer = null;

function showCoachText(text) {
  coachTip.textContent = text;
  coachTip.hidden = false;
  coachTip.classList.remove('is-visible');
  void coachTip.offsetWidth;
  coachTip.classList.add('is-visible');
  clearTimeout(coachTimer);
  coachTimer = setTimeout(() => {
    coachTip.classList.remove('is-visible');
    coachTip.hidden = true;
  }, 4500);
}

export function showCoachTip(id) {
  const tip = tipFor(id, game.tipsSeen);
  if (!tip) return;
  game.tipsSeen = markTipSeen(game.tipsSeen, id);
  saveTipsSeen(game.tipsSeen);
  showCoachText(tipText(tip));
}

/** Разовое сообщение в подсказке, без запоминания как «просмотренной» подсказки. */
export function showCoachMessage(text) {
  showCoachText(text);
}

export function hideCoachTip() {
  clearTimeout(coachTimer);
  coachTip.classList.remove('is-visible');
  coachTip.hidden = true;
}
