/* ============================================================
   Longcat Snake — звук, музыка и вибрация (Web Audio API)
   ============================================================ */

import { BOSS_VOICES } from './config.js';

// Ноты для партитур: «E5», «F#4», «A#4»; точка — пауза.
const NOTE_SEMITONES = {
  C: 0,
  'C#': 1,
  D: 2,
  'D#': 3,
  E: 4,
  F: 5,
  'F#': 6,
  G: 7,
  'G#': 8,
  A: 9,
  'A#': 10,
  B: 11,
};

function noteFreq(token) {
  const match = /^([A-G]#?)(\d)$/.exec(token);
  if (!match) return 0;
  const semitones = (Number(match[2]) - 4) * 12 + NOTE_SEMITONES[match[1]] - 9;
  return Number((440 * 2 ** (semitones / 12)).toFixed(2));
}

function parseNotes(text) {
  return text.trim().split(/\s+/).map(noteFreq);
}

// Мелодии для музыкальных товаров магазина. stepMs — шаг сетки,
// melody и bass — ноты через шаг (0 — пауза). bass звучит на каждом
// втором шаге. sparkleVol добавляет звонкий голос октавой выше.
const MUSIC_TRACKS = {
  default: {
    stepMs: 0.24,
    melodyWave: 'triangle',
    bassWave: 'sine',
    melodyVol: 0.05,
    bassVol: 0.07,
    melody: [
      523.25, 0, 659.25, 0, 783.99, 0, 659.25, 587.33, 523.25, 0, 440, 0, 523.25, 0, 0, 0, 440, 0,
      523.25, 0, 659.25, 0, 587.33, 523.25, 392, 0, 440, 0, 523.25, 0, 0, 0, 659.25, 0, 783.99, 0,
      880, 0, 783.99, 698.46, 659.25, 0, 523.25, 0, 659.25, 0, 0, 0, 523.25, 0, 659.25, 0, 783.99,
      0, 698.46, 659.25, 493.88, 0, 523.25, 0, 659.25, 0, 0, 0,
    ],
    bass: [
      130.81, 0, 98, 0, 110, 0, 82.41, 0, 87.31, 0, 98, 0, 130.81, 0, 98, 0, 110, 0, 82.41, 0, 98,
      0, 130.81, 0, 87.31, 0, 110, 0, 98, 0, 82.41, 0,
    ],
  },
  // Быстрый аркадный забег в ля миноре: тема, ответ, светлый мост и финал.
  music_chip_chase: {
    stepMs: 0.135,
    melodyWave: 'square',
    bassWave: 'triangle',
    melodyVol: 0.032,
    bassVol: 0.06,
    melody: parseNotes(`
      E5 . A4 E5 . C5 . A4   C5 . E5 . D5 C5 B4 .
      E5 . A4 E5 . C5 . A4   G4 . B4 . D5 . B4 .
      E5 . A4 E5 . C5 . A4   C5 . E5 . D5 C5 B4 .
      F5 . A4 C5 . F5 . A5   G5 . F5 . E5 . C5 .
      A5 . E5 . C5 . E5 .    G5 . D5 . B4 . D5 .
      F5 . C5 . A4 . C5 .    E5 . B4 . G4 . B4 .
      C6 . B5 . A5 . E5 .    F5 . A5 . C6 . A5 .
      G5 . E5 . C5 . E5 .    D5 . B4 . G4 . A4 .
    `),
    bass: parseNotes(`
      A2 A2 E3 A2  A2 A2 E3 A2  F2 F2 C3 F2  G2 G2 D3 G2
      A2 A2 E3 A2  C3 C3 G3 C3  F2 F2 C3 F2  C3 C3 G3 C3
      C3 C3 G3 C3  G2 G2 D3 G2  F2 F2 C3 F2  E2 E2 B2 E2
      A2 A2 E3 A2  F2 F2 C3 F2  C3 C3 G3 C3  G2 G2 D3 G2
    `),
  },
  // Спокойный полёт в ми миноре, в духе аркадных космических стрелялок.
  music_chip_flight: {
    stepMs: 0.185,
    melodyWave: 'square',
    bassWave: 'triangle',
    melodyVol: 0.03,
    bassVol: 0.055,
    melody: parseNotes(`
      B4 . E5 . D5 . B4 .    G4 . B4 . A4 . G4 .
      F#4 . A4 . G4 . F#4 .  E4 . G4 . B4 . E5 .
      B4 . E5 . D5 . B4 .    G4 . B4 . A4 . G4 .
      A4 . C5 . B4 . A4 .    B4 . D5 . E5 . . .
      E5 . G5 . F#5 . E5 .   D5 . F#5 . A5 . F#5 .
      E5 . G5 . B5 . G5 .    D5 . A4 . B4 . D5 .
      C5 . E5 . G5 . E5 .    B4 . D5 . G5 . D5 .
      A4 . C5 . E5 . C5 .    B4 . A4 . G4 . F#4 .
    `),
    bass: parseNotes(`
      E2 E2 B2 E2  E2 E2 B2 E2  D2 D2 A2 D2  E2 E2 B2 E2
      E2 E2 B2 E2  E2 E2 B2 E2  A2 A2 E3 A2  B2 B2 E3 B2
      E2 E2 B2 E2  D2 D2 A2 D2  E2 E2 B2 E2  D2 D2 A2 D2
      C3 C3 G3 C3  G2 G2 D3 G2  A2 A2 E3 A2  B2 B2 F#3 B2
    `),
  },
  // «В лесу родилась ёлочка»: два куплета, светлый проигрыш и звон.
  music_new_year_tree: {
    stepMs: 0.26,
    melodyWave: 'triangle',
    bassWave: 'sine',
    melodyVol: 0.055,
    bassVol: 0.065,
    sparkleVol: 0.018,
    melody: parseNotes(`
      E4 E4 G4 E4 E4 G4 A4 G4 F4 E4 E4 F4 D4 E4
      E4 E4 G4 E4 E4 G4 A4 G4 F4 E4 E4 F4 D4 E4
      C5 C5 B4 A4 G4 G4 A4 B4 C5 . B4 A4 G4 .
      E4 E4 G4 E4 E4 G4 A4 G4 F4 E4 E4 F4 D4 E4
      E4 E4 G4 E4 E4 G4 A4 G4 F4 E4 E4 D4 C4 .
      D4 E4 F4 G4 A4 B4 C5 . C5 B4 A4 G4 F4 E4
    `),
    bass: parseNotes(`
      C3 G2 C3 G2 F2 G2 C3  C3 G2 C3 G2 F2 G2 C3
      C3 C3 G2 G2 F2 F2 G2  C3 G2 C3 G2 F2 G2 C3
      C3 G2 C3 G2 F2 G2 C3  D3 D3 G2 G2 C3 G2 C3
    `),
  },
  // «Маленькой ёлочке холодно зимой»: полная песня с переливом и звоном.
  music_new_year_bells: {
    stepMs: 0.2,
    melodyWave: 'square',
    bassWave: 'sine',
    melodyVol: 0.03,
    bassVol: 0.055,
    sparkleVol: 0.02,
    melody: parseNotes(`
      E4 E4 E4 . E4 E4 E4 . E4 G4 C4 D4 E4 . . .
      F4 F4 F4 F4 F4 E4 E4 E4 E4 D4 D4 E4 D4 G4 . .
      E4 E4 E4 . E4 E4 E4 . E4 G4 C4 D4 E4 . . .
      F4 F4 F4 F4 F4 E4 E4 E4 G4 G4 F4 E4 D4 C4 . .
      C5 . B4 A4 G4 . A4 B4 C5 . B4 A4 G4 . . .
      F4 A4 G4 F4 E4 . F4 G4 A4 F4 E4 D4 C4 . . .
      E4 E4 E4 . E4 E4 E4 . E4 G4 C4 D4 E4 . . .
      F4 F4 F4 F4 F4 E4 E4 E4 G4 G4 F4 E4 D4 C4 . .
    `),
    bass: parseNotes(`
      C3 C3 C3 C3 G2 G2 G2 G2  F2 F2 F2 F2 C3 C3 G2 G2
      C3 C3 C3 C3 G2 G2 G2 G2  F2 F2 F2 F2 C3 C3 G2 G2
      C3 C3 C3 C3 G2 G2 G2 G2  F2 F2 F2 F2 C3 C3 G2 G2
      C3 C3 C3 C3 G2 G2 G2 G2  F2 F2 F2 F2 C3 C3 G2 G2
    `),
  },
};

export const MUSIC_TRACK_IDS = Object.keys(MUSIC_TRACKS);

let musicTrackId = 'default';
let previewTrackId = null;

let audioCtx = null;
let masterGain = null;
let musicGain = null;
let sfxGain = null;
let musicTimer = null;
let musicStep = 0;
let musicNextTime = 0;

let soundOn = true;
let musicOn = true;
let vibrationOn = true;

let masterVolume = 1;
let musicVolume = 1;
let sfxVolume = 1;

// Основной цикл сообщает модулю, идёт ли сейчас забег.
let runningCheck = () => false;
let musicDucked = false;

export function setRunningCheck(fn) {
  runningCheck = fn;
}

export function isSoundOn() {
  return soundOn;
}

export function setSoundOn(value) {
  soundOn = value;
}

export function isMusicOn() {
  return musicOn;
}

export function setMusicOn(value) {
  musicOn = value;
}

export function isVibrationOn() {
  return vibrationOn;
}

export function setVibrationOn(value) {
  vibrationOn = value;
}

export function vibrate(pattern) {
  if (!vibrationOn) return;
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
  try {
    navigator.vibrate(pattern);
  } catch {
    /* vibration is a nice extra, ignore errors */
  }
}

export function getMasterVolume() {
  return masterVolume;
}

export function getMusicVolume() {
  return musicVolume;
}

export function getSfxVolume() {
  return sfxVolume;
}

export function setMasterVolume(value) {
  masterVolume = clamp01(value);
  applyVolumes();
}

export function setMusicVolume(value) {
  musicVolume = clamp01(value);
  applyVolumes();
}

export function setSfxVolume(value) {
  sfxVolume = clamp01(value);
  applyVolumes();
}

export function getMusicTrack() {
  return musicTrackId;
}

export function setMusicTrack(id) {
  stopPreviewMusic();
  musicTrackId = MUSIC_TRACKS[id] ? id : 'default';
  musicStep = 0;
}

/** Включает или останавливает пробное прослушивание трека в магазине. */
export function previewMusic(id) {
  const target = MUSIC_TRACKS[id] ? id : 'default';
  const wasPlaying = previewTrackId === target;
  stopPreviewMusic();
  if (wasPlaying || runningCheck() || !musicOn || !soundOn || !getAudioCtx()) return null;
  previewTrackId = target;
  musicStep = 0;
  musicDucked = false;
  applyVolumes();
  startMusic();
  return target;
}

export function stopPreviewMusic() {
  if (!previewTrackId) return;
  previewTrackId = null;
  musicStep = 0;
  stopMusic();
}

function clamp01(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return 0;
  return Math.min(1, Math.max(0, n));
}

function applyVolumes() {
  if (!audioCtx) return;
  if (masterGain) masterGain.gain.value = soundOn ? masterVolume : 0;
  if (sfxGain) sfxGain.gain.value = sfxVolume;
  if (musicGain) {
    const base = musicOn ? musicVolume : 0;
    musicGain.gain.value = musicDucked ? base * 0.15 : base;
  }
}

export function duckMusic(ducked) {
  musicDucked = Boolean(ducked);
  applyVolumes();
}

function musicNote(freq, start, duration, type, volume) {
  if (!audioCtx || !musicGain) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain);
  gain.connect(musicGain);
  osc.start(start);
  osc.stop(start + duration + 0.03);
}

