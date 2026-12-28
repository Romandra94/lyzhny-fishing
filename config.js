// Персонализация подарка для Дмитрия Киндера — компания «Вторая смена» (Санкт-Петербург)
// Удочки, лески/сетки, наживки, внезапные рабочие события и 24 уникальных персонажа/трофея!

window.DEFAULT_CONFIG = {
  bossName: 'Дмитрий Киндер',
  companyName: '«Вторая смена» • СПб',
  greetingTitle: 'Рыбалка с крыши Лыжного, 2',
  greetingText:
    'Дмитрий, с подарком от команды «Второй смены»! ' +
    'Теперь можно рыбачить, не выходя с крыши Лыжного пер., 2 — прямо во дворе напротив ИТШ № 777. ' +
    'В садке — увесистые школьные контракты, суровая Вера Владимировна, бородатый Антон, ' +
    'Константин из ProLab, анти-БПЛА сетки и весь наш дружный дурдом. Надо было выловить ещё вчера!',
  customNames: {
    colleague_marina: 'Турбо-Марина (помощник шефа)',
    colleague_pavel: 'Компанейский Павел',
    colleague_roman: 'Роман-Стартапер (Ozon & Косметика)',
    colleague_anton: 'Бородатый Мэтр Антон',
    colleague_kristina: 'Пиксельная Кристина (Блоксел)',
    colleague_nina: 'Нина-Финплан (2026–2036)',
    colleague_support: 'Отдел Сопровождения (Вика, Лена, Катя, Коля)',
    partner_konstantin: 'Константин ProLab (Самбо и Понты)',
    partner_moscow_tz: 'Московские Писатели ТЗ',
    client_vera: 'Вера Владимировна (Директор ИТШ № 777)',
    client_sidorkin: 'Сергей Сидоркин (Замдиректора 777)'
  }
};

// Реальные точки заброса на карте двора Лыжного пер., 2 и Школы № 777
window.FISHING_ZONES = [
  {
    id: 'courtyard',
    name: 'Дворовый проезд Лыжного, 2',
    shortName: 'Под домом',
    depthM: 2.5,
    hint: 'У подъездов и парковки — тусуются коллеги, Павел с кофе и коробки Романа',
    uMin: -125, uMax: 65, vMin: 8, vMax: 44,
    center: [-34, 30],
    weights: { colleague: 3.1, partner: 1.7, trash: 1.3, client: 0.6, tender: 0.4, special: 1.1 }
  },
  {
    id: 'school_gate',
    name: 'Бухта у крыльца ИТШ № 777',
    shortName: 'Бухта 777',
    depthM: 5.5,
    hint: 'Коронная точка: Вера Владимировна, Сергей Сидоркин и жирные школьные тендеры',
    uMin: -72, uMax: 58, vMin: 44, vMax: 122,
    center: [17, 74],
    weights: { client: 3.2, tender: 2.0, colleague: 0.9, partner: 1.0, special: 1.0, trash: 0.6 }
  },
  {
    id: 'stadium',
    name: 'Школьный стадион (поле и баскет)',
    shortName: '⚽ Стадион',
    depthM: 6.2,
    hint: 'Просторы для крупных поставок, самбо-бросков ProLab и тренировок Павла',
    uMin: 58, uMax: 148, vMin: 64, vMax: 158,
    center: [97, 108],
    weights: { tender: 2.6, partner: 2.1, client: 1.7, colleague: 1.2, special: 1.4, trash: 0.5 }
  },
  {
    id: 'school_deep',
    name: 'Дальняя бровка (на Лахта-Центр)',
    shortName: 'На Лахту',
    depthM: 8.5,
    hint: 'Глубокая яма: Школа под ключ, промышленные Анти-БПЛА сетки и VIP с корпоратива!',
    uMin: -95, uMax: 80, vMin: 168, vMax: 235,
    center: [8, 206],
    weights: { tender: 3.2, special: 2.8, client: 2.1, partner: 1.1, colleague: 0.5, trash: 0.4 }
  },
  {
    id: 'towers_yard',
    name: 'Площадки у башен Мебельной 35к2',
    shortName: 'У башен 35к2',
    depthM: 3.8,
    hint: 'Камыши, коряги, московские ТЗ, завал со стола Романа и редкие находки',
    uMin: -165, uMax: -72, vMin: 44, vMax: 175,
    center: [-102, 86],
    weights: { trash: 2.2, partner: 2.1, colleague: 1.5, special: 1.3, client: 0.8, tender: 0.6 }
  }
];

