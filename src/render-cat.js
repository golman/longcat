/* ============================================================
   Longcat Snake — отрисовка кота
   ============================================================ */

import { CELL, COLORS, STEADY_START_MS, TAU } from './config.js';
import {
  characterColors,
  hasBow,
  legAnchors,
  pandaSections,
  pandaSpots,
  patternMarks,
} from './rules.js';
import { game } from './state.js';
import { ctx } from './render-context.js';

export function drawSparkle(x, y, radius, alpha, rotation, color = '255, 246, 201') {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.fillStyle = `rgba(${color}, ${alpha})`;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? radius : radius * 0.34;
    const angle = (i * Math.PI) / 4;
    ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function buildCatPath(alpha) {
  const head = game.segments[0];
  const headX = (head.x + 0.5) * CELL + game.direction.x * alpha * CELL;
  const headY = (head.y + 0.5) * CELL + game.direction.y * alpha * CELL;
  const pts = [{ x: headX, y: headY }];

  // Body cells from head to the cell before the tail.
  for (let i = 0; i < game.segments.length - 1; i++) {
    pts.push({
      x: (game.segments[i].x + 0.5) * CELL,
      y: (game.segments[i].y + 0.5) * CELL,
    });
  }

  // Tail slides toward the previous cell unless the next step eats food.
  const tail = game.segments[game.segments.length - 1];
  let tailX = (tail.x + 0.5) * CELL;
  let tailY = (tail.y + 0.5) * CELL;
  const nx = head.x + game.direction.x;
  const ny = head.y + game.direction.y;
  const willEat = Boolean(
    (game.food && nx === game.food.x && ny === game.food.y) ||
    (game.goldenFish && nx === game.goldenFish.x && ny === game.goldenFish.y) ||
    (game.specialFood && nx === game.specialFood.x && ny === game.specialFood.y),
  );

  if (!willEat && game.segments.length > 1) {
    const beforeTail = game.segments[game.segments.length - 2];
    tailX += ((beforeTail.x + 0.5) * CELL - tailX) * alpha;
    tailY += ((beforeTail.y + 0.5) * CELL - tailY) * alpha;
  }

  pts.push({ x: tailX, y: tailY });
  return pts;
}

const TRAIL_STYLES = {
  trail_gold: { stroke: '#f4b63f', tip: '#ffe08a', glow: '#f4b63f', sparkle: '255, 246, 201' },
  trail_leaves: { stroke: '#c96a2e', tip: '#ffb877', glow: '#e08a3c', sparkle: '255, 205, 150' },
  trail_sun: { stroke: '#ffcf4d', tip: '#fff0a8', glow: '#ffb63f', sparkle: '255, 236, 170' },
  trail_stars: {
    stroke: '#8fc7ff',
    tip: '#e6f4ff',
    glow: '#8fc7ff',
    sparkle: '220, 238, 255',
    stars: true,
  },
  trail_bubbles: {
    stroke: '#9fd8ff',
    tip: '#e8f6ff',
    glow: '#9fd8ff',
    sparkle: '220, 240, 255',
    bubbles: true,
  },
  trail_rainbow: {
    stroke: '#ffb86b',
    tip: '#fff3a6',
    glow: '#ffb86b',
    sparkle: '255, 235, 160',
    rainbow: true,
  },
  trail_hearts: {
    stroke: '#ff7f9e',
    tip: '#ffd0dc',
    glow: '#ff7f9e',
    sparkle: '255, 190, 210',
    hearts: true,
  },
  trail_snow: {
    stroke: '#bfe6ff',
    tip: '#ffffff',
    glow: '#bfe6ff',
    sparkle: '235, 248, 255',
    flakes: true,
  },
};

const RAINBOW_COLORS = [
  '255, 107, 107',
  '255, 184, 77',
  '255, 230, 109',
  '123, 220, 138',
  '107, 184, 255',
  '180, 140, 255',
];

function drawHeart(x, y, size, alpha, rgb) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 10, size / 10);
  ctx.fillStyle = `rgba(${rgb}, ${alpha})`;
  ctx.beginPath();
  ctx.moveTo(0, 4.5);
  ctx.bezierCurveTo(-8, -1.5, -5.5, -8, 0, -2.5);
  ctx.bezierCurveTo(5.5, -8, 8, -1.5, 0, 4.5);
  ctx.fill();
  ctx.restore();
}

function drawSnowflake(x, y, size, alpha) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = `rgba(235, 248, 255, ${alpha})`;
  ctx.lineWidth = 1.2;
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const angle = (i * Math.PI) / 3;
    const dx = Math.cos(angle) * size;
    const dy = Math.sin(angle) * size;
    ctx.beginPath();
    ctx.moveTo(-dx, -dy);
    ctx.lineTo(dx, dy);
    ctx.stroke();
  }
  ctx.restore();
}

