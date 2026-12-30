/* ============================================================
   Longcat Snake — отрисовка поля, кота, предметов и эффектов
   ============================================================ */

import { BOSS_NIGHT_VISION_CELLS, BOSS_TRAITS, CELL } from './config.js';
import { bossNightVision, stepInterval } from './rules.js';
import { game } from './state.js';
import { ctx } from './render-context.js';
import { drawCat } from './render-cat.js';

import {
  drawBoard,
  drawObstacles,
  drawSpecial,
  drawFood,
  drawParticles,
  drawFloaters,
  roundRectPath,
} from './render-world.js';
export { catEarShape, drawSparkle } from './render-cat.js';

export { MAX_PARTICLES, spawnBurst, spawnFadeSparkles, updateEffects } from './render-effects.js';
export { initRender } from './render-context.js';

/* ---------- Rendering ---------- */

function drawBossTelegraph(b, t) {
  if (!b || !(b.windup > 0)) return;
  const cells = b.segments || [];
  if (cells.length === 0) return;
  const dir = b.dash && (b.dash.x || b.dash.y) ? b.dash : { x: b.dx, y: b.dy };
  const trait = BOSS_TRAITS[b.kind] || BOSS_TRAITS.gray;
  const length = Math.max(1, Math.floor(Number(trait.dashCells) || 1));
  const blink = 0.5 + 0.5 * Math.sin(t * 22);
  const hx = cells[0].x;
  const hy = cells[0].y;
  ctx.save();
  for (let i = 1; i <= length; i++) {
    const cx = hx + dir.x * i;
    const cy = hy + dir.y * i;
    if (cx < 0 || cy < 0 || cx >= game.cols || cy >= game.rows) break;
    const px = (cx + 0.5) * CELL;
    const py = (cy + 0.5) * CELL;
    const size = CELL - 8;
    roundRectPath(px - size / 2, py - size / 2, size, size, 6);
    ctx.fillStyle = `rgba(255, 72, 48, ${0.16 + blink * 0.22})`;
    ctx.fill();
    ctx.strokeStyle = `rgba(255, 72, 48, ${0.5 + blink * 0.45})`;
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }
  ctx.restore();
}

// Ночной мыш гасит свет: кот видит только вокруг своей головы.
function drawNightVeil() {
  const head = game.segments[0];
  if (!head) return;
  const alpha = getAlpha();
  const cx = (head.x + 0.5 + game.direction.x * alpha) * CELL;
  const cy = (head.y + 0.5 + game.direction.y * alpha) * CELL;
  const vision = (game.boss && bossNightVision(game.boss)) || BOSS_NIGHT_VISION_CELLS;
  const radius = vision * CELL;
  const veil = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
  veil.addColorStop(0, 'rgba(6, 14, 20, 0)');
  veil.addColorStop(0.55, 'rgba(6, 14, 20, 0.06)');
  veil.addColorStop(0.85, 'rgba(6, 14, 20, 0.62)');
  veil.addColorStop(1, 'rgba(6, 14, 20, 0.86)');
  ctx.save();
  ctx.fillStyle = veil;
  ctx.fillRect(0, 0, game.size, game.size);
  ctx.restore();
}

// Ярость босса: слабая красная рамка по краю поля — она только намекает
// на ярость и не мешает смотреть на кота и босса.
function drawRageFrame(t) {
  const calm = game.lessFlash || game.reduceMotion;
  const pulse = calm ? 0 : 0.5 + 0.5 * Math.sin(t * 14);
  const size = game.size;
  const width = 3 + pulse * 2;
  ctx.save();
  ctx.strokeStyle = `rgba(255, 72, 48, ${0.1 + pulse * 0.12})`;
  ctx.lineWidth = width;
  ctx.strokeRect(width / 2, width / 2, size - width, size - width);
  ctx.restore();
}

function getAlpha() {
  if (game.state === 'running') {
    return Math.max(0, Math.min(1, game.acc / stepInterval(game.interval, game.slowRemaining)));
  }
  if (game.state === 'paused') return game.frozenAlpha;
  if (game.state === 'ready') return 0;
  return game.frozenAlpha;
}

export function draw(now) {
  ctx.setTransform(game.dpr, 0, 0, game.dpr, 0, 0);
  ctx.clearRect(0, 0, game.size, game.size);

  const t = now / 1000;
  drawBoard();
  drawObstacles(t);
  if (game.boss && game.boss.kind === 'night') drawNightVeil();
  if (game.boss && game.boss.windup > 0) drawBossTelegraph(game.boss, t);
  if (game.boss && game.boss.rage === 2) drawRageFrame(t);
  if (game.specialFood) drawSpecial(game.specialFood, t);
  if (game.food) drawFood(game.food, t);
  if (game.goldenFish) drawFood(game.goldenFish, t, true);
  drawParticles();
  if (game.segments.length > 0) drawCat(getAlpha(), t);
  drawFloaters();

  if (game.hitFlash > 0) {
    ctx.fillStyle = `rgba(233, 85, 60, ${game.hitFlash * 0.24})`;
    ctx.fillRect(0, 0, game.size, game.size);
  }
}
