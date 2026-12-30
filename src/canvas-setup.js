import { game } from './state.js';
import { canvas } from './dom.js';

export function setupCanvas() {
  game.dpr = Math.min(window.devicePixelRatio || 1, 3);
  canvas.width = Math.round(game.size * game.dpr);
  canvas.height = Math.round(game.size * game.dpr);
}
