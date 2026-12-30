/* ============================================================
   Longcat Snake — короткие подсказки для новичка
   ============================================================ */

export const TIPS = [
  {
    id: 'first-run',
    text: 'Веди кота стрелками, свайпами или джойстиком. Собирай рыбок, расти и не врезайся.',
  },
  { id: 'golden', text: 'Золотая рыбка даёт больше очков, а значит, и монет. Успей её съесть!' },
  { id: 'shield', text: 'Щит спасает от одного удара: кот сам уйдёт в сторону.' },
  { id: 'maze', text: 'Съешь рыбку — ворота лабиринта откроются.' },
  { id: 'maze_open', text: 'Волшебные ворота уже открыты — проходи сквозь них!' },
  { id: 'mover', text: 'Робота-пылесоса лучше обходить: в него нельзя врезаться.' },
  { id: 'combo', text: 'Ешь рыбок подряд: за серию дают больше очков.' },
];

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
