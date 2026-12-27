/* ============================================================
   Longcat Snake — чистая логика сенсорного управления
   ============================================================ */

// Минимальный сдвиг пальца, после которого свайп засчитывается.
export const SWIPE_MIN_DISTANCE = 18;
// Минимальный сдвиг от точки касания для джойстика.
export const JOYSTICK_DEADZONE = 10;

/**
 * Направление свайпа по сдвигу пальца.
 * Берётся ось с большим сдвигом. Если сдвиг меньше порога — null.
 */
export function swipeDirection(dx, dy, minDistance = SWIPE_MIN_DISTANCE) {
  if (Math.max(Math.abs(dx), Math.abs(dy)) < minDistance) return null;
  if (Math.abs(dx) > Math.abs(dy)) return dx > 0 ? 'right' : 'left';
  return dy > 0 ? 'down' : 'up';
}

/**
 * Направление джойстика по сдвигу от точки касания.
 * Если палец почти не сдвинулся — null.
 */
export function joystickDirection(dx, dy, deadzone = JOYSTICK_DEADZONE) {
  if (Math.hypot(dx, dy) < deadzone) return null;
  if (Math.abs(dx) > Math.abs(dy)) return dx > 0 ? 'right' : 'left';
  return dy > 0 ? 'down' : 'up';
}
