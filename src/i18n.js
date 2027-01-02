const KEY = 'longcat-snake-lang';

const dict = {
  ru: {
    install: 'Установить',
    shop: 'Магазин',
    settings: 'Настройки',
    sound: 'Звук',
    music: 'Музыка',
    vibrate: 'Вибрация',
    contrast: 'Контрастная тема',
    play: 'Играть',
    continue: 'Продолжить',
    restart: 'Начать заново',
    resume: 'Продолжить',
    newGame: 'Новая игра',
    score: 'Счёт',
    best: 'Рекорд',
    length: 'Длина',
    time: 'Время',
    speed: 'Скорость',
    level: 'Уровень',
    goal: 'Цель',
    daily: 'Задача дня',
    inProgress: 'В процессе',
    done: 'Готово!',
    dailyDone: 'Засчитано сегодня',
    streak: 'Серия',

    // Страница
    eyebrow: 'мем-аркада • 2006',
    taglineHtml:
      'от <span class="squiggle">носа до хвоста</span> — вечность,<br />до стены — секунда',
    lead: 'Классическая «Змейка», только вместо змеи — самый длинный кот в интернете. Собирай рыбок, становись длиннее и не врезайся в стены, вещи или в себя.',
    stageAria: 'Игровое поле',
    sticker: '9 жизней • 1 кот',
    canvasAria: 'Игровое поле: длинный кот собирает рыбок',
    pause: 'Пауза',
    pauseTitle: 'Пауза (пробел)',
    ghost: 'Призрак',
    ghostTitle: 'Призрак (G)',
    dpadAria: 'Кнопки управления',
    dirUp: 'Вверх',
    dirDown: 'Вниз',
    dirLeft: 'Влево',
    dirRight: 'Вправо',
    controlJoystickHint: 'Веди пальцем по полю — как джойстиком',
    controlSwipeHint: 'Свайпай по полю в нужную сторону',
    controlButtonsHint: 'Нажимай кнопки под полем или стрелки клавиатуры',
    statsAria: 'Статистика',
    doubleBadgeTitle: 'Бонус «Двойной счёт»: очки умножаются на 2',
    infoAria: 'Разделы',
    tabRecords: 'Рекорды',
    tabAchievements: 'Достижения',
    tabHistory: 'История',
    tabLeaderboard: 'Лидеры',
    tabHelp: 'Как играть',
    modeClassic: 'Классика',
    modeRelax: 'Без спешки',
    modeTimed: 'На время',
    recLongest: 'Самое длинное животное',
    recEaten: 'Рыбок за забег',
    recBossMedals: 'Значки боссов',
    recBossGray: 'Босс: серый мыш',
    recBossKing: 'Босс: мыш-король',
    recBossBully: 'Босс: мыш-хулиган',
    recBossNight: 'Босс: ночной мыш',
    recBossFinal: 'Босс: король мышей',
    recBossDaily: 'Босс дня',
    leaderboardBossHint: 'Лучшие результаты по видам босса',
    footerHtml:
      'Мяу-аркада по мотивам мема Longcat и классической «Змейки». <span>Сделано с любовью к котам.</span>',

    // HUD
    speedWord1: 'спокойная',
    speedWord2: 'бодрая',
    speedWord3: 'шустрая',
    speedWord4: 'кошачья',
    speedWord5: 'ураганная',
    boss: 'Босс',
    bossCalm: 'Спокоен',
    bossFight: 'Бой',
    bossRage: 'Ярость!',
    bossRageStage2: 'Ярость! · стадия 2',
    bossStage2: 'Стадия 2',
    bossRageSoon: 'Ярость скоро',
    bossRageIn: 'До ярости: {n}',
    bossHudLine: 'Рыбок: {eaten} / {need} · Дистанция: {dist} · {rage}',
    bossCardTitle: 'Босс: {name}',
    bossCardGoal: 'Съешь {n} рыбок и не врезайся в босса.',
    levelTitle: 'Уровень {n}',
    mazeDefault: 'Лабиринт',
    mazeOpen: 'Ворота открыты — проходи!',
    mazeClosed: 'Съешь рыбку — ворота откроются',
    streakLine: 'Серия: {n} {word}',
    streakRewardHint: ' · награда через {n} дн.',
    cellOne: 'кл',
    cellMany: 'кл',
    decimalSep: ',',

    // Окна
    readyWaitingKicker: 'Забег ждёт',
    readyWaitingTitle: 'Кот не доиграл',
    readyWaitingText:
      'Незавершённый забег: «{mode}», {score} очков. Продолжи с того же места или начни новый.',
    hintEnterContinue: 'Enter — продолжить',
    readyKicker: 'Мяу! Пора перекусить',
    readyTitle: 'Кот голоден',
    readyText:
      'Собирай рыбок, расти и не врезайся в стены, вещи или хвост. На каждом уровне — новая цель. Подробности — в разделе «Как играть».',
    hintEnterStart: 'или нажми Enter',
    pausedKicker: 'Перерыв',
    pausedTitle: 'Кот отдыхает',
    pausedText: 'Длинный кот решил прилечь. Рыбки подождут.',
    hintResume: 'Пробел или P — продолжить',
    wonKicker: 'Идеально!',
    wonTitle: 'Кот занял всё поле!',
    wonText: 'Всё поле в коте. Дальше расти уже некуда — только любоваться.',
    again: 'Ещё раз',
    share: 'Поделиться',
    hintPlayAgain: 'Enter — сыграть снова',
    recordNew: 'Новый рекорд! Длинный кот гордится тобой.',
    recordOld: 'Ничего страшного — длинный кот всегда готов к новому забегу.',
    timeKicker: 'Забег на время',
    timeTitle: 'Время вышло!',
    overKicker: 'Забег окончен',
    overTitle: 'Кот запутался!',
    chipFish: 'Рыбок',
    openShopWithCoins: 'Магазин ({coins})',

    // Бой с боссом
    bossDistanceStats:
      'Минимальная дистанция до босса: {distance}. Время ярости: {rage} с. Счёт боя: {score}. Время боя: {time} с. Лучший результат вида: {best}.',
    bossNewBestSuffix: ' — новый рекорд вида',
    bossWinStrong: 'Бой с боссом: победа.',
    bossWinText: 'Ты победил босса «{name}»: съел {n} рыбок и ушёл от погони.',
    bossReward: 'Награда: +{total} монет ({parts}).',
    medalNew: 'Значок «{name}» ({level}) — новый! Он останется в коллекции.',
    medalUpgrade: 'Значок «{name}» теперь {level}!',
    medalKept: 'Значок «{name}» ({level}) уже в коллекции.',
    bossLoseStrong: 'Бой с боссом: поражение.',
    bossLoseText: 'Не победил босса «{name}»: съел {eaten} из {n} рыбок.',
    bossEffort: 'Утешительный приз: +{coins} монет за {eaten} рыбок.',
    bossRecordBonus: 'Рекорд вида: +{coins} монет.',
    medalSilver: 'серебро',
    medalGold: 'золото',
    bossDefeatedTitle: 'Босс побеждён! +{coins} монет',
    bossBannerLine:
      '{parts}{medal} · Дистанция {dist} {unit} · Ярость {rage} с · Счёт боя {score} · Забег продолжается',
    bossBannerNewMedal: ' · {name}: {level} — новый!',
    bossBannerUpMedal: ' · {name}: {level} — улучшен!',
    bossBannerMedal: ' · {name}: {level}',
    bossDefeated: 'Босс побеждён!',
    bossCoinFloater: '+{n} монет',
    bossAnnounceFinal: 'Финальный босс! ',
    bossAnnouncePrefix: 'Босс: ',
    bossAnnounceCoach: '{prefix}{name}. {start} Съешь {n} рыбок и не врезайся в него!',
    bossTitle: 'Босс: {name}',

    // Настройки
    settingsPausedHint: 'Идёт забег: режим, поле и управление можно сменить после него.',
    sectionSound: 'Звук и вибрация',
    sectionScreen: 'Экран и язык',
    volume: 'Громкость',
    volumeMaster: 'Общая',
    volumeSfx: 'Звуки',
    reduceMotion: 'Меньше движения',
    lessFlash: 'Меньше вспышек',
    theme: 'Тема',
    themeGroup: 'Тема',
    themeAuto: 'Авто',
    themeLight: 'Светлая',
    themeDark: 'Тёмная',
    bosses: 'Боссы',
    bossDifficultyGroup: 'Сложность босса',
    bossDaily: 'Босс дня — один вид для всех',
    languageGroup: 'Язык',
    data: 'Данные',
    telemetrySummary: 'Телеметрия: {runs} забегов, средний счёт {avg}.',
    exportTelemetry: 'Экспорт телеметрии',
    resetProgress: 'Сбросить прогресс',
    doneButton: 'Готово',
    escClose: 'Esc — закрыть',
    resetConfirm: 'Сбросить весь прогресс и настройки?',

    // Магазин
    shopIntro: 'Монет: {coins}. Покупай украшения для кота, темы, рамки и музыку.{season}',
    shopSeason: ' Тема поля сейчас: {season}.',
    tabCharacters: 'Персонажи',
    tabCosmetics: 'Украшения',
    tabMusic: 'Музыка',
    tabFrames: 'Рамки',
    tabPerks: 'Бонусы',
    shopTabs: 'Категории магазина',
    defaultCatName: 'Кот',
    defaultCatDesc: 'Тот самый длинный кот.',
    defaultMusicName: 'Классическая',
    defaultMusicDesc: 'Обычная мелодия игры.',
    musicListen: 'Слушать',
    musicStop: 'Стоп',
    listenNamed: 'Слушать: {name}',
    stopNamed: 'Остановить: {name}',
    buyFor: '{cost} монет',
    buyNamed: 'Купить: {name} за {cost} монет',
    buyNotEnough: 'Не хватает {coins} монет',
    selected: 'Выбран ✓',
    choose: 'Выбрать',
    chooseNamed: 'Выбрать: {name}',
    owned: 'Куплено ✓',
    bought: 'Куплено',
    boughtCoins: 'Куплено. Осталось {coins} монет',
    chosen: 'Выбрано',
    chosenNamed: 'Выбрано: {name}',
    active: 'Активно ✓',
    activeNamed: 'Активно: {name}',
    equipped: 'Надето',
    equippedNamed: 'Надето: {name}',
    unequipped: 'Снято',
    unequippedNamed: 'Снято: {name}',
    equip: 'Надеть',
    equipNamed: 'Надеть: {name}',
    close: 'Закрыть',

    // Режимы и поле
    mode: 'Режим',
    modeGroup: 'Режим игры',
    field: 'Поле',
    fieldGroup: 'Размер поля',
    control: 'Управление',
    controlGroup: 'Управление',
    controlJoystick: 'Джойстик',
    controlSwipe: 'Свайпы',
    controlButtons: 'Кнопки',

    // История и достижения
    historyEmpty: 'Пока нет завершённых забегов.',
    leaderboardEmpty: 'Пока нет результатов.',
    bossLeaderboardEmpty: 'Пока нет побед над боссами.',
    bossLeaderboardRow: 'Босс · {name}',
    historyMeta: 'длина {length} · рыбок {eaten} · {date}',
    achievementUnlocked: 'Достижение: {name}',

    // Подсказки и события
    dailyDoneFloater: 'Задача дня!',
    streakRewardFloater: 'Награда за серию: +{coins} монет!',
    steadyStart: 'Спокойный старт',
    ghostFloater: 'Призрак!',
    shieldFloater: 'Щит!',
    secondWind: 'Второе дыхание: щит!',
    shieldAtSeven: 'Щит на 7-й!',
    stageTwo: 'Вторая стадия!',
    comboFloater: 'Комбо ×{n}',
    mouseFloater: 'Мышка!',
    slowdownFloater: 'Замедление',
    mintFloater: 'Мята!',
    levelUpFloater: 'Уровень {passed}!',
    gatesOpenFloater: 'Ворота открыты!',
    vacuumFloater: 'Пылесос!',
    tastyFloater: 'Лакомый кусочек!',
    lureFloater: 'Золотая приманка!',

    // Прочее
    shareBase: 'Я набрал {score} очков в Longcat Snake!',
    shareBossWon: 'Победил босса «{name}»',
    shareBossLost: 'Не победил босса «{name}»',
    shareRecordNew: 'новый рекорд вида {best}',
    shareRecordOld: 'лучший результат вида {best} не побит',
    shareRecordNone: 'рекорда вида пока нет',
    shareBossLine: '{result}: {record}, дистанция {dist}, ярость {rage} с.',
    copied: 'Скопировано!',
    updateAvailable: 'Доступна новая версия игры.',
    updateButton: 'Обновить',
    description:
      'Классическая «Змейка», только вместо змеи самый длинный кот в интернете. Собирай рыбок, расти и не запутайся в хвосте.',
    ogDescription: 'Классическая «Змейка», только вместо змеи — самый длинный кот.',
  },
  en: {
    install: 'Install',
    shop: 'Shop',
    settings: 'Settings',
    sound: 'Sound',
    music: 'Music',
    vibrate: 'Vibration',
    contrast: 'High contrast',
    play: 'Play',
    continue: 'Continue',
    restart: 'Restart',
    resume: 'Resume',
    newGame: 'New game',
    score: 'Score',
    best: 'Best',
    length: 'Length',
    time: 'Time',
    speed: 'Speed',
    level: 'Level',
    goal: 'Goal',
    daily: 'Daily task',
    inProgress: 'In progress',
    done: 'Done!',
    dailyDone: 'Counted today',
    streak: 'Streak',

    // Page
    eyebrow: 'meme arcade • 2006',
    taglineHtml:
      'from <span class="squiggle">nose to tail</span> — forever,<br />to the wall — one second',
    lead: 'Classic Snake, but instead of a snake you play the longest cat on the internet. Eat fish, grow longer and do not hit walls, items or yourself.',
    stageAria: 'Game field',
    sticker: '9 lives • 1 cat',
    canvasAria: 'Game field: a long cat collects fish',
    pause: 'Pause',
    pauseTitle: 'Pause (space)',
    ghost: 'Ghost',
    ghostTitle: 'Ghost (G)',
    dpadAria: 'Control buttons',
    dirUp: 'Up',
    dirDown: 'Down',
    dirLeft: 'Left',
    dirRight: 'Right',
    controlJoystickHint: 'Move your finger over the field like a joystick',
    controlSwipeHint: 'Swipe over the field in the direction you want',
    controlButtonsHint: 'Press the buttons below the field or the arrow keys',
    statsAria: 'Stats',
    doubleBadgeTitle: 'Double score bonus: points are multiplied by 2',
    infoAria: 'Sections',
    tabRecords: 'Records',
    tabAchievements: 'Achievements',
    tabHistory: 'History',
    tabLeaderboard: 'Leaders',
    tabHelp: 'How to play',
    modeClassic: 'Classic',
    modeRelax: 'No rush',
    modeTimed: 'Timed',
    recLongest: 'Longest animal',
    recEaten: 'Fish per run',
    recBossMedals: 'Boss medals',
    recBossGray: 'Boss: grey mouse',
    recBossKing: 'Boss: mouse king',
    recBossBully: 'Boss: bully mouse',
    recBossNight: 'Boss: night mouse',
    recBossFinal: 'Boss: king of mice',
    recBossDaily: 'Boss of the day',
    leaderboardBossHint: 'Best results by boss kind',
    footerHtml:
      'Meow arcade based on the Longcat meme and classic Snake. <span>Made with love for cats.</span>',

    // HUD
    speedWord1: 'calm',
    speedWord2: 'lively',
    speedWord3: 'quick',
    speedWord4: 'feline',
    speedWord5: 'hurricane',
    boss: 'Boss',
    bossCalm: 'Calm',
    bossFight: 'Fight',
    bossRage: 'Rage!',
    bossRageStage2: 'Rage! · stage 2',
    bossStage2: 'Stage 2',
    bossRageSoon: 'Rage soon',
    bossRageIn: 'Rage in: {n}',
    bossHudLine: 'Fish: {eaten} / {need} · Distance: {dist} · {rage}',
    bossCardTitle: 'Boss: {name}',
    bossCardGoal: 'Eat {n} fish and do not hit the boss.',
    levelTitle: 'Level {n}',
    mazeDefault: 'Maze',
    mazeOpen: 'Gates are open — go through!',
    mazeClosed: 'Eat a fish — the gates will open',
    streakLine: 'Streak: {n} {word}',
    streakRewardHint: ' · reward in {n} days',
    cellOne: 'cell',
    cellMany: 'cells',
    decimalSep: '.',

    // Overlays
    readyWaitingKicker: 'Run waiting',
    readyWaitingTitle: 'The cat did not finish',
    readyWaitingText:
      'Unfinished run: "{mode}", {score} points. Continue from the same place or start a new one.',
    hintEnterContinue: 'Enter — continue',
    readyKicker: 'Meow! Time to eat',
    readyTitle: 'The cat is hungry',
    readyText:
      'Collect fish, grow and do not hit walls, items or your tail. Every level has a new goal. See "How to play" for details.',
    hintEnterStart: 'or press Enter',
    pausedKicker: 'Break',
    pausedTitle: 'The cat is resting',
    pausedText: 'The long cat lies down. The fish can wait.',
    hintResume: 'Space or P — resume',
    wonKicker: 'Perfect!',
    wonTitle: 'The cat filled the field!',
    wonText: 'The whole field is cat. There is no room to grow — only to admire.',
    again: 'Again',
    share: 'Share',
    hintPlayAgain: 'Enter — play again',
    recordNew: 'New record! The long cat is proud of you.',
    recordOld: 'No worries — the long cat is always ready for a new run.',
    timeKicker: 'Timed run',
    timeTitle: 'Time is up!',
    overKicker: 'Run over',
    overTitle: 'The cat got tangled!',
    chipFish: 'Fish',
    openShopWithCoins: 'Shop ({coins})',

    // Boss fight
    bossDistanceStats:
      'Closest distance to the boss: {distance}. Rage time: {rage} s. Fight score: {score}. Fight time: {time} s. Best result for this kind: {best}.',
    bossNewBestSuffix: ' — new kind record',
    bossWinStrong: 'Boss fight: victory.',
    bossWinText: 'You beat the boss "{name}": you ate {n} fish and escaped the chase.',
    bossReward: 'Reward: +{total} coins ({parts}).',
    medalNew: 'Medal "{name}" ({level}) is new! It stays in your collection.',
    medalUpgrade: 'Medal "{name}" is now {level}!',
    medalKept: 'Medal "{name}" ({level}) is already in your collection.',
    bossLoseStrong: 'Boss fight: defeat.',
    bossLoseText: 'You did not beat the boss "{name}": you ate {eaten} of {n} fish.',
    bossEffort: 'Consolation prize: +{coins} coins for {eaten} fish.',
    bossRecordBonus: 'Kind record: +{coins} coins.',
    medalSilver: 'silver',
    medalGold: 'gold',
    bossDefeatedTitle: 'Boss defeated! +{coins} coins',
    bossBannerLine:
      '{parts}{medal} · Distance {dist} {unit} · Rage {rage} s · Fight score {score} · Run continues',
    bossBannerNewMedal: ' · {name}: {level} — new!',
    bossBannerUpMedal: ' · {name}: {level} — upgraded!',
    bossBannerMedal: ' · {name}: {level}',
    bossDefeated: 'Boss defeated!',
    bossCoinFloater: '+{n} coins',
    bossAnnounceFinal: 'Final boss! ',
    bossAnnouncePrefix: 'Boss: ',
    bossAnnounceCoach: '{prefix}{name}. {start} Eat {n} fish and do not hit it!',
    bossTitle: 'Boss: {name}',

    // Settings
    settingsPausedHint: 'Run in progress: mode, field and controls can be changed after it.',
    sectionSound: 'Sound and vibration',
    sectionScreen: 'Screen and language',
    volume: 'Volume',
    volumeMaster: 'Master',
    volumeSfx: 'Sound effects',
    reduceMotion: 'Reduce motion',
    lessFlash: 'Reduce flashes',
    theme: 'Theme',
    themeGroup: 'Theme',
    themeAuto: 'Auto',
    themeLight: 'Light',
    themeDark: 'Dark',
    bosses: 'Bosses',
    bossDifficultyGroup: 'Boss difficulty',
    bossDaily: 'Boss of the day — same kind for everyone',
    languageGroup: 'Language',
    data: 'Data',
    telemetrySummary: 'Telemetry: {runs} runs, average score {avg}.',
    exportTelemetry: 'Export telemetry',
    resetProgress: 'Reset progress',
    doneButton: 'Done',
    escClose: 'Esc — close',
    resetConfirm: 'Reset all progress and settings?',

    // Shop
    shopIntro: 'Coins: {coins}. Buy cat decorations, themes, frames and music.{season}',
    shopSeason: ' Current field theme: {season}.',
    tabCharacters: 'Characters',
    tabCosmetics: 'Decorations',
    tabMusic: 'Music',
    tabFrames: 'Frames',
    tabPerks: 'Perks',
    shopTabs: 'Shop categories',
    defaultCatName: 'Cat',
    defaultCatDesc: 'The one and only long cat.',
    defaultMusicName: 'Classic',
    defaultMusicDesc: 'The default game melody.',
    musicListen: 'Listen',
    musicStop: 'Stop',
    listenNamed: 'Listen: {name}',
    stopNamed: 'Stop: {name}',
    buyFor: '{cost} coins',
    buyNamed: 'Buy: {name} for {cost} coins',
    buyNotEnough: 'Need {coins} more coins',
    selected: 'Selected ✓',
    choose: 'Choose',
    chooseNamed: 'Choose: {name}',
    owned: 'Owned ✓',
    bought: 'Purchased',
    boughtCoins: 'Purchased. {coins} coins left.',
    chosen: 'Selected',
    chosenNamed: 'Selected: {name}',
    active: 'Active ✓',
    activeNamed: 'Active: {name}',
    equipped: 'Equipped',
    equippedNamed: 'Equipped: {name}',
    unequipped: 'Unequipped',
    unequippedNamed: 'Unequipped: {name}',
    equip: 'Equip',
    equipNamed: 'Equip: {name}',
    close: 'Close',

    // Modes and field
    mode: 'Mode',
    modeGroup: 'Game mode',
    field: 'Field',
    fieldGroup: 'Field size',
    control: 'Controls',
    controlGroup: 'Controls',
    controlJoystick: 'Joystick',
    controlSwipe: 'Swipes',
    controlButtons: 'Buttons',

    // History and achievements
    historyEmpty: 'No finished runs yet.',
    leaderboardEmpty: 'No results yet.',
    bossLeaderboardEmpty: 'No boss wins yet.',
    bossLeaderboardRow: 'Boss · {name}',
    historyMeta: 'length {length} · fish {eaten} · {date}',
    achievementUnlocked: 'Achievement: {name}',

    // Tips and events
    dailyDoneFloater: 'Daily task!',
    streakRewardFloater: 'Streak reward: +{coins} coins!',
    steadyStart: 'Steady start',
    ghostFloater: 'Ghost!',
    shieldFloater: 'Shield!',
    secondWind: 'Second wind: shield!',
    shieldAtSeven: 'Shield at 7!',
    stageTwo: 'Stage two!',
    comboFloater: 'Combo ×{n}',
    mouseFloater: 'Mouse!',
    slowdownFloater: 'Slowdown',
    mintFloater: 'Mint!',
    levelUpFloater: 'Level {passed}!',
    gatesOpenFloater: 'Gates are open!',
    vacuumFloater: 'Vacuum!',
    tastyFloater: 'Tasty bite!',
    lureFloater: 'Golden lure!',

    // Misc
    shareBase: 'I scored {score} points in Longcat Snake!',
    shareBossWon: 'Beat the boss "{name}"',
    shareBossLost: 'Did not beat the boss "{name}"',
    shareRecordNew: 'new kind record {best}',
    shareRecordOld: 'best kind result {best} not beaten',
    shareRecordNone: 'no kind record yet',
    shareBossLine: '{result}: {record}, distance {dist}, rage {rage} s.',
    copied: 'Copied!',
    updateAvailable: 'A new version of the game is available.',
    updateButton: 'Update',
    description:
      'Classic Snake, but instead of a snake it is the longest cat on the internet. Collect fish, grow and do not get tangled in your tail.',
    ogDescription: 'Classic Snake, but instead of a snake — the longest cat.',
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

export function t(key, vars) {
  const raw = dict[lang]?.[key] ?? dict.ru[key] ?? key;
  if (!vars) return raw;
  return raw.replace(/\{(\w+)\}/g, (match, name) =>
    Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : match,
  );
}

/** Выбирает переведённое поле объекта: nameEn для английского, иначе name. */
export function loc(obj, field = 'name') {
  if (!obj) return '';
  const value = lang === 'en' ? obj[`${field}En`] : undefined;
  return value ?? obj[field] ?? '';
}

/** Секунды с одним знаком после запятой и разделителем текущего языка. */
export function formatSeconds(ms) {
  return ((Number(ms) || 0) / 1000).toFixed(1).replace('.', t('decimalSep'));
}

/** Подпись расстояния в клетках для текущего языка. */
export function cellUnit(count) {
  return t(count === 1 ? 'cellOne' : 'cellMany');
}

/** Название уровня значка босса. */
export function medalLevelName(level) {
  return t(level === 'gold' ? 'medalGold' : 'medalSilver');
}

/** Применяет переводы к статической разметке по data-i18n* атрибутам. */
export function translatePage(root = typeof document !== 'undefined' ? document : null) {
  if (!root || !root.querySelectorAll) return;
  root.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  root.querySelectorAll('[data-i18n-html]').forEach((el) => {
    el.innerHTML = t(el.dataset.i18nHtml);
  });
  root.querySelectorAll('[data-i18n-aria]').forEach((el) => {
    el.setAttribute('aria-label', t(el.dataset.i18nAria));
  });
  root.querySelectorAll('[data-i18n-title]').forEach((el) => {
    el.setAttribute('title', t(el.dataset.i18nTitle));
  });
  root.querySelectorAll('[data-i18n-content]').forEach((el) => {
    el.setAttribute('content', t(el.dataset.i18nContent));
  });
}
