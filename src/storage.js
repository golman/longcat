/* ============================================================
   Longcat Snake — сохранение настроек и прогресса в localStorage
   ============================================================ */

import { ACHIEVEMENTS, BOSS_DIFFICULTIES, BOSS_KINDS, CHARACTERS, FIELDS, HISTORY_LIMIT, MODE_ALIASES, MODES, SPECIAL_TYPES } from './config.js';
import { TIPS } from './tips.js';

const BEST_KEY = 'longcat-snake-best';
const MODE_KEY = 'longcat-snake-mode';
const SOUND_KEY = 'longcat-snake-sound';
const FIELD_KEY = 'longcat-snake-field';
const CHAR_KEY = 'longcat-snake-character';
const BOW_KEY = 'longcat-snake-bow';
const MUSIC_KEY = 'longcat-snake-music';
const MASTER_VOL_KEY = 'longcat-snake-master-volume';
const MUSIC_VOL_KEY = 'longcat-snake-music-volume';
const SFX_VOL_KEY = 'longcat-snake-sfx-volume';
const VIB_KEY = 'longcat-snake-vibration';
const CONTRAST_KEY = 'longcat-snake-contrast';
const THEME_KEY = 'longcat-snake-theme';
const REDUCE_KEY = 'longcat-snake-reduce-motion';
const LESS_FLASH_KEY = 'longcat-snake-less-flash';
const BOSS_DIFF_KEY = 'longcat-snake-boss-difficulty';
const BOSS_DAILY_KEY = 'longcat-snake-boss-daily';
const COINS_KEY = 'longcat-snake-coins';
const OWNED_KEY = 'longcat-snake-owned';
const ACTIVE_KEY = 'longcat-snake-active-cosmetic';
const FRAME_KEY = 'longcat-snake-active-frame';
const DAILY_KEY = 'longcat-snake-daily';
const STREAK_KEY = 'longcat-snake-streak';
const STREAK_CLAIMED_KEY = 'longcat-snake-streak-claimed';
const HISTORY_KEY = 'longcat-snake-history';
const RECORDS_KEY = 'longcat-snake-records';
const BOSS_MEDALS_KEY = 'longcat-snake-boss-medals';
const BOSS_BESTS_KEY = 'longcat-snake-boss-bests';
const ACH_KEY = 'longcat-snake-achievements';
const RUN_KEY = 'longcat-snake-run';
const TIPS_KEY = 'longcat-snake-tips';

function loadNumber(key, fallback) {
  try {
    const value = Number(localStorage.getItem(key));
    return Number.isFinite(value) ? value : fallback;
  } catch {
    return fallback;
  }
}

export function bestKey(forMode) {
  return forMode === 'classic' ? BEST_KEY : `${BEST_KEY}-${forMode}`;
}

export function saveBest(forMode, value) {
  try {
    localStorage.setItem(bestKey(forMode), String(value));
  } catch {
    /* storage can be unavailable in private mode */
  }
}

export function loadBests() {
  const out = {};
  for (const key of Object.keys(MODES)) {
    out[key] = Math.max(0, Math.floor(loadNumber(bestKey(key), 0)));
  }
  return out;
}

export function loadMode() {
  try {
    const saved = localStorage.getItem(MODE_KEY);
    const mode = MODE_ALIASES[saved] || saved;
    return mode && MODES[mode] ? mode : 'classic';
  } catch {
    return 'classic';
  }
}

export function saveMode(mode) {
  try {
    localStorage.setItem(MODE_KEY, mode);
  } catch {
    /* ignore */
  }
}

export function loadField() {
  try {
    const saved = localStorage.getItem(FIELD_KEY);
    return saved && FIELDS[saved] ? saved : 'normal';
  } catch {
    return 'normal';
  }
}

export function saveField(field) {
  try {
    localStorage.setItem(FIELD_KEY, field);
  } catch {
    /* ignore */
  }
}

