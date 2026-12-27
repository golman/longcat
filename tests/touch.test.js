import test from 'node:test';
import assert from 'node:assert/strict';

import {
  JOYSTICK_DEADZONE,
  SWIPE_MIN_DISTANCE,
  joystickDirection,
  swipeDirection,
} from '../src/touch.js';

test('свайп: короткий сдвиг не меняет направление', () => {
  assert.equal(swipeDirection(0, 0), null);
  assert.equal(swipeDirection(10, 5), null);
  assert.equal(swipeDirection(-17, 0), null);
  assert.equal(swipeDirection(0, 17), null);
});

test('свайп: порог срабатывает ровно на 18 пикселях', () => {
  assert.equal(SWIPE_MIN_DISTANCE, 18);
  assert.equal(swipeDirection(18, 0), 'right');
  assert.equal(swipeDirection(-18, 0), 'left');
  assert.equal(swipeDirection(0, 18), 'down');
  assert.equal(swipeDirection(0, -18), 'up');
});

test('свайп: выбирается ось с большим сдвигом', () => {
  assert.equal(swipeDirection(30, 12), 'right');
  assert.equal(swipeDirection(-12, 30), 'down');
  assert.equal(swipeDirection(15, -40), 'up');
  assert.equal(swipeDirection(-40, 15), 'left');
});

test('свайп: можно задать свой порог', () => {
  assert.equal(swipeDirection(8, 0, 6), 'right');
  assert.equal(swipeDirection(8, 0, 10), null);
});

test('джойстик: мёртвая зона и направления', () => {
  assert.equal(JOYSTICK_DEADZONE, 10);
  assert.equal(joystickDirection(0, 0), null);
  assert.equal(joystickDirection(6, 7), null);
  assert.equal(joystickDirection(10, 0), 'right');
  assert.equal(joystickDirection(-10, 0), 'left');
  assert.equal(joystickDirection(0, 10), 'down');
  assert.equal(joystickDirection(0, -10), 'up');
  assert.equal(joystickDirection(30, 8), 'right');
  assert.equal(joystickDirection(8, 30), 'down');
});
