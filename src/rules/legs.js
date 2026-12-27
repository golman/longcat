import {
  CELL,
} from '../config.js';

/* ---------- Лапы ---------- */

/**
 * Четыре точки крепления лап: пара у головы и пара у хвоста.
 * points — путь кота от головы к хвосту. У каждой лапы есть положение,
 * касательная (tx, ty) и направление наружу (nx, ny). Лап всегда четыре.
 */
export function legAnchors(points, { spacing = CELL } = {}) {
  if (!Array.isArray(points) || points.length < 2) return [];
  const segs = [];
  let total = 0;
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    segs.push({ a, b, len, start: total });
    total += len;
  }
  // Передняя пара чуть дальше от головы, чтобы её не закрывали уши.
  const front = Math.min(spacing * 0.75, total * 0.35);
  const rear = Math.max(front, total - Math.min(spacing * 0.5, total * 0.35));
  const targets = [front, rear];
  const legs = [];
  for (let k = 0; k < targets.length; k++) {
    const d = targets[k];
    let seg = segs[segs.length - 1];
    for (const s of segs) {
      if (s.len > 0 && d <= s.start + s.len) {
        seg = s;
        break;
      }
    }
    const t = seg.len > 0 ? Math.max(0, Math.min(1, (d - seg.start) / seg.len)) : 1;
    const x = seg.a.x + (seg.b.x - seg.a.x) * t;
    const y = seg.a.y + (seg.b.y - seg.a.y) * t;
    const tx = seg.len > 0 ? (seg.b.x - seg.a.x) / seg.len : 1;
    const ty = seg.len > 0 ? (seg.b.y - seg.a.y) / seg.len : 0;
    for (const side of [-1, 1]) {
      legs.push({ x, y, tx, ty, nx: -ty * side, ny: tx * side, side, front: k === 0 });
    }
  }
  return legs;
}
