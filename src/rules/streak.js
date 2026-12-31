import { STREAK_REWARDS } from '../config.js';

/* ---------- Серия дней ---------- */

/** Ключ предыдущего дня для даты вида YYYY-MM-DD. */
export function previousDayKey(dateKey) {
  const [year, month, day] = dateKey.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCDate(date.getUTCDate() - 1);
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Серия после выполнения задачи дня.
 * Если вчера задача тоже была выполнена, серия растёт на 1, иначе начинается с 1.
 * Повторное выполнение в тот же день серию не меняет.
 */
export function nextStreak(progress, today) {
  const last = progress && progress.lastDoneDate ? progress.lastDoneDate : null;
  const streak = progress && Number.isFinite(progress.streak) ? Math.max(0, progress.streak) : 0;
  if (last === today) return { lastDoneDate: today, streak };
  if (last === previousDayKey(today)) return { lastDoneDate: today, streak: streak + 1 };
  return { lastDoneDate: today, streak: 1 };
}

/**
 * Текущая серия на сегодня.
 * Серия жива, пока сегодняшний день не кончился: если вчера задача выполнена,
 * счётчик показывается до конца сегодняшнего дня.
 */
export function currentStreak(progress, today) {
  if (!progress || !progress.lastDoneDate) return 0;
  if (progress.lastDoneDate === today || progress.lastDoneDate === previousDayKey(today)) {
    return Math.max(0, progress.streak || 0);
  }
  return 0;
}

/**
 * Награды за достигнутые рубежи серии.
 * claimed — уже выданные рубежи текущей серии.
 * Возвращает { coins, claimed, days } — новые рубежи и сумму монет.
 */
export function claimStreakRewards(streak, claimed = [], rewards = STREAK_REWARDS) {
  const owned = Array.isArray(claimed) ? claimed.filter((d) => Number.isFinite(d)) : [];
  const reached = rewards.filter((r) => streak >= r.days && !owned.includes(r.days));
  if (reached.length === 0) return { coins: 0, claimed: owned, days: [] };
  const days = reached.map((r) => r.days);
  const coins = reached.reduce((sum, r) => sum + r.coins, 0);
  return { coins, claimed: [...owned, ...days], days };
}

/** Следующий рубеж серии, который ещё не получен. */
export function nextStreakReward(streak, claimed = [], rewards = STREAK_REWARDS) {
  const owned = Array.isArray(claimed) ? claimed : [];
  return rewards.find((r) => r.days > streak && !owned.includes(r.days)) || null;
}

const DAY_WORDS = {
  ru(count) {
    const mod10 = count % 10;
    const mod100 = count % 100;
    if (mod10 === 1 && mod100 !== 11) return 'день';
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'дня';
    return 'дней';
  },
  en: (count) => (count === 1 ? 'day' : 'days'),
};

/** Слово «день» в правильной форме для числа. */
export function daysWord(count, lang = 'ru') {
  return (DAY_WORDS[lang] || DAY_WORDS.ru)(count);
}