function playStep(track, step, at) {
  const stepMs = track.stepMs;
  const melody = track.melody[step % track.melody.length];
  if (melody) {
    musicNote(melody, at, stepMs * 0.9, track.melodyWave, track.melodyVol);
    if (track.sparkleVol) {
      musicNote(melody * 2, at, stepMs * 0.55, 'sine', track.sparkleVol);
    }
  }
  if (step % 2 === 0) {
    const bass = track.bass[Math.floor(step / 2) % track.bass.length];
    if (bass) musicNote(bass, at, stepMs * 1.8, track.bassWave, track.bassVol);
  }
}

export function startMusic() {
  if (!musicOn || !soundOn) return;
  if (runningCheck() && previewTrackId) stopPreviewMusic();
  if (musicTimer) return;
  const context = getAudioCtx();
  if (!context) return;
  musicNextTime = Math.max(musicNextTime, context.currentTime + 0.06);
  musicTimer = setInterval(() => {
    if (!musicOn || !soundOn || (!previewTrackId && !runningCheck())) {
      stopMusic();
      return;
    }
    const track = MUSIC_TRACKS[previewTrackId || musicTrackId];
    const now = context.currentTime;
    while (musicNextTime < now + 0.3) {
      playStep(track, musicStep, musicNextTime);
      musicNextTime += track.stepMs;
      musicStep += 1;
    }
  }, 60);
}

