/** Детерминированный генератор случайных чисел (mulberry32). */
export function createRng(seed = (Date.now() >>> 0)) {
  let state = seed >>> 0;
  function rng() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  // Состояние генератора можно сохранить и восстановить (для продолжения забега).
  rng.getState = () => state;
  rng.setState = (next) => {
    state = next >>> 0;
  };
  return rng;
}