export function loadCharacter() {
  try {
    const saved = localStorage.getItem(CHAR_KEY);
    return saved && CHARACTERS[saved] ? saved : 'cat';
  } catch {
    return 'cat';
  }
}

export function saveCharacter(character) {
  try {
    localStorage.setItem(CHAR_KEY, character);
  } catch {
    /* ignore */
  }
}

export function loadBow() {
  try {
    return localStorage.getItem(BOW_KEY) === 'on';
  } catch {
    return false;
  }
}

const CONTROL_KEY = 'longcat-snake-control';
export function loadControlMode() {
  try {
    const saved = localStorage.getItem(CONTROL_KEY);
    return saved === 'swipe' || saved === 'joystick' || saved === 'buttons' ? saved : 'joystick';
  } catch {
    return 'joystick';
  }
}

export function saveControlMode(mode) {
  try {
    localStorage.setItem(CONTROL_KEY, mode);
  } catch {
    /* ignore */
  }
}

export function saveBow(on) {
  try {
    localStorage.setItem(BOW_KEY, on ? 'on' : 'off');
  } catch {
    /* ignore */
  }
}

export function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function loadDailyDone(dateKey) {
  try {
    const saved = JSON.parse(localStorage.getItem(DAILY_KEY) || 'null');
    return Boolean(saved && saved.date === dateKey && saved.done);
  } catch {
    return false;
  }
}

export function saveDailyDone(dateKey, done) {
  try {
    localStorage.setItem(DAILY_KEY, JSON.stringify({ date: dateKey, done: Boolean(done) }));
  } catch {
    /* ignore */
  }
}

export function loadStreak() {
  try {
    const saved = JSON.parse(localStorage.getItem(STREAK_KEY) || 'null');
    if (saved && typeof saved === 'object') {
      const date = typeof saved.lastDoneDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(saved.lastDoneDate)
        ? saved.lastDoneDate
        : null;
      const streak = Math.max(0, Math.floor(Number(saved.streak) || 0));
      return { lastDoneDate: date, streak: date ? streak : 0 };
    }
  } catch {
    /* ignore */
  }
  return { lastDoneDate: null, streak: 0 };
}

export function saveStreak(value) {
  try {
    localStorage.setItem(STREAK_KEY, JSON.stringify(value));
  } catch {
    /* ignore */
  }
}

/** Полученные награды текущей серии дней (номера рубежей). */
export function loadStreakClaimed() {
  try {
    const saved = JSON.parse(localStorage.getItem(STREAK_CLAIMED_KEY) || 'null');
    if (Array.isArray(saved)) {
      return [...new Set(saved.filter((d) => Number.isFinite(d) && d > 0).map((d) => Math.floor(d)))];
    }
  } catch {
    /* ignore */
  }
  return [];
}

export function saveStreakClaimed(days) {
  try {
    const out = Array.isArray(days)
      ? [...new Set(days.filter((d) => Number.isFinite(d) && d > 0).map((d) => Math.floor(d)))]
      : [];
    localStorage.setItem(STREAK_CLAIMED_KEY, JSON.stringify(out));
  } catch {
    /* ignore */
  }
}

export function loadHistory() {
  try {
    const saved = JSON.parse(localStorage.getItem(HISTORY_KEY) || 'null');
    if (Array.isArray(saved)) {
      return saved
        .filter((item) => item && typeof item === 'object' && MODES[MODE_ALIASES[item.mode] || item.mode])
        .map((item) => ({
          mode: MODE_ALIASES[item.mode] || item.mode,
          score: Math.max(0, Math.floor(Number(item.score) || 0)),
          length: Math.max(0, Math.floor(Number(item.length) || 0)),
          eaten: Math.max(0, Math.floor(Number(item.eaten) || 0)),
          date: typeof item.date === 'string' ? item.date : '',
        }))
        .slice(0, HISTORY_LIMIT);
    }
  } catch {
    /* ignore */
  }
  return [];
}

export function saveHistory(history) {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  } catch {
    /* ignore */
  }
}

