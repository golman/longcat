/* ============================================================
   Longcat Snake — справка «Как играть»: группы правил и картинки
   ============================================================ */

export const HELP_ICONS = {
  fish: `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M7 16 2 10v12l5-6Z" fill="#e9553c" stroke="#20261f" stroke-width="1.8" stroke-linejoin="round"/><ellipse cx="17" cy="16" rx="10" ry="6.5" fill="#f4b63f" stroke="#20261f" stroke-width="1.8"/><circle cx="21" cy="14.5" r="1.4" fill="#20261f"/><path d="M12 13c2 2 2 4 0 6" fill="none" stroke="#20261f" stroke-width="1.4" stroke-linecap="round"/></svg>`,
  wall: `<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="5" y="11" width="22" height="16" rx="2.5" fill="#c98f55" stroke="#20261f" stroke-width="1.8"/><path d="M5 11 8 6h16l3 5" fill="#b57a42" stroke="#20261f" stroke-width="1.8" stroke-linejoin="round"/><rect x="14" y="11" width="4" height="16" fill="#f2dca8" stroke="#20261f" stroke-width="1.2"/></svg>`,
  speed: `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M18 3 7 18h7l-2 11 13-17h-8l1-9Z" fill="#5fc27a" stroke="#20261f" stroke-width="1.8" stroke-linejoin="round"/></svg>`,
  golden: `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M8 17 3 11v12l5-6Z" fill="#ff8a3d" stroke="#20261f" stroke-width="1.8" stroke-linejoin="round"/><ellipse cx="18" cy="17" rx="9.5" ry="6" fill="#ffd45e" stroke="#20261f" stroke-width="1.8"/><circle cx="21.5" cy="15.6" r="1.3" fill="#20261f"/><path d="m25 4 1.2 2.6L29 8l-2.8 1.4L25 12l-1.2-2.6L21 8l2.8-1.4L25 4Z" fill="#fff3a6" stroke="#20261f" stroke-width="1.2" stroke-linejoin="round"/></svg>`,
  special: `<svg viewBox="0 0 32 32" aria-hidden="true"><ellipse cx="16" cy="20" rx="12" ry="5" fill="#efe7d6" stroke="#20261f" stroke-width="1.8"/><ellipse cx="16" cy="18.5" rx="8.5" ry="3.2" fill="#fffdf6" stroke="#20261f" stroke-width="1.4"/><path d="M11 8c1 2-1 3 0 5M16 6c1 2-1 3 0 5M21 8c1 2-1 3 0 5" fill="none" stroke="#6fa8bf" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  modes: `<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="3" y="10" width="26" height="14" rx="7" fill="#b79be0" stroke="#20261f" stroke-width="1.8"/><path d="M10 14v6M7 17h6" stroke="#20261f" stroke-width="1.8" stroke-linecap="round"/><circle cx="20.5" cy="15" r="1.5" fill="#20261f"/><circle cx="24" cy="18" r="1.5" fill="#20261f"/></svg>`,
  field: `<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="4" y="4" width="24" height="24" rx="3.5" fill="#cfe3c2" stroke="#20261f" stroke-width="1.8"/><path d="M12 4v24M20 4v24M4 12h24M4 20h24" stroke="#20261f" stroke-width="1.4" opacity=".55"/><circle cx="8" cy="8" r="2" fill="#e9553c"/><circle cx="24" cy="24" r="2" fill="#f4b63f"/></svg>`,
  characters: `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M7 13 6 5l7 4h6l7-4-1 8a10 10 0 0 1-19 0Z" fill="#fffaf0" stroke="#20261f" stroke-width="1.8" stroke-linejoin="round"/><circle cx="12" cy="16" r="1.5" fill="#20261f"/><circle cx="20" cy="16" r="1.5" fill="#20261f"/><path d="m16 18-1.3 1.6h2.6L16 18Z" fill="#e9553c"/><path d="M6 17h4M22 17h4" stroke="#20261f" stroke-width="1.2" stroke-linecap="round"/></svg>`,
  daily: `<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="4" y="7" width="24" height="21" rx="4" fill="#fffaf0" stroke="#20261f" stroke-width="1.8"/><path d="M4 13h24" stroke="#20261f" stroke-width="1.8"/><path d="M10 4v6M22 4v6" stroke="#20261f" stroke-width="2" stroke-linecap="round"/><path d="m16 16 1.5 3.2 3.5.5-2.5 2.4.6 3.4-3.1-1.6-3.1 1.6.6-3.4L11 19.7l3.5-.5L16 16Z" fill="#f4b63f" stroke="#20261f" stroke-width="1.2" stroke-linejoin="round"/></svg>`,
  history: `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M6 16a10 10 0 1 1 3 7.2" fill="none" stroke="#20261f" stroke-width="1.8" stroke-linecap="round"/><path d="M4 11v6h6" fill="none" stroke="#20261f" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M16 10v6l4 2.5" fill="none" stroke="#20261f" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  achievements: `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M10 3h5l1 9h-5l-1-9ZM22 3h-5l-1 9h5l1-9Z" fill="#e9553c" stroke="#20261f" stroke-width="1.6" stroke-linejoin="round"/><circle cx="16" cy="21" r="8" fill="#ffd45e" stroke="#20261f" stroke-width="1.8"/><path d="m16 16 1.5 3 3.3.5-2.4 2.3.6 3.3-3-1.6-3 1.6.6-3.3-2.4-2.3 3.3-.5L16 16Z" fill="#fff3a6" stroke="#20261f" stroke-width="1.2" stroke-linejoin="round"/></svg>`,
  keys: `<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="4" y="7" width="24" height="19" rx="4" fill="#fffaf0" stroke="#20261f" stroke-width="1.8"/><path d="M10 13h3M14.5 13h3M19 13h3M10 19h12" stroke="#20261f" stroke-width="1.8" stroke-linecap="round"/></svg>`,
  swipe: `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 11h5M4 11l2.5-2.5M4 11l2.5 2.5M28 21h-5M28 21l-2.5-2.5M28 21l-2.5 2.5" fill="none" stroke="#20261f" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="16" cy="21" r="4" fill="#f3b2ad" stroke="#20261f" stroke-width="1.8"/><path d="M16 17V9M13 12l3-3 3 3" fill="none" stroke="#20261f" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  save: `<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="5" y="5" width="22" height="22" rx="3.5" fill="#b79be0" stroke="#20261f" stroke-width="1.8"/><rect x="10" y="5" width="12" height="8" rx="1.5" fill="#fffaf0" stroke="#20261f" stroke-width="1.6"/><rect x="10" y="17" width="12" height="10" rx="1.5" fill="#fffaf0" stroke="#20261f" stroke-width="1.6"/><path d="M18 15v7M14.5 18.5 18 22l3.5-3.5" fill="none" stroke="#20261f" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  media: `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 12v8h5l6 5V7l-6 5H5Z" fill="#b79be0" stroke="#20261f" stroke-width="1.8" stroke-linejoin="round"/><path d="M21 12a6 6 0 0 1 0 8M24 9a10 10 0 0 1 0 14" fill="none" stroke="#20261f" stroke-width="1.8" stroke-linecap="round"/></svg>`,
  levels: `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 26h7v-6h7v-6h7V8h3v18H4Z" fill="#f4b63f" stroke="#20261f" stroke-width="1.8" stroke-linejoin="round"/><path d="M24 6h6l-2 3 2 3h-6V6Z" fill="#e9553c" stroke="#20261f" stroke-width="1.4" stroke-linejoin="round"/></svg>`,
  mover: `<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="17" r="11" fill="#7f76c4" stroke="#20261f" stroke-width="1.8"/><path d="M16 6V4" stroke="#20261f" stroke-width="1.8" stroke-linecap="round"/><circle cx="16" cy="3.5" r="1.7" fill="#f4b63f" stroke="#20261f" stroke-width="1.2"/><circle cx="12.5" cy="16" r="2" fill="#fffaf0"/><circle cx="19.5" cy="16" r="2" fill="#fffaf0"/><circle cx="12.9" cy="16" r="0.9" fill="#20261f"/><circle cx="19.9" cy="16" r="0.9" fill="#20261f"/></svg>`,
};

