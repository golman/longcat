/* ============================================================
   Longcat Snake — уровни, цели и рост мира
   ============================================================ */

import { BOSS_LEVEL_EVERY, CELL, FIELDS, GATE_KIND, LEVEL_BONUS } from './config.js';
import { game } from './state.js';
import {
  isLevelComplete,
  levelGoal,
  levelProgress,
  moverCountTarget,
  obstacleTarget,
  openGate,
  placeMaze,
  removeMazeWalls,
  spawnMover,
  spawnObstacle,
} from './rules.js';
import { saveBest } from './storage.js';
import { soundLevelUp, soundSpecialAppear, tone } from './audio.js';
import { showCoachTip } from './coach.js';
import { unlock } from './achievements-ui.js';
import { recordEvent } from './telemetry.js';
import { spawnFadeSparkles } from './render-effects.js';
import { bestEl } from './dom.js';
import { startBossFight } from './game-boss.js';
import { t } from './i18n.js';

export function currentGoal() {
  return levelGoal(game.level);
}

export function levelState() {
  return {
    levelFish: game.levelFish,
    levelGolden: game.levelGolden,
    levelSpecial: game.levelSpecial,
    mazePassed: game.mazePassed,
  };
}

/** Начало уровня: для цели «лабиринт» ставит стену из коробок с воротами. */
export function beginLevel() {
  const goal = currentGoal();
  if (goal.type !== 'maze') {
    game.maze = null;
    game.mazePassed = false;
    return;
  }
  const layout = placeMaze({
    cols: game.cols,
    rows: game.rows,
    segments: game.segments,
    obstacles: game.obstacles,
    movers: game.movers,
    food: game.food,
    goldenFish: game.goldenFish,
    specialFood: game.specialFood,
    boss: game.boss,
  });
  if (!layout) {
    // Если стена не помещается, уровень засчитывается без лабиринта.
    game.maze = null;
    game.mazePassed = true;
    return;
  }
  for (const box of layout.obstacles) game.obstacles.push(box);
  game.obstacles.push({ x: layout.gate.x, y: layout.gate.y, kind: GATE_KIND, seed: game.rng() });
  game.maze = { gate: { ...layout.gate }, passage: { ...layout.passage }, opened: false };
  game.mazePassed = false;
  const magicGates = game.owned.includes('perk_magic_gates');
  showCoachTip(magicGates ? 'maze_open' : 'maze');
  if (magicGates) openMazeGate();
}

export function bumpBest() {
  if (game.score <= game.best) return;
  game.best = game.score;
  game.bests[game.mode] = game.best;
  saveBest(game.mode, game.best);
  bestEl.classList.remove('bump');
  void bestEl.offsetWidth;
  bestEl.classList.add('bump');
}

/** Уровень пройден: бонус, новый уровень и новая цель. */
export function completeLevel() {
  const passed = game.level;
  if (game.levelHits === 0) {
    game.cleanLevel = true;
    unlock('cleanlevel');
  }
  game.levelHits = 0;
  if (game.maze) {
    spawnFadeSparkles(game.maze.gate.x, game.maze.gate.y);
    game.obstacles = removeMazeWalls(game.obstacles).filter((o) => o.kind !== GATE_KIND);
    game.maze = null;
  }
  const levelMult = game.owned.includes('double_points') ? 2 : 1;
  game.score += LEVEL_BONUS * levelMult;
  game.level = passed + 1;
  if (game.level >= 2) unlock('level2');
  if (game.level >= 3) unlock('level3');
  if (game.level >= 5) unlock('level5');
  game.levelFish = 0;
  game.levelGolden = 0;
  game.levelSpecial = 0;
  game.mazePassed = false;
  const head = game.segments[0];
  game.floaters.push({
    x: (head.x + 0.5) * CELL,
    y: (head.y + 0.5) * CELL - 44,
    life: 0,
    max: 1.8,
    text: t('levelUpFloater', { passed }),
    big: true,
  });
  game.floaters.push({
    x: (head.x + 0.5) * CELL,
    y: (head.y + 0.5) * CELL - 20,
    life: 0,
    max: 1.5,
    text: `+${LEVEL_BONUS}`,
    big: false,
  });
  soundLevelUp();
  bumpBest();
  recordEvent('level_up', { level: game.level });
  // После каждого 5-го уровня забега начинается бой с боссом.
  if (passed % BOSS_LEVEL_EVERY === 0 && startBossFight()) return;
  beginLevel();
}

export function checkLevel() {
  if (game.state !== 'running' || game.boss) return;
  const goal = currentGoal();
  if (isLevelComplete(goal, levelProgress(goal, levelState()))) completeLevel();
}

/** Ворота лабиринта открываются после первой съеденной рыбки. */
export function openMazeGate() {
  if (!game.maze || game.maze.opened) return;
  game.obstacles = openGate(game.obstacles, game.maze.gate);
  game.maze.opened = true;
  spawnFadeSparkles(game.maze.gate.x, game.maze.gate.y);
  game.floaters.push({
    x: (game.maze.gate.x + 0.5) * CELL,
    y: (game.maze.gate.y + 0.5) * CELL - 30,
    life: 0,
    max: 1.4,
    text: t('gatesOpenFloater'),
    big: false,
  });
  tone(740, 0, 0.09, { volume: 0.045 });
  tone(988, 0.08, 0.14, { volume: 0.045 });
}

/** Новые вещи и пылесосы появляются по ходу забега, до предела поля. */
export function growWorld() {
  const target = obstacleTarget(game.eaten, game.obstacleCount);
  let items = game.obstacles.filter((o) => !o.maze && o.kind !== GATE_KIND).length;
  while (items < target) {
    const item = spawnObstacle({
      cols: game.cols,
      rows: game.rows,
      segments: game.segments,
      obstacles: game.obstacles,
      movers: game.movers,
      food: game.food,
      goldenFish: game.goldenFish,
      specialFood: game.specialFood,
      maze: game.maze,
      boss: game.boss,
      random: game.rng,
    });
    if (!item) break;
    game.obstacles.push(item);
    items += 1;
  }
  const moverTarget = moverCountTarget(game.eaten, FIELDS[game.field].movers || 0);
  while (game.movers.length < moverTarget) {
    const mover = spawnMover({
      cols: game.cols,
      rows: game.rows,
      segments: game.segments,
      obstacles: game.obstacles,
      movers: game.movers,
      food: game.food,
      goldenFish: game.goldenFish,
      specialFood: game.specialFood,
      boss: game.boss,
      random: game.rng,
    });
    if (!mover) break;
    game.movers.push(mover);
    game.floaters.push({
      x: (mover.x + 0.5) * CELL,
      y: (mover.y + 0.5) * CELL - 32,
      life: 0,
      max: 1.4,
      text: t('vacuumFloater'),
      big: false,
    });
    soundSpecialAppear();
    showCoachTip('mover');
  }
}