export function loadAch() {
  try {
    const saved = JSON.parse(localStorage.getItem(ACH_KEY) || 'null');
    if (saved && typeof saved === 'object') {
      return {
        unlocked: Array.isArray(saved.unlocked)
          ? saved.unlocked.filter((id) => ACHIEVEMENTS.some((a) => a.id === id))
          : [],
        tasted: Array.isArray(saved.tasted)
          ? saved.tasted.filter((kind) => SPECIAL_TYPES.includes(kind))
          : [],
      };
    }
  } catch {
    /* ignore */
  }
  return { unlocked: [], tasted: [] };
}

export function saveAch(achState) {
  try {
    localStorage.setItem(ACH_KEY, JSON.stringify(achState));
  } catch {
    /* ignore */
  }
}

export function loadRecords() {
  try {
    const saved = JSON.parse(localStorage.getItem(RECORDS_KEY) || 'null');
    if (saved && typeof saved === 'object') {
      return {
        longest: Math.max(4, Math.floor(Number(saved.longest) || 0)),
        mostEaten: Math.max(0, Math.floor(Number(saved.mostEaten) || 0)),
        totalEaten: Math.max(0, Math.floor(Number(saved.totalEaten) || 0)),
        totalRuns: Math.max(0, Math.floor(Number(saved.totalRuns) || 0)),
      };
    }
  } catch {
    /* ignore */
  }
  return { longest: 4, mostEaten: 0, totalEaten: 0, totalRuns: 0 };
}

export function saveRecords(records) {
  try {
    localStorage.setItem(RECORDS_KEY, JSON.stringify(records));
  } catch {
    /* ignore */
  }
}

/**
 * Значки за победы над видами босса: объект «вид → silver | gold».
 * Старые сохранения были списком видов — считаем их серебром.
 */
export function loadBossMedals() {
  try {
    const saved = JSON.parse(localStorage.getItem(BOSS_MEDALS_KEY) || 'null');
    const out = {};
    const normal = BOSS_KINDS.filter((b) => !b.final);
    if (Array.isArray(saved)) {
      for (const id of saved) {
        if (normal.some((b) => b.id === id)) out[id] = 'silver';
      }
      return out;
    }
    if (saved && typeof saved === 'object') {
      for (const { id } of normal) {
        if (saved[id] === 'silver' || saved[id] === 'gold') out[id] = saved[id];
      }
    }
    return out;
  } catch {
    /* ignore */
  }
  return {};
}

export function saveBossMedals(medals) {
  try {
    const out = {};
    if (medals && typeof medals === 'object' && !Array.isArray(medals)) {
      for (const { id } of BOSS_KINDS.filter((b) => !b.final)) {
        if (medals[id] === 'silver' || medals[id] === 'gold') out[id] = medals[id];
      }
    }
    localStorage.setItem(BOSS_MEDALS_KEY, JSON.stringify(out));
  } catch {
    /* ignore */
  }
}

/** Лучший счёт по каждому виду босса: только известные виды и не меньше нуля. */
export function loadBossBests() {
  try {
    const saved = JSON.parse(localStorage.getItem(BOSS_BESTS_KEY) || 'null');
    if (saved && typeof saved === 'object' && !Array.isArray(saved)) {
      const out = {};
      for (const { id } of BOSS_KINDS) {
        const value = Math.floor(Number(saved[id]) || 0);
        if (value > 0) out[id] = value;
      }
      return out;
    }
  } catch {
    /* ignore */
  }
  return {};
}

export function saveBossBests(bests) {
  try {
    localStorage.setItem(BOSS_BESTS_KEY, JSON.stringify(bests && typeof bests === 'object' ? bests : {}));
  } catch {
    /* ignore */
  }
}

export function loadSavedRun() {
  try {
    return JSON.parse(localStorage.getItem(RUN_KEY) || 'null');
  } catch {
    return null;
  }
}

export function saveSavedRun(run) {
  try {
    localStorage.setItem(RUN_KEY, JSON.stringify(run));
  } catch {
    /* ignore */
  }
}

