/* ============================================================
   Longcat Snake — классическая «Змейка» с длинным котом.
   Здесь: игровой цикл, управление и связь модулей.
   ============================================================ */

import {
  BOSS_DIFFICULTIES,
  BOSS_RAGE_AT,
  BOSS_RAGE_OFFSETS,
  BOSS_SHIELD_AT,
  BOSS_STAGE2_AT,
  BOSS_VOICES,
  BOSS_WIN_AT,
  CELL,
  MODES,
  SECOND_WIND_AT,
  SLOW_TIME,
  SPECIAL_TYPES,
  STEADY_START_MS,
} from './config.js';
import { game } from './state.js';
import { endRun, persistRun } from './game-run.js';
import { bumpBest, openMazeGate, growWorld } from './game-levels.js';

export {
  resetRound,
  completeDaily,
  shareText,
  startNewRun,
  persistRun,
  continueRun,
  resumeGame,
  pauseGame,
  endRun,
  activateGhost,
} from './game-run.js';

import { winBossFight } from './game-boss.js';
export {
  currentGoal,
  levelState,
  beginLevel,
  bumpBest,
  completeLevel,
  checkLevel,
  openMazeGate,
  growWorld,
} from './game-levels.js';
export { startBossFight } from './game-boss.js';
import {
  spawnFood,
  spawnGoldenFish,
  forceGoldenFish,
  maybeSpawnSpecialFood,
  startGoldenFish,
} from './game-food.js';
export {
  spawnFood,
  spawnGoldenFish,
  spawnSpecialFood,
  maybeSpawnSpecialFood,
  expireSpecialFood,
  announceGoldenLure,
  forceGoldenFish,
} from './game-food.js';
import { updateUI } from './ui.js';
import {
  bossDistance,
  collisionReason,
  comboAfterFish,
  dropBossBox,
  comboAfterFishMiss,
  comboAfterGolden,
  comboAfterGoldenMiss,
  eatReward,
  eatsAt,
  goldenSpawnRules,
  intervalAfterEat,
  passedGate,
  queueDirection,
  shieldEscape,
  startBossRage,
  startBossWindup,
  takeQueuedTurn,
} from './rules.js';
import { saveAch, saveRecords } from './storage.js';
import { soundBossAlarm, soundEat, soundGolden, soundShield, soundSpecial } from './audio.js';
import { spawnBurst, spawnFadeSparkles } from './render.js';

import { showCoachTip } from './coach.js';
import { unlock } from './achievements-ui.js';
export function maybeSpawnGoldenFish() {
  if (game.goldenFish) return;
  game.goldenStreak += 1;
  const { minEaten, chance, guarantee } = goldenSpawnRules(game.owned);
  if (game.eaten < minEaten) return;
  // A random chance each fish, with a guaranteed appearance after a few tries.
  if (game.goldenStreak < guarantee && game.rng() >= chance) return;
  const spot = spawnGoldenFish();
  if (!spot) return;
  startGoldenFish(spot);
}

export function expireGoldenFish() {
  if (!game.goldenFish) return;
  spawnFadeSparkles(game.goldenFish.x, game.goldenFish.y);
  game.goldenFish = null;
  game.goldenRemaining = 0;
  game.goldenStreak = 0;
  game.goldenCombo = comboAfterGoldenMiss();
  game.fishCombo = comboAfterFishMiss();
}