// === УДОЧКИ (реально влияют на усталость рыбы, скорость выкачивания и выдергивание зацепов!) ===
window.RODS = [
  {
    id: 'rod_start',
    name: 'Указка «Вторая смена»',
    priceMln: 0,
    icon: '🪵',
    color: 0x2a3542,
    tipColor: 0xff4d4f,
    staminaDrain: 1.0,
    reelPower: 1.0,
    jerkPower: 1.0,
    desc: 'Базовая телескопичка с 25-го этажа. Скромно, но работает!'
  },
  {
    id: 'rod_smena_pro',
    name: 'Спиннинг «Вторая смена PRO»',
    priceMln: 12,
    icon: '🎣',
    color: 0x164e63,
    tipColor: 0x38bdf8,
    staminaDrain: 1.32,
    reelPower: 1.22,
    jerkPower: 1.25,
    desc: 'Рыба устаёт на 32% быстрее, а подтяжка заметно резвее.'
  },
  {
    id: 'rod_prolab',
    name: 'Карбон «ProLab Самбо» от Кости',
    priceMln: 28,
    icon: '🥋',
    color: 0x7f1d1d,
    tipColor: 0xfbbf24,
    staminaDrain: 1.62,
    reelPower: 1.42,
    jerkPower: 1.75,
    desc: 'Болевой захват! Выматывает гигантов на 62% быстрее и легко рвёт камыши.'
  },
  {
    id: 'rod_yesterday',
    name: 'Ультиматум «НАДО БЫЛО ВЧЕРА»',
    priceMln: 58,
    icon: '👑',
    color: 0x422006,
    tipColor: 0xfde047,
    staminaDrain: 1.95,
    reelPower: 1.65,
    jerkPower: 2.0,
    ultChargeMult: 1.7,
    desc: 'Легендарный хлыст Дмитрия! Бешеное утомление рыбы и ×1.7 заряд Ультиматума.'
  }
];

// === ЛЕСКИ И СЕТКИ (реально влияют на прочность, перегрев и защиту от зацепов!) ===
window.LINES = [
  {
    id: 'line_start',
    name: 'Скрепка отдела сопровождения',
    priceMln: 0,
    icon: '🧵',
    strength: 1.0,
    snagDodge: 0.0,
    desc: 'Держится на честном слове и дедлайнах Вики, Лены, Кати и Коли.'
  },
  {
    id: 'line_nina',
    name: 'Плетёнка «Финплан Нины 2036»',
    priceMln: 10,
    icon: '📊',
    strength: 1.32,
    snagDodge: 0.15,
    desc: '+32% прочности, сходится до копейки, реже перегревается в красной зоне.'
  },
  {
    id: 'line_med',
    name: 'Меднитка «Спецодежда Дмитрия»',
    priceMln: 24,
    icon: '🩺',
    strength: 1.62,
    snagDodge: 0.42,
    desc: 'Стерильная прочность (+62%) и 42% шанс соскользнуть с веток и камышей!'
  },
  {
    id: 'line_bpla',
    name: 'Анти-БПЛА Сетка (Промышленная!)',
    priceMln: 50,
    icon: '🕸️',
    strength: 2.05,
    snagDodge: 0.65,
    desc: 'Фирменная сетка Дмитрия! Выдержит даже Веру Владимировну и дрон, 65% анти-зацеп!'
  }
];