export function clearSavedRun() {
  try {
    localStorage.removeItem(RUN_KEY);
  } catch {
    /* ignore */
  }
}

export function loadSound() {
  try {
    return localStorage.getItem(SOUND_KEY) !== 'off';
  } catch {
    return true;
  }
}

export function saveSound(on) {
  try {
    localStorage.setItem(SOUND_KEY, on ? 'on' : 'off');
  } catch {
    /* ignore */
  }
}

export function loadMusic() {
  try {
    return localStorage.getItem(MUSIC_KEY) !== 'off';
  } catch {
    return true;
  }
}

export function saveMusic(on) {
  try {
    localStorage.setItem(MUSIC_KEY, on ? 'on' : 'off');
  } catch {
    /* ignore */
  }
}

export function loadMasterVolume() {
  try {
    const raw = localStorage.getItem(MASTER_VOL_KEY);
    if (raw === null || raw === '') return 1;
    const v = Number(raw);
    return Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 1;
  } catch {
    return 1;
  }
}

export function saveMasterVolume(value) {
  try {
    localStorage.setItem(MASTER_VOL_KEY, String(value));
  } catch {
    /* ignore */
  }
}

export function loadMusicVolume() {
  try {
    const raw = localStorage.getItem(MUSIC_VOL_KEY);
    if (raw === null || raw === '') return 1;
    const v = Number(raw);
    return Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 1;
  } catch {
    return 1;
  }
}

export function saveMusicVolume(value) {
  try {
    localStorage.setItem(MUSIC_VOL_KEY, String(value));
  } catch {
    /* ignore */
  }
}

export function loadSfxVolume() {
  try {
    const raw = localStorage.getItem(SFX_VOL_KEY);
    if (raw === null || raw === '') return 1;
    const v = Number(raw);
    return Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 1;
  } catch {
    return 1;
  }
}

export function saveSfxVolume(value) {
  try {
    localStorage.setItem(SFX_VOL_KEY, String(value));
  } catch {
    /* ignore */
  }
}

export function loadVibration() {
  try {
    return localStorage.getItem(VIB_KEY) !== 'off';
  } catch {
    return true;
  }
}

export function loadReducedMotion() {
  try {
    return localStorage.getItem(REDUCE_KEY) === 'on';
  } catch {
    return false;
  }
}

export function saveReducedMotion(on) {
  try {
    localStorage.setItem(REDUCE_KEY, on ? 'on' : 'off');
  } catch {
    /* ignore */
  }
}

export function loadLessFlash() {
  try {
    return localStorage.getItem(LESS_FLASH_KEY) === 'on';
  } catch {
    return false;
  }
}

export function saveLessFlash(on) {
  try {
    localStorage.setItem(LESS_FLASH_KEY, on ? 'on' : 'off');
  } catch {
    /* ignore */
  }
}

export function loadBossDifficulty() {
  try {
    const value = localStorage.getItem(BOSS_DIFF_KEY);
    return BOSS_DIFFICULTIES[value] ? value : 'normal';
  } catch {
    return 'normal';
  }
}

export function saveBossDifficulty(value) {
  try {
    localStorage.setItem(BOSS_DIFF_KEY, BOSS_DIFFICULTIES[value] ? value : 'normal');
  } catch {
    /* ignore */
  }
}

export function loadBossDaily() {
  try {
    return localStorage.getItem(BOSS_DAILY_KEY) === 'on';
  } catch {
    return false;
  }
}

export function saveBossDaily(on) {
  try {
    localStorage.setItem(BOSS_DAILY_KEY, on ? 'on' : 'off');
  } catch {
    /* ignore */
  }
}

export function loadContrast() {
  try {
    return localStorage.getItem(CONTRAST_KEY) === 'on';
  } catch {
    return false;
  }
}

export function loadTheme() {
  try {
    const value = localStorage.getItem(THEME_KEY);
    return value === 'light' || value === 'dark' || value === 'auto' ? value : 'auto';
  } catch {
    return 'auto';
  }
}