export function stopMusic() {
  if (musicTimer) {
    clearInterval(musicTimer);
    musicTimer = null;
  }
}

export function getAudioCtx() {
  if (typeof window === 'undefined') return null;
  if (!soundOn) return null;
  if (!audioCtx) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    try {
      audioCtx = new AudioCtor();
    } catch {
      return null;
    }
    try {
      masterGain = audioCtx.createGain();
      masterGain.gain.value = masterVolume;
      masterGain.connect(audioCtx.destination);

      sfxGain = audioCtx.createGain();
      sfxGain.gain.value = sfxVolume;
      sfxGain.connect(masterGain);

      musicGain = audioCtx.createGain();
      musicGain.gain.value = musicDucked ? musicVolume * 0.15 : musicVolume;
      if (!musicOn) musicGain.gain.value = 0;
      musicGain.connect(masterGain);
    } catch {
      masterGain = null;
      sfxGain = null;
      musicGain = null;
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  // Keep gains in sync with current volumes.
  applyVolumes();
  return audioCtx;
}

export function tone(
  freq,
  delay,
  duration,
  { type = 'triangle', volume = 0.05, endFreq = freq } = {},
) {
  const context = getAudioCtx();
  if (!context) return;
  const start = context.currentTime + delay;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (endFreq !== freq) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, endFreq), start + duration);
  }
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain);
  gain.connect(sfxGain || context.destination);
  osc.start(start);
  osc.stop(start + duration + 0.03);
}