function drawTrailDecor(trail, start, end, t) {
  for (let i = 0; i < 4; i++) {
    const k = (t * 0.9 + i / 4) % 1;
    const sx = start.x + (end.x - start.x) * k;
    const sy = start.y + (end.y - start.y) * k;
    const fade = 0.9 * (1 - k);
    if (trail.rainbow) {
      ctx.fillStyle = `rgba(${RAINBOW_COLORS[i % RAINBOW_COLORS.length]}, ${fade})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 2.4 + k * 1.8, 0, TAU);
      ctx.fill();
    } else if (trail.bubbles) {
      const radius = 2.6 + k * 2.6;
      ctx.beginPath();
      ctx.arc(sx, sy, radius, 0, TAU);
      ctx.fillStyle = `rgba(200, 242, 255, ${fade * 0.25})`;
      ctx.fill();
      ctx.strokeStyle = `rgba(220, 246, 255, ${fade})`;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(sx - radius * 0.35, sy - radius * 0.35, radius * 0.22, 0, TAU);
      ctx.fillStyle = `rgba(255, 255, 255, ${fade})`;
      ctx.fill();
    } else if (trail.hearts) {
      drawHeart(sx, sy, 4 + k * 3, fade, trail.sparkle);
    } else if (trail.flakes) {
      drawSnowflake(sx, sy, 2.4 + k * 2.2, fade);
    } else {
      drawSparkle(sx, sy, (trail.stars ? 4.2 : 3.4) + k * 2.2, fade, t + i, trail.sparkle);
    }
  }
}

function drawTail(pts, t, who) {
  const tip = pts[pts.length - 1];
  let index = pts.length - 2;
  while (index >= 0) {
    const dx = pts[index].x - tip.x;
    const dy = pts[index].y - tip.y;
    if (Math.hypot(dx, dy) > 0.5) break;
    index--;
  }
  if (index < 0) return;

  const dx = tip.x - pts[index].x;
  const dy = tip.y - pts[index].y;
  const len = Math.hypot(dx, dy) || 1;
  const tx = dx / len;
  const ty = dy / len;
  const px = -ty;
  const py = tx;

  const sway = Math.sin(t * 3.6 + 0.4) * 3.2;
  const start = { x: tip.x - tx * 4, y: tip.y - ty * 4 };
  const cp = {
    x: tip.x + tx * 9 + px * (2 + sway * 0.4),
    y: tip.y + ty * 9 + py * (2 + sway * 0.4),
  };
  const end = { x: tip.x + tx * 11 + px * (10 + sway), y: tip.y + ty * 11 + py * (10 + sway) };

  const strokeTail = (color, width) => {
    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.quadraticCurveTo(cp.x, cp.y, end.x, end.y);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.stroke();
  };

  const trail = TRAIL_STYLES[game.activeCosmetic] || null;
  if (trail) {
    ctx.save();
    ctx.shadowColor = trail.glow;
    ctx.shadowBlur = 12;
    strokeTail(COLORS.ink, 11.5);
    ctx.restore();
  } else {
    strokeTail(COLORS.ink, 11.5);
  }
  strokeTail(trail ? trail.stroke : who.body, 7.5);

  ctx.beginPath();
  ctx.arc(end.x, end.y, 2.6, 0, TAU);
  ctx.fillStyle = trail ? trail.tip : who.tailTip;
  ctx.fill();

  if (trail) drawTrailDecor(trail, start, end, t);
}

function pathLength(pts) {
  let total = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    total += Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
  }
  return total;
}

/** Толстая полоса вдоль пути от from до to: чёрные участки панды. */
function strokeBodySection(pts, from, to, color, width) {
  const out = [];
  let total = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    if (len < 0.01) continue;
    const s0 = total;
    const s1 = total + len;
    total = s1;
    const lo = Math.max(from, s0);
    const hi = Math.min(to, s1);
    if (hi <= lo) continue;
    const k0 = (lo - s0) / len;
    const k1 = (hi - s0) / len;
    out.push({ x: a.x + (b.x - a.x) * k0, y: a.y + (b.y - a.y) * k0 });
    out.push({ x: a.x + (b.x - a.x) * k1, y: a.y + (b.y - a.y) * k1 });
  }
  if (out.length < 2) return;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(out[0].x, out[0].y);
  for (let i = 1; i < out.length; i++) ctx.lineTo(out[i].x, out[i].y);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'butt';
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();
}

/** Узор на спине: полоски у кота, пятна у таксы, чёрные плечи и зад у панды. */
function drawBodyPattern(pts, who) {
  if (!who.stripe || !who.pattern || who.pattern === 'plain') return;
  if (who.pattern === 'panda') {
    // Как у настоящей панды: чёрные плечи у головы, чёрный зад у хвоста, белая середина.
    const total = pathLength(pts);
    const { front, rear } = pandaSections(total, CELL);
    strokeBodySection(pts, 0, front, who.stripe, CELL * 0.6);
    strokeBodySection(pts, rear, total, who.stripe, CELL * 0.6);

    // Большие чёрные пятна на белой спине. Край тела их обрезает.
    const spots = pandaSpots(pts, { cell: CELL, seed: game.patternSeed });
    ctx.save();
    bodyClipPath(pts, CELL * 0.6);
    ctx.clip();
    ctx.fillStyle = who.stripe;
    for (const s of spots) {
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.radius, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
    return;
  }
  const gaps =
    who.pattern === 'spots' ? { minGap: 0.6, maxGap: 1.4 } : { minGap: 0.4, maxGap: 1.1 };
  const marks = patternMarks(pts, { ...gaps, seed: game.patternSeed });
  ctx.lineCap = 'round';
  if (who.pattern === 'spots') {
    ctx.fillStyle = who.stripe;
    for (const m of marks) {
      const off = m.offset * 2.8;
      ctx.beginPath();
      ctx.ellipse(
        m.x + m.nx * off,
        m.y + m.ny * off,
        CELL * 0.13 * m.scale,
        CELL * 0.105 * m.scale,
        Math.atan2(m.ny, m.nx),
        0,
        TAU,
      );
      ctx.fill();
    }
    return;
  }
  ctx.strokeStyle = who.stripe;
  ctx.lineWidth = 4.2;
  for (const m of marks) {
    // Случайная длина, сдвиг и наклон полоски.
    const half = 6.4 * m.scale;
    const tx = m.ny;
    const ty = -m.nx;
    const off = m.offset * 2.2;
    ctx.beginPath();
    ctx.moveTo(m.x - m.nx * half - tx * off, m.y - m.ny * half - ty * off);
    ctx.lineTo(m.x + m.nx * half + tx * off, m.y + m.ny * half + ty * off);
    ctx.stroke();
  }
}

/** Путь-область тела: круги в узлах и прямоугольники вдоль отрезков. Для обрезки пятен. */
function bodyClipPath(pts, width) {
  const r = width / 2;
  ctx.beginPath();
  for (const p of pts) {
    ctx.moveTo(p.x + r, p.y);
    ctx.arc(p.x, p.y, r, 0, TAU);
  }
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    if (len < 0.01) continue;
    const tx = (b.x - a.x) / len;
    const ty = (b.y - a.y) / len;
    const nx = -ty * r;
    const ny = tx * r;
    ctx.moveTo(a.x + nx, a.y + ny);
    ctx.lineTo(a.x - nx, a.y - ny);
    ctx.lineTo(b.x - nx, b.y - ny);
    ctx.lineTo(b.x + nx, b.y + ny);
    ctx.closePath();
  }
}

/** Всегда четыре лапы рядом с головой: пара передних и пара задних. */
function drawLegs(pts, t, who) {
  const anchors = legAnchors(pts);
  ctx.lineCap = 'round';
  for (const leg of anchors) {
    // Диагональная походка: лапы по очереди чуть вытягиваются и шагают.
    const phase = (leg.front ? 0 : Math.PI) + (leg.side < 0 ? Math.PI : 0);
    const step = Math.sin(t * 6.4 + phase);
    const swing = Math.cos(t * 6.4 + phase);
    const reach = CELL * (leg.front ? 0.6 : 0.62) + step * 1.3;
    const sx = leg.x + leg.nx * 4;
    const sy = leg.y + leg.ny * 4;
    const ex = leg.x + leg.nx * reach - leg.tx * (2 + swing * 1.7);
    const ey = leg.y + leg.ny * reach - leg.ty * (2 + swing * 1.7);

    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(ex, ey);
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 9.6;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(ex, ey);
    ctx.strokeStyle = who.legColor || who.body;
    ctx.lineWidth = 5.4;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(ex, ey, 2.2, 0, TAU);
    ctx.fillStyle = who.tailTip;
    ctx.fill();
  }
}

function roundedTri(p1, p2, p3, round = 0.32) {
  const q = (a, b) => [a[0] + (b[0] - a[0]) * round, a[1] + (b[1] - a[1]) * round];
  const a1 = q(p1, p2);
  const a2 = q(p2, p1);
  const b1 = q(p2, p3);
  const b2 = q(p3, p2);
  const c1 = q(p3, p1);
  const c2 = q(p1, p3);
  ctx.beginPath();
  ctx.moveTo(a1[0], a1[1]);
  ctx.lineTo(a2[0], a2[1]);
  ctx.quadraticCurveTo(p2[0], p2[1], b1[0], b1[1]);
  ctx.lineTo(b2[0], b2[1]);
  ctx.quadraticCurveTo(p3[0], p3[1], c1[0], c1[1]);
  ctx.lineTo(c2[0], c2[1]);
  ctx.quadraticCurveTo(p1[0], p1[1], a1[0], a1[1]);
  ctx.closePath();
}

/** Круглое ухо кота у верха головы. shape — доли радиуса головы. */
export function catEarShape() {
  return { a: [-0.246, 0.918], b: [-0.86, 0.4], c: [-0.954, 1.221] };
}

function drawCatEar(side, r, who) {
  const shape = catEarShape();
  const A = [shape.a[0] * r, side * shape.a[1] * r];
  const B = [shape.b[0] * r, side * shape.b[1] * r];
  const C = [shape.c[0] * r, side * shape.c[1] * r];
  roundedTri(A, B, C, 0.3);
  ctx.fillStyle = who.body;
  ctx.fill();
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 2.8;
  ctx.stroke();
  const cx = (A[0] + B[0] + C[0]) / 3;
  const cy = (A[1] + B[1] + C[1]) / 3;
  const inner = [A, B, C].map(([x, y]) => [cx + (x - cx) * 0.54, cy + (y - cy) * 0.54]);
  roundedTri(inner[0], inner[1], inner[2], 0.34);
  ctx.fillStyle = who.inner;
  ctx.fill();
}

function drawSparkleEye(x, y, rad) {
  ctx.beginPath();
  ctx.arc(x, y, rad, 0, TAU);
  ctx.fillStyle = COLORS.ink;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x - rad * 0.32, y - rad * 0.34, rad * 0.42, 0, TAU);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + rad * 0.34, y + rad * 0.36, rad * 0.2, 0, TAU);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
}

function drawCuteNose(r, xf, w, h, noseColor) {
  roundedTri([xf * r, -h * r], [xf * r, h * r], [(xf - w) * r, 0], 0.36);
  ctx.fillStyle = noseColor;
  ctx.fill();
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse((xf - w * 0.28) * r, -h * 0.34 * r, w * 0.24 * r, h * 0.16 * r, -0.35, 0, TAU);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.fill();
}

function drawCatMouth(r, mx) {
  ctx.strokeStyle = 'rgba(32, 38, 31, 0.72)';
  ctx.lineWidth = 1.35;
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(mx * r, 0);
    ctx.quadraticCurveTo((mx - 0.07) * r, side * 0.13 * r, (mx - 0.19) * r, side * 0.07 * r);
    ctx.stroke();
  }
}

function drawCatWhiskers(r) {
  ctx.strokeStyle = 'rgba(32, 38, 31, 0.52)';
  ctx.lineWidth = 1.25;
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(0.14 * r, side * 0.56 * r);
    ctx.quadraticCurveTo(0, side * 0.86 * r, -0.16 * r, side * 1.08 * r);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0.3 * r, side * 0.52 * r);
    ctx.quadraticCurveTo(0.26 * r, side * 0.84 * r, 0.16 * r, side * 1.1 * r);
    ctx.stroke();
  }
}

function drawCatBow(r) {
  ctx.save();
  ctx.translate(-0.48 * r, -0.6 * r);
  ctx.rotate(0.7 + Math.PI / 2);
  ctx.scale(1.28, 1.28);
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(dir * 0.05 * r, 0);
    ctx.quadraticCurveTo(dir * 0.16 * r, -0.2 * r, dir * 0.3 * r, -0.17 * r);
    ctx.quadraticCurveTo(dir * 0.34 * r, 0, dir * 0.3 * r, 0.17 * r);
    ctx.quadraticCurveTo(dir * 0.16 * r, 0.2 * r, dir * 0.05 * r, 0);
    ctx.closePath();
    ctx.fillStyle = '#f2a0ab';
    ctx.fill();
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(dir * 0.09 * r, 0);
    ctx.lineTo(dir * 0.2 * r, 0);
    ctx.strokeStyle = 'rgba(32, 38, 31, 0.4)';
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(0, 0, 0.09 * r, 0, TAU);
  ctx.fillStyle = '#e88494';
  ctx.fill();
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.restore();
}

function drawBlush(side, r, x, y, rx, ry, alpha) {
  ctx.beginPath();
  ctx.ellipse(x * r, side * y * r, rx * r, ry * r, 0, 0, TAU);
  ctx.fillStyle = `rgba(243, 150, 142, ${alpha})`;
  ctx.fill();
}

function drawDogEar(side, r, who) {
  ctx.save();
  ctx.translate(-0.3 * r, side * 1.0 * r);
  ctx.rotate(-side * 0.68);
  ctx.beginPath();
  ctx.ellipse(0, 0, 0.64 * r, 0.34 * r, 0, 0, TAU);
  ctx.fillStyle = who.inner;
  ctx.fill();
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.restore();
}

function drawPandaWhiteEye(x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, 0.135 * r, 0, TAU);
  ctx.fillStyle = '#fffaf0';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + 0.035 * r, y, 0.075 * r, 0, TAU);
  ctx.fillStyle = COLORS.ink;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + 0.065 * r, y - 0.04 * r, 0.032 * r, 0, TAU);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
}

function drawCrown(r) {
  ctx.save();
  ctx.translate(-0.38 * r, 0);
  ctx.fillStyle = '#f4b63f';
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 2;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -0.36 * r);
  ctx.lineTo(-0.34 * r, -0.5 * r);
  ctx.lineTo(-0.16 * r, -0.15 * r);
  ctx.lineTo(-0.44 * r, 0);
  ctx.lineTo(-0.16 * r, 0.15 * r);
  ctx.lineTo(-0.34 * r, 0.5 * r);
  ctx.lineTo(0, 0.36 * r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#e9553c';
  ctx.beginPath();
  ctx.arc(-0.06 * r, -0.18 * r, 0.06 * r, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-0.06 * r, 0.18 * r, 0.06 * r, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function drawSantaHat(r) {
  ctx.save();
  ctx.translate(-0.38 * r, 0);
  ctx.lineJoin = 'round';
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 2;
  // Красный колпак.
  ctx.beginPath();
  ctx.moveTo(-0.04 * r, -0.34 * r);
  ctx.quadraticCurveTo(-0.34 * r, -0.42 * r, -0.52 * r, -0.08 * r);
  ctx.lineTo(-0.52 * r, 0.08 * r);
  ctx.quadraticCurveTo(-0.34 * r, 0.42 * r, -0.04 * r, 0.34 * r);
  ctx.closePath();
  ctx.fillStyle = '#e9553c';
  ctx.fill();
  ctx.stroke();
  // Белая опушка.
  ctx.beginPath();
  ctx.ellipse(-0.04 * r, 0, 0.1 * r, 0.36 * r, 0, 0, TAU);
  ctx.fillStyle = '#fffaf0';
  ctx.fill();
  ctx.stroke();
  // Помпон.
  ctx.beginPath();
  ctx.arc(-0.57 * r, 0, 0.12 * r, 0, TAU);
  ctx.fillStyle = '#fffaf0';
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawFlower(r) {
  ctx.save();
  ctx.translate(-0.4 * r, -0.05 * r);
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * TAU;
    ctx.beginPath();
    ctx.ellipse(
      Math.cos(angle) * 0.16 * r,
      Math.sin(angle) * 0.16 * r,
      0.12 * r,
      0.09 * r,
      angle,
      0,
      TAU,
    );
    ctx.fillStyle = '#f3b2ad';
    ctx.fill();
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(0, 0, 0.11 * r, 0, TAU);
  ctx.fillStyle = '#f4b63f';
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawPirateHat(r) {
  ctx.save();
  ctx.translate(-0.36 * r, 0);
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 2;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(0.04 * r, -0.46 * r);
  ctx.quadraticCurveTo(-0.22 * r, -0.62 * r, -0.56 * r, -0.5 * r);
  ctx.quadraticCurveTo(-0.36 * r, -0.2 * r, -0.56 * r, 0.5 * r);
  ctx.quadraticCurveTo(-0.22 * r, 0.62 * r, 0.04 * r, 0.46 * r);
  ctx.closePath();
  ctx.fillStyle = '#2b2f38';
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0.02 * r, -0.38 * r);
  ctx.quadraticCurveTo(-0.2 * r, -0.48 * r, -0.46 * r, -0.34 * r);
  ctx.strokeStyle = '#f4b63f';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-0.24 * r, 0, 0.09 * r, 0, TAU);
  ctx.fillStyle = '#fffaf0';
  ctx.fill();
  ctx.restore();
}

function drawBowlerHat(r) {
  ctx.save();
  ctx.translate(-0.36 * r, 0);
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(-0.04 * r, 0, 0.11 * r, 0.52 * r, 0, 0, TAU);
  ctx.fillStyle = '#2b2f38';
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(-0.24 * r, 0, 0.25 * r, 0.36 * r, 0, 0, TAU);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(-0.1 * r, 0, 0.07 * r, 0.34 * r, 0, 0, TAU);
  ctx.fillStyle = '#e9553c';
  ctx.fill();
  ctx.restore();
}

function drawHalo(r) {
  ctx.save();
  ctx.translate(-0.48 * r, 0);
  ctx.strokeStyle = '#ffe27a';
  ctx.lineWidth = 3.2;
  ctx.shadowColor = '#ffe27a';
  ctx.shadowBlur = 9;
  ctx.beginPath();
  ctx.ellipse(0, 0, 0.12 * r, 0.42 * r, 0, 0, TAU);
  ctx.stroke();
  ctx.restore();
}

function drawGlasses(r) {
  ctx.save();
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 2.1;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(0.1 * r, side * 0.36 * r, 0.27 * r, 0, TAU);
    ctx.fillStyle = 'rgba(205, 235, 255, 0.22)';
    ctx.fill();
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0.1 * r, -0.1 * r);
  ctx.lineTo(0.1 * r, 0.1 * r);
  ctx.stroke();
  ctx.restore();
}

function drawHood(r) {
  ctx.save();
  ctx.translate(-0.26 * r, 0);
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 2;
  ctx.lineJoin = 'round';
  for (const side of [-1, 1]) {
    roundedTri(
      [-0.02 * r, side * 0.3 * r],
      [-0.12 * r, side * 0.64 * r],
      [-0.26 * r, side * 0.34 * r],
      0.24,
    );
    ctx.fillStyle = '#e9553c';
    ctx.fill();
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.ellipse(0, 0, 0.34 * r, 0.54 * r, 0, 0, TAU);
  ctx.fillStyle = '#e9553c';
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0.2 * r, 0, 0.08 * r, 0.44 * r, 0, 0, TAU);
  ctx.fillStyle = '#fffaf0';
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/** Головной убор по активной косметике. */
function drawHat(r) {
  const id = game.activeCosmetic;
  if (id === 'hat_crown') drawCrown(r);
  else if (id === 'hat_santa') drawSantaHat(r);
  else if (id === 'hat_flower') drawFlower(r);
  else if (id === 'hat_pirate') drawPirateHat(r);
  else if (id === 'hat_bowler') drawBowlerHat(r);
  else if (id === 'hat_halo') drawHalo(r);
  else if (id === 'hat_glasses') drawGlasses(r);
  else if (id === 'hat_hood') drawHood(r);
}

function drawHead(p, dir, t, who, popScale) {
  const r = CELL * 0.5;
  const angle = Math.atan2(dir.y, dir.x);
  const pop = 1 + popScale * 0.1;
  const look = Math.sin(t * 1.7) * 0.025 * r;

  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(angle);
  ctx.scale(pop, pop);
  ctx.lineJoin = 'round';

  if (who.ears === 'cat') {
    // Уши у верха головы: скруглённые, с розовой серединой.
    for (const side of [-1, 1]) drawCatEar(side, r, who);

    // Head.
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fillStyle = who.body;
    ctx.fill();
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 2.9;
    ctx.stroke();

    const bowOn = hasBow(game.character, game.bow);

    // У кошки с бантиком светлая мордочка.
    if (bowOn) {
      ctx.beginPath();
      ctx.ellipse(0.6 * r, 0, 0.34 * r, 0.3 * r, 0, 0, TAU);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.fill();
    }

    // Бантик — дополнительный вид кота, включается в настройках.
    if (bowOn) drawCatBow(r);

    for (const side of [-1, 1]) drawBlush(side, r, -0.02, 0.62, 0.21, 0.12, 0.58);

    drawCatWhiskers(r);

    // Большие блестящие глаза с лёгким взглядом в сторону.
    for (const side of [-1, 1]) {
      drawSparkleEye(0.1 * r + look, side * 0.36 * r, 0.235 * r);
    }

    // У кошки с бантиком — реснички.
    if (bowOn) {
      ctx.strokeStyle = COLORS.ink;
      ctx.lineWidth = 1.5;
      ctx.lineCap = 'round';
      for (const side of [-1, 1]) {
        const ex = 0.1 * r + look;
        const ey = side * 0.36 * r;
        const rad = 0.235 * r;
        ctx.beginPath();
        ctx.moveTo(ex + rad * 0.55, ey + side * rad * 0.62);
        ctx.lineTo(ex + rad * 1.12, ey + side * rad * 0.95);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(ex + rad * 0.2, ey + side * rad * 0.82);
        ctx.lineTo(ex + rad * 0.6, ey + side * rad * 1.3);
        ctx.stroke();
      }
    }

    drawCuteNose(r, 0.86, 0.2, 0.125, who.nose);
    drawCatMouth(r, 0.66);
    drawHat(r);

    ctx.restore();
    return;
  }

  if (who.ears === 'floppy') {
    // Такса «Пятнышко»: длинные висячие уши, светлая мордочка, пятно у глаза.
    for (const side of [-1, 1]) drawDogEar(side, r, who);

    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fillStyle = who.body;
    ctx.fill();
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 2.9;
    ctx.stroke();

    // Светлая мордочка.
    ctx.beginPath();
    ctx.ellipse(0.58 * r, 0, 0.36 * r, 0.3 * r, 0, 0, TAU);
    ctx.fillStyle = '#f1d6a8';
    ctx.fill();

    // Пятно вокруг одного глаза.
    if (who.spot) {
      ctx.beginPath();
      ctx.ellipse(0.08 * r, -0.38 * r, 0.34 * r, 0.29 * r, -0.2, 0, TAU);
      ctx.fillStyle = '#c4945a';
      ctx.fill();
    }

    for (const side of [-1, 1]) drawBlush(side, r, 0, 0.62, 0.2, 0.115, 0.5);
    for (const side of [-1, 1]) drawSparkleEye(0.12 * r + look, side * 0.36 * r, 0.225 * r);

    drawCuteNose(r, 0.86, 0.19, 0.12, who.nose);
    drawCatMouth(r, 0.67);
    drawHat(r);

    ctx.restore();
    return;
  }

  if (who.ears === 'fox') {
    // Лис: острые уши с тёмными кончиками, белая мордочка.
    for (const side of [-1, 1]) {
      roundedTri(
        [-0.06 * r, side * 0.42 * r],
        [-0.54 * r, side * 1.06 * r],
        [-0.64 * r, side * 0.2 * r],
        0.18,
      );
      ctx.fillStyle = who.body;
      ctx.fill();
      ctx.strokeStyle = COLORS.ink;
      ctx.lineWidth = 2.6;
      ctx.stroke();
      roundedTri(
        [-0.38 * r, side * 0.84 * r],
        [-0.54 * r, side * 1.06 * r],
        [-0.62 * r, side * 0.6 * r],
        0.14,
      );
      ctx.fillStyle = '#3d2a1e';
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fillStyle = who.body;
    ctx.fill();
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 2.9;
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0.58 * r, 0, 0.4 * r, 0.32 * r, 0, 0, TAU);
    ctx.fillStyle = '#fffaf0';
    ctx.fill();
    for (const side of [-1, 1]) drawBlush(side, r, 0, 0.62, 0.2, 0.115, 0.5);
    for (const side of [-1, 1]) drawSparkleEye(0.12 * r + look, side * 0.36 * r, 0.225 * r);
    drawCuteNose(r, 0.86, 0.19, 0.12, who.nose);
    drawCatMouth(r, 0.67);
    drawHat(r);
    ctx.restore();
    return;
  }

  if (who.ears === 'long') {
    // Кролик: два длинных уха с розовой серединой.
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(-0.24 * r, side * 0.48 * r);
      ctx.rotate(side * 0.1);
      ctx.beginPath();
      ctx.ellipse(0, 0, 0.17 * r, 0.56 * r, 0, 0, TAU);
      ctx.fillStyle = who.body;
      ctx.fill();
      ctx.strokeStyle = COLORS.ink;
      ctx.lineWidth = 2.6;
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0.02 * r, 0, 0.075 * r, 0.34 * r, 0, 0, TAU);
      ctx.fillStyle = who.inner;
      ctx.fill();
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fillStyle = who.body;
    ctx.fill();
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 2.9;
    ctx.stroke();
    for (const side of [-1, 1]) drawBlush(side, r, 0, 0.62, 0.21, 0.12, 0.58);
    for (const side of [-1, 1]) drawSparkleEye(0.12 * r + look, side * 0.36 * r, 0.23 * r);
    drawCuteNose(r, 0.86, 0.19, 0.12, who.nose);
    drawCatMouth(r, 0.67);
    drawHat(r);
    ctx.restore();
    return;
  }

  if (who.ears === 'robot') {
    // Робот: металлическая голова, антенна и светящийся экран.
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-0.2 * r, 0);
    ctx.lineTo(-0.52 * r, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-0.58 * r, 0, 0.1 * r, 0, TAU);
    ctx.fillStyle = '#e9553c';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(-0.84 * r, -0.84 * r, 1.68 * r, 1.68 * r, 0.34 * r);
    ctx.fillStyle = who.body;
    ctx.fill();
    ctx.lineWidth = 2.9;
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(0.0, -0.56 * r, 0.64 * r, 1.12 * r, 0.24 * r);
    ctx.fillStyle = '#20303b';
    ctx.fill();
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(0.26 * r, side * 0.3 * r, 0.15 * r, 0, TAU);
      ctx.fillStyle = '#7ff0ff';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0.31 * r, side * 0.25 * r, 0.055 * r, 0, TAU);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
    }
    ctx.beginPath();
    ctx.moveTo(0.42 * r, -0.12 * r);
    ctx.lineTo(0.42 * r, 0.12 * r);
    ctx.strokeStyle = '#ffb86b';
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-0.44 * r, 0, 0.1 * r, 0, TAU);
    ctx.fillStyle = '#e9553c';
    ctx.fill();
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    drawHat(r);
    ctx.restore();
    return;
  }

  // Панда «Плюша»: круглые чёрные уши, чёрные пятна с большими глазами.
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(-0.4 * r, side * 0.9 * r, 0.37 * r, 0.37 * r, 0, 0, TAU);
    ctx.fillStyle = COLORS.ink;
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = COLORS.ink;
    ctx.stroke();
  }

  ctx.beginPath();
  ctx.arc(0, 0, r, 0, TAU);
  ctx.fillStyle = who.body;
  ctx.fill();
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 2.9;
  ctx.stroke();

  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(0.16 * r, side * 0.36 * r, 0.31 * r, 0.26 * r, side * 0.3, 0, TAU);
    ctx.fillStyle = COLORS.ink;
    ctx.fill();
  }

  for (const side of [-1, 1]) drawBlush(side, r, 0, 0.65, 0.2, 0.11, 0.5);
  for (const side of [-1, 1]) drawPandaWhiteEye(0.22 * r + look, side * 0.35 * r, r);
  drawCuteNose(r, 0.86, 0.19, 0.12, who.nose);
  drawCatMouth(r, 0.67);
  drawHat(r);

  ctx.restore();
}

export function drawCat(alpha, t) {
  const base = characterColors(game.character, game.bow);
  const neon = game.activeCosmetic === 'theme_neon';
  const who = neon
    ? {
        ...base,
        body: '#2de2e6',
        inner: '#ff2bd6',
        nose: '#ff2bd6',
        tailTip: '#ff2bd6',
        stripe: '#ff8ae2',
      }
    : base;
  const pts = buildCatPath(alpha);
  const bodyOutline = CELL * 0.74;
  const bodyFill = CELL * 0.6;

  const trace = (offsetX = 0, offsetY = 0) => {
    ctx.beginPath();
    ctx.moveTo(pts[0].x + offsetX, pts[0].y + offsetY);
    for (let i = 1; i < pts.length; i++) {
      ctx.lineTo(pts[i].x + offsetX, pts[i].y + offsetY);
    }
  };

  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.save();
  if (game.ghostLeft > 0) ctx.globalAlpha = 0.55;
  else if (who.ghost) ctx.globalAlpha = 0.82;

  // Soft shadow under the cat.
  ctx.save();
  ctx.translate(0, 4.5);
  trace();
  ctx.strokeStyle = 'rgba(12, 34, 28, 0.3)';
  ctx.lineWidth = bodyOutline;
  ctx.stroke();
  ctx.restore();

  // Лапы рисуем первыми, чтобы тело закрыло их основания.
  drawLegs(pts, t, who);

  // Tail first, so the body covers its base.
  drawTail(pts, t, who);

  // Long body.
  trace();
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = bodyOutline;
  ctx.stroke();

  trace();
  ctx.strokeStyle = who.body;
  ctx.lineWidth = bodyFill;
  if (neon) {
    ctx.save();
    ctx.shadowColor = '#2de2e6';
    ctx.shadowBlur = 16;
    ctx.stroke();
    ctx.restore();
  } else {
    ctx.stroke();
  }

  drawBodyPattern(pts, who);
  drawHead(pts[0], game.direction, t, who, game.eatFlash);
  if (game.owned.includes('perk_steady') && game.runTime < STEADY_START_MS)
    drawSteadyHalo(pts[0], t);
  if (game.shield) drawShieldBubble(pts[0], t);
  ctx.restore();
}

/** Мягкое зелёное кольцо вокруг головы: показывает «Спокойный старт». */
function drawSteadyHalo(p, t) {
  const remaining = Math.max(0, STEADY_START_MS - game.runTime);
  const fraction = remaining / STEADY_START_MS;
  const pulse = game.reduceMotion ? 1 : 0.78 + 0.22 * Math.sin(t * 3.4);
  const r = CELL * 0.9;
  ctx.save();
  ctx.translate(p.x, p.y);
  const halo = ctx.createRadialGradient(0, 0, r * 0.5, 0, 0, r);
  halo.addColorStop(0, 'rgba(150, 235, 190, 0)');
  halo.addColorStop(0.72, `rgba(150, 235, 190, ${0.08 + pulse * 0.08})`);
  halo.addColorStop(1, 'rgba(150, 235, 190, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 0, r - 2, -Math.PI / 2, -Math.PI / 2 + TAU * fraction);
  ctx.strokeStyle = `rgba(170, 245, 205, ${0.5 + pulse * 0.3})`;
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.restore();
}

/** Полупрозрачный пузырь вокруг головы: показывает, что щит активен. */
function drawShieldBubble(p, t) {
  const pulse = game.reduceMotion ? 1 : 0.75 + 0.25 * Math.sin(t * 4.2);
  const r = CELL * 0.74;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, TAU);
  ctx.fillStyle = `rgba(176, 208, 255, ${0.08 + pulse * 0.08})`;
  ctx.fill();
  ctx.strokeStyle = `rgba(214, 232, 255, ${0.55 + pulse * 0.35})`;
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-r * 0.38, -r * 0.38, 3.4, 0, TAU);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
  ctx.fill();
  ctx.restore();
}
