import './test-helpers.js';
import test from 'node:test';
import assert from 'node:assert/strict';

const { game, applyFieldSpec } = await import('../src/state.js');
const { createRng } = await import('../src/rng.js');
const {
  spawnFood,
  spawnSpecialFood,
  maybeSpawnSpecialFood,
  expireSpecialFood,
  forceGoldenFish,
  startGoldenFish,
} = await import('../src/game-food.js');
const { SPECIAL_TYPES, FIELDS } = await import('../src/config.js');

function resetField() {
  applyFieldSpec(FIELDS.small);
  game.rng = createRng(1);
  game.segments = [{ x: 1, y: 1 }];
  game.obstacles = [];
  game.movers = [];
  game.food = null;
  game.goldenFish = null;
  game.specialFood = null;
  game.boss = null;
  game.eaten = 0;
  game.specialStreak = 0;
}

test('game-food: spawnFood returns a free cell inside the field', () => {
  resetField();
  const cell = spawnFood();
  assert.ok(cell);
  assert.ok(cell.x >= 0 && cell.x < game.cols);
  assert.ok(cell.y >= 0 && cell.y < game.rows);
  assert.ok(!game.segments.some((s) => s.x === cell.x && s.y === cell.y));
});

test('game-food: spawnSpecialFood returns a cell with a known special type', () => {
  resetField();
  const cell = spawnSpecialFood();
  assert.ok(cell);
  assert.ok(SPECIAL_TYPES.includes(cell.kind));
});

test('game-food: maybeSpawnSpecialFood does not spawn while golden fish exists', () => {
  resetField();
  game.goldenFish = { x: 2, y: 2 };
  game.eaten = 100;
  game.specialStreak = 100;
  maybeSpawnSpecialFood();
  assert.equal(game.specialFood, null);
});

test('game-food: maybeSpawnSpecialFood spawns after the guaranteed streak', () => {
  resetField();
  game.eaten = 100;
  game.specialStreak = 100;
  maybeSpawnSpecialFood();
  assert.ok(game.specialFood);
  assert.ok(SPECIAL_TYPES.includes(game.specialFood.kind));
  assert.equal(game.specialStreak, 0);
});

test('game-food: expireSpecialFood clears the special food', () => {
  resetField();
  game.specialFood = { x: 3, y: 3, kind: 'mouse' };
  game.specialRemaining = 1000;
  game.specialStreak = 7;
  expireSpecialFood();
  assert.equal(game.specialFood, null);
  assert.equal(game.specialRemaining, 0);
  assert.equal(game.specialStreak, 0);
});

test('game-food: forceGoldenFish creates a golden fish', () => {
  resetField();
  forceGoldenFish();
  assert.ok(game.goldenFish);
  assert.ok(game.goldenRemaining > 0);
});

test('game-food: startGoldenFish sets the golden fish and its timer', () => {
  resetField();
  startGoldenFish({ x: 4, y: 4 });
  assert.deepEqual(game.goldenFish, { x: 4, y: 4 });
  assert.ok(game.goldenRemaining > 0);
});