export const HELP_GROUPS = [
  {
    id: 'basics',
    title: 'Основы',
    icon: 'fish',
    items: [
      {
        icon: 'fish',
        title: 'Собирай рыбок',
        text: 'Съел рыбку — <strong>+10 очков</strong> и ещё одна клетка длины.',
      },
      {
        icon: 'wall',
        title: 'Не врезайся',
        text: 'Стена, свой хвост, <strong>коробки, подушки, миски и клубки</strong>, закрытые ворота лабиринта и робот-пылесос заканчивают забег.',
      },
      {
        icon: 'wall',
        title: 'Вещи появляются по ходу',
        text: 'Вещи не лежат на поле сразу. Первая вещь появляется после 4 съеденных рыбок, дальше новая вещь — каждые 3 рыбки, но не больше предела: 5, 8 или 12 штук — зависит от размера поля.',
      },
      {
        icon: 'speed',
        title: 'Скорость',
        text: 'С каждой рыбкой кот <strong>двигается быстрее</strong>.',
      },
    ],
  },
  {
    id: 'bonus',
    title: 'Бонусы и комбо',
    icon: 'golden',
    items: [
      {
        icon: 'golden',
        title: 'Золотая рыбка',
        text: 'Иногда появляется ненадолго: успей съесть её ради <strong>+50 очков</strong>. С «Золотой приманкой» из магазина она появляется чаще, живёт дольше и светится кольцом приманки.',
      },
      {
        icon: 'golden',
        title: 'Комбо за золотых',
        text: 'Каждая следующая золотая рыбка в забеге даёт больше — <strong>+50, +100, +150</strong>. Если золотая уплыла, комбо сбрасывается.',
      },
      {
        icon: 'special',
        title: 'Лакомства',
        text: 'Тоже появляются на время: мышка даёт <strong>+25 очков</strong>, молоко <strong>замедляет</strong> кота на 6 секунд, кошачья мята <strong>приманивает золотую рыбку</strong>, а щит <strong>спасает от одного столкновения</strong>: поворачивает кота в свободную сторону и ломает помеху, если иначе не выйти. Активный щит виден как пузырь вокруг головы.',
      },
      {
        icon: 'fish',
        title: 'Комбо за рыбок',
        text: 'Обычные рыбки подряд дают больше — <strong>+10, +20, +30</strong> очков. Если золотая рыбка или лакомство уплыли, серия сбрасывается.',
      },
    ],
  },
  {
    id: 'modes',
    title: 'Режимы и поля',
    icon: 'modes',
    items: [
      {
        icon: 'modes',
        title: 'Четыре режима',
        text: '«Классика», «Без спешки» (скорость не растёт), «На время» (58 секунд) и «Забег дня» (у всех одинаковое поле, дата по UTC). После каждого 5-го уровня любого забега приходит бой с боссом. У каждого режима свой рекорд.',
      },
      {
        icon: 'field',
        title: 'Размер поля',
        text: 'Маленькое 14\u00A0×\u00A014 с 5 вещами, обычное 20\u00A0×\u00A020 с 8 вещами и большое 26\u00A0×\u00A026 с 12 вещами.',
      },
      {
        icon: 'characters',
        title: 'Персонажи',
        text: 'Играй за длинного кота, таксу или панду. Все они в одном милом стиле. Коту можно включить бантик в настройках — у него будет своя расцветка. У кота и таксы узор на спине каждый забег новый, а панда раскрашена как настоящая: чёрные плечи, лапы, зад и большие пятна на белой спине. На правила это не влияет, только на настроение.',
      },
    ],
  },
  {
    id: 'levels',
    title: 'Уровни и лабиринт',
    icon: 'levels',
    items: [
      {
        icon: 'levels',
        title: 'Уровни и цели',
        text: 'В каждом забеге идут уровни. На каждом уровне новая цель: съесть рыбок, поймать золотых, вырасти на несколько клеток или пройти лабиринт. Цель считается только с начала уровня, поэтому её нельзя выполнить заранее. За пройденный уровень <strong>+25 очков</strong>, и сразу начинается следующий. После каждого 5-го уровня приходит босс: съешь 13 рыбок и не врезайся в него. Скорость босса подстраивается под скорость кота. Победа продолжает забег. HUD показывает число рыбок, дистанцию, стадию и ярость, а баннер после победы — награды и статистику боя.',
      },
      {
        icon: 'wall',
        title: 'Лабиринт из коробок',
        text: 'Поперёк поля встаёт стена из коробок с двумя проходами. Один проход открыт, второй закрыт воротами. Съешь рыбку — ворота откроются. Пройди сквозь открытые ворота, и стена исчезнет.',
      },
      {
        icon: 'mover',
        title: 'Робот-пылесос',
        text: 'После 8 съеденных рыбок на поле выезжает робот-пылесос и катается по клеткам: он поворачивает на перекрёстках и у препятствий, а не ездит по одной линии. На большом поле второй выезжает после 16 рыбок. Он не въезжает в кота, но в него нельзя врезаться — забег кончится, как от вещи.',
      },
    ],
  },
  {
    id: 'progress',
    title: 'Прогресс и награды',
    icon: 'daily',
    items: [
      {
        icon: 'daily',
        title: 'Задача дня',
        text: 'Новая цель каждый день. Выполни её за один забег в любом режиме, и она засчитается до конца дня.',
      },
      {
        icon: 'daily',
        title: 'Серия дней',
        text: 'Счётчик дней подряд с выполненной задачей дня. Пропустишь день — серия сбросится до нуля.',
      },
      {
        icon: 'history',
        title: 'История забегов',
        text: 'Последние 7 завершённых забегов: режим, счёт, длина, число рыбок и дата.',
      },
      {
        icon: 'achievements',
        title: 'Достижения',
        text: '43 награды за разные подвиги. У закрытых видно, сколько осталось до награды, а открытые горят ярко.',
      },
      {
        icon: 'save',
        title: 'Незавершённый забег',
        text: 'Если закрыть или обновить страницу, забег сохранится. После загрузки на старте будет кнопка <strong>«Продолжить»</strong>.',
      },
    ],
  },
  {
    id: 'controls',
    title: 'Управление и настройки',
    icon: 'keys',
    items: [
      {
        icon: 'keys',
        title: 'Клавиши',
        text: 'Стрелки или WASD — поворот, пробел или P — пауза, Enter — старт, «Продолжить» и «Ещё раз».',
      },
      {
        icon: 'swipe',
        title: 'Телефон',
        text: 'Джойстик от касания, свайпы или экранные кнопки — выбери в разделе «Настройки». Свайп срабатывает сразу при движении пальца, отпускать палец не нужно.',
      },
      {
        icon: 'media',
        title: 'Музыка и вибрация',
        text: 'Звук, музыка, вибрация, громкость, контрастная тема и флажок «Меньше движения» — в разделе «Настройки». Там же кнопка экспорта телеметрии. Настройки запоминаются. Клавиша M выключает все звуки сразу.',
      },
    ],
  },
];

/** Собирает разметку справки: сворачиваемые группы с картинками. Все группы свёрнуты. */
export function helpHTML(groups = HELP_GROUPS, icons = HELP_ICONS) {
  return groups
    .map((group) => {
      const items = group.items
        .map(
          (item) =>
            `<li class="help-item"><span class="help-icon" aria-hidden="true">${icons[item.icon] || ''}</span><div><strong>${item.title}</strong><span>${item.text}</span></div></li>`,
        )
        .join('');
      return `<details class="help-group"><summary class="help-summary"><span class="help-icon help-icon--group" aria-hidden="true">${icons[group.icon] || ''}</span><span class="help-title">${group.title}</span></summary><ul class="help-items">${items}</ul></details>`;
    })
    .join('');
}