// ... (all sound* functions unchanged)
export function soundStart() {
  tone(440, 0, 0.09, { volume: 0.045 });
  tone(587, 0.08, 0.09, { volume: 0.045 });
  tone(784, 0.16, 0.14, { volume: 0.05 });
}

export function soundEat() {
  vibrate(12);
  tone(680, 0, 0.07, { endFreq: 900, volume: 0.06 });
  tone(1020, 0.065, 0.11, { endFreq: 1280, volume: 0.045, type: 'sine' });
}

export function soundGoldenAppear() {
  tone(1047, 0, 0.1, { type: 'sine', volume: 0.035 });
  tone(1319, 0.09, 0.12, { type: 'sine', volume: 0.035 });
  tone(1568, 0.18, 0.2, { type: 'sine', volume: 0.03 });
}

export function soundGolden() {
  vibrate(32);
  [784, 988, 1175, 1568].forEach((freq, index) => {
    tone(freq, index * 0.055, 0.12, { volume: 0.05 });
  });
  tone(2093, 0.26, 0.3, { type: 'sine', volume: 0.035 });
}

export function soundSpecialAppear() {
  tone(880, 0, 0.09, { type: 'sine', volume: 0.03 });
  tone(1108, 0.08, 0.12, { type: 'sine', volume: 0.03 });
}

export function soundSpecial(kind) {
  vibrate(18);
  if (kind === 'mouse') {
    tone(1320, 0, 0.05, { endFreq: 1760, volume: 0.05 });
    tone(1560, 0.06, 0.07, { endFreq: 1980, volume: 0.045, type: 'sine' });
  } else if (kind === 'milk') {
    tone(520, 0, 0.12, { endFreq: 430, volume: 0.05, type: 'sine' });
    tone(390, 0.11, 0.16, { endFreq: 330, volume: 0.045, type: 'sine' });
  } else {
    tone(988, 0, 0.09, { volume: 0.04 });
    tone(1175, 0.07, 0.09, { volume: 0.04 });
    tone(1480, 0.14, 0.14, { type: 'sine', volume: 0.04 });
  }
}

export function soundPause() {
  tone(440, 0, 0.1, { endFreq: 330, volume: 0.04, type: 'sine' });
}

export function soundResume() {
  tone(520, 0, 0.09, { endFreq: 660, volume: 0.04, type: 'sine' });
}

export function soundCrash() {
  vibrate(70);
  tone(300, 0, 0.16, { endFreq: 190, volume: 0.055 });
  tone(240, 0.12, 0.24, { endFreq: 110, volume: 0.045, type: 'sine' });
}

export function soundLevelUp() {
  vibrate(24);
  [523, 659, 784, 1047].forEach((freq, index) => {
    tone(freq, index * 0.07, 0.14, { volume: 0.05 });
  });
}

export function soundAchievement() {
  tone(880, 0, 0.08, { volume: 0.04 });
  tone(1175, 0.07, 0.1, { volume: 0.04 });
  tone(1568, 0.16, 0.22, { type: 'sine', volume: 0.04 });
}

export function soundDaily() {
  tone(784, 0, 0.09, { volume: 0.045 });
  tone(988, 0.08, 0.09, { volume: 0.045 });
  tone(1319, 0.16, 0.12, { volume: 0.05 });
  tone(1568, 0.27, 0.24, { type: 'sine', volume: 0.04 });
}

export function soundTimeUp() {
  tone(660, 0, 0.12, { volume: 0.045 });
  tone(520, 0.12, 0.14, { volume: 0.045 });
  tone(392, 0.26, 0.26, { volume: 0.05 });
}

