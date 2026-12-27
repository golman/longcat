import {

} from '../config.js';

/* ---------- Бантик кота ---------- */

/** Бантик виден только у кота и только когда его включили в настройках. */
export function hasBow(character, bowOn) {
  return character === 'cat_bow' || (character === 'cat' && Boolean(bowOn));
}
