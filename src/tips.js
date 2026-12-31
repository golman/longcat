/* ============================================================
   Longcat Snake — короткие подсказки для новичка
   ============================================================ */

import { loc } from './i18n.js';

export const TIPS = [
  {
    id: 'first-run',
    text: 'Веди кота стрелками, свайпами или джойстиком. Собирай рыбок, расти и не врезайся.',
    textEn:
      'Move the cat with arrows, swipes or the joystick. Collect fish, grow and do not crash.',
  },
  {
    id: 'golden',
    text: 'Золотая рыбка даёт больше очков, а значит, и монет. Успей её съесть!',
    textEn: 'A golden fish gives more points and therefore more coins. Eat it in time!',
  },
  {
    id: 'shield',
    text: 'Щит спасает от одного удара: кот сам уйдёт в сторону.',
    textEn: 'A shield saves you from one hit: the cat moves aside by itself.',
  },
  {
    id: 'maze',
    text: 'Съешь рыбку — ворота лабиринта откроются.',
    textEn: 'Eat a fish — the maze gates will open.',
  },
  {
    id: 'maze_open',
    text: 'Волшебные ворота уже открыты — проходи сквозь них!',
    textEn: 'The magic gates are already open — go through them!',
  },
  {
    id: 'mover',
    text: 'Робота-пылесоса лучше обходить: в него нельзя врезаться.',
    textEn: 'It is better to go around the robot vacuum: you cannot hit it.',
  },
  {
    id: 'combo',
    text: 'Ешь рыбок подряд: за серию дают больше очков.',
    textEn: 'Eat fish in a row: a streak gives more points.',
  },
];

/** Текст подсказки на текущем языке. */
export function tipText(tip) {
  return loc(tip, 'text');
}

/** Подсказка по событию, если её ещё не показывали. */
export function tipFor(id, seen = []) {
  const list = Array.isArray(seen) ? seen : [];
  if (list.includes(id)) return null;
  return TIPS.find((tip) => tip.id === id) || null;
}

/** Запоминает показанную подсказку: без повторов и чужих id. */
export function markTipSeen(seen = [], id) {
  const list = Array.isArray(seen) ? [...seen] : [];
  if (!TIPS.some((tip) => tip.id === id) || list.includes(id)) return list;
  return [...list, id];
}
