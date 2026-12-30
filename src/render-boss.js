/* ============================================================
   Longcat Snake — отрисовка босса
   ============================================================ */

import { CELL, COLORS, TAU } from './config.js';
import { game } from './state.js';
import { ctx } from './render-context.js';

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
export function drawBoss(b, t) {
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