export function tick() {
  if (game.runTime >= 60000) unlock('survivor60');
  if (game.mode === 'relax' && game.runTime >= 30000) unlock('quiet');
  if (game.owned.includes('perk_steady') && game.runTime >= STEADY_START_MS) unlock('perksteady');
  if (!game.food) game.food = spawnFood();
  const head = game.segments[0];
  let nx = head.x + game.direction.x;
  let ny = head.y + game.direction.y;
  const ghosting = game.ghostLeft > 0;
  if (ghosting) {
    // Призрак проходит сквозь стены: появляется с другой стороны поля.
    nx = (nx + game.cols) % game.cols;
    ny = (ny + game.rows) % game.rows;
  }

  const eats = eatsAt(nx, ny, {
    food: game.food,
    goldenFish: game.goldenFish,
    specialFood: game.specialFood,
  });

  const bossHit =
    !ghosting && Boolean(game.boss) && game.boss.segments.some((s) => nx === s.x && ny === s.y);
  if (bossHit) game.bossTouched = true;
  // Минимальная дистанция до босса за бой (головы в клетках).
  if (game.boss) {
    const dist = bossDistance(game.boss, [{ x: nx, y: ny }]);
    if (Number.isFinite(dist) && (game.bossMinDistance === null || dist < game.bossMinDistance)) {
      game.bossMinDistance = dist;
    }
  }
  const reason = ghosting
    ? null
    : bossHit
      ? 'obstacle'
      : collisionReason({
          segments: game.segments,
          direction: game.direction,
          cols: game.cols,
          rows: game.rows,
          obstacles: game.obstacles,
          movers: game.movers,
          grows: eats.any,
        });
  if (reason) game.levelHits += 1;
  if (reason && game.shield) {
    const escape = shieldEscape({
      segments: game.segments,
      direction: game.direction,
      queue: game.turnQueue,
      cols: game.cols,
      rows: game.rows,
      obstacles: game.obstacles,
      movers: game.movers,
      boss: game.boss,
    });
    if (!escape) {
      endRun(reason);
      return;
    }
    game.shield = false;
    game.shieldUsed = true;
    unlock('shieldmaster');
    game.turnQueue = escape.queue;
    game.direction = escape.direction;
    if (escape.remove) {
      const { x, y } = escape.remove;
      game.obstacles = game.obstacles.filter((o) => o.x !== x || o.y !== y);
      game.movers = game.movers.filter((m) => m.x !== x || m.y !== y);
      spawnBurst(x, y, false);
    }
    const head = game.segments[0];
    game.floaters.push({
      x: (head.x + 0.5) * CELL,
      y: (head.y + 0.5) * CELL - 30,
      life: 0,
      max: 1.2,
      text: 'Щит!',
      big: false,
    });
    soundShield();
    persistRun();
    return;
  }
  if (reason) {
    endRun(reason);
    return;
  }

  game.segments.unshift({ x: nx, y: ny });
  if (!game.mazePassed && passedGate(game.maze, game.segments[0])) {
    game.mazePassed = true;
    if (game.owned.includes('perk_magic_gates')) {
      game.magicGateUsed = true;
      unlock('perkgates');
    }
    unlock('maze');
    spawnBurst(nx, ny, false);
  }

  if (eats.any) {
    const specialKind = eats.special ? game.specialFood.kind : null;
    const { points, goldenMult, fishMult } = eatReward({
      food: eats.food,
      golden: eats.golden,
      specialKind,
      goldenCombo: game.goldenCombo,
      fishCombo: game.fishCombo,
    });
    const scoreMult = game.owned.includes('double_points') ? 2 : 1;
    const wasEaten = game.eaten;
    game.score += points * scoreMult;
    game.eaten += 1;
    game.records.totalEaten = (Number(game.records.totalEaten) || 0) + 1;
    if (game.records.totalEaten >= 500) unlock('veteran');
    if (
      wasEaten < SECOND_WIND_AT &&
      game.eaten >= SECOND_WIND_AT &&
      game.owned.includes('perk_second_wind') &&
      !game.shield
    ) {
      game.shield = true;
      game.secondWindUsed = true;
      unlock('perkwind');
      game.floaters.push({
        x: (nx + 0.5) * CELL,
        y: (ny + 0.5) * CELL + 16,
        life: 0,
        max: 1.4,
        text: 'Второе дыхание: щит!',
        big: false,
      });
      soundShield();
    }
    if (game.boss) {
      game.bossEaten += 1;
      game.bossScore += points * scoreMult;
      // Щит в подарок на 10-й рыбке боя: один шанс спастись.
      if (game.bossEaten === BOSS_SHIELD_AT && !game.shield) {
        game.shield = true;
        game.floaters.push({
          x: (nx + 0.5) * CELL,
          y: (ny + 0.5) * CELL + 16,
          life: 0,
          max: 1.2,
          text: 'Щит на 7-й!',
          big: false,
        });
        soundShield();
      }
      // Вторая стадия: с 11-й рыбки боя угрозы видов усиливаются.
      if (game.boss.stage < 2 && game.bossEaten >= BOSS_STAGE2_AT) {
        const kind = game.boss.kind;
        const voice = BOSS_VOICES[kind] || BOSS_VOICES.gray;
        game.boss = { ...game.boss, stage: 2 };
        soundBossAlarm(kind, 'windup');
        game.floaters.push({
          x: (nx + 0.5) * CELL,
          y: (ny + 0.5) * CELL - 6,
          life: 0,
          max: 1.2,
          text: voice.stage2 || 'Вторая стадия!',
          big: true,
        });
        if (kind === 'bully') {
          const box = dropBossBox(game.boss, {
            cols: game.cols,
            rows: game.rows,
            segments: game.segments,
            obstacles: game.obstacles,
            movers: game.movers,
            food: game.food,
            goldenFish: game.goldenFish,
            specialFood: game.specialFood,
            random: game.rng,
          });
          if (box) {
            game.obstacles.push(box);
            spawnBurst(box.x, box.y, false);
          }
        }
      }
    }
    if (MODES[game.mode].speedUp) {
      const steadyLocked = game.owned.includes('perk_steady') && game.runTime < STEADY_START_MS;
      if (!steadyLocked) {
        game.interval = intervalAfterEat({
          interval: game.interval,
          eaten: game.eaten,
          speedUp: true,
        });
      }
    }
    game.eatFlash = 1;

    if (eats.food) {
      game.fishCombo = comboAfterFish(game.fishCombo);
      if (!game.boss) game.levelFish += 1;
      unlock('first');
      if (wasEaten === 0 && game.runTime <= 3000) {
        game.fastStart = true;
        unlock('faststart');
      }
      if (game.fishCombo >= 2) showCoachTip('combo');
    }
    if (eats.golden) {
      game.goldenFish = null;
      game.goldenRemaining = 0;
      game.goldenStreak = 0;
      game.goldenEaten += 1;
      game.goldenTimes.push(game.runTime);
      game.goldenTimes = game.goldenTimes.filter((time) => time >= game.runTime - 15000);
      if (game.goldenTimes.length >= 3) unlock('goldrush');
      if (game.goldenEaten >= 5) unlock('gold5');
      if (!game.boss) game.levelGolden += 1;
      game.goldenCombo = comboAfterGolden(game.goldenCombo);
      unlock('golden');
    }
    if (eats.special) {
      game.specialFood = null;
      game.specialRemaining = 0;
      game.specialStreak = 0;
      game.specialEaten += 1;
      if (game.owned.includes('perk_tasty')) {
        game.tastyUsed = true;
        unlock('perktasty');
      }
      if (!game.boss) game.levelSpecial += 1;
      if (!game.achState.tasted.includes(specialKind)) {
        game.achState.tasted.push(specialKind);
        saveAch(game.achState);
      }
      if (game.achState.tasted.length === SPECIAL_TYPES.length) unlock('gourmet');
      if (specialKind === 'mouse') unlock('first');
      if (specialKind === 'milk') game.slowRemaining = SLOW_TIME;
      if (specialKind === 'catnip') forceGoldenFish();
      if (specialKind === 'shield') game.shield = true;
    }
    if (eats.food || eats.golden) openMazeGate();
    if (eats.food) {
      game.food = spawnFood();
      if (!game.boss) {
        maybeSpawnGoldenFish();
        maybeSpawnSpecialFood();
      }
    }
    if (!game.boss) growWorld();
    if (game.boss && game.bossEaten > 0 && game.bossEaten % 3 === 0) {
      // Перед рывком босс замирает и злится, а скорость растёт после замаха.
      const nextBoss = startBossWindup(game.boss);
      if (nextBoss !== game.boss) {
        const kind = nextBoss.kind;
        const voice = BOSS_VOICES[kind] || BOSS_VOICES.gray;
        soundBossAlarm(kind, 'windup');
        const bh = nextBoss.segments[0];
        game.floaters.push({
          x: (bh.x + 0.5) * CELL,
          y: (bh.y + 0.5) * CELL - 6,
          life: 0,
          max: 1.0,
          text: voice.windup,
          big: true,
        });
      }
      game.boss = nextBoss;
    }
    const baseRageAt =
      (game.boss && BOSS_DIFFICULTIES[game.boss.difficulty]
        ? BOSS_DIFFICULTIES[game.boss.difficulty].rageAt
        : BOSS_RAGE_AT) || BOSS_RAGE_AT;
    const kindOffset = game.boss ? BOSS_RAGE_OFFSETS[game.boss.kind] || 0 : 0;
    // На поздних уровнях ярость чуть мягче: начинается на одну рыбку позже.
    const levelOffset = game.level >= 15 ? 1 : 0;
    const rageAt = Math.max(1, Math.min(BOSS_WIN_AT - 1, baseRageAt + kindOffset + levelOffset));
    if (game.boss && game.bossEaten >= rageAt) {
      // Босс 0,5 с мигает и подаёт сигнал, потом плавно ускоряется.
      const raging = startBossRage(game.boss);
      if (raging !== game.boss) {
        const kind = raging.kind;
        const voice = BOSS_VOICES[kind] || BOSS_VOICES.gray;
        soundBossAlarm(kind, 'rage');
        const bh = raging.segments[0];
        game.floaters.push({
          x: (bh.x + 0.5) * CELL,
          y: (bh.y + 0.5) * CELL - 6,
          life: 0,
          max: 1.2,
          text: voice.rage,
          big: true,
        });
      }
      // Хулиган при ярости бросает коробку — ещё одна угроза на поле.
      if (raging !== game.boss && raging.kind === 'bully') {
        const box = dropBossBox(raging, {
          cols: game.cols,
          rows: game.rows,
          segments: game.segments,
          obstacles: game.obstacles,
          movers: game.movers,
          food: game.food,
          goldenFish: game.goldenFish,
          specialFood: game.specialFood,
          random: game.rng,
        });
        if (box) {
          game.obstacles.push(box);
          spawnBurst(box.x, box.y, false);
        }
      }
      game.boss = raging;
    }
    if (!game.food) game.food = spawnFood();

    spawnBurst(nx, ny, eats.golden);
    game.floaters.push({
      x: (nx + 0.5) * CELL,
      y: (ny + 0.5) * CELL - 6,
      life: 0,
      max: eats.golden ? 1.05 : 0.85,
      text: `+${points * scoreMult}`,
      big: eats.golden,
    });
    const comboMult = eats.golden ? goldenMult : eats.food ? fishMult : 0;
    if (comboMult > 1) {
      game.floaters.push({
        x: (nx + 0.5) * CELL,
        y: (ny + 0.5) * CELL + 16,
        life: 0,
        max: 1.2,
        text: `Комбо ×${comboMult}`,
        big: false,
      });
    }
    if (specialKind) {
      game.floaters.push({
        x: (nx + 0.5) * CELL,
        y: (ny + 0.5) * CELL + 16,
        life: 0,
        max: 1.2,
        text:
          specialKind === 'mouse'
            ? 'Мышка!'
            : specialKind === 'milk'
              ? 'Замедление'
              : specialKind === 'shield'
                ? 'Щит!'
                : 'Мята!',
        big: false,
      });
    }

    if (eats.golden) {
      soundGolden();
    } else if (specialKind === 'shield') {
      soundShield();
    } else if (specialKind) {
      soundSpecial(specialKind);
    } else {
      soundEat();
    }

    bumpBest();
    if (game.segments.length >= 15) unlock('length15');
    if (game.segments.length >= 20) unlock('length20');
    if (game.fishCombo >= 3 && game.goldenCombo >= 3) unlock('combos');
    if (game.mode === 'relax' && game.score >= 50) unlock('relax50');
    if (game.mode === 'timed' && game.score >= 100) unlock('sprint100');
    if (game.bestAtStart > 0 && game.score > game.bestAtStart) unlock('record');
    if (game.eaten >= 50) unlock('eaten50');
    if (game.score >= 200) unlock('score200');
    if (game.segments.length > game.records.longest) {
      game.records.longest = game.segments.length;
    }
    if (game.eaten > game.records.mostEaten) {
      game.records.mostEaten = game.eaten;
    }
    saveRecords(game.records);

    if (game.boss && game.bossEaten >= BOSS_WIN_AT) {
      winBossFight();
      updateUI();
      persistRun();
      return;
    }
    if (game.segments.length >= game.cols * game.rows) {
      updateUI();
      endRun('won');
      return;
    }
  } else {
    game.segments.pop();
  }

  // Буферный поворот вступает в силу к следующему шагу.
  const turn = takeQueuedTurn(game.turnQueue, game.direction);
  game.turnQueue = turn.queue;
  game.direction = turn.direction;

  updateUI();
  persistRun();
}

export function inputDir(dir) {
  if (game.state !== 'running') return;
  game.turnQueue = queueDirection(game.turnQueue, game.direction, dir);
}
