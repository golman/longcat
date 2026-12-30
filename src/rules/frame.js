import { STEADY_START_MS } from '../config.js';

/** Какой эффект сейчас подсвечивает рамку поля. */
export function fieldFrameEffect(state = {}) {
  if (!state || (state.state !== 'running' && state.state !== 'paused')) return null;
  const owned = Array.isArray(state.owned) ? state.owned : [];
  if (state.ghostLeft > 0) return 'ghost';
  if (state.shield) return 'shield';
  if (owned.includes('perk_steady') && (Number(state.runTime) || 0) < STEADY_START_MS)
    return 'steady';
  if (state.goldenFish && owned.includes('golden_lure')) return 'lure';
  if (state.specialFood && owned.includes('perk_tasty')) return 'tasty';
  if (owned.includes('double_points')) return 'double';
  return null;
}
