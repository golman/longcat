import test from 'node:test';
import assert from 'node:assert/strict';
import { pandaSections, pandaSpots, patternMarks } from '../src/rules.js';
import { CELL } from '../src/config.js';

/** Путь по прямой вправо: голова в точке start. */
function straightPath(cells, start = { x: 0, y: 0 }) {
  const pts = [];
  for (let i = 0; i < cells; i++) pts.push({ x: start.x + i * CELL, y: start.y });
  return pts;
}

test('без пути меток нет', () => {
  assert.deepEqual(patternMarks([]), []);
  assert.deepEqual(patternMarks([{ x: 0, y: 0 }]), []);
});

test('метки идут по спине с неравным, случайным шагом', () => {
  const marks = patternMarks(straightPath(20), { seed: 42 });
  assert.ok(marks.length >= 8, `меток ${marks.length}`);
  const gaps = [];
  for (let i = 1; i < marks.length; i++) gaps.push(marks[i].x - marks[i - 1].x);
  const min = Math.min(...gaps);
  const max = Math.max(...gaps);
  assert.ok(max - min > CELL * 0.05, `шаг почти одинаковый: ${min}..${max}`);
  for (const gap of gaps) {
    assert.ok(gap >= CELL * 0.5 - 0.001 && gap <= CELL * 1.1 + 0.001, `шаг ${gap}`);
  }
});

test('рисунок повторяется при том же seed и меняется при другом', () => {
  const path = straightPath(20);
  const a = patternMarks(path, { seed: 7 });
  const b = patternMarks(path, { seed: 7 });
  assert.deepEqual(
    a.map((m) => m.x),
    b.map((m) => m.x),
  );
  const c = patternMarks(path, { seed: 99 });
  assert.notDeepEqual(
    a.map((m) => m.x),
    c.map((m) => m.x),
  );
});

test('у панды чёрные плечи у головы и чёрный зад у хвоста', () => {
  const total = CELL * 10;
  const { front, rear } = pandaSections(total);
  assert.ok(Math.abs(front - CELL * 1.3) < 0.001, `перед ${front}`);
  assert.ok(Math.abs(rear - (total - CELL * 1.05)) < 0.001, `зад ${rear}`);
  assert.ok(front < rear, 'между ними остаётся белая спина');
  const short = pandaSections(CELL);
  assert.ok(short.front <= CELL, 'перед не длиннее пути');
  assert.ok(short.rear >= short.front, 'зад не раньше переда');
});

test('у меток есть направление поперёк спины, случайный сдвиг и размер', () => {
  const marks = patternMarks(straightPath(20), { seed: 3 });
  for (const m of marks) {
    assert.ok(Math.abs(m.nx) < 0.001);
    assert.ok(Math.abs(Math.abs(m.ny) - 1) < 0.001);
    assert.ok(m.offset >= -1 && m.offset <= 1);
    assert.ok(m.scale >= 0.8 && m.scale <= 1.15, `размер ${m.scale}`);
  }
  const offsets = marks.map((m) => m.offset);
  assert.ok(Math.max(...offsets) - Math.min(...offsets) > 0.2);
});

test('пятна панды большие и круглые, и хотя бы одно обрезано краем спины', () => {
  const spots = pandaSpots(straightPath(20), { seed: 5 });
  assert.ok(spots.length >= 3, `пятен ${spots.length}`);
  assert.equal(spots[0].cut, true, 'первое пятно всегда обрезано краем');
  assert.ok(
    spots.some((s) => s.cut),
    'нет ни одного обрезанного пятна',
  );
  for (const s of spots) {
    assert.ok(
      s.radius >= CELL * 0.24 - 0.001 && s.radius <= CELL * 0.4 + 0.001,
      `радиус ${s.radius}`,
    );
  }
});

test('пятна панды повторяются при том же seed и меняются при другом', () => {
  const path = straightPath(20);
  const a = pandaSpots(path, { seed: 5 });
  const b = pandaSpots(path, { seed: 5 });
  assert.deepEqual(
    a.map((s) => s.x),
    b.map((s) => s.x),
  );
  const c = pandaSpots(path, { seed: 6 });
  assert.notDeepEqual(
    a.map((s) => s.x),
    c.map((s) => s.x),
  );
});

test('без пути пятен панды нет', () => {
  assert.deepEqual(pandaSpots([]), []);
});
