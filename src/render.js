/* ============================================================
   Longcat Snake — отрисовка поля, кота, предметов и эффектов
   ============================================================ */

import { BOSS_NIGHT_VISION_CELLS, BOSS_TRAITS, CELL, COLORS, GATE_KIND, STEADY_START_MS, TAU } from './config.js';
import {
  boardPalette,
  bossNightVision,
  characterColors,
  goldenLifetime,
  hasBow,
  hasGoldenLure,
  hasTasty,
  legAnchors,
  pandaSections,
  pandaSpots,
  patternMarks,
  stepInterval,
  tastyLifetime,
} from './rules.js';
import { game } from './state.js';

let ctx = null;

export function initRender(canvas) {
  ctx = canvas.getContext('2d');
}

const PAW_SPOTS = [
  [0.1, 0.15, 0.24],
  [0.85, 0.1, -0.3],
  [0.15, 0.8, -0.16],
  [0.8, 0.85, 0.32],
  [0.5, 0.3, 0.5],
  [0.35, 0.65, -0.4],
];

/* ---------- Effects ---------- */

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

/* ---------- Rendering ---------- */

function drawPawMark(cx, cy, s, rot) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.beginPath();
  ctx.ellipse(0, s * 0.35, s * 0.52, s * 0.42, 0, 0, TAU);
  ctx.fill();
  const toes = [
    [-0.62, -0.25, -0.28],
    [-0.22, -0.62, -0.08],
    [0.22, -0.62, 0.08],
    [0.62, -0.25, 0.28],
  ];
  for (const [tx, ty, tr] of toes) {
    ctx.beginPath();
    ctx.ellipse(tx * s, ty * s, s * 0.22, s * 0.29, tr, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function drawBoard() {
  const theme = game.activeCosmetic;
  const neon = theme === 'theme_neon';
  const dark = document.body.classList.contains('theme-dark');
  const palette = boardPalette(game.season, { theme, neon, dark });
  ctx.fillStyle = palette.board;
  ctx.fillRect(0, 0, game.size, game.size);

  ctx.fillStyle = palette.light;
  for (let y = 0; y < game.rows; y++) {
    for (let x = 0; x < game.cols; x++) {
      if ((x + y) % 2 === 0) {
        ctx.fillRect(x * CELL, y * CELL, CELL, CELL);
      }
    }
  }

  ctx.fillStyle = palette.mark;
  for (const [fx, fy, rot] of PAW_SPOTS) {
    drawPawMark((fx * game.cols + 0.5) * CELL, (fy * game.rows + 0.5) * CELL, CELL * 0.3, rot);
  }

  const vignette = ctx.createRadialGradient(
    game.size / 2,
    game.size / 2,
    game.size * 0.32,
    game.size / 2,
    game.size / 2,
    game.size * 0.72,
  );
  vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vignette.addColorStop(1, neon ? 'rgba(0, 0, 0, 0.45)' : 'rgba(0, 0, 0, 0.24)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, game.size, game.size);
}

function drawSparkle(x, y, radius, alpha, rotation, color = '255, 246, 201') {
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

function drawFood(f, t, golden = false) {
  const cx = (f.x + 0.5) * CELL;
  const cy = (f.y + 0.5) * CELL;
  const bob = Math.sin(t * (golden ? 4.1 : 3.4)) * (golden ? 1.9 : 1.6);
  const pulse = 0.5 + 0.5 * Math.sin(t * (golden ? 5.4 : 4.2));
  const urgent = golden && game.goldenRemaining < 1500;
  const lure = golden && hasGoldenLure(game.owned);

  // Warm halo so the fish is easy to spot.
  const haloRadius = golden ? (lure ? 34 : 27) : 20;
  const halo = ctx.createRadialGradient(cx, cy, 2, cx, cy, haloRadius);
  if (golden) {
    halo.addColorStop(0, `rgba(255, 214, 92, ${(lure ? 0.5 : 0.4) + pulse * 0.2})`);
    halo.addColorStop(0.6, `rgba(255, 196, 64, ${(lure ? 0.24 : 0.16) + pulse * 0.08})`);
    halo.addColorStop(1, 'rgba(255, 214, 92, 0)');
  } else {
    halo.addColorStop(0, `rgba(244, 182, 63, ${0.24 + pulse * 0.1})`);
    halo.addColorStop(1, 'rgba(244, 182, 63, 0)');
  }
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, haloRadius, 0, TAU);
  ctx.fill();

  // Shadow under the plate.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.26)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 9.5, golden ? 11 : 10, 3.2, 0, 0, TAU);
  ctx.fill();

  // Plate.
  ctx.fillStyle = golden ? '#fff3cf' : '#f7eedc';
  ctx.strokeStyle = golden ? '#f4b63f' : 'rgba(32, 38, 31, 0.35)';
  ctx.lineWidth = golden ? 2 : 1.4;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 5 + bob * 0.35, 12, 5.4, 0, 0, TAU);
  ctx.fill();
  ctx.stroke();

  // Fish on the plate. Near the end of its life the golden fish blinks.
  const blink = urgent ? 0.62 + 0.38 * (0.5 + 0.5 * Math.sin(t * 16)) : 1;
  ctx.save();
  ctx.globalAlpha = blink;
  ctx.translate(cx, cy - 1.2 + bob);
  ctx.rotate(golden ? -0.18 : -0.24);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  ctx.fillStyle = golden ? '#ff8a3d' : COLORS.tomato;
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-6, 0);
  ctx.lineTo(-14.5, -5.6);
  ctx.quadraticCurveTo(-12.2, 0, -14.5, 5.6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  let bodyFill = COLORS.mustard;
  if (golden) {
    const shine = ctx.createLinearGradient(0, -5.4, 0, 5.4);
    shine.addColorStop(0, '#fff4ae');
    shine.addColorStop(0.5, '#ffd45e');
    shine.addColorStop(1, '#f3a521');
    bodyFill = shine;
  }
  ctx.fillStyle = bodyFill;
  ctx.beginPath();
  ctx.ellipse(0, 0, golden ? 8.7 : 8.2, golden ? 5.4 : 5, 0, 0, TAU);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = golden ? 'rgba(255, 255, 255, 0.65)' : 'rgba(255, 255, 255, 0.42)';
  ctx.beginPath();
  ctx.ellipse(-0.6, -2.1, 3.8, 1.3, -0.15, 0, TAU);
  ctx.fill();

  ctx.fillStyle = COLORS.ink;
  ctx.beginPath();
  ctx.arc(4.2, -1.3, 1.5, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(4.65, -1.8, 0.55, 0, TAU);
  ctx.fill();

  ctx.strokeStyle = golden ? 'rgba(32, 38, 31, 0.65)' : 'rgba(32, 38, 31, 0.5)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(1.8, 0, 2.6, -0.9, 0.9);
  ctx.stroke();
  ctx.restore();

  // Sparkles.
  if (golden) {
    drawSparkle(cx + 11, cy - 10 + bob * 0.5, 4.2 + pulse * 1.1, 0.7 + pulse * 0.3, t * 0.9);
    drawSparkle(cx - 11, cy + 7 - bob * 0.4, 3 + (1 - pulse) * 0.9, 0.5 + (1 - pulse) * 0.4, -t * 0.7);
  } else {
    const sparkle = 0.45 + 0.55 * pulse;
    drawSparkle(cx + 11, cy - 10 + bob * 0.6, 3.2 + sparkle * 1.8, 0.45 + sparkle * 0.55, t * 0.6);
  }

  // «Золотая приманка»: вокруг рыбки кружат искры и пульсирует кольцо.
  if (lure) {
    const spin = game.reduceMotion ? 0.4 : t * 1.5;
    for (let i = 0; i < 6; i++) {
      const angle = spin + (i * TAU) / 6;
      const sx = cx + Math.cos(angle) * 21;
      const sy = cy + Math.sin(angle) * 21 * 0.84;
      const twinkle = 0.55 + 0.45 * Math.sin(t * 5 + i * 1.3);
      ctx.fillStyle = `rgba(255, 236, 150, ${0.45 + twinkle * 0.5})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 1.8 + twinkle * 1.2, 0, TAU);
      ctx.fill();
    }
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, 22.5, 0, TAU);
    ctx.strokeStyle = `rgba(255, 224, 120, ${0.3 + pulse * 0.28})`;
    ctx.lineWidth = 1.7;
    ctx.setLineDash([4, 5]);
    ctx.lineDashOffset = game.reduceMotion ? 0 : -t * 12;
    ctx.stroke();
    ctx.restore();
  }

  // Countdown ring for the golden fish.
  if (golden) {
    const fraction = Math.max(0, Math.min(1, game.goldenRemaining / goldenLifetime(game.owned)));
    const ringRadius = lure ? 17 : 15.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx, cy, ringRadius, 0, TAU);
    ctx.strokeStyle = 'rgba(255, 243, 207, 0.24)';
    ctx.lineWidth = lure ? 2.8 : 2.4;
    ctx.stroke();
    if (fraction > 0) {
      ctx.beginPath();
      ctx.arc(cx, cy, ringRadius, -Math.PI / 2, -Math.PI / 2 + TAU * fraction);
      ctx.strokeStyle = urgent ? '#ff9a5a' : lure ? '#fff2b0' : '#ffe788';
      ctx.lineWidth = lure ? 3.4 : 2.6;
      ctx.stroke();
    }
  }
}

function drawSpecial(f, t) {
  const cx = (f.x + 0.5) * CELL;
  const cy = (f.y + 0.5) * CELL;
  const bob = Math.sin(t * 3.8 + 1) * 1.7;
  const pulse = 0.5 + 0.5 * Math.sin(t * 4.6);
  const urgent = game.specialRemaining < 1800;
  const tasty = hasTasty(game.owned);
  const lifetime = tastyLifetime(game.owned);
  const rgb = f.kind === 'mouse' ? '196, 208, 220' : f.kind === 'milk' ? '170, 215, 235' : f.kind === 'shield' ? '180, 190, 230' : '132, 210, 148';

  // Soft halo.
  const halo = ctx.createRadialGradient(cx, cy, 2, cx, cy, 21);
  halo.addColorStop(0, `rgba(${rgb}, ${0.26 + pulse * 0.12})`);
  halo.addColorStop(1, `rgba(${rgb}, 0)`);
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, 21, 0, TAU);
  ctx.fill();

  ctx.fillStyle = 'rgba(0, 0, 0, 0.26)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 9.5, 10, 3.2, 0, 0, TAU);
  ctx.fill();

  const blink = urgent ? 0.62 + 0.38 * (0.5 + 0.5 * Math.sin(t * 16)) : 1;
  ctx.save();
  ctx.globalAlpha = blink;
  ctx.translate(cx, cy - 1 + bob);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (f.kind === 'mouse') {
    ctx.rotate(-0.14);
    // Tail.
    ctx.strokeStyle = '#d98ba8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-8, 1.5);
    ctx.quadraticCurveTo(-15, 3, -14, -4);
    ctx.stroke();
    // Ear.
    ctx.fillStyle = '#aeb9c6';
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(4.6, -4.2, 3.4, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = COLORS.pink;
    ctx.beginPath();
    ctx.arc(4.6, -4.2, 1.6, 0, TAU);
    ctx.fill();
    // Body.
    ctx.fillStyle = '#b9c4d0';
    ctx.beginPath();
    ctx.ellipse(-2, 1, 8.6, 6, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
    // Head.
    ctx.beginPath();
    ctx.ellipse(6.2, 1.6, 5, 4.2, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
    // Belly.
    ctx.fillStyle = 'rgba(255, 250, 240, 0.7)';
    ctx.beginPath();
    ctx.ellipse(-1.5, 3.4, 4.6, 2.4, 0, 0, TAU);
    ctx.fill();
    // Eye.
    ctx.fillStyle = COLORS.ink;
    ctx.beginPath();
    ctx.arc(7.6, 0.6, 1.4, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(8, 0.2, 0.55, 0, TAU);
    ctx.fill();
    // Nose.
    ctx.fillStyle = COLORS.tomato;
    ctx.beginPath();
    ctx.arc(11.1, 2.4, 1.3, 0, TAU);
    ctx.fill();
  } else if (f.kind === 'milk') {
    // Saucer.
    ctx.fillStyle = '#efe7d6';
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 5.6, 12.5, 5, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
    // Milk surface.
    ctx.fillStyle = '#fffdf6';
    ctx.beginPath();
    ctx.ellipse(0, 4, 9.6, 3.4, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(32, 38, 31, 0.4)';
    ctx.lineWidth = 1.3;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.beginPath();
    ctx.ellipse(-2.4, 3, 3.2, 1.1, -0.2, 0, TAU);
    ctx.fill();
  } else if (f.kind === 'shield') {
    // Shield badge.
    ctx.fillStyle = '#dfe4f4';
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -9);
    ctx.quadraticCurveTo(9, -6, 9, 2);
    ctx.quadraticCurveTo(9, 9, 0, 12);
    ctx.quadraticCurveTo(-9, 9, -9, 2);
    ctx.quadraticCurveTo(-9, -6, 0, -9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = COLORS.tomato;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-3, 1);
    ctx.lineTo(0, 4.5);
    ctx.lineTo(4.5, -2);
    ctx.stroke();
  } else {
    // Stem.
    ctx.strokeStyle = '#2e7d54';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-6, 9.5);
    ctx.quadraticCurveTo(-1.5, 2, 4, -7.5);
    ctx.stroke();
    // Leaves.
    const leaves = [
      [-4.6, 5.6, -3.4, -0.5],
      [-0.6, 2.2, -3.3, -0.55],
      [2.2, -1.6, -3.2, -0.6],
      [-1, 5.8, -3.2, 0.45],
      [2.6, 2.2, -3.2, 0.4],
      [4.2, -6.2, -3.4, 0.1],
    ];
    for (const [lx, ly, rx, rot] of leaves) {
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(rot);
      ctx.fillStyle = '#5fc27a';
      ctx.strokeStyle = COLORS.ink;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.ellipse(0, 0, -rx, 2.2, 0, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = 'rgba(32, 38, 31, 0.35)';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(1.8, 0);
      ctx.lineTo(-rx * 0.75, 0);
      ctx.stroke();
      ctx.restore();
    }
  }
  ctx.restore();

  // Sparkle.
  const sparkle = 0.45 + 0.55 * pulse;
  drawSparkle(cx + 11, cy - 10 + bob * 0.6, 3.2 + sparkle * 1.8, 0.45 + sparkle * 0.55, t * 0.6);

  // Countdown ring.
  const fraction = Math.max(0, Math.min(1, game.specialRemaining / lifetime));
  const ringRadius = 15.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx, cy, ringRadius, 0, TAU);
  ctx.strokeStyle = 'rgba(255, 250, 240, 0.24)';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  if (fraction > 0) {
    ctx.beginPath();
    ctx.arc(cx, cy, ringRadius, -Math.PI / 2, -Math.PI / 2 + TAU * fraction);
    ctx.strokeStyle = urgent ? '#ff9a5a' : tasty ? '#ffd36b' : '#e9f4e2';
    ctx.lineWidth = 2.6;
    ctx.stroke();
  }

  if (tasty) {
    // Золотое кольцо и искры: бонус «Лакомый кусочек» видно сразу.
    const glow = 0.5 + 0.5 * pulse;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, 19.5, 0, TAU);
    ctx.strokeStyle = `rgba(255, 211, 107, ${0.35 + glow * 0.3})`;
    ctx.lineWidth = 2;
    ctx.setLineDash([3, 4]);
    ctx.stroke();
    ctx.restore();
    for (let i = 0; i < 3; i++) {
      const angle = t * 1.5 + (i * TAU) / 3;
      drawSparkle(cx + Math.cos(angle) * 21, cy + Math.sin(angle) * 21, 2.2 + glow, 0.45 + glow * 0.4, angle);
    }
  }
}

function roundRectPath(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawBox(cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.06);

  ctx.fillStyle = 'rgba(0, 0, 0, 0.26)';
  ctx.beginPath();
  ctx.ellipse(0, 11, 12.5, 3.4, 0, 0, TAU);
  ctx.fill();

  ctx.lineJoin = 'round';
  ctx.fillStyle = '#c98f55';
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 2.2;
  roundRectPath(-12, -11, 24, 22, 3.5);
  ctx.fill();
  ctx.stroke();

  // Left flap open a little.
  ctx.fillStyle = '#b57a42';
  ctx.beginPath();
  ctx.moveTo(-12, -11);
  ctx.lineTo(-16, -14.5);
  ctx.lineTo(-4, -14);
  ctx.lineTo(-2, -11);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Tape stripe.
  ctx.fillStyle = '#f2dca8';
  ctx.fillRect(-3, -11, 6, 22);
  ctx.strokeStyle = 'rgba(32, 38, 31, 0.32)';
  ctx.lineWidth = 1.1;
  ctx.strokeRect(-3, -11, 6, 22);
  ctx.restore();
}

function drawPillow(cx, cy, seed) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((seed - 0.5) * 0.3);

  ctx.fillStyle = 'rgba(0, 0, 0, 0.26)';
  ctx.beginPath();
  ctx.ellipse(0, 11, 12.5, 3.2, 0, 0, TAU);
  ctx.fill();

  ctx.lineJoin = 'round';
  const w = 24;
  const h = 20;
  // Soft pillow with pinched corners.
  ctx.beginPath();
  ctx.moveTo(-w / 2, -h / 2);
  ctx.quadraticCurveTo(0, -h / 2 + 3, w / 2, -h / 2);
  ctx.quadraticCurveTo(w / 2 - 3, 0, w / 2, h / 2);
  ctx.quadraticCurveTo(0, h / 2 - 3, -w / 2, h / 2);
  ctx.quadraticCurveTo(-w / 2 + 3, 0, -w / 2, -h / 2);
  ctx.closePath();
  ctx.fillStyle = '#d98ba8';
  ctx.fill();
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Inner stitching.
  ctx.setLineDash([2.6, 2.6]);
  ctx.strokeStyle = 'rgba(255, 250, 240, 0.7)';
  ctx.lineWidth = 1.2;
  roundRectPath(-w / 2 + 5, -h / 2 + 4.5, w - 10, h - 9, 4);
  ctx.stroke();
  ctx.setLineDash([]);

  // Corner tufts.
  ctx.fillStyle = COLORS.mustard;
  for (const [tx, ty] of [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]]) {
    ctx.beginPath();
    ctx.arc(tx * 0.92, ty * 0.92, 2, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function drawBowl(cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);

  ctx.fillStyle = 'rgba(0, 0, 0, 0.26)';
  ctx.beginPath();
  ctx.ellipse(0, 11, 12.5, 3.4, 0, 0, TAU);
  ctx.fill();

  ctx.lineJoin = 'round';
  // Bowl body.
  ctx.beginPath();
  ctx.moveTo(-12.5, -3);
  ctx.quadraticCurveTo(-11.5, 10, 0, 10.5);
  ctx.quadraticCurveTo(11.5, 10, 12.5, -3);
  ctx.closePath();
  ctx.fillStyle = '#6fa8bf';
  ctx.fill();
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Rim.
  ctx.beginPath();
  ctx.ellipse(0, -3, 12.5, 4.2, 0, 0, TAU);
  ctx.fillStyle = '#a9d3e2';
  ctx.fill();
  ctx.stroke();

  // Inner shadow.
  ctx.beginPath();
  ctx.ellipse(0, -2.6, 9, 2.4, 0, 0, TAU);
  ctx.fillStyle = '#3d5866';
  ctx.fill();

  // Paw mark on the side.
  ctx.fillStyle = 'rgba(255, 250, 240, 0.85)';
  ctx.beginPath();
  ctx.ellipse(0, 3.4, 3.2, 2.4, 0, 0, TAU);
  ctx.fill();
  for (const [px, py] of [[-3.6, 0.8], [-1.3, -0.4], [1.3, -0.4], [3.6, 0.8]]) {
    ctx.beginPath();
    ctx.arc(px, py, 1.15, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function drawYarn(cx, cy, seed) {
  ctx.save();
  ctx.translate(cx, cy);

  ctx.fillStyle = 'rgba(0, 0, 0, 0.26)';
  ctx.beginPath();
  ctx.ellipse(0, 11, 12, 3.2, 0, 0, TAU);
  ctx.fill();

  // Loose thread.
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(8, 7);
  ctx.quadraticCurveTo(15, 11, 12, 15);
  ctx.stroke();
  ctx.strokeStyle = '#f4b63f';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Ball.
  ctx.beginPath();
  ctx.arc(0, -1, 11.5, 0, TAU);
  ctx.fillStyle = '#f4b63f';
  ctx.fill();
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Thread wraps.
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, -1, 10.2, 0, TAU);
  ctx.clip();
  ctx.strokeStyle = 'rgba(32, 38, 31, 0.4)';
  ctx.lineWidth = 1.3;
  const shift = (seed - 0.5) * 4;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.ellipse(0, -1, 10.5, 4.2, 0.7 + i * 0.42, 0, TAU);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.ellipse(shift, -1, 4, 10.5, 0.15, 0, TAU);
  ctx.stroke();
  ctx.restore();
  ctx.restore();
}

/** Закрытые ворота лабиринта: дверца с замком, пока кот не съел рыбку. */
function drawGate(cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);

  ctx.fillStyle = 'rgba(0, 0, 0, 0.26)';
  ctx.beginPath();
  ctx.ellipse(0, 11.5, 12.5, 3.4, 0, 0, TAU);
  ctx.fill();

  ctx.lineJoin = 'round';
  ctx.fillStyle = '#f4b63f';
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 2.2;
  roundRectPath(-12, -13, 24, 24, 4);
  ctx.fill();
  ctx.stroke();

  // Planks.
  ctx.strokeStyle = 'rgba(32, 38, 31, 0.4)';
  ctx.lineWidth = 1.4;
  for (const px of [-4, 4]) {
    ctx.beginPath();
    ctx.moveTo(px, -11);
    ctx.lineTo(px, 9);
    ctx.stroke();
  }

  // Lock.
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -1.5, 3.4, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = COLORS.cream;
  roundRectPath(-5, -2, 10, 9.5, 2.2);
  ctx.fill();
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 1.7;
  ctx.stroke();
  ctx.fillStyle = COLORS.ink;
  ctx.beginPath();
  ctx.arc(0, 2.1, 1.4, 0, TAU);
  ctx.fill();
  ctx.fillRect(-0.7, 2.4, 1.4, 2.6);
  ctx.restore();
}

/** Робот-пылесос: круглый, с глазами, ездит по клеткам и плавно переезжает. */
function drawMover(m, t) {
  const k = Math.max(0, Math.min(1, m.acc / m.stepMs));
  const cx = (m.px + (m.x - m.px) * k + 0.5) * CELL;
  const cy = (m.py + (m.y - m.py) * k + 0.5) * CELL + Math.sin(t * 7 + m.seed * 10) * 0.6;

  ctx.save();
  ctx.translate(cx, cy);

  ctx.fillStyle = 'rgba(0, 0, 0, 0.26)';
  ctx.beginPath();
  ctx.ellipse(0, 10.5, 11.5, 3.4, 0, 0, TAU);
  ctx.fill();

  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.arc(0, 0, 11, 0, TAU);
  ctx.fillStyle = '#7f76c4';
  ctx.fill();
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Rim.
  ctx.beginPath();
  ctx.arc(0, 0, 8.6, 0, TAU);
  ctx.strokeStyle = 'rgba(255, 250, 240, 0.45)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Warning light on top.
  ctx.fillStyle = '#f4b63f';
  ctx.beginPath();
  ctx.arc(0, -8.2, 2.4, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 1.3;
  ctx.stroke();

  // Face turns toward the direction of travel.
  ctx.rotate(Math.atan2(m.dy, m.dx));
  ctx.fillStyle = COLORS.cream;
  for (const ey of [-3.3, 3.3]) {
    ctx.beginPath();
    ctx.arc(3.6, ey, 2.3, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = COLORS.ink;
  for (const ey of [-3.3, 3.3]) {
    ctx.beginPath();
    ctx.arc(4.4, ey, 1.1, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

// Телеграф рывка: во время замаха босс показывает клетки, куда рванёт.
// Король показывает две клетки, остальные виды — одну. Рисуется поверх
// темноты ночного мыша, чтобы предупреждение всегда было видно.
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

function drawObstacles(t) {
  for (const o of game.obstacles) {
    const cx = (o.x + 0.5) * CELL;
    const cy = (o.y + 0.5) * CELL;
    if (o.kind === 'box') drawBox(cx, cy);
    else if (o.kind === GATE_KIND) drawGate(cx, cy);
    else if (o.kind === 'pillow') drawPillow(cx, cy + Math.sin(t * 1.8 + o.seed * 6) * 0.5, o.seed);
    else if (o.kind === 'bowl') drawBowl(cx, cy);
    else drawYarn(cx, cy, o.seed);
  }
  for (const m of game.movers) drawMover(m, t);
  if (game.boss) drawBoss(game.boss, t);
}

/* ---------- Босс: большая мышь из трёх частей, как длинный кот ---------- */

// Расцветки четырёх боссов-мышей. Вид приходит в b.kind.
const BOSS_LOOKS = {
  gray: {
    id: 'A',
    fur: '#a9adb2',
    furShade: '#868c93',
    belly: '#f6ead8',
    earInner: '#f3b2ad',
    tail: '#f3b2ad',
    nose: '#e9553c',
    eye: '#20261f',
    outline: '#20261f',
    whisker: '#20261f',
    paw: '#d8c3ad',
    teeth: false,
    brows: false,
    crown: false,
    bodyRX: 14,
    bodyRY: 13,
    earL: 8.2,
    earR: 7.4,
  },
  king: {
    id: 'B',
    fur: '#5d6978',
    furShade: '#48525f',
    belly: '#fffaf0',
    earInner: '#f3b2ad',
    tail: '#d8a0b8',
    tailTip: '#fffaf0',
    nose: '#f08a7e',
    eye: '#20261f',
    outline: '#20261f',
    whisker: '#fffaf0',
    paw: '#c9b9a6',
    teeth: false,
    brows: true,
    crown: true,
    bodyRX: 15.5,
    bodyRY: 14.5,
    earL: 7.6,
    earR: 6.8,
  },
  bully: {
    id: 'C',
    fur: '#b07a4f',
    furShade: '#8f5f3a',
    belly: '#f3d9b0',
    earInner: '#e58f86',
    tail: '#e58f86',
    tailTip: '#8f5f3a',
    nose: '#e9553c',
    eye: '#20261f',
    outline: '#20261f',
    whisker: '#20261f',
    paw: '#d8b38a',
    teeth: true,
    brows: true,
    crown: false,
    bodyRX: 14,
    bodyRY: 12.5,
    earL: 8.6,
    earR: 7.8,
    snout: 2,
  },
  night: {
    id: 'D',
    fur: '#34343b',
    furShade: '#24242a',
    belly: '#fffaf0',
    earInner: '#f3b2ad',
    tail: '#f3b2ad',
    nose: '#f08a7e',
    eye: '#f4b63f',
    outline: '#fffaf0',
    whisker: '#fffaf0',
    paw: '#c9b9a6',
    teeth: false,
    brows: false,
    crown: false,
    bodyRX: 14,
    bodyRY: 13,
    earL: 8.4,
    earR: 7.6,
  },
  bossking: {
    id: 'K',
    fur: '#7a5f9c',
    furShade: '#5c4678',
    belly: '#f6ecff',
    earInner: '#f3b2ad',
    tail: '#d8a0b8',
    tailTip: '#fffaf0',
    nose: '#f08a7e',
    eye: '#f4b63f',
    outline: '#fffaf0',
    whisker: '#fffaf0',
    paw: '#c9b9a6',
    teeth: true,
    brows: true,
    crown: true,
    bodyRX: 16,
    bodyRY: 15,
    earL: 7.4,
    earR: 6.6,
  },
};

function bossRoundRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Длинный хвост — третья часть босса. Тянется от туловища через клетку хвоста. */
function drawBossPathTail(v, bodyP, tailP, t, seed, enraged) {
  let bx = tailP.x - bodyP.x;
  let by = tailP.y - bodyP.y;
  const len = Math.hypot(bx, by) || 1;
  bx /= len;
  by /= len;
  const nx = -by;
  const ny = bx;
  const sway = Math.sin(t * 3.2 + seed * 6) * 5;
  const tipX = tailP.x + bx * CELL * 0.95 + nx * sway;
  const tipY = tailP.y + by * CELL * 0.95 + ny * sway;
  const ctrlX = tailP.x + bx * CELL * 0.5 - nx * sway * 0.6;
  const ctrlY = tailP.y + by * CELL * 0.5 - ny * sway * 0.6;
  const trace = () => {
    ctx.beginPath();
    ctx.moveTo(bodyP.x, bodyP.y);
    ctx.lineTo(tailP.x, tailP.y);
    ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
  };
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const thick = v.id === 'B';
  const inner = thick ? 8.4 : 7;
  trace();
  ctx.strokeStyle = v.outline;
  ctx.lineWidth = inner + 3;
  ctx.stroke();
  trace();
  ctx.strokeStyle = enraged && v.id === 'A' ? '#ff8f86' : v.tail;
  ctx.lineWidth = inner;
  ctx.stroke();
  if (v.tailTip) {
    ctx.beginPath();
    ctx.arc(tipX, tipY, thick ? 3.6 : 2.6, 0, TAU);
    ctx.fillStyle = v.tailTip;
    ctx.fill();
    ctx.strokeStyle = v.outline;
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }
  if (v.id === 'C') {
    ctx.save();
    ctx.strokeStyle = 'rgba(32, 38, 31, 0.28)';
    ctx.lineWidth = 1.2;
    for (const [f, side] of [
      [0.35, 1],
      [0.6, -1],
      [0.85, 1],
    ]) {
      const px = tailP.x + bx * CELL * 0.9 * f + nx * side * (inner * 0.5);
      const py = tailP.y + by * CELL * 0.9 * f + ny * side * (inner * 0.5);
      ctx.beginPath();
      ctx.arc(px, py, 2.2, 0.2, 2.5);
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}

function drawBossEar(v, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fillStyle = v.fur;
  ctx.fill();
  ctx.strokeStyle = v.outline;
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, r * 0.56, 0, TAU);
  ctx.fillStyle = v.earInner;
  ctx.fill();
  if (v.id === 'C') {
    ctx.beginPath();
    ctx.arc(x - r * 0.62, y, r * 0.4, 0, TAU);
    ctx.fillStyle = v.fur;
    ctx.fill();
    ctx.strokeStyle = v.outline;
    ctx.lineWidth = 1.8;
    ctx.stroke();
  }
}

/** Корона короля: видна сверху, как звёздочка на макушке. */
function drawBossCrown(cx, cy) {
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 === 0 ? 9 : 5.6;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = '#f4b63f';
  ctx.fill();
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 1.8;
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, 2.4, 0, TAU);
  ctx.fillStyle = '#e9553c';
  ctx.fill();
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.restore();
}

/** Голова мыши сверху: симметричная, поэтому поворачивается без зеркала. */
function drawBossHead(v, enraged) {
  const snout = v.snout || 0;
  // Передние лапы выглядывают по бокам из-под головы.
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(0, side * 12.2, 4.2, 2.4, side * 0.3, 0, TAU);
    ctx.fillStyle = v.paw;
    ctx.fill();
    ctx.strokeStyle = v.outline;
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }

  // Уши сзади по бокам, голова закрывает их основания.
  drawBossEar(v, -5, -11.2, v.earL);
  drawBossEar(v, -5, 11.2, v.earR);

  // Голова с вытянутой мордочкой, симметричная относительно оси движения.
  ctx.beginPath();
  ctx.moveTo(17.5 + snout, 0);
  ctx.bezierCurveTo(13.5 + snout * 0.6, -6.5, 5, -11.5, -3, -11.2);
  ctx.bezierCurveTo(-10, -10.8, -13, -5.8, -13, 0);
  ctx.bezierCurveTo(-13, 5.8, -10, 10.8, -3, 11.2);
  ctx.bezierCurveTo(5, 11.5, 13.5 + snout * 0.6, 6.5, 17.5 + snout, 0);
  ctx.closePath();
  ctx.fillStyle = v.fur;
  ctx.fill();
  ctx.strokeStyle = v.outline;
  ctx.lineWidth = 2.3;
  ctx.lineJoin = 'round';
  ctx.stroke();

  // Светлая мордочка.
  ctx.beginPath();
  ctx.ellipse(7.5 + snout * 0.5, 0, 7.6, 6.2, 0, 0, TAU);
  ctx.fillStyle = v.belly;
  ctx.globalAlpha = 0.92;
  ctx.fill();
  ctx.globalAlpha = 1;

  // Глаза по бокам мордочки.
  for (const side of [-1, 1]) {
    const ex = 3.2;
    const ey = side * 4.9;
    const r = 2.9;
    if (enraged) {
      ctx.save();
      ctx.shadowColor = 'rgba(255, 59, 48, 0.9)';
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.arc(ex, ey, r, 0, TAU);
      ctx.fillStyle = '#ff3b30';
      ctx.fill();
      ctx.restore();
      ctx.beginPath();
      ctx.arc(ex - r * 0.25, ey - side * r * 0.28, r * 0.32, 0, TAU);
      ctx.fillStyle = '#ffd6d2';
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(ex, ey, r, 0, TAU);
      ctx.fillStyle = v.eye;
      ctx.fill();
      if (v.eye !== '#20261f') {
        ctx.beginPath();
        ctx.ellipse(ex + 0.3, ey, r * 0.36, r * 0.52, 0, 0, TAU);
        ctx.fillStyle = '#20261f';
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(ex - r * 0.3, ey - side * r * 0.3, r * 0.3, 0, TAU);
      ctx.fillStyle = '#fffaf0';
      ctx.fill();
    }
  }

  // Сердитые брови.
  if (enraged || v.brows) {
    ctx.save();
    ctx.strokeStyle = v.outline;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.globalAlpha = enraged ? 1 : 0.8;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(-2.0, side * 8.4);
      ctx.lineTo(5.0, side * 5.6);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Рот и зубы у кончика мордочки.
  if (enraged) {
    ctx.beginPath();
    ctx.ellipse(12.6 + snout * 0.6, 0, 3.0, 3.8, 0, 0, TAU);
    ctx.fillStyle = '#5a1712';
    ctx.fill();
    ctx.strokeStyle = v.outline;
    ctx.lineWidth = 1.3;
    ctx.stroke();
  }
  if (enraged || v.teeth) {
    ctx.fillStyle = '#fffaf0';
    for (const side of [-1, 1]) {
      bossRoundRect(12.4 + snout * 0.6, side * 2.2 - 1.3, 3.0, 2.6, 0.8);
      ctx.fill();
      ctx.strokeStyle = COLORS.ink;
      ctx.lineWidth = 0.9;
      ctx.stroke();
    }
  } else {
    ctx.save();
    ctx.strokeStyle = v.outline;
    ctx.lineWidth = 1.4;
    ctx.lineCap = 'round';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(14.8 + snout, side * 0.8);
      ctx.quadraticCurveTo(12.6, side * 2.6, 10.8, side * 1.8);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Нос на кончике.
  ctx.beginPath();
  ctx.arc(17.2 + snout, 0, 2.4, 0, TAU);
  ctx.fillStyle = v.nose;
  ctx.fill();
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 1;
  ctx.stroke();

  // Усы с двух сторон.
  ctx.save();
  ctx.strokeStyle = v.whisker;
  ctx.lineWidth = 1.1;
  ctx.lineCap = 'round';
  ctx.globalAlpha = v.id === 'D' ? 0.95 : 0.78;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(11.2, side * 5.8);
    ctx.quadraticCurveTo(18.5, side * 8.6, 25, side * 9.6);
    ctx.moveTo(11.6, side * 4.4);
    ctx.quadraticCurveTo(19, side * 5.4, 24.5, side * 5.0);
    ctx.stroke();
  }
  ctx.restore();

  if (v.crown) drawBossCrown(-3.5, 0);
}

/** Туловище босса сверху: круглая спинка, светлый живот и две задние лапы. */
function drawBossBody(v) {
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(-2, side * 12.4, 4.4, 2.5, side * 0.3, 0, TAU);
    ctx.fillStyle = v.paw;
    ctx.fill();
    ctx.strokeStyle = v.outline;
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }

  ctx.beginPath();
  ctx.ellipse(0, 0, v.bodyRX, v.bodyRY, 0, 0, TAU);
  ctx.fillStyle = v.fur;
  ctx.fill();
  ctx.strokeStyle = v.outline;
  ctx.lineWidth = 2.3;
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(2.0, 0, 8.6, 7.4, 0, 0, TAU);
  ctx.fillStyle = v.belly;
  ctx.fill();
}

/**
 * Босс: большая мышь из трёх частей — голова, туловище и длинный хвост.
 * Части ползут по клеткам друг за другом, как длинный кот: голова ведёт,
 * туловище и хвост идут след в след. Поэтому босс не крутится на месте.
 */
function drawBoss(b, t) {
  const cells = b.segments || [];
  if (cells.length < 2) return;
  const k = Math.max(0, Math.min(1, b.acc / b.stepMs));
  const at = (s) => ({
    x: (s.px + (s.x - s.px) * k + 0.5) * CELL,
    y: (s.py + (s.y - s.py) * k + 0.5) * CELL,
  });
  const headP = at(cells[0]);
  const bodyP = at(cells[1]);
  const tailP = at(cells[cells.length - 1]);
  // Замах перед рывком: босс замирает, злится (красные глаза) и дрожит.
  // Ярость в конце: сначала 0,5 с мигает, потом злится с красным пламенем.
  const winding = b.windup > 0;
  const warning = b.rage === 1;
  const raging = b.rage === 2;
  const calm = game.lessFlash || game.reduceMotion;
  if (winding || warning || raging) {
    const shake = calm ? 0 : Math.sin(t * 46) * (raging ? 2.2 : warning ? 1.9 : 1.6);
    headP.x += shake;
    bodyP.x += shake;
    tailP.x += shake;
  }
  const enraged = winding || warning || raging || b.stepMs <= 350;

  // Предупреждение перед яростью: частое мигание красным по всему телу
  // и пульсирующие кольца, чтобы кот успел отреагировать.
  if (warning) {
    const blink = calm ? 0.45 : 0.5 + 0.5 * Math.sin(t * 36);
    ctx.save();
    for (const p of [tailP, bodyP, headP]) {
      const radius = 22 + blink * 8;
      ctx.beginPath();
      ctx.arc(p.x, p.y, radius, 0, TAU);
      ctx.strokeStyle = `rgba(255, 120, 60, ${0.35 + blink * 0.55})`;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(p.x, p.y, radius - 4, 0, TAU);
      ctx.fillStyle = `rgba(255, 72, 48, ${0.18 + blink * 0.32})`;
      ctx.fill();
    }
    ctx.restore();
  }
  const look = BOSS_LOOKS[b.kind] || BOSS_LOOKS.gray;

  // Красный ореол ярости и языки пламени над головой — чтобы ярость
  // было видно сразу, даже краем глаза.
  if (raging) {
    const pulse = calm ? 0.55 : 0.5 + 0.5 * Math.sin(t * 14);
    ctx.save();
    for (const p of [tailP, bodyP, headP]) {
      const radius = 31 + pulse * 9;
      const glow = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, radius);
      glow.addColorStop(0, `rgba(255, 72, 48, ${0.5 + pulse * 0.2})`);
      glow.addColorStop(1, 'rgba(255, 72, 48, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(p.x, p.y, radius, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
    for (let i = 0; i < 3; i++) {
      const fx = headP.x + (i - 1) * 8 + Math.sin(t * 9 + i * 1.7) * 1.8;
      const fy = headP.y - 21 - pulse * 4 - Math.abs(i - 1) * 2;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(fx, fy - 9);
      ctx.quadraticCurveTo(fx + 5.5, fy - 1, fx, fy + 4);
      ctx.quadraticCurveTo(fx - 5.5, fy - 1, fx, fy - 9);
      ctx.closePath();
      ctx.fillStyle = '#ff5a36';
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(fx, fy - 4);
      ctx.quadraticCurveTo(fx + 2.6, fy, fx, fy + 2.5);
      ctx.quadraticCurveTo(fx - 2.6, fy, fx, fy - 4);
      ctx.closePath();
      ctx.fillStyle = '#ffd45e';
      ctx.fill();
      ctx.restore();
    }
  }

  // Направление движения: от туловища к голове. Внутри шага оно
  // меняется плавно, поэтому голова поворачивается без рывка.
  let vx = headP.x - bodyP.x;
  let vy = headP.y - bodyP.y;
  const vlen = Math.hypot(vx, vy);
  if (vlen > 0.001) {
    vx /= vlen;
    vy /= vlen;
  } else {
    vx = 1;
    vy = 0;
  }
  const angle = Math.atan2(vy, vx);

  // Тень под туловищем и головой.
  ctx.save();
  ctx.fillStyle = 'rgba(12, 34, 28, 0.26)';
  for (const p of [bodyP, headP]) {
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 10, 16, 5, 0, 0, TAU);
    ctx.fill();
  }
  ctx.restore();

  // Хвост рисуем первым, чтобы туловище закрыло его основание.
  drawBossPathTail(look, bodyP, tailP, t, b.seed || 0, enraged);

  // Шея соединяет туловище с головой, чтобы мышь была одним целым.
  ctx.save();
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(bodyP.x, bodyP.y);
  ctx.lineTo(headP.x, headP.y);
  ctx.strokeStyle = look.outline;
  ctx.lineWidth = 22;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(bodyP.x, bodyP.y);
  ctx.lineTo(headP.x, headP.y);
  ctx.strokeStyle = look.fur;
  ctx.lineWidth = 17;
  ctx.stroke();
  ctx.restore();

  // Туловище и голова смотрят по ходу движения и просто поворачиваются
  // вместе с изгибом пути. Мышь нарисована сверху и симметрична, поэтому
  // зеркало и сжатие не нужны: голова не схлопывается на поворотах.
  ctx.save();
  ctx.translate(bodyP.x, bodyP.y);
  ctx.rotate(angle);
  drawBossBody(look);
  ctx.restore();

  ctx.save();
  ctx.translate(headP.x, headP.y);
  ctx.rotate(angle);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  drawBossHead(look, enraged);
  ctx.restore();
}

/**
 * Smooth visual path of the cat for the current tick progress (alpha).
 * points[0] is the head tip; the last point is the tail tip.
 */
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
  trail_stars: { stroke: '#8fc7ff', tip: '#e6f4ff', glow: '#8fc7ff', sparkle: '220, 238, 255', stars: true },
  trail_bubbles: { stroke: '#9fd8ff', tip: '#e8f6ff', glow: '#9fd8ff', sparkle: '220, 240, 255', bubbles: true },
  trail_rainbow: { stroke: '#ffb86b', tip: '#fff3a6', glow: '#ffb86b', sparkle: '255, 235, 160', rainbow: true },
  trail_hearts: { stroke: '#ff7f9e', tip: '#ffd0dc', glow: '#ff7f9e', sparkle: '255, 190, 210', hearts: true },
  trail_snow: { stroke: '#bfe6ff', tip: '#ffffff', glow: '#bfe6ff', sparkle: '235, 248, 255', flakes: true },
};

const RAINBOW_COLORS = ['255, 107, 107', '255, 184, 77', '255, 230, 109', '123, 220, 138', '107, 184, 255', '180, 140, 255'];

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
  const cp = { x: tip.x + tx * 9 + px * (2 + sway * 0.4), y: tip.y + ty * 9 + py * (2 + sway * 0.4) };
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
  const gaps = who.pattern === 'spots' ? { minGap: 0.6, maxGap: 1.4 } : { minGap: 0.4, maxGap: 1.1 };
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
    ctx.ellipse(Math.cos(angle) * 0.16 * r, Math.sin(angle) * 0.16 * r, 0.12 * r, 0.09 * r, angle, 0, TAU);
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
    roundedTri([-0.02 * r, side * 0.3 * r], [-0.12 * r, side * 0.64 * r], [-0.26 * r, side * 0.34 * r], 0.24);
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
      roundedTri([-0.06 * r, side * 0.42 * r], [-0.54 * r, side * 1.06 * r], [-0.64 * r, side * 0.2 * r], 0.18);
      ctx.fillStyle = who.body;
      ctx.fill();
      ctx.strokeStyle = COLORS.ink;
      ctx.lineWidth = 2.6;
      ctx.stroke();
      roundedTri([-0.38 * r, side * 0.84 * r], [-0.54 * r, side * 1.06 * r], [-0.62 * r, side * 0.6 * r], 0.14);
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

function drawCat(alpha, t) {
  const base = characterColors(game.character, game.bow);
  const neon = game.activeCosmetic === 'theme_neon';
  const who = neon
    ? { ...base, body: '#2de2e6', inner: '#ff2bd6', nose: '#ff2bd6', tailTip: '#ff2bd6', stripe: '#ff8ae2' }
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
  if (game.owned.includes('perk_steady') && game.runTime < STEADY_START_MS) drawSteadyHalo(pts[0], t);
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

function drawParticles() {
  for (const p of game.particles) {
    const k = Math.min(1, p.life / p.max);
    ctx.globalAlpha = Math.max(0, 1 - k * k);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * (1 - k * 0.4), 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawFloaters() {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  for (const f of game.floaters) {
    const k = Math.min(1, f.life / f.max);
    const alpha = 1 - k * k;
    const y = game.reduceMotion ? f.y : f.y - 30 * (1 - Math.pow(1 - k, 2));
    ctx.font = `800 ${f.big ? 19 : 15}px "Unbounded Variable", "Arial Black", sans-serif`;
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.lineWidth = 5;
    ctx.strokeStyle = COLORS.ink;
    ctx.strokeText(f.text, f.x, y);
    ctx.fillStyle = f.big ? '#fff3a6' : '#ffe08a';
    ctx.fillText(f.text, f.x, y);
  }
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
