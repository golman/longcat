import test from 'node:test';
import assert from 'node:assert/strict';
import { legAnchors } from '../src/rules.js';
import { CELL } from '../src/config.js';

/** Путь из клеток: голова в точке start, дальше по прямой вправо. */
function straightPath(cells, start = { x: 100, y: 100 }) {
  const pts = [];
  for (let i = 0; i < cells; i++) {
    pts.push({ x: start.x + i * CELL, y: start.y });
  }
  return pts;
}

test('у кота всегда четыре лапы, какой бы длины он ни был', () => {
  for (const cells of [2, 3, 4, 5, 8, 15, 30, 60]) {
    const legs = legAnchors(straightPath(cells));
    assert.equal(legs.length, 4, `длина ${cells} клеток`);
    assert.equal(legs.filter((l) => l.front).length, 2);
    assert.equal(legs.filter((l) => !l.front).length, 2);
  }
});

test('две лапы слева и две справа от пути', () => {
  const legs = legAnchors(straightPath(10));
  assert.equal(legs.filter((l) => l.side === -1).length, 2);
  assert.equal(legs.filter((l) => l.side === 1).length, 2);
  for (const leg of legs) {
    assert.ok(Math.abs(leg.nx) === 0 || Math.abs(leg.ny) === 0);
  }
});

test('передняя пара стоит у головы', () => {
  const start = { x: 100, y: 100 };
  const legs = legAnchors(straightPath(20, start));
  for (const leg of legs.filter((l) => l.front)) {
    assert.ok(Math.abs(leg.x - start.x - CELL * 0.75) < 0.001, `смещение ${leg.x - start.x}`);
  }
});

test('задняя пара стоит у хвоста', () => {
  const start = { x: 100, y: 100 };
  const cells = 20;
  const total = (cells - 1) * CELL;
  const legs = legAnchors(straightPath(cells, start));
  for (const leg of legs.filter((l) => !l.front)) {
    assert.ok(
      Math.abs(leg.x - (start.x + total - CELL * 0.5)) < 0.001,
      `смещение ${leg.x - start.x}`,
    );
  }
});

test('на повороте лапы идут по пути: пара у головы, пара у хвоста', () => {
  const pts = [
    { x: 100, y: 100 },
    { x: 100 + CELL, y: 100 },
    { x: 100 + CELL, y: 100 + CELL * 3 },
  ];
  const total = CELL * 4;
  const legs = legAnchors(pts);
  assert.equal(legs.length, 4);
  const front = legs.filter((l) => l.front);
  assert.ok(front.every((l) => Math.abs(l.x - (100 + CELL * 0.75)) < 0.001));
  const rear = legs.filter((l) => !l.front);
  // Задняя пара на последнем отрезке пути, в 0.5 клетки от хвоста.
  const rearD = total - CELL * 0.5;
  const rearY = 100 + (rearD - CELL);
  assert.ok(rear.every((l) => Math.abs(l.y - rearY) < 0.001));
  // Векторы наружу противоположны друг другу.
  assert.ok(Math.abs(front[0].nx + front[1].nx) < 0.001);
  assert.ok(Math.abs(front[0].ny + front[1].ny) < 0.001);
});

test('на очень коротком пути лап всё равно четыре и они не наезжают друг на друга', () => {
  const legs = legAnchors([
    { x: 0, y: 0 },
    { x: CELL * 0.5, y: 0 },
  ]);
  assert.equal(legs.length, 4);
  const xs = [...new Set(legs.map((l) => l.x))];
  assert.equal(xs.length, 2);
});

test('без пути лап нет', () => {
  assert.deepEqual(legAnchors([]), []);
  assert.deepEqual(legAnchors([{ x: 0, y: 0 }]), []);
});
