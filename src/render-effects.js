/* ============================================================
   Longcat Snake — частицы и плавающие подписи (эффекты)
   ============================================================ */

import { CELL, TAU } from './config.js';
import { game } from './state.js';

export const MAX_PARTICLES = 240;

export function spawnBurst(gx, gy, golden = false) {
  const cx = (gx + 0.5) * CELL;
  const cy = (gy + 0.5) * CELL;
  const colors = golden
    ? ['#ffe788', '#ffd45e', '#fff6c9', '#ffb02e', '#ffffff']
    : ['#f6b73c', '#e9553c', '#fff4de', '#ffd77a', '#f3b2ad'];
  const room = Math.max(0, MAX_PARTICLES - game.particles.length);
  const count = game.reduceMotion ? 0 : Math.min(golden ? 20 : 12, room);
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * TAU;
    const speed = (golden ? 70 : 55) + Math.random() * (golden ? 170 : 135);
    game.particles.push({
      x: cx,
      y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 45,
      life: 0,
      max: (golden ? 0.5 : 0.42) + Math.random() * 0.36,
      size: (golden ? 2.4 : 2) + Math.random() * 3.4,
      color: colors[i % colors.length],
    });
  }
}

export function spawnFadeSparkles(gx, gy) {
  if (game.reduceMotion) return;
  const cx = (gx + 0.5) * CELL;
  const cy = (gy + 0.5) * CELL;
  const room = Math.max(0, MAX_PARTICLES - game.particles.length);
  const count = Math.min(8, room);
  for (let i = 0; i < count; i++) {
    const angle = (i / 8) * TAU + 0.35;
    game.particles.push({
      x: cx,
      y: cy,
      vx: Math.cos(angle) * 42,
      vy: Math.sin(angle) * 42 - 12,
      life: 0,
      max: 0.4,
      size: 2.4,
      color: '#ffe788',
    });
  }
}

export function updateEffects(dt) {
  if (dt <= 0) return;
  for (const p of game.particles) {
    p.life += dt;
    p.vy += 250 * dt;
    p.vx *= 1 - Math.min(1, 1.7 * dt);
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  }
  game.particles = game.particles.filter((p) => p.life < p.max);
  for (const f of game.floaters) f.life += dt;
  game.floaters = game.floaters.filter((f) => f.life < f.max);
}