export function saveTheme(value) {
  try {
    const v = value === 'light' || value === 'dark' ? value : 'auto';
    localStorage.setItem(THEME_KEY, v);
  } catch {
    /* ignore */
  }
}

export function loadCoins() {
  try {
    const v = Number(localStorage.getItem(COINS_KEY));
    return Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0;
  } catch {
    return 0;
  }
}

export function saveCoins(value) {
  try {
    localStorage.setItem(COINS_KEY, String(Math.max(0, Math.floor(value))));
  } catch {
    /* ignore */
  }
}

export function loadOwned() {
  try {
    const raw = JSON.parse(localStorage.getItem(OWNED_KEY) || '[]');
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

export function saveOwned(items) {
  try {
    localStorage.setItem(OWNED_KEY, JSON.stringify(items));
  } catch {
    /* ignore */
  }
}

export function loadActiveCosmetic() {
  try {
    return localStorage.getItem(ACTIVE_KEY) || null;
  } catch {
    return null;
  }
}

export function saveActiveCosmetic(id) {
  try {
    if (id) localStorage.setItem(ACTIVE_KEY, id);
    else localStorage.removeItem(ACTIVE_KEY);
  } catch {
    /* ignore */
  }
}

export function loadActiveFrame() {
  try {
    return localStorage.getItem(FRAME_KEY) || null;
  } catch {
    return null;
  }
}

export function saveActiveFrame(id) {
  try {
    if (id) localStorage.setItem(FRAME_KEY, id);
    else localStorage.removeItem(FRAME_KEY);
  } catch {
    /* ignore */
  }
}

export function saveContrast(on) {
  try {
    localStorage.setItem(CONTRAST_KEY, on ? 'on' : 'off');
  } catch {
    /* ignore */
  }
}

export function saveVibration(on) {
  try {
    localStorage.setItem(VIB_KEY, on ? 'on' : 'off');
  } catch {
    /* ignore */
  }
}

export function loadTipsSeen() {
  try {
    const saved = JSON.parse(localStorage.getItem(TIPS_KEY) || 'null');
    if (Array.isArray(saved)) return saved.filter((id) => TIPS.some((tip) => tip.id === id));
  } catch {
    /* ignore */
  }
  return [];
}

export function saveTipsSeen(ids) {
  try {
    localStorage.setItem(TIPS_KEY, JSON.stringify(ids));
  } catch {
    /* ignore */
  }
}


/** Удаляет весь сохранённый прогресс и настройки. */
export function clearAllProgress() {
  const keys = ['longcat-snake-achievements', 'longcat-snake-active-cosmetic', 'longcat-snake-active-frame', 'longcat-snake-best', 'longcat-snake-boss-bests', 'longcat-snake-boss-daily', 'longcat-snake-boss-difficulty', 'longcat-snake-less-flash', 'longcat-snake-boss-medals', 'longcat-snake-bow', 'longcat-snake-character', 'longcat-snake-coins', 'longcat-snake-contrast', 'longcat-snake-control', 'longcat-snake-daily', 'longcat-snake-field', 'longcat-snake-history', 'longcat-snake-master-volume', 'longcat-snake-mode', 'longcat-snake-music', 'longcat-snake-music-volume', 'longcat-snake-owned', 'longcat-snake-records', 'longcat-snake-reduce-motion', 'longcat-snake-run', 'longcat-snake-sfx-volume', 'longcat-snake-sound', 'longcat-snake-streak', 'longcat-snake-streak-claimed', 'longcat-snake-theme', 'longcat-snake-tips', 'longcat-snake-vibration'];
  for (const key of keys) {
    try { localStorage.removeItem(key); } catch { /* ignore */ }
  }
  try { localStorage.removeItem('longcat-snake-telemetry'); } catch { /* ignore */ }
  try { localStorage.removeItem('longcat-snake-best'); } catch { /* ignore */ }
}
