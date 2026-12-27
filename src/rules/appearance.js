import {
  BASE_INTERVAL,
  CELL,
  CHARACTERS,
  COINS_PER_POINT,
  COINS_RUN_BASE,
  DAILY_TASKS,
  FIELDS,
  GATE_KIND,
  GOLD_CHANCE,
  GOLD_GUARANTEE,
  GOLD_LIFETIME,
  GOLD_LURE_CHANCE,
  GOLD_LURE_GUARANTEE,
  GOLD_LURE_LIFETIME_MULT,
  GOLD_LURE_MIN_EATEN,
  GOLD_MIN_EATEN,
  GOLD_POINTS,
  HISTORY_LIMIT,
  LEVEL_GOALS,
  MIN_INTERVAL,
  MODES,
  MOVER_MIN_EATEN,
  MOVER_SPAWN_GAP,
  MOVER_STEP_MS,
  MOVER_TURN_CHANCE,
  OBSTACLE_GROW_EVERY,
  OBSTACLE_MIN_EATEN,
  OBSTACLE_TYPES,
  POINTS,
  SPECIAL_POINTS,
  SPECIAL_TYPES,
  SLOW_FACTOR,
  SPEED_STEP,
} from '../config.js';

/* ---------- Расцветка и узор ---------- */

/** Цвета животного: у кота с бантиком своя, отдельная расцветка. */
export function characterColors(character, bowOn, characters = CHARACTERS) {
  const base = characters[character] || characters.cat;
  if ((character === 'cat' && bowOn || base.bow) && base.bowPalette) return { ...base, ...base.bowPalette };
  return base;
}

/** Детерминированное случайное число 0..1: seed — целое число, index — номер метки. */
function seededUnit(seed, index) {
  let h = (Math.imul(Math.floor(seed) | 0, 374761393) + Math.imul(index + 1, 668265263)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  h = (h ^ (h >>> 16)) >>> 0;
  return h / 4294967296;
}

function pathSegments(points) {
  const segs = [];
  let total = 0;
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    if (len > 0.01) segs.push({ a, b, len, start: total });
    total += len;
  }
  return { segs, total };
}

function pointAlong(segs, d) {
  let seg = segs[segs.length - 1];
  for (const s of segs) {
    if (d <= s.start + s.len) {
      seg = s;
      break;
    }
  }
  const k = Math.max(0, Math.min(1, (d - seg.start) / seg.len));
  const tx = (seg.b.x - seg.a.x) / seg.len;
  const ty = (seg.b.y - seg.a.y) / seg.len;
  return {
    x: seg.a.x + (seg.b.x - seg.a.x) * k,
    y: seg.a.y + (seg.b.y - seg.a.y) * k,
    nx: -ty,
    ny: tx,
  };
}

/**
 * Метки узора на спине: полоски или пятна с неравным, случайным шагом.
 * points — путь от головы к хвосту. seed — целое число: при одном seed
 * метки стоят на месте, при другом — лежат по-новому.
 * Шаг измеряется в клетках: от minGap до maxGap.
 */
export function patternMarks(
  points,
  { cell = CELL, seed = 0, minGap = 0.5, maxGap = 1.1, startPad = 0.95, endPad = 0.4 } = {},
) {
  if (!Array.isArray(points) || points.length < 2) return [];
  const { segs, total } = pathSegments(points);
  const marks = [];
  if (segs.length === 0) return marks;
  let d = cell * startPad;
  let index = 0;
  while (d <= total - cell * endPad && index < 200) {
    const p = pointAlong(segs, d);
    marks.push({
      x: p.x,
      y: p.y,
      nx: p.nx,
      ny: p.ny,
      offset: seededUnit(seed, index * 3 + 1) * 2 - 1,
      scale: 0.8 + seededUnit(seed, index * 3 + 2) * 0.35,
    });
    const gap = minGap + seededUnit(seed, index * 3 + 3) * (maxGap - minGap);
    d += cell * gap;
    index += 1;
  }
  return marks;
}

/** Чёрные участки панды на пути: плечи у головы и зад у хвоста. */
export function pandaSections(total, cell = CELL) {
  const front = Math.min(total, cell * 1.3);
  const rear = Math.max(front, total - cell * 1.05);
  return { front, rear };
}

/**
 * Чёрные пятна на белой спине панды. Шаг, размер и боковой сдвиг случайные.
 * Первое пятно всегда заходит за край спины — оно обрезано краем тела.
 */
export function pandaSpots(points, { cell = CELL, seed = 0 } = {}) {
  if (!Array.isArray(points) || points.length < 2) return [];
  const { segs, total } = pathSegments(points);
  if (segs.length === 0) return [];
  const bodyHalf = cell * 0.3;
  const spots = [];
  const end = total - cell * 1.35;
  let d = cell * 1.55;
  let index = 0;
  while (d <= end && index < 24) {
    const p = pointAlong(segs, d);
    const radius = cell * (0.24 + seededUnit(seed, index * 4 + 801) * 0.16);
    const side = seededUnit(seed, index * 4 + 802) < 0.5 ? 1 : -1;
    const spread = seededUnit(seed, index * 4 + 803);
    // Первое пятно всегда обрезано краем, остальные — как выйдет.
    const lateral = index === 0 ? side * (bodyHalf - cell * 0.05) : side * spread * bodyHalf * 0.9;
    spots.push({
      x: p.x + p.nx * lateral,
      y: p.y + p.ny * lateral,
      radius,
      cut: Math.abs(lateral) + radius > bodyHalf,
    });
    // Пятен мало: шаг заметно больше, чем у полосок кота.
    d += cell * (2.4 + seededUnit(seed, index * 4 + 804) * 1.8);
    index += 1;
  }
  return spots;
}