// === НАЖИВКИ «ВТОРОЙ СМЕНЫ» (в 1 клик + можно докупать в 🧰 Снасти!) ===
window.BAITS = [
  {
    id: 'kp',
    name: 'КП Сопровождения',
    icon: '📄',
    infinite: true,
    packPriceMln: 0,
    packSize: 0,
    desc: 'Базовая — клюёт всё, что плавает между Лыжным, 2 и Школой № 777',
    bonus: { client: 1.1, tender: 1.0, partner: 1.1, colleague: 1.15, special: 0.9, trash: 1.0 },
    trophyBoost: 1.0
  },
  {
    id: 'coffee_pavel',
    name: 'Кофе Павла',
    icon: '☕',
    startCount: 8,
    packPriceMln: 3,
    packSize: 6,
    desc: 'Пятый американо и перекур — магнит на коллег (Марина, Павел, Антон, Роман, Нина, Кристина)!',
    bonus: { colleague: 3.4, partner: 1.6, special: 1.0, client: 0.7, tender: 0.6, trash: 0.45 },
    trophyBoost: 1.25
  },
  {
    id: 'ozon_roman',
    name: 'Посылка Ozon',
    icon: '📦',
    startCount: 7,
    packPriceMln: 4,
    packSize: 6,
    desc: 'Хит от Романа! Притягивает ProLab, московские ТЗ, БПЛА-сетки и VIP с корпоратива!',
    bonus: { partner: 2.8, special: 2.7, colleague: 1.2, tender: 1.3, client: 0.9, trash: 0.4 },
    trophyBoost: 1.45
  },
  {
    id: 'insider_777',
    name: 'Инсайд 777',
    icon: '🏫',
    startCount: 6,
    packPriceMln: 6,
    packSize: 5,
    desc: 'Наводка от Сергея Сидоркина: Вера Владимировна, школы и миллионные тендеры!',
    bonus: { client: 3.2, tender: 2.6, special: 1.2, partner: 0.8, colleague: 0.6, trash: 0.2 },
    trophyBoost: 1.75
  },
  {
    id: 'yesterday_vip',
    name: '«Надо вчера!»',
    icon: '🔥',
    startCount: 3,
    packPriceMln: 10,
    packSize: 3,
    desc: 'Авторитарная VIP-наживка шефа! ×2.6 шанс вытащить ЛЕГЕНДУ квартала!',
    bonus: { tender: 3.6, client: 3.2, special: 2.6, partner: 1.4, colleague: 0.7, trash: 0.08 },
    trophyBoost: 2.6
  }
];

// === ВНЕЗАПНЫЕ РАБОЧИЕ СОБЫТИЯ ВО ВРЕМЯ ВЫВАЖИВАНИЯ (делают каждый бой живым и весёлым!) ===
window.FIGHT_EVENTS = [
  {
    id: 'evt_pavel_roman',
    icon: '🗣️',
    title: 'Павел и Роман снова собачатся у подъезда!',
    sub: 'Рыба пользуется шумом и тянет обратно!',
    btnText: '⚡ ЦЫЦ, РАБОТАТЬ!',
    effect: 'stamina_burst',
    successToast: '🔥 Спор окончен! Павел пошёл за кофе, рыба потеряла -24% сил!'
  },
  {
    id: 'evt_moscow_tz',
    icon: '🐌',
    title: 'Московские писатели ТЗ тормозят процесс!',
    sub: 'Катушка вязнет в согласованиях!',
    btnText: '📨 ПНУТЬ МОСКВУ!',
    effect: 'pull_burst',
    successToast: '⚡ Документы ускорены! Подтянул трофей на +14 метров!'
  },
  {
    id: 'evt_bpla',
    icon: '🛸',
    title: 'Над Школой № 777 пролетает БПЛА!',
    sub: 'Пугает клёв и мешает леске!',
    btnText: '🕸️ НАКИНУТЬ СЕТКУ ДМИТРИЯ!',
    effect: 'bonus_bait',
    successToast: '🕸️ Дрон пойман в промышленную сетку! +1 «Посылка Ozon» и рыба оглушена!'
  },
  {
    id: 'evt_marina',
    icon: '🤯',
    title: 'Марина подлетела от 37 срочных задач!',
    sub: 'Напряжение на крыше зашкаливает!',
    btnText: '📋 ДЕЛЕГИРОВАТЬ!',
    effect: 'cool_tension',
    successToast: '😮‍💨 Задачи розданы! Леска мгновенно остыла (-45% натяжения)!'
  },
  {
    id: 'evt_nina',
    icon: '🧮',
    title: 'Нина требует сойтись до копейки до 2036 года!',
    sub: 'Успей подтвердить бюджет ради премии!',
    btnText: '✔️ СОГЛАСОВАТЬ ПЛАН!',
    effect: 'deal_boost',
    successToast: '💰 Баланс сошёлся! +30% к сумме этого контракта!'
  }
];

