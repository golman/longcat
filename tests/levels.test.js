import test from 'node:test';
import assert from 'node:assert/strict';

import { LEVEL_GOALS, LEVEL_BONUS } from '../src/config.js';
import {
  isLevelComplete,
  levelGoal,
  levelGoalText,
  levelProgress,
  moverCountTarget,
  obstacleTarget,
} from '../src/rules.js';

test('цели уровней идут по кругу и усложняются', () => {
  assert.equal(LEVEL_GOALS.length, 8);
  assert.equal(levelGoal(1).type, 'fish');
  assert.equal(levelGoal(1).target, 3);
  assert.equal(levelGoal(2).type, 'golden');
  assert.equal(levelGoal(2).target, 1);
  assert.equal(levelGoal(3).type, 'grow');
  assert.equal(levelGoal(3).target, 3);
  assert.equal(levelGoal(4).type, 'maze');
  assert.equal(levelGoal(4).target, 1);
  assert.equal(levelGoal(5).type, 'golden');
  assert.equal(levelGoal(5).target, 2);
  assert.equal(levelGoal(6).type, 'grow');
  assert.equal(levelGoal(6).target, 5);
  assert.equal(levelGoal(7).type, 'special');
  assert.equal(levelGoal(7).target, 2);
  assert.equal(levelGoal(8).type, 'grow');
  assert.equal(levelGoal(8).target, 7);
  // Девятый уровень начинает круг заново, но с большими числами.
  assert.equal(levelGoal(9).type, 'fish');
  assert.equal(levelGoal(9).target, 4);
  assert.equal(levelGoal(11).type, 'grow');
  assert.equal(levelGoal(11).target, 5);
  assert.equal(levelGoal(12).type, 'maze');
  assert.equal(levelGoal(12).target, 1);
  assert.equal(levelGoal(14).target, 7);
  assert.equal(levelGoal(16).target, 9);
  assert.equal(levelGoal(17).target, 5);
  assert.equal(levelGoal(19).target, 7);
  // Битый номер уровня не ломает цель.
  assert.equal(levelGoal(0).type, 'fish');
  assert.equal(levelGoal(-5).type, 'fish');
});

test('в целях уровней нет абсолютной длины: все задачи только на уровень', () => {
  for (let level = 1; level <= 40; level++) {
    const goal = levelGoal(level);
    assert.notEqual(goal.type, 'length', `уровень ${level} просит абсолютную длину`);
    assert.ok(['fish', 'golden', 'special', 'grow', 'maze'].includes(goal.type));
    assert.ok(goal.target >= 1);
  }
});

test('тексты целей понятные и с правильными окончаниями', () => {
  assert.equal(levelGoal(1).text, 'Съешь 3 рыбки.');
  assert.equal(levelGoal(2).text, 'Съешь 1 золотую рыбку.');
  assert.equal(levelGoal(5).text, 'Съешь 2 золотые рыбки.');
  assert.equal(levelGoal(7).text, 'Съешь 2 лакомства.');
  assert.equal(levelGoal(3).text, 'Вырасти на 3 клетки.');
  assert.equal(levelGoal(6).text, 'Вырасти на 5 клеток.');
  assert.equal(levelGoal(8).text, 'Вырасти на 7 клеток.');
  assert.equal(levelGoal(11).text, 'Вырасти на 5 клеток.');
  assert.match(levelGoal(4).text, /Пройди лабиринт/);
  assert.equal(levelGoalText('fish', 5), 'Съешь 5 рыбок.');
  assert.equal(levelGoalText('golden', 5), 'Съешь 5 золотых рыбок.');
  assert.equal(levelGoalText('special', 1), 'Съешь 1 лакомство.');
  assert.equal(levelGoalText('grow', 1), 'Вырасти на 1 клетку.');
  assert.equal(levelGoalText('grow', 4), 'Вырасти на 4 клетки.');
});

test('длинный кот с прошлых уровней не закрывает цель роста заранее', () => {
  const goal = { type: 'grow', target: 3 };
  // Даже если кот уже длинный, прогресс роста считается с начала уровня.
  const longCat = { levelFish: 0, levelGolden: 0, levelSpecial: 0, length: 25 };
  assert.equal(levelProgress(goal, longCat), 0);
  assert.equal(isLevelComplete(goal, levelProgress(goal, longCat)), false);
  // Съел рыбку, золотую и лакомство — вырос на три клетки.
  const grown = { levelFish: 1, levelGolden: 1, levelSpecial: 1, length: 25 };
  assert.equal(levelProgress(goal, grown), 3);
  assert.equal(isLevelComplete(goal, levelProgress(goal, grown)), true);
});

test('прогресс цели считается по счётчикам уровня', () => {
  const fish = { type: 'fish', target: 3 };
  assert.equal(levelProgress(fish, { levelFish: 2 }), 2);
  assert.equal(isLevelComplete(fish, 2), false);
  assert.equal(isLevelComplete(fish, 3), true);

  const golden = { type: 'golden', target: 2 };
  assert.equal(levelProgress(golden, { levelGolden: 1, levelFish: 9 }), 1);

  const special = { type: 'special', target: 2 };
  assert.equal(levelProgress(special, { levelSpecial: 2 }), 2);

  const grow = { type: 'grow', target: 5 };
  assert.equal(levelProgress(grow, { levelFish: 2, levelGolden: 2, levelSpecial: 1 }), 5);
  assert.equal(isLevelComplete(grow, levelProgress(grow, { levelFish: 1 })), false);

  const maze = { type: 'maze', target: 1 };
  assert.equal(levelProgress(maze, { mazePassed: false }), 0);
  assert.equal(levelProgress(maze, { mazePassed: true }), 1);
  assert.equal(isLevelComplete(maze, levelProgress(maze, { mazePassed: true })), true);
  assert.equal(isLevelComplete(null, 5), false);
});

test('бонус за уровень равен 25 очкам', () => {
  assert.equal(LEVEL_BONUS, 25);
});

test('вещи появляются по ходу и не больше предела', () => {
  assert.equal(obstacleTarget(0, 8), 0);
  assert.equal(obstacleTarget(1, 8), 0);
  assert.equal(obstacleTarget(3, 8), 0);
  assert.equal(obstacleTarget(4, 8), 1);
  assert.equal(obstacleTarget(6, 8), 1);
  assert.equal(obstacleTarget(7, 8), 2);
  assert.equal(obstacleTarget(10, 5), 3);
  assert.equal(obstacleTarget(13, 5), 4);
  assert.equal(obstacleTarget(16, 5), 5);
  assert.equal(obstacleTarget(100, 8), 8);
  assert.equal(obstacleTarget(7, 8, 3), 2);
  assert.equal(obstacleTarget(6, 8, 3), 1);
});

test('пылесосы выезжают после нескольких рыбок', () => {
  assert.equal(moverCountTarget(0, 1), 0);
  assert.equal(moverCountTarget(7, 1), 0);
  assert.equal(moverCountTarget(8, 1), 1);
  assert.equal(moverCountTarget(15, 1), 1);
  assert.equal(moverCountTarget(8, 2), 1);
  assert.equal(moverCountTarget(15, 2), 1);
  assert.equal(moverCountTarget(16, 2), 2);
  assert.equal(moverCountTarget(99, 2), 2);
  assert.equal(moverCountTarget(99, 0), 0);
});
