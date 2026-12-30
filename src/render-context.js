/* ============================================================
   Longcat Snake — общий контекст холста для модулей отрисовки
   ============================================================ */

let ctx = null;

export function initRender(canvas) {
  ctx = canvas.getContext('2d');
}

export { ctx };