window.RARITY_META = {
  common: { label: 'Будни офиса', color: '#58b382', bg: 'rgba(88,179,130,0.16)' },
  rare: { label: 'Редкий экземпляр', color: '#38bdf8', bg: 'rgba(56,189,248,0.16)' },
  trophy: { label: 'Жирный трофей!', color: '#f59e0b', bg: 'rgba(245,158,11,0.18)' },
  legend: { label: 'ЛЕГЕНДА «ВТОРОЙ СМЕНЫ»', color: '#f43f5e', bg: 'rgba(244,63,94,0.20)' },
  snag: { label: 'Рабочий зацеп', color: '#a89a8c', bg: 'rgba(168,154,140,0.18)' }
};

window.CATEGORY_META = {
  client: { label: 'Школа / Заказчик', icon: '🏫' },
  tender: { label: 'Тендер / Контракт', icon: '💼' },
  partner: { label: 'Партнёры и ProLab', icon: '🥋' },
  colleague: { label: 'Коллеги «Второй смены»', icon: '🤝' },
  special: { label: 'Спецнаправления Дмитрия', icon: '🕸️' },
  trash: { label: 'Офисный зацеп', icon: '🪝' }
};

// === 24 УНИКАЛЬНЫХ ПЕРСОНАЖА И ТРОФЕЯ (с учётом всех шуток и границ: Татьяну, Ангелину и Яну не стебём!) ===
window.CATCH_CATALOG = [
  // === ШКОЛА № 777 И ЗАКАЗЧИКИ ===
  {
    id: 'client_vera',
    customKey: 'client_vera',
    name: 'Вера Владимировна (Директор ИТШ № 777)',
    category: 'client',
    rarity: 'legend',
    minKg: 18.5, maxKg: 29.0,
    dealMln: [18.0, 34.0],
    fight: 0.92,
    palette: ['#103f66', '#f59e0b', '#e0f2fe'],
    art: 'vera_director',
    quote: 'Грозный директор прямо напротив окна! Строгий взгляд, высокие требования — но если сдали идеально, контракт легендарный!',
    rewardBait: { id: 'yesterday_vip', amount: 1 }
  },
  {
    id: 'client_sidorkin',
    customKey: 'client_sidorkin',
    name: 'Сергей Сидоркин (Замдиректора 777)',
    category: 'client',
    rarity: 'trophy',
    minKg: 10.5, maxKg: 17.5,
    dealMln: [7.5, 14.0],
    fight: 0.66,
    palette: ['#0f766e', '#38bdf8', '#e6fffa'],
    art: 'sidorkin_777',
    quote: 'Наш товарищ и надёжный друг в ИТШ № 777! Всегда на связи и подскажет, какое оборудование нужно прямо сейчас.',
    rewardBait: { id: 'insider_777', amount: 2 },
    buff: { type: 'lucky_cast', text: '🏫 Инсайд от Сергея Сидоркина: следующий заброс ×2 шанс трофея!' }
  },
  {
    id: 'client_zavhoz',
    name: 'Зеркальный Завхоз Приморского р-на',
    category: 'client',
    rarity: 'common',
    minKg: 4.2, maxKg: 8.6,
    dealMln: [1.8, 3.8],
    fight: 0.42,
    palette: ['#4b7a5a', '#d8c27a', '#eef5ea'],
    art: 'zavhoz',
    quote: 'Проверяет каждую школьную парту на зуб, но с оборудованием «Второй смены» сдаётся без боя!'
  },
  {
    id: 'client_komitet',
    name: 'Комитет по Образованию СПб',
    category: 'client',
    rarity: 'rare',
    minKg: 7.4, maxKg: 13.8,
    dealMln: [6.2, 12.0],
    fight: 0.64,
    palette: ['#4c3575', '#f2b84b', '#f3edfc'],
    art: 'buh_fish',
    quote: 'Рыба глубоких петербургских кабинетов — клюёт на идеальную смету и безупречную репутацию.'
  },

  // === НАШ КОЛЛЕКТИВ «ВТОРАЯ СМЕНА» ===
  {
    id: 'colleague_anton',
    customKey: 'colleague_anton',
    name: 'Бородатый Мэтр Антон',
    category: 'colleague',
    rarity: 'trophy',
    minKg: 9.0, maxKg: 15.2,
    dealMln: [5.5, 10.5],
    fight: 0.58,
    palette: ['#3d2c2e', '#c88a4b', '#f5ebe0'],
    art: 'anton_beard',
    quote: 'Самый опытный менеджер отдела продаж (~50 лет, шикарная борода)! Помнит первые школьные доски и закрывает сделки с олимпийским спокойствием.',
    buff: { type: 'tired_fish', text: '🧔 Мудрость Антона: на следующем забросе рыба устаёт на 40% быстрее!' },
    rewardBait: { id: 'insider_777', amount: 1 }
  },
  {
    id: 'colleague_marina',
    customKey: 'colleague_marina',
    name: 'Турбо-Марина (помощник шефа)',
    category: 'colleague',
    rarity: 'rare',
    minKg: 4.8, maxKg: 8.4,
    dealMln: [3.2, 6.0],
    fight: 0.56,
    palette: ['#9d174d', '#fb923c', '#fff1f2'],
    art: 'marina_turbo',
    quote: 'Постоянно подлетает на метр вверх от очередного списка задач Дмитрия, офигевает от этой жизни — но шеф не спускает с тормозов, и всё магически делается!',
    rewardBait: { id: 'yesterday_vip', amount: 1 },
    buff: { type: 'ult_ready', text: '⚡ Турбо-режим Марины: Ультиматум шефа «НАДО ВЧЕРА!» заряжен на 100%!' }
  },
  {
    id: 'colleague_pavel',
    customKey: 'colleague_pavel',
    name: 'Компанейский Павел',
    category: 'colleague',
    rarity: 'rare',
    minKg: 5.5, maxKg: 9.8,
    dealMln: [2.5, 5.2],
    fight: 0.52,
    palette: ['#0369a1', '#facc15', '#e0f2fe'],
    art: 'pavel_coffee',
    quote: 'Душа компании! Выпил 6-й кофе, сходил покурить, поспорил с Романом — и мгновенно готов бросить всё, если Дима зовёт в спортзал или на тренировку!',
    rewardBait: { id: 'coffee_pavel', amount: 2 },
    buff: { type: 'strong_line', text: '🏋️ Тренировка с Павлом: +35% к силе подтяжки на следующий бой!' }
  },
  {
    id: 'colleague_roman',
    customKey: 'colleague_roman',
    name: 'Роман-Стартапер (Ozon & Косметика)',
    category: 'colleague',
    rarity: 'rare',
    minKg: 5.2, maxKg: 9.4,
    dealMln: [2.8, 5.8],
    fight: 0.48,
    palette: ['#1d4ed8', '#ec4899', '#eff6ff'],
    art: 'roman_ozon',
    quote: 'Верит в позиции с Ozon, запускает лабораторию косметики и спорит с Павлом. Стол завален так, что под бумагами уже завелась новая цивилизация!',
    rewardBait: { id: 'ozon_roman', amount: 2 },
    buff: { type: 'lucky_cast', text: '📦 Стартап Романа выстрелил: +2 «Посылки Ozon» и ×2 шанс трофея!' }
  },
  {
    id: 'colleague_support',
    customKey: 'colleague_support',
    name: 'Отдел Сопровождения (Вика, Лена, Катя, Коля)',
    category: 'colleague',
    rarity: 'trophy',
    minKg: 8.2, maxKg: 14.0,
    dealMln: [6.0, 11.5],
    fight: 0.62,
    palette: ['#0f766e', '#fbbf24', '#ecfdf5'],
    art: 'support_squad',
    quote: 'Виктория, Лена, Екатерина и Николай: героически страдают, но тянут все КП, договоры и отгрузки, которые были нужны вчера, позавчера и в прошлом году!',
    rewardBait: { id: 'insider_777', amount: 2 },
    buff: { type: 'strong_line', text: '📑 Сделано позавчера! Крепче леска и +2 «Инсайда 777»!' }
  },
  {
    id: 'colleague_nina',
    customKey: 'colleague_nina',
    name: 'Нина-Финплан (2026–2036)',
    category: 'colleague',
    rarity: 'trophy',
    minKg: 6.0, maxKg: 10.6,
    dealMln: [5.0, 9.5],
    fight: 0.54,
    palette: ['#5b21b6', '#fbbf24', '#f5f3ff'],
    art: 'nina_finance',
    quote: 'У Нины финансовый план расписан на 10 лет вперёд и сходится до 0,01 ₽! Ни одна школьная парта не проскочит мимо Excel!',
    rewardBait: { id: 'yesterday_vip', amount: 1 }
  },
  {
    id: 'colleague_kristina',
    customKey: 'colleague_kristina',
    name: 'Пиксельная Кристина (Блоксел)',
    category: 'colleague',
    rarity: 'common',
    minKg: 3.1, maxKg: 6.2,
    dealMln: [1.9, 4.1],
    fight: 0.38,
    palette: ['#06b6d4', '#f472b6', '#ecfeff'],
    art: 'kristina_bloxels',
    quote: 'Ведёт кружки в Блокселе! Даже под водой у Школы № 777 успела собрать 8-битную игру из цветных кубиков.',
    rewardBait: { id: 'coffee_pavel', amount: 1 }
  },

  // === ПАРТНЁРЫ: PROLAB И МОСКОВСКИЕ ПИСАТЕЛИ ТЗ ===
  {
    id: 'partner_konstantin',
    customKey: 'partner_konstantin',
    name: 'Константин ProLab (Самбо и Понты)',
    category: 'partner',
    rarity: 'trophy',
    minKg: 11.2, maxKg: 18.8,
    dealMln: [8.0, 15.5],
    fight: 0.78,
    palette: ['#991b1b', '#1f2937', '#fef2f2'],
    art: 'konstantin_prolab',
    quote: 'Стороннее производство ProLab! Самбо, пистолет для солидности и максимум понтов — вываживать аккуратно, может пойти на болевой!',
    rewardBait: { id: 'ozon_roman', amount: 2 },
    buff: { type: 'strong_line', text: '🥋 Самбо-хват ProLab: +35% к силе удилища на следующий бой!' }
  },
  {
    id: 'partner_moscow_tz',
    customKey: 'partner_moscow_tz',
    name: 'Московские Писатели ТЗ',
    category: 'partner',
    rarity: 'common',
    minKg: 2.8, maxKg: 6.4,
    dealMln: [1.0, 2.4],
    fight: 0.44,
    palette: ['#64748b', '#f59e0b', '#f8fafc'],
    art: 'moscow_snail',
    quote: 'Очень. Медленно. Пишут. ТЗ. В Москве у них «почти готово» уже третью неделю, но документы в итоге солидные!'
  },

  // === СПЕЦНАПРАВЛЕНИЯ ДМИТРИЯ (МЕДСПЕЦОДЕЖДА, АНТИ-БПЛА СЕТКИ, КОРПОРАТИВ!) ===
  {
    id: 'special_bpla_net',
    name: 'Промышленный Улов в Анти-БПЛА Сетке',
    category: 'special',
    rarity: 'legend',
    minKg: 19.0, maxKg: 31.5,
    dealMln: [22.0, 42.0],
    fight: 0.88,
    palette: ['#1e3a5f', '#22c55e', '#dcfce7'],
    art: 'bpla_drone_net',
    quote: 'Фирменное направление Дмитрия в промышленных масштабах! В такую сетку попадает и дрон, и любой мега-заказчик!',
    rewardBait: { id: 'yesterday_vip', amount: 1 }
  },
  {
    id: 'special_medwear',
    name: 'Элитная Медспецодежда (Стерильный Карп)',
    category: 'special',
    rarity: 'trophy',
    minKg: 8.6, maxKg: 15.0,
    dealMln: [6.5, 13.0],
    fight: 0.60,
    palette: ['#0284c7', '#f8fafc', '#e0f2fe'],
    art: 'med_coat_fish',
    quote: 'Белоснежный халат идеального кроя из медицинского бизнеса Дмитрия! Пойман стерильно, без единой царапины.'
  },
  {
    id: 'special_corporate_vip',
    name: 'Секретный Коллега с Корпоратива',
    category: 'special',
    rarity: 'rare',
    minKg: 7.0, maxKg: 12.8,
    dealMln: [5.5, 11.0],
    fight: 0.62,
    palette: ['#312e81', '#f59e0b', '#eef2ff'],
    art: 'corp_vip',
    quote: 'Тот самый серьёзный гость из спецнаправления, с которым Дмитрий знакомил всех на корпоративе! Говорит мало, решает масштабно.'
  },

  // === ТЕНДЕРЫ И ШКОЛЬНОЕ ОБОРУДОВАНИЕ ===
  {
    id: 'tender_new_school',
    name: 'Школа «Под Ключ» на 1200 мест',
    category: 'tender',
    rarity: 'legend',
    minKg: 24.5, maxKg: 39.8,
    dealMln: [38.0, 68.0],
    fight: 0.96,
    palette: ['#be123c', '#ffd24c', '#fff4cc'],
    art: 'whale_school',
    quote: 'ЦАРЬ-РЫБА ЛАХТИНСКОГО РАЗЛИВА! Вываживается с 25-го этажа под овации всей «Второй смены» и сходящийся финплан Нины!',
    rewardBait: { id: 'yesterday_vip', amount: 2 }
  },
  {
    id: 'tender_44fz',
    name: 'Тендер 44-ФЗ без единой правки',
    category: 'tender',
    rarity: 'legend',
    minKg: 15.5, maxKg: 25.0,
    dealMln: [15.0, 28.0],
    fight: 0.84,
    palette: ['#b57b14', '#ffe169', '#fffbe0'],
    art: 'golden_seal',
    quote: 'Краснокнижный трофей! Ни одного запроса разъяснений и даже Москва прислала ТЗ вовремя!'
  },
  {
    id: 'tender_panels',
    name: 'Партия 4K Интерактивных Панелей',
    category: 'tender',
    rarity: 'trophy',
    minKg: 9.8, maxKg: 16.8,
    dealMln: [6.8, 13.5],
    fight: 0.68,
    palette: ['#1d3557', '#4cc9f0', '#e0f7ff'],
    art: 'panel_ray',
    quote: 'Широкая, как скат, и яркая, как 86-дюймовый экран в актовом зале ИТШ № 777!'
  },
  {
    id: 'tender_labs',
    name: 'Лаборатории Физики, Химии и Робототехники',
    category: 'tender',
    rarity: 'rare',
    minKg: 6.2, maxKg: 11.4,
    dealMln: [4.2, 8.2],
    fight: 0.55,
    palette: ['#2a9d8f', '#e9c46a', '#e8fbf8'],
    art: 'lab_fish',
    quote: 'Настоящая инженерная классика «Второй смены» — в комплекте всё, кроме сбежавшего на тренировку Павла.'
  },

  // === ЗАЦЕПЫ И ОФИСНЫЕ ПРИКОЛЫ ===
  {
    id: 'trash_roman_cosmetics',
    name: 'Баночка из Косметической Лаборатории Романа',
    category: 'trash',
    rarity: 'snag',
    minKg: 0.4, maxKg: 0.8,
    dealMln: [0.3, 0.7],
    fight: 0.22,
    palette: ['#db2777', '#f9a8d4', '#fdf2f8'],
    art: 'snag_cosmetics',
    quote: 'Упала прямо с заваленного стола Романа! На этикетке гордо написано: «Хит продаж на Ozon (почти)».'
  },
  {
    id: 'trash_moscow_draft',
    name: 'Черновик ТЗ из Москвы (v.19_FINAL_FINAL)',
    category: 'trash',
    rarity: 'snag',
    minKg: 0.3, maxKg: 0.6,
    dealMln: [0, 0],
    fight: 0.24,
    palette: ['#7d6b5d', '#d9534f', '#f4ece6'],
    art: 'snag_paper',
    quote: 'Приплыло из Москвы спустя 3 недели! Внутри 140 страниц и красная правка «Поменять цвет стульев в 17:55».'
  },
  {
    id: 'trash_pavel_cup',
    name: 'Пустой Стаканчик Кофе Павла (№7 за день)',
    category: 'trash',
    rarity: 'snag',
    minKg: 0.1, maxKg: 0.3,
    dealMln: [0, 0],
    fight: 0.16,
    palette: ['#78350f', '#fbbf24', '#fef3c7'],
    art: 'snag_coffee',
    quote: 'Ещё тёплый! Судя по следам, Павел только что ушёл с Димой в спортзал.'
  },
  {
    id: 'trash_diary',
    name: 'Школьный дневник из 777-й',
    category: 'trash',
    rarity: 'snag',
    minKg: 0.2, maxKg: 0.4,
    dealMln: [0, 0],
    fight: 0.16,
    palette: ['#52796f', '#cad2c5', '#eef4f0'],
    art: 'snag_diary',
    quote: 'Прибило течением от крыльца 777-й. Запись красной ручкой: «Сорвал кружок по Блокселу!»'
  }
];
