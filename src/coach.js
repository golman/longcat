import { game } from './state.js';
import { coachTip } from './dom.js';
import { tipFor, markTipSeen } from './tips.js';
import { saveTipsSeen } from './storage.js';

let coachTimer = null;

export function showCoachTip(id) {
  const tip = tipFor(id, game.tipsSeen);
  if (!tip) return;
  game.tipsSeen = markTipSeen(game.tipsSeen, id);
  saveTipsSeen(game.tipsSeen);
  coachTip.textContent = tip.text;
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

export function hideCoachTip() {
  clearTimeout(coachTimer);
  coachTip.classList.remove('is-visible');
  coachTip.hidden = true;
}