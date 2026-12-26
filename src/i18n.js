const KEY = 'longcat-snake-lang';

const dict = {
  ru: {
    sound: 'Выключить звук',
    music: 'Выключить музыку',
    vibrate: 'Выключить вибрацию',
    contrast: 'Контрастная тема',
    play: 'Играть',
    continue: 'Продолжить',
    restart: 'Начать заново',
    resume: 'Продолжить',
    newGame: 'Новая игра',
    score: 'Счёт',
    best: 'Рекорд',
    length: 'Длина',
    speed: 'Скорость',
    level: 'Уровень',
    goal: 'Цель',
    daily: 'Задача дня',
    inProgress: 'В процессе',
    done: 'Готово!',
    streak: 'Серия',
    days: 'дней',
    menu: 'Меню',
  },
  en: {
    sound: 'Toggle sound',
    music: 'Toggle music',
    vibrate: 'Toggle vibration',
    contrast: 'High contrast',
    play: 'Play',
    continue: 'Continue',
    restart: 'Restart',
    resume: 'Resume',
    newGame: 'New game',
    score: 'Score',
    best: 'Best',
    length: 'Length',
    speed: 'Speed',
    level: 'Level',
    goal: 'Goal',
    daily: 'Daily task',
    inProgress: 'In progress',
    done: 'Done!',
    streak: 'Streak',
    days: 'days',
    menu: 'Menu',
  },
};

let lang = 'ru';

export function getLang() {
  return lang;
}

export function setLang(value) {
  if (value !== 'ru' && value !== 'en') return;
  lang = value;
}

export function loadLang() {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === 'ru' || saved === 'en') lang = saved;
  } catch {
    /* ignore */
  }
  return lang;
}

export function saveLang(value) {
  try {
    localStorage.setItem(KEY, value);
  } catch {
    /* ignore */
  }
}

export function t(key) {
  return (dict[lang] && dict[lang][key]) || (dict.ru[key] || key);
}