export function soundWin() {
  vibrate([30, 40, 70]);
  [523, 659, 784, 1047].forEach((freq, index) => {
    tone(freq, index * 0.11, 0.18, { volume: 0.05 });
  });
  tone(1319, 0.45, 0.35, { volume: 0.04, type: 'sine' });
}

// --- Звуки пункта 6: щит, монеты, новый рекорд ---

export function soundShield() {
  vibrate(18);
  tone(880, 0, 0.12, { volume: 0.05, type: 'sine' });
  tone(1175, 0.1, 0.14, { volume: 0.045, type: 'sine' });
}

export function soundCoins() {
  vibrate(10);
  tone(988, 0, 0.08, { volume: 0.045 });
  tone(1319, 0.08, 0.1, { volume: 0.045 });
  tone(1568, 0.18, 0.14, { type: 'sine', volume: 0.04 });
}

export function soundRecord() {
  vibrate([20, 30, 60]);
  [523, 659, 784, 1047, 1319].forEach((freq, index) => {
    tone(freq, index * 0.08, 0.16, { volume: 0.05 });
  });
  tone(1568, 0.42, 0.4, { type: 'sine', volume: 0.04 });
}

// --- Звуки босса: писк мыши, сигналы рывка и ярости, победа и значок ---

/** Высота голоса вида: у каждого босса свой писк. */
function bossPitch(kind = 'gray', fallback = 1500) {
  const voice = BOSS_VOICES[kind] || BOSS_VOICES.gray;
  const pitch = Number(voice && voice.pitch);
  return Number.isFinite(pitch) && pitch > 0 ? pitch : fallback;
}

/** Короткий писк босса-мыши. Близко к коту — громче, у вида свой тон. */
export function soundBossSqueak(near = false, kind = 'gray') {
  const base = bossPitch(kind);
  const volume = near ? 0.055 : 0.028;
  tone(base, 0, 0.07, { endFreq: Math.round(base * 1.38), type: 'sine', volume });
  tone(Math.round(base * 1.25), 0.075, 0.09, {
    endFreq: Math.round(base * 0.96),
    type: 'sine',
    volume: volume * 0.85,
  });
}

/**
 * Тревожный сигнал босса. Перед рывком он короткий, перед яростью —
 * длиннее и злее, а тон зависит от вида.
 */
export function soundBossAlarm(kind = 'gray', stage = 'windup') {
  const factor = bossPitch(kind) / 1500;
  const at = (value) => Math.max(120, Math.round(value * factor));
  if (stage === 'rage') {
    vibrate([20, 30, 20, 30, 20]);
    tone(at(330), 0, 0.14, { endFreq: at(247), type: 'sawtooth', volume: 0.05 });
    tone(at(262), 0.15, 0.2, { endFreq: at(196), type: 'sawtooth', volume: 0.05 });
    tone(at(784), 0.36, 0.18, { endFreq: at(988), type: 'triangle', volume: 0.03 });
    return;
  }
  vibrate([14, 26, 14]);
  tone(at(392), 0, 0.11, { endFreq: at(330), type: 'triangle', volume: 0.055 });
  tone(at(330), 0.12, 0.16, { endFreq: at(262), type: 'triangle', volume: 0.05 });
  tone(at(523), 0.28, 0.14, { type: 'triangle', volume: 0.022 });
}

/** Короткий свист рывка: звучит, когда замах кончился и босс сорвался с места. */
export function soundBossDash(kind = 'gray') {
  const base = bossPitch(kind);
  tone(Math.round(base * 0.9), 0, 0.1, {
    endFreq: Math.round(base * 0.45),
    type: 'sawtooth',
    volume: 0.035,
  });
}

/** Звонкая трель для новой медали за вид босса. */
export function soundBossMedal() {
  vibrate([20, 30, 60]);
  [1047, 1319, 1568].forEach((freq, index) => {
    tone(freq, index * 0.09, 0.2, { type: 'sine', volume: 0.04 });
  });
}

/** Победная мелодия за победу над боссом. */
export function soundBossWin() {
  vibrate([30, 40, 90]);
  [392, 523, 659, 784].forEach((freq, index) => {
    tone(freq, index * 0.1, 0.16, { type: 'triangle', volume: 0.05 });
  });
  [659, 784, 1047].forEach((freq, index) => {
    tone(freq, 0.42 + index * 0.02, 0.42, { type: 'sine', volume: 0.04 });
  });
  tone(1568, 0.6, 0.36, { type: 'sine', volume: 0.035 });
}

// Алиасы для совместимости с возможными именами.
export const soundCoin = soundCoins;
export const soundNewRecord = soundRecord;
export const soundBite = soundEat;
export const soundHit = soundCrash;
