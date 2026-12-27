import {

} from '../config.js';

/* ---------- Бантик кота ---------- */

/** Бантик виден только у кота и только когда его включили в настройках. */
export function hasBow(character, bowOn) {
  return character === 'cat_bow' || (character === 'cat' && Boolean(bowOn));
}

/** Начальное состояние бантика при загрузке сохранения. */
export function initialBow(character, savedBow) {
  if (character === 'cat_bow') return true;
  if (character === 'cat') return Boolean(savedBow);
  return false;
